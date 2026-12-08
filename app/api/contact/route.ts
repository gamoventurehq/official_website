import { autoReplySubject, inquiryAutoReplyText, inquiryText, validateInquiry } from "@/lib/contact-inquiry";
import { contact } from "@/components/siteContent";

const maxBodyBytes = 20_000;
const windowMs = 10 * 60 * 1000;
const turnstileAction = "contact";
const turnstileVerifyUrl = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const resendApiBase = "https://api.resend.com";

// Best-effort per-instance throttle; production also relies on Turnstile and edge rate-limiting.
const attempts = new Map<string, { count: number; expires: number }>();

type FailureCategory = "authentication" | "rate_limit" | "timeout" | "validation" | "transport";

function extractClientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function rateLimited(clientIp: string): Promise<boolean> {
  const now = Date.now();
  for (const [key, entry] of attempts) if (entry.expires <= now) attempts.delete(key);
  const key = await sha256Hex(clientIp);
  const entry = attempts.get(key);
  if (entry) return ++entry.count > 5;
  if (attempts.size >= 1000) return true;
  attempts.set(key, { count: 1, expires: now + windowMs });
  return false;
}

function resolveAllowedHostnames(requestUrl: URL): Set<string> {
  const configured = (process.env.TURNSTILE_HOSTNAMES ?? "")
    .split(",")
    .map((hostname) => hostname.trim().toLowerCase())
    .filter(Boolean);
  if (configured.length > 0) return new Set(configured);
  return new Set([requestUrl.hostname.toLowerCase()]);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

async function verifyTurnstileToken(params: {
  secret: string;
  token: string;
  clientIp: string;
  allowedHostnames: Set<string>;
}): Promise<boolean> {
  const form = new URLSearchParams({
    secret: params.secret,
    response: params.token,
  });
  if (params.clientIp !== "unknown") form.set("remoteip", params.clientIp);

  let payload: unknown;
  try {
    const response = await fetch(turnstileVerifyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return false;
    payload = await response.json();
  } catch {
    return false;
  }

  if (!isRecord(payload)) return false;
  if (payload.success !== true) return false;
  if (payload.action !== turnstileAction) return false;
  if (typeof payload.hostname !== "string" || !params.allowedHostnames.has(payload.hostname.toLowerCase())) {
    return false;
  }
  return true;
}

function classifyResendStatus(status: number): FailureCategory {
  if (status === 401 || status === 403) return "authentication";
  if (status === 429) return "rate_limit";
  if (status === 400 || status === 422) return "validation";
  return "transport";
}

function classifyFetchError(error: unknown): FailureCategory {
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
    return "timeout";
  }
  return "transport";
}

type ResendEmailPayload = {
  from: string;
  to: string[];
  reply_to: string;
  subject: string;
  text: string;
};

type SendResult = { ok: true; id: string } | { ok: false; category: FailureCategory };

async function sendResendEmail(params: {
  apiKey: string;
  idempotencyKey: string;
  payload: ResendEmailPayload;
  timeoutMs: number;
}): Promise<SendResult> {
  let response: Response;
  try {
    response = await fetch(`${resendApiBase}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": params.idempotencyKey,
      },
      body: JSON.stringify(params.payload),
      signal: AbortSignal.timeout(params.timeoutMs),
    });
  } catch (error) {
    return { ok: false, category: classifyFetchError(error) };
  }

  if (!response.ok) {
    return { ok: false, category: classifyResendStatus(response.status) };
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    return { ok: false, category: "transport" };
  }

  if (!isRecord(data) || typeof data.id !== "string" || !data.id.trim()) {
    return { ok: false, category: "transport" };
  }
  return { ok: true, id: data.id };
}

async function addResendAudienceContact(params: {
  apiKey: string;
  audienceId: string;
  email: string;
  firstName: string;
}): Promise<{ ok: true } | { ok: false; category: FailureCategory }> {
  let response: Response;
  try {
    response = await fetch(`${resendApiBase}/audiences/${encodeURIComponent(params.audienceId)}/contacts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: params.email,
        first_name: params.firstName,
        unsubscribed: false,
      }),
      signal: AbortSignal.timeout(8_000),
    });
  } catch (error) {
    return { ok: false, category: classifyFetchError(error) };
  }

  if (!response.ok) {
    return { ok: false, category: classifyResendStatus(response.status) };
  }
  return { ok: true };
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const headers = { "Cache-Control": "no-store", "X-Request-ID": requestId };
  const reply = (error: string, status: number) => Response.json({ error }, { status, headers });

  const requestUrl = new URL(request.url);
  if (request.headers.get("origin") !== requestUrl.origin) {
    return reply("Please submit from the Gamoventure website.", 403);
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return reply("Invalid submission format.", 415);
  }

  const clientIp = extractClientIp(request);
  if (await rateLimited(clientIp)) {
    return reply("Too many attempts. Please wait ten minutes or email us directly.", 429);
  }

  const reader = request.body?.getReader();
  if (!reader) return reply("Please complete the form.", 400);

  let size = 0;
  let body = "";
  const decoder = new TextDecoder();
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > maxBodyBytes) {
        await reader.cancel();
        return reply("Your inquiry is too long. Please shorten it.", 413);
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
    body += decoder.decode();
  } catch {
    return reply("We could not read your submission. Please try again.", 400);
  }

  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return reply("Invalid submission format.", 400);
  }

  if (isRecord(data) && data.website) {
    return reply("Unable to submit this inquiry. Please email us directly.", 400);
  }

  const inquiry = validateInquiry(data);
  if (!inquiry) {
    return reply("Please check your details and confirm your consent.", 400);
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const resendFromEmail = process.env.RESEND_FROM_EMAIL?.trim();
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (
    process.env.CONTACT_FORM_ENABLED !== "true" ||
    !resendApiKey ||
    !resendFromEmail ||
    !turnstileSecret
  ) {
    return reply(`Online submission is not available yet. Please email ${contact.email}.`, 503);
  }

  const rawToken = isRecord(data) ? data["cf-turnstile-response"] : undefined;
  if (typeof rawToken !== "string" || rawToken.length === 0 || rawToken.length > 2048) {
    return reply("Verification failed. Please complete the security check and try again.", 403);
  }

  const verified = await verifyTurnstileToken({
    secret: turnstileSecret,
    token: rawToken,
    clientIp,
    allowedHostnames: resolveAllowedHostnames(requestUrl),
  });
  if (!verified) {
    return reply("Verification failed. Please complete the security check and try again.", 403);
  }

  const primary = await sendResendEmail({
    apiKey: resendApiKey,
    idempotencyKey: `inquiry-${requestId}`,
    timeoutMs: 12_000,
    payload: {
      from: resendFromEmail,
      to: [contact.email],
      reply_to: inquiry.email,
      subject: `Project inquiry from ${inquiry.name}`,
      text: inquiryText(inquiry),
    },
  });

  if (!primary.ok) {
    console.error("Contact delivery failed", { requestId, category: primary.category });
    return reply(`We could not confirm delivery. Please email ${contact.email} before submitting again.`, 502);
  }

  // Secondary actions (visitor auto-reply and optional audience sync) never fail an already-delivered inquiry.
  const followUps: Promise<void>[] = [
    sendResendEmail({
      apiKey: resendApiKey,
      idempotencyKey: `autoreply-${requestId}`,
      timeoutMs: 8_000,
      payload: {
        from: resendFromEmail,
        to: [inquiry.email],
        reply_to: contact.email,
        subject: autoReplySubject,
        text: inquiryAutoReplyText(inquiry),
      },
    }).then((result) => {
      if (!result.ok) {
        console.error("Contact auto-reply failed", { requestId, category: result.category });
      }
    }),
  ];

  const audienceId = process.env.RESEND_AUDIENCE_ID?.trim();
  if (inquiry.marketingOptIn && audienceId) {
    followUps.push(
      addResendAudienceContact({
        apiKey: resendApiKey,
        audienceId,
        email: inquiry.email,
        firstName: inquiry.name,
      }).then((result) => {
        if (!result.ok) {
          console.error("Contact audience sync failed", { requestId, category: result.category });
        }
      }),
    );
  }

  await Promise.allSettled(followUps);
  return Response.json({ success: true }, { headers });
}
