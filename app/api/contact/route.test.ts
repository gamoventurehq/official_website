import assert from "node:assert/strict";
import { test, mock } from "node:test";
import { POST } from "./route";

const valid = {
  name: "Visitor",
  business: "Example Studio",
  email: "visitor@example.com",
  need: "A flagship interactive website launch.",
  consent: true,
  contactMethod: "Email",
  "cf-turnstile-response": "valid-turnstile-token",
};

let requestNumber = 0;

function makeRequest(body: unknown = valid, headers: Record<string, string> = {}) {
  return new Request("https://www.gamoventure.in/api/contact", {
    method: "POST",
    headers: {
      origin: "https://www.gamoventure.in",
      "content-type": "application/json",
      "cf-connecting-ip": `192.0.2.${++requestNumber}`,
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

test("rejects foreign origins, malformed input, spam and oversized bodies", async () => {
  assert.equal((await POST(makeRequest(valid, { origin: "https://elsewhere.example" }))).status, 403);
  assert.equal((await POST(makeRequest(valid, { "content-type": "text/plain" }))).status, 415);
  assert.equal((await POST(makeRequest({ ...valid, consent: false }))).status, 400);
  assert.equal((await POST(makeRequest({ ...valid, contactMethod: "WhatsApp", phone: " " }))).status, 400);
  assert.equal((await POST(makeRequest({ ...valid, contactMethod: "Telephone" }))).status, 400);
  assert.equal((await POST(makeRequest({ ...valid, website: "spam" }))).status, 400);
  assert.equal((await POST(makeRequest({ ...valid, need: "x".repeat(21000) }))).status, 413);
});

test("limits repeated requests from the same source", async () => {
  for (let i = 0; i < 5; i++) await POST(makeRequest({}, { "cf-connecting-ip": "198.51.100.1" }));
  assert.equal((await POST(makeRequest({}, { "cf-connecting-ip": "198.51.100.1" }))).status, 429);
});

test("verifies Turnstile, sends inquiry + auto-reply via Resend, syncs opted-in contacts, and classifies failures", async () => {
  const envKeys = [
    "CONTACT_FORM_ENABLED",
    "RESEND_API_KEY",
    "RESEND_FROM_EMAIL",
    "RESEND_AUDIENCE_ID",
    "TURNSTILE_SECRET_KEY",
    "TURNSTILE_HOSTNAMES",
  ] as const;
  const previous = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));

  type CapturedCall = { url: string; body: unknown; headers: Record<string, string> };
  const calls: CapturedCall[] = [];
  let turnstileResponse: Record<string, unknown> = {
    success: true,
    action: "contact",
    hostname: "www.gamoventure.in",
  };
  let primaryStatus = 200;
  let primaryBody: unknown = { id: "email_primary_123" };
  let primaryError: Error | null = null;
  let autoReplyStatus = 200;

  const diagnostics = mock.method(console, "error", () => {});
  const fetchMock = mock.method(globalThis, "fetch", async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const rawHeaders = init?.headers ?? {};
    const headersRecord =
      rawHeaders instanceof Headers
        ? Object.fromEntries(rawHeaders.entries())
        : Array.isArray(rawHeaders)
          ? Object.fromEntries(rawHeaders)
          : { ...rawHeaders };

    if (url.includes("turnstile/v0/siteverify")) {
      const formBody = init?.body instanceof URLSearchParams ? Object.fromEntries(init.body.entries()) : String(init?.body ?? "");
      calls.push({ url, body: formBody, headers: headersRecord });
      return Response.json(turnstileResponse);
    }

    if (url.endsWith("/emails")) {
      const parsed = JSON.parse(String(init?.body ?? "{}"));
      calls.push({ url, body: parsed, headers: headersRecord });
      const isAutoReply = Array.isArray(parsed.to) && parsed.to[0] === "visitor@example.com";
      if (isAutoReply) {
        return autoReplyStatus === 200
          ? Response.json({ id: "email_autoreply_456" }, { status: 200 })
          : Response.json({ message: "Auto-reply failed" }, { status: autoReplyStatus });
      }
      if (primaryError) throw primaryError;
      return Response.json(primaryBody, { status: primaryStatus });
    }

    if (url.includes("/audiences/") && url.endsWith("/contacts")) {
      const parsed = JSON.parse(String(init?.body ?? "{}"));
      calls.push({ url, body: parsed, headers: headersRecord });
      return Response.json({ id: "contact_789" }, { status: 200 });
    }

    throw new Error(`Unexpected fetch URL: ${url}`);
  });

  try {
    process.env.CONTACT_FORM_ENABLED = "false";
    assert.equal((await POST(makeRequest())).status, 503);
    assert.equal(calls.length, 0);

    process.env.CONTACT_FORM_ENABLED = "true";
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.RESEND_FROM_EMAIL = "Gamoventure <hello@mail.gamoventure.in>";
    process.env.RESEND_AUDIENCE_ID = "aud_test_123";
    process.env.TURNSTILE_SECRET_KEY = "0xtest_secret";
    delete process.env.TURNSTILE_HOSTNAMES;

    // Missing or rejected Turnstile token fails closed with 403.
    assert.equal((await POST(makeRequest({ ...valid, "cf-turnstile-response": "" }))).status, 403);

    turnstileResponse = { success: true, action: "wrong_action", hostname: "www.gamoventure.in" };
    assert.equal((await POST(makeRequest())).status, 403);

    turnstileResponse = { success: true, action: "contact", hostname: "evil.example" };
    assert.equal((await POST(makeRequest())).status, 403);

    turnstileResponse = { success: false, action: "contact", hostname: "www.gamoventure.in" };
    assert.equal((await POST(makeRequest())).status, 403);

    // Valid submission without marketing opt-in sends inquiry + auto-reply only.
    calls.length = 0;
    turnstileResponse = { success: true, action: "contact", hostname: "www.gamoventure.in" };
    const sent = await POST(makeRequest());
    assert.equal(sent.status, 200);
    assert.deepEqual(await sent.json(), { success: true });
    assert.equal(calls.length, 3);
    const primaryEmail = calls[1].body as Record<string, unknown>;
    assert.deepEqual(primaryEmail.to, ["hello@gamoventure.in"]);
    assert.equal(primaryEmail.reply_to, "visitor@example.com");
    assert.equal(primaryEmail.from, "Gamoventure <hello@mail.gamoventure.in>");
    const autoReplyEmail = calls[2].body as Record<string, unknown>;
    assert.deepEqual(autoReplyEmail.to, ["visitor@example.com"]);
    assert.equal(autoReplyEmail.reply_to, "hello@gamoventure.in");

    // Valid submission with marketingOptIn=true also adds contact to Resend audience.
    calls.length = 0;
    const optedIn = await POST(makeRequest({ ...valid, marketingOptIn: true }));
    assert.equal(optedIn.status, 200);
    assert.equal(calls.length, 4);
    assert.match(calls[3].url, /\/audiences\/aud_test_123\/contacts$/);
    assert.deepEqual(calls[3].body, { email: "visitor@example.com", first_name: "Visitor", unsubscribed: false });

    // Auto-reply failure does not fail an already-delivered primary inquiry.
    autoReplyStatus = 500;
    const stillOk = await POST(makeRequest());
    assert.equal(stillOk.status, 200);
    assert.equal(diagnostics.mock.calls.at(-1)?.arguments[0], "Contact auto-reply failed");
    autoReplyStatus = 200;

    // Primary delivery error classification hides provider internals.
    for (const [status, category] of [
      [401, "authentication"],
      [429, "rate_limit"],
      [422, "validation"],
      [500, "transport"],
    ] as const) {
      primaryStatus = status;
      primaryBody = { message: "Private provider error detail" };
      const failed = await POST(makeRequest());
      assert.equal(failed.status, 502);
      assert.doesNotMatch(await failed.text(), /Private provider/);
      const requestId = failed.headers.get("X-Request-ID");
      assert.match(requestId!, /^[0-9a-f-]{36}$/);
      assert.deepEqual(diagnostics.mock.calls.at(-1)?.arguments, ["Contact delivery failed", { requestId, category }]);
    }

    // Timeout classification.
    primaryStatus = 200;
    primaryError = Object.assign(new Error("Timed out"), { name: "TimeoutError" });
    const timedOut = await POST(makeRequest());
    assert.equal(timedOut.status, 502);
    assert.deepEqual(diagnostics.mock.calls.at(-1)?.arguments, [
      "Contact delivery failed",
      { requestId: timedOut.headers.get("X-Request-ID"), category: "timeout" },
    ]);
  } finally {
    fetchMock.mock.restore();
    diagnostics.mock.restore();
    for (const key of envKeys) {
      const value = previous[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
