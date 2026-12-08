import { contact } from "@/components/siteContent";

const limits = {
  name: 120,
  business: 200,
  email: 254,
  phone: 60,
  timeline: 200,
  budget: 80,
  contactMethod: 30,
  need: 5000,
} as const;

type StringField = keyof typeof limits;

export type Inquiry = Record<StringField, string> & {
  marketingOptIn: boolean;
};

const stringFields = Object.keys(limits) as readonly StringField[];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function validateInquiry(value: unknown): Inquiry | null {
  if (!isRecord(value)) return null;
  if (value.consent !== true) return null;
  if (value.marketingOptIn !== undefined && typeof value.marketingOptIn !== "boolean") return null;

  const fields: Partial<Record<StringField, string>> = {};
  for (const field of stringFields) {
    const raw = value[field] ?? "";
    if (typeof raw !== "string" || raw.length > limits[field]) return null;
    if (field !== "need" && /[\r\n\x00]/.test(raw)) return null;
    fields[field] = raw.trim();
  }

  const inquiry: Inquiry = {
    name: fields.name ?? "",
    business: fields.business ?? "",
    email: fields.email ?? "",
    phone: fields.phone ?? "",
    timeline: fields.timeline ?? "",
    budget: fields.budget ?? "",
    contactMethod: fields.contactMethod ?? "",
    need: fields.need ?? "",
    marketingOptIn: value.marketingOptIn === true,
  };

  if (!inquiry.name || !inquiry.business || !inquiry.need) return null;
  if (!/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(inquiry.email)) return null;
  if (!["Email", "WhatsApp", "Telephone"].includes(inquiry.contactMethod)) return null;
  if (inquiry.contactMethod !== "Email" && !inquiry.phone) return null;
  if (!["", "Still defining it", "Prefer to discuss", "Budget already allocated"].includes(inquiry.budget)) return null;
  return inquiry;
}

export function inquiryText(inquiry: Inquiry): string {
  return [
    `Name: ${inquiry.name}`,
    `Business: ${inquiry.business}`,
    `Email: ${inquiry.email}`,
    `Phone / WhatsApp: ${inquiry.phone || "Not provided"}`,
    `Timeline: ${inquiry.timeline || "Not provided"}`,
    `Budget readiness: ${inquiry.budget || "Not provided"}`,
    `Preferred contact: ${inquiry.contactMethod}`,
    `Studio updates opt-in: ${inquiry.marketingOptIn ? "Yes" : "No"}`,
    "",
    "What needs to work better:",
    inquiry.need,
  ].join("\n");
}

export const autoReplySubject = "We received your project inquiry, Gamoventure";

export function inquiryAutoReplyText(inquiry: Inquiry): string {
  return [
    `Hi ${inquiry.name},`,
    "",
    `We received your inquiry for ${inquiry.business}.`,
    "",
    `We review every submission personally and aim to reply within two business days. If you want to share a brief, links, or a target deadline in the meantime, reply directly to this email and it will reach ${contact.email}.`,
    "",
    "While you wait, you can review recent commissioned builds at https://www.gamoventure.in/work.",
    "",
    "Gamoventure",
    "https://www.gamoventure.in",
    contact.email,
  ].join("\n");
}
