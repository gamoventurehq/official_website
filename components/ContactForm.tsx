"use client";

import Link from "next/link";
import Script from "next/script";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowIcon } from "./ArrowIcon";
import { contact } from "./siteContent";
import { contactResponseMessage, deliveryUnconfirmedMessage } from "@/lib/contact-response";

type TurnstileWidgetId = string;

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      theme?: "light" | "dark" | "auto";
      callback: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    },
  ) => TurnstileWidgetId;
  reset: (widgetId: TurnstileWidgetId) => void;
  remove: (widgetId: TurnstileWidgetId) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const [contactMethod, setContactMethod] = useState("Email");
  const [turnstileToken, setTurnstileToken] = useState("");
  const sending = useRef(false);
  const turnstileContainer = useRef<HTMLDivElement>(null);
  const widgetId = useRef<TurnstileWidgetId | null>(null);

  const renderTurnstile = useCallback(() => {
    if (!turnstileSiteKey || !turnstileContainer.current || widgetId.current !== null || !window.turnstile) {
      return;
    }
    widgetId.current = window.turnstile.render(turnstileContainer.current, {
      sitekey: turnstileSiteKey,
      action: "contact",
      theme: "dark",
      callback: (token) => setTurnstileToken(token),
      "expired-callback": () => setTurnstileToken(""),
      "error-callback": () => setTurnstileToken(""),
    });
  }, []);

  useEffect(() => {
    renderTurnstile();
    return () => {
      if (widgetId.current !== null && window.turnstile) {
        window.turnstile.remove(widgetId.current);
        widgetId.current = null;
      }
    };
  }, [renderTurnstile]);

  const submitInquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current) return;
    if (turnstileSiteKey && !turnstileToken) {
      setStatus("error");
      setMessage("Complete the security check before sending your inquiry.");
      return;
    }
    sending.current = true;
    const element = event.currentTarget;
    const form = new FormData(element);
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(form),
          consent: form.get("consent") === "on",
          marketingOptIn: form.get("marketingOptIn") === "on",
          "cf-turnstile-response": turnstileToken,
        }),
        signal: AbortSignal.timeout(25000),
      });
      const errorMessage = await contactResponseMessage(response);
      if (errorMessage) {
        setStatus("error");
        setMessage(errorMessage);
        return;
      }
      element.reset();
      setContactMethod("Email");
      setStatus("sent");
      setMessage("Your inquiry has been sent and a confirmation email is on the way. We aim to reply within two business days.");
    } catch {
      setStatus("error");
      setMessage(deliveryUnconfirmedMessage);
    } finally {
      if (widgetId.current !== null && window.turnstile) {
        window.turnstile.reset(widgetId.current);
      }
      setTurnstileToken("");
      sending.current = false;
    }
  };

  return (
    <>
      {turnstileSiteKey ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={renderTurnstile}
        />
      ) : null}
      <form className="contact-form" method="post" action="/api/contact" onSubmit={submitInquiry} aria-busy={status === "sending"}>
        <div className="form-trap" aria-hidden="true"><label htmlFor="website">Leave this blank</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
        <div className="form-field"><label htmlFor="name">Your name</label><input id="name" name="name" required maxLength={120} autoComplete="name" /></div>
        <div className="form-field"><label htmlFor="business">Company, studio, or project</label><input id="business" name="business" required maxLength={200} autoComplete="organization" /></div>
        <div className="form-field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required maxLength={254} autoComplete="email" /></div>
        <div className="form-field"><label htmlFor="phone">Phone or WhatsApp <span>{contactMethod === "Email" ? "Optional" : "Required for your preferred contact method"}</span></label><input id="phone" name="phone" type="tel" required={contactMethod !== "Email"} pattern={contactMethod !== "Email" ? ".*\\S.*" : undefined} maxLength={60} autoComplete="tel" /></div>
        <div className="form-field form-field-wide"><label htmlFor="need">What are you building or looking for help with?</label><textarea id="need" name="need" rows={3} required maxLength={5000} placeholder="Brand identity, a custom website, studio visuals, ongoing social presence, or a combination" /></div>
        <div className="form-field"><label htmlFor="timeline">Target window <span>Optional</span></label><input id="timeline" name="timeline" maxLength={200} placeholder="For example, launching next quarter" /></div>
        <div className="form-field">
          <label htmlFor="budget">Budget readiness <span>Optional</span></label>
          <select id="budget" name="budget" defaultValue="">
            <option value="">Not specified</option>
            <option>Still defining it</option><option>Prefer to discuss</option><option>Budget already allocated</option>
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="contactMethod">Preferred contact method</label>
          <select id="contactMethod" name="contactMethod" value={contactMethod} onChange={(event) => setContactMethod(event.target.value)}><option>Email</option><option>WhatsApp</option><option>Telephone</option></select>
        </div>
        <div className="form-consent-group">
          <label className="form-consent" htmlFor="consent">
            <input id="consent" name="consent" type="checkbox" required />
            <span>I agree that Gamoventure may use these details to respond to my inquiry.</span>
          </label>
          <label className="form-consent" htmlFor="marketingOptIn">
            <input id="marketingOptIn" name="marketingOptIn" type="checkbox" />
            <span>Send occasional studio launches and creative notes (optional, unsubscribe anytime).</span>
          </label>
        </div>
        {turnstileSiteKey ? (
          <div className="form-turnstile form-field-wide">
            <div ref={turnstileContainer} />
          </div>
        ) : null}
        <button className="button button-coral form-field-wide" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send inquiry"} <ArrowIcon /></button>
        <p className="form-status form-field-wide" role="status" aria-live="polite">{message}</p>
        <p className="form-note form-field-wide">Every project or retainer is custom-scoped after an initial conversation. Read our <Link href="/privacy">Privacy Policy</Link> or email <a href={`mailto:${contact.email}`}>{contact.email}</a> directly.</p>
      </form>
    </>
  );
}
