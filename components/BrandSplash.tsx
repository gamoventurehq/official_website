"use client";

import type gsap from "gsap";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BRAND_SPLASH_REPLAY_EVENT } from "./brandSplashEvent";
import { claimAutomaticSplash } from "../lib/splash-policy";

export function BrandSplash() {
  const [visible, setVisible] = useState(false);
  const [runId, setRunId] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const topPanelRef = useRef<HTMLDivElement>(null);
  const bottomPanelRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const ringsRef = useRef<HTMLDivElement>(null);
  const ringsBloomRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const innerBloomRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const finishRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        if (claimAutomaticSplash(window.sessionStorage, window.matchMedia("(prefers-reduced-motion: reduce)").matches)) setVisible(true);
      } catch {
        // An optional introduction must not block browsing when storage is unavailable.
      }
    });
    const replay = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setVisible(true);
      setRunId((current) => current + 1);
    };

    window.addEventListener(BRAND_SPLASH_REPLAY_EVENT, replay);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(BRAND_SPLASH_REPLAY_EVENT, replay);
    };
  }, []);

  useLayoutEffect(() => {
    if (!visible || !rootRef.current) return;

    const root = rootRef.current;
    const site = document.querySelector<HTMLElement>(".site-frame");
    const heroArt = document.querySelector<HTMLElement>(".hero-art")
      ?? document.querySelector<HTMLElement>(".site-nav .wordmark img");
    const isNavLogoTarget = heroArt?.matches(".site-nav .wordmark img") ?? false;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let finished = false;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousInert = site?.getAttribute("inert") ?? null;
    const previousHidden = site?.getAttribute("aria-hidden") ?? null;
    const wasActive = document.body.classList.contains("splash-active");
    const restore = () => {
      if (!wasActive) document.body.classList.remove("splash-active");
      if (site) {
        if (previousInert === null) site.removeAttribute("inert");
        else site.setAttribute("inert", previousInert);
        if (previousHidden === null) site.removeAttribute("aria-hidden");
        else site.setAttribute("aria-hidden", previousHidden);
      }
    };

    document.body.classList.add("splash-active");
    site?.setAttribute("inert", "");
    site?.setAttribute("aria-hidden", "true");

    const finish = () => {
      if (finished) return;
      finished = true;
      timelineRef.current?.kill();
      restore();
      setVisible(false);
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
      window.dispatchEvent(new Event("gamoventure:splash-complete"));
    };
    finishRef.current = finish;
    const timeout = window.setTimeout(finish, 4000);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
      if (event.key === "Tab") {
        event.preventDefault();
        skipRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    skipRef.current?.focus({ preventScroll: true });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motionChanged = () => { if (motion.matches) finish(); };
    motion.addEventListener("change", motionChanged);

    let disposed = false;
    let context: gsap.Context | null = null;

    if (prefersReducedMotion) {
      finish();
    } else {
      void import("gsap").then(({ default: gsapModule }) => {
        if (disposed || finished) return;
        context = gsapModule.context(() => {
          const timeline = gsapModule.timeline({ onComplete: finish });
          timelineRef.current = timeline;

          gsapModule.set(root, { autoAlpha: 1, pointerEvents: "auto" });
          gsapModule.set([topPanelRef.current, bottomPanelRef.current], { yPercent: 0 });
          gsapModule.set(plateRef.current, { autoAlpha: 0, scale: 0.72, rotate: -5 });
          gsapModule.set(ringsRef.current, { autoAlpha: 0, scale: 0.78, rotate: -8 });
          gsapModule.set(ringsBloomRef.current, { autoAlpha: 0, scale: 0.86 });
          gsapModule.set(innerRef.current, { autoAlpha: 0, scale: 0.72, rotate: 7 });
          gsapModule.set(innerBloomRef.current, { autoAlpha: 0, scale: 0.8 });
          gsapModule.set(pulseRef.current, { autoAlpha: 0, scale: 0.65 });
          gsapModule.set(wordmarkRef.current, { autoAlpha: 0, xPercent: -50, y: 34, letterSpacing: "0.28em" });
          gsapModule.set(marqueeRef.current, { autoAlpha: 0 });
          gsapModule.set(emblemRef.current, { x: 0, y: 0, scale: 1, transformOrigin: "center center" });

          timeline
            .to(plateRef.current, { autoAlpha: 0.96, scale: 1, rotate: 0, duration: 0.34, ease: "expo.out" }, 0.05)
            .to(ringsRef.current, {
              autoAlpha: 1,
              scale: 1,
              rotate: 0,
              duration: 0.46,
              ease: "expo.out",
              filter: "drop-shadow(0 0 14px rgba(255,150,102,.95)) drop-shadow(0 0 42px rgba(255,150,102,.72))",
            }, 0.26)
            .to(ringsBloomRef.current, { autoAlpha: 0.92, scale: 1.04, duration: 0.34, ease: "power2.out" }, 0.34)
            .to(pulseRef.current, { autoAlpha: 0.8, scale: 1.45, duration: 0.38, ease: "power2.out" }, 0.42)
            .to(pulseRef.current, { autoAlpha: 0, scale: 1.86, duration: 0.28, ease: "power2.in" }, 0.68)
            .to(innerRef.current, {
              autoAlpha: 1,
              scale: 1,
              rotate: 0,
              duration: 0.44,
              ease: "expo.out",
              filter: "drop-shadow(0 0 12px rgba(255,150,102,1)) drop-shadow(0 0 36px rgba(255,150,102,.78))",
            }, 0.74)
            .to(innerBloomRef.current, { autoAlpha: 0.96, scale: 1.04, duration: 0.34, ease: "power2.out" }, 0.8)
            .to(emblemRef.current, { scale: 1.045, duration: 0.16, ease: "power2.out", yoyo: true, repeat: 1 }, 1.12)
            .to(wordmarkRef.current, {
              autoAlpha: 1,
              y: 0,
              letterSpacing: "0.08em",
              duration: 0.42,
              ease: "expo.out",
            }, 1.2)
            .to(marqueeRef.current, { autoAlpha: 0.16, duration: 0.26, ease: "power2.out" }, 1.32)
            .to(".splash-marquee-track", { xPercent: -12, duration: 0.65, ease: "none" }, 1.32)
            .to(wordmarkRef.current, { autoAlpha: 0, y: -22, duration: 0.22, ease: "power2.in" }, 1.78)
            .to(marqueeRef.current, { autoAlpha: 0, duration: 0.2, ease: "power2.in" }, 1.78);
          if (heroArt) {
            timeline.set(heroArt, { autoAlpha: 0 }, 1.8);
          }

          timeline
            .to(emblemRef.current, {
              x: () => {
                if (!heroArt || !emblemRef.current) return 0;
                const source = emblemRef.current.getBoundingClientRect();
                const target = heroArt.getBoundingClientRect();
                return target.left + target.width / 2 - (source.left + source.width / 2);
              },
              y: () => {
                if (!heroArt || !emblemRef.current) return 0;
                const source = emblemRef.current.getBoundingClientRect();
                const target = heroArt.getBoundingClientRect();
                const targetCenter = target.top + target.height / 2;
                const sourceCenter = source.top + source.height / 2;
                if (isNavLogoTarget || window.innerWidth > 620) return targetCenter - sourceCenter;

                const targetScale = Math.min((target.width / source.width) * 0.78, 0.9);
                const transformedHalfHeight = source.height * targetScale / 2;
                const safeTargetCenter = Math.min(
                  targetCenter,
                  window.innerHeight - transformedHalfHeight - 24,
                );
                return safeTargetCenter - sourceCenter;
              },
              scale: () => {
                if (!heroArt || !emblemRef.current) return 0.82;
                const ratio = heroArt.getBoundingClientRect().width / emblemRef.current.getBoundingClientRect().width;
                if (isNavLogoTarget) return ratio;
                return Math.min(ratio * 0.78, window.innerWidth <= 620 ? 0.9 : 1.08);
              },
              duration: 0.52,
              ease: "expo.inOut",
            }, 1.84)
            .to(topPanelRef.current, { yPercent: -101, duration: 0.48, ease: "expo.inOut" }, 1.88)
            .to(bottomPanelRef.current, { yPercent: 101, duration: 0.48, ease: "expo.inOut" }, 1.88);

          if (heroArt) {
            timeline.to(heroArt, { autoAlpha: 1, duration: 0.28, ease: "power2.out" }, 2.18);
          }

          timeline
            .to(emblemRef.current, { autoAlpha: 0, duration: 0.22, ease: "power2.out" }, 2.22)
            .to(root, { autoAlpha: 0, pointerEvents: "none", duration: 0.16 }, 2.32);
        }, root);
      });
    }

    return () => {
      disposed = true;
      context?.revert();
      timelineRef.current = null;
      finishRef.current = null;
      window.clearTimeout(timeout);
      document.removeEventListener("keydown", onKeyDown);
      motion.removeEventListener("change", motionChanged);
      restore();
      if (root.contains(document.activeElement) && previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [runId, visible]);

  if (!visible) return null;

  return (
    <div className="brand-splash" ref={rootRef} role="dialog" aria-modal="true" aria-label="Gamoventure introduction">
      <button className="splash-skip" type="button" ref={skipRef} onClick={() => finishRef.current?.()}>Skip introduction</button>
      <div className="splash-panel splash-panel-top" ref={topPanelRef} />
      <div className="splash-panel splash-panel-bottom" ref={bottomPanelRef} />

      <div className="splash-marquee" ref={marqueeRef} aria-hidden="true">
        <div className="splash-marquee-track">
          <span>Gamoventure</span><span>Gamoventure</span><span>Gamoventure</span><span>Gamoventure</span>
        </div>
      </div>

      <div className="splash-lockup">
        <div className="splash-emblem" ref={emblemRef} aria-label="Gamoventure emblem">
          <div className="splash-layer splash-plate" ref={plateRef}><Image src="/logos/generated/shield_clean.png" alt="" fill sizes="430px" loading="eager" /></div>
          <div className="splash-layer splash-rings-bloom" ref={ringsBloomRef}><Image src="/logos/generated/symbol_rings_bloom.png" alt="" fill sizes="430px" loading="eager" /></div>
          <div className="splash-layer splash-rings" ref={ringsRef}><Image src="/logos/generated/symbol_rings.png" alt="" fill sizes="430px" loading="eager" /></div>
          <div className="splash-layer splash-inner-bloom" ref={innerBloomRef}><Image src="/logos/generated/symbol_inner_bloom.png" alt="" fill sizes="430px" loading="eager" /></div>
          <div className="splash-layer splash-inner" ref={innerRef}><Image src="/logos/generated/symbol_inner.png" alt="" fill sizes="430px" loading="eager" /></div>
          <div className="splash-energy-pulse" ref={pulseRef} aria-hidden="true" />
        </div>
        <div className="splash-wordmark brand-wordmark" ref={wordmarkRef}>Gamoventure</div>
      </div>
    </div>
  );
}
