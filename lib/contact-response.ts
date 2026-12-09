export const deliveryUnconfirmedMessage = "Unable to confirm delivery. Email hello@gamoventure.in directly before submitting again.";

export async function contactResponseMessage(response: Response): Promise<string | null> {
  let result: unknown;
  try {
    result = await response.json();
  } catch {
    return deliveryUnconfirmedMessage;
  }
  if (response.ok && result && typeof result === "object" && "success" in result && result.success === true) return null;
  switch (response.status) {
    case 400: return "Check your details and confirm your consent.";
    case 403: return "Verification failed. Complete the security check and submit from the Gamoventure website.";
    case 413: return "Your inquiry is too long. Shorten the message and try again.";
    case 429: return "Too many attempts. Wait ten minutes or email hello@gamoventure.in directly.";
    case 503: return "Online submission is not available yet. Email hello@gamoventure.in directly.";
    default: return deliveryUnconfirmedMessage;
  }
}
