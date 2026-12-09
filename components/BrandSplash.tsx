"use client";

import type gsap from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { claimAutomaticSplash } from "../lib/splash-policy";
import { BrandMark } from "./BrandMark";
import { BRAND_SPLASH_REPLAY_EVENT } from "./brandSplashEvent";

let autoSplashActive = false;
let autoSplashCompleted = false;

function clearSplashGate() {
  if (typeof document !== "undefined") {
    delete document.documentElement.dataset.splashGate;
  }
}

export function BrandSplash() {
  const [visible, setVisible] = useState(false);
  const [runId, setRunId] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const finishRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = window.requestAnimationFrame(() => {
      try {
        if (!autoSplashCompleted) {
          if (autoSplashActive || claimAutomaticSplash(window.sessionStorage, reducedMotion)) {
            autoSplashActive = true;
            setVisible(true);
            return;
          }
        }
      } catch {
        // An optional introduction must not block browsing when storage is unavailable.
      }
      clearSplashGate();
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
    const backdrop = backdropRef.current;
    const emblem = emblemRef.current;
    const site = document.querySelector<HTMLElement>(".site-frame");
    const navMark = document.querySelector<HTMLElement>(".site-nav .wordmark--icon .brand-mark");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    clearSplashGate();

    let finished = false;
    let disposed = false;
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
      if (navMark) {
        navMark.style.removeProperty("opacity");
        navMark.style.removeProperty("visibility");
      }
    };

    document.body.classList.add("splash-active");
    site?.setAttribute("inert", "");
    site?.setAttribute("aria-hidden", "true");

    const finish = () => {
      if (finished) return;
      finished = true;
      autoSplashActive = false;
      autoSplashCompleted = true;
      clearSplashGate();
      timelineRef.current?.kill();
      restore();
      setVisible(false);
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
      window.dispatchEvent(new Event("gamoventure:splash-complete"));
    };
    finishRef.current = finish;

    const hardFailsafe = window.setTimeout(finish, 4200);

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
    const motionChanged = () => {
      if (motion.matches) finish();
    };
    motion.addEventListener("change", motionChanged);

    let context: gsap.Context | null = null;
    let onWordmarkReady: (() => void) | null = null;
    let readinessTimeout = 0;

    if (prefersReducedMotion) {
      finish();
    } else {
      let resolveWordmarkReady!: () => void;
      const wordmarkReadyPromise = new Promise<void>((resolve) => {
        resolveWordmarkReady = resolve;
      });

      const heading = document.querySelector<HTMLElement>(".hero-banner-name");
      if (heading?.dataset.particlesReady === "true") {
        resolveWordmarkReady();
      } else {
        onWordmarkReady = () => {
          resolveWordmarkReady();
        };
        window.addEventListener("gamoventure:wordmark-ready", onWordmarkReady, { once: true });
      }

      const fontsReadyPromise = document.fonts
        ? Promise.allSettled([
            document.fonts.load('400 100px "Megrim"', "GAMOVENTURE"),
            document.fonts.ready,
          ]).then(() => undefined)
        : Promise.resolve();

      let resolveIntroDone!: () => void;
      const introDonePromise = new Promise<void>((resolve) => {
        resolveIntroDone = resolve;
      });

      void import("gsap").then(({ default: gsap }) => {
        if (disposed || finished || !rootRef.current) return;

        context = gsap.context(() => {
          const guides = root.querySelector(".brand-mark-guides");
          const primaryRing = root.querySelector(".brand-mark-ring--primary");
          const secondaryRing = root.querySelector(".brand-mark-ring--secondary");
          const verticalCore = root.querySelector(".brand-mark-core--vertical");
          const diagonalCore = root.querySelector(".brand-mark-core--diagonal");
          const pivot = root.querySelector(".brand-mark-pivot");

          const rootStyles = window.getComputedStyle(document.documentElement);
          const brandOrange = rootStyles.getPropertyValue("--brand-orange").trim() || "#FF9666";
          const paperBright = rootStyles.getPropertyValue("--paper-bright").trim() || "#FBFAF7";

          gsap.set(root, { autoAlpha: 1, pointerEvents: "auto" });
          gsap.set(backdrop, { autoAlpha: 1 });
          gsap.set(emblem, {
            xPercent: -50,
            yPercent: -50,
            x: 0,
            y: 0,
            scale: 1,
            autoAlpha: 1,
            color: brandOrange,
            transformOrigin: "center center",
          });
          gsap.set(guides, { autoAlpha: 0, scale: 0.92, transformOrigin: "50% 50%" });
          gsap.set(pivot, { autoAlpha: 0, scale: 0.4, transformOrigin: "50% 50%" });
          gsap.set(primaryRing, { autoAlpha: 0, strokeDasharray: 100, strokeDashoffset: 100 });
          gsap.set(secondaryRing, { autoAlpha: 0, strokeDasharray: 100, strokeDashoffset: -100 });
          gsap.set(verticalCore, { autoAlpha: 0, strokeDasharray: 100, strokeDashoffset: 100 });
          gsap.set(diagonalCore, { autoAlpha: 0, strokeDasharray: 100, strokeDashoffset: 100 });

          const intro = gsap.timeline({ onComplete: resolveIntroDone });
          timelineRef.current = intro;

          intro
            .to(guides, { autoAlpha: 1, scale: 1, duration: 0.28, ease: "power2.out" }, 0)
            .to(pivot, { autoAlpha: 1, scale: 1, duration: 0.22, ease: "back.out(2)" }, 0.04)
            .to(
              primaryRing,
              { autoAlpha: 1, strokeDashoffset: 0, duration: 0.56, ease: "power2.inOut" },
              0.06,
            )
            .to(
              secondaryRing,
              { autoAlpha: 0.68, strokeDashoffset: 0, duration: 0.54, ease: "power2.inOut" },
              0.14,
            )
            .to(
              verticalCore,
              { autoAlpha: 1, strokeDashoffset: 0, duration: 0.36, ease: "power3.out" },
              0.34,
            )
            .to(
              diagonalCore,
              { autoAlpha: 1, strokeDashoffset: 0, duration: 0.36, ease: "power3.out" },
              0.42,
            )
            .to(
              emblem,
              { color: paperBright, duration: 0.48, ease: "power2.out" },
              0.48,
            );
        }, root);

        const readinessBarrier = Promise.race([
          Promise.all([fontsReadyPromise, wordmarkReadyPromise]),
          new Promise<void>((resolve) => {
            readinessTimeout = window.setTimeout(resolve, 2100);
          }),
        ]);

        void Promise.all([introDonePromise, readinessBarrier]).then(() => {
          if (disposed || finished || !rootRef.current) return;

          context?.add(() => {
            const guides = root.querySelector(".brand-mark-guides");
            const exit = gsap.timeline({ onComplete: finish });
            timelineRef.current = exit;

            if (navMark) {
              exit.set(navMark, { autoAlpha: 0 }, 0);
            }

            exit.to(guides, { autoAlpha: 0, duration: 0.16, ease: "power2.out" }, 0);

            if (emblem && navMark) {
              exit.to(
                emblem,
                {
                  x: () => {
                    const source = emblem.getBoundingClientRect();
                    const target = navMark.getBoundingClientRect();
                    return target.left + target.width * 0.5 - (source.left + source.width * 0.5);
                  },
                  y: () => {
                    const source = emblem.getBoundingClientRect();
                    const target = navMark.getBoundingClientRect();
                    return target.top + target.height * 0.5 - (source.top + source.height * 0.5);
                  },
                  scale: () => {
                    const source = emblem.getBoundingClientRect();
                    const target = navMark.getBoundingClientRect();
                    return source.width > 0 ? target.width / source.width : 0.2;
                  },
                  duration: 0.48,
                  ease: "expo.inOut",
                },
                0.04,
              );
            } else if (emblem) {
              exit.to(emblem, { autoAlpha: 0, scale: 0.88, duration: 0.34, ease: "power2.inOut" }, 0.04);
            }

            exit.to(
              backdrop,
              { autoAlpha: 0, duration: 0.44, ease: "power2.inOut" },
              0.08,
            );

            if (navMark) {
              exit.to(navMark, { autoAlpha: 1, duration: 0.16, ease: "power2.out" }, 0.4);
            }

            exit
              .to(emblem, { autoAlpha: 0, duration: 0.16, ease: "power2.out" }, 0.42)
              .to(root, { autoAlpha: 0, pointerEvents: "none", duration: 0.1 }, 0.54);
          });
        });
      });
    }

    return () => {
      disposed = true;
      if (onWordmarkReady) {
        window.removeEventListener("gamoventure:wordmark-ready", onWordmarkReady);
      }
      window.clearTimeout(readinessTimeout);
      window.clearTimeout(hardFailsafe);
      context?.revert();
      timelineRef.current = null;
      finishRef.current = null;
      document.removeEventListener("keydown", onKeyDown);
      motion.removeEventListener("change", motionChanged);
      restore();
      if (root.contains(document.activeElement) && previousFocus?.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [runId, visible]);

  if (!visible) return null;

  return (
    <div
      className="brand-splash"
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Gamoventure introduction"
    >
      <div className="splash-backdrop" ref={backdropRef} aria-hidden="true" />
      <button
        className="splash-skip"
        type="button"
        ref={skipRef}
        onClick={() => finishRef.current?.()}
      >
        Skip introduction
      </button>

      <div className="splash-emblem" ref={emblemRef} aria-label="Gamoventure emblem">
        <BrandMark variant="display" />
      </div>
    </div>
  );
}
