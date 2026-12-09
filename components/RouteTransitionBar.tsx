"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type TransitionPhase = "idle" | "loading" | "completing";

export function RouteTransitionBar() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const lastPathnameRef = useRef(pathname);
  const timerRef = useRef<number>(0);
  const failsafeRef = useRef<number>(0);

  useEffect(() => {
    const clearTimers = () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = 0;
      }
      if (failsafeRef.current) {
        window.clearTimeout(failsafeRef.current);
        failsafeRef.current = 0;
      }
    };

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(target instanceof HTMLAnchorElement)) return;
      if (target.target && target.target !== "_self") return;
      if (target.hasAttribute("download")) return;

      const rawHref = target.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      let nextUrl: URL;
      try {
        nextUrl = new URL(target.href, window.location.href);
      } catch {
        return;
      }
      if (nextUrl.origin !== window.location.origin) return;
      if (nextUrl.pathname === window.location.pathname && nextUrl.search === window.location.search) {
        return;
      }

      clearTimers();
      setPhase("loading");
      failsafeRef.current = window.setTimeout(() => {
        setPhase("idle");
      }, 4000);
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
  }, []);

  useEffect(() => {
    if (lastPathnameRef.current === pathname) return;
    lastPathnameRef.current = pathname;

    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (failsafeRef.current) window.clearTimeout(failsafeRef.current);

    const frame = window.requestAnimationFrame(() => {
      setPhase((current) => (current === "idle" ? "idle" : "completing"));
      timerRef.current = window.setTimeout(() => {
        setPhase("idle");
      }, 240);
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <div
      className="route-transition-bar"
      data-phase={phase}
      aria-hidden="true"
    >
      <span className="route-transition-beam" />
    </div>
  );
}
