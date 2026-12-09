"use client";

import { useEffect, useRef, useState } from "react";

type CopyReferenceButtonProps = {
  text: string;
  label?: string;
  variant?: "coral" | "light" | "ghost";
};

export function CopyReferenceButton({
  text,
  label = "Copy llms-full.txt",
  variant = "coral",
}: CopyReferenceButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (!ok) throw new Error("Copy failed");
      }
      setStatus("copied");
    } catch {
      setStatus("error");
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setStatus("idle");
    }, 2600);
  }

  const buttonClass =
    variant === "light"
      ? "button button-light"
      : variant === "ghost"
        ? "button button-ghost"
        : "button button-coral";

  const visibleLabel =
    status === "copied"
      ? "Copied to clipboard"
      : status === "error"
        ? "Open /llms-full.txt instead"
        : label;

  return (
    <button
      type="button"
      className={`${buttonClass} ai-copy-button`}
      onClick={handleCopy}
      aria-live="polite"
    >
      <span>{visibleLabel}</span>
    </button>
  );
}
