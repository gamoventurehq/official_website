import assert from "node:assert/strict";
import { test } from "node:test";
import { autoReplySubject, inquiryAutoReplyText, inquiryText, validateInquiry } from "./contact-inquiry";

const valid = { name: "Visitor", business: "Example", email: "visitor@example.com", need: "A flagship web launch.", consent: true, contactMethod: "Email" };

test("normalizes an inquiry, preserves multiline project details, and defaults marketingOptIn to false", () => {
  const result = validateInquiry({ ...valid, name: " Visitor ", need: "First line\nSecond line" });
  assert.ok(result);
  assert.equal(result.name, "Visitor");
  assert.equal(result.marketingOptIn, false);
  assert.match(inquiryText(result), /First line\nSecond line/);
  assert.match(inquiryText(result), /Studio updates opt-in: No/);

  const optedIn = validateInquiry({ ...valid, marketingOptIn: true });
  assert.ok(optedIn);
  assert.equal(optedIn.marketingOptIn, true);
  assert.match(inquiryText(optedIn), /Studio updates opt-in: Yes/);

  const autoReply = inquiryAutoReplyText(result);
  assert.equal(autoReplySubject, "We received your project inquiry, Gamoventure");
  assert.match(autoReply, /Hi Visitor,/);
  assert.match(autoReply, /two business days/);
  assert.match(autoReply, /hello@gamoventure\.in/);
});

test("rejects missing consent, invalid addresses, header injection, bad opt-in type, and oversized values", () => {
  for (const change of [{ consent: false }, { marketingOptIn: "yes" }, { email: "invalid" }, { email: "a@example.com,b@example.com" }, { name: "Visitor\r\nBcc: other@example.com" }, { need: "a".repeat(5001) }, { name: 123 }, { business: " " }, { contactMethod: "Unsupported" }]) {
    assert.equal(validateInquiry({ ...valid, ...change }), null);
  }
  for (const value of [null, [], "bad", {}]) assert.equal(validateInquiry(value), null);
});

test("requires a number for telephone and WhatsApp, and permits unspecified budget", () => {
  assert.ok(validateInquiry({ ...valid, budget: "" }));
  for (const contactMethod of ["Telephone", "WhatsApp"]) {
    for (const phone of [undefined, "", "   "]) {
      assert.equal(validateInquiry({ ...valid, contactMethod, phone }), null);
    }
    assert.ok(validateInquiry({ ...valid, contactMethod, phone: "+91 98765 43210", budget: "" }));
  }
});
