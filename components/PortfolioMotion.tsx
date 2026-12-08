"use client";

import type gsap from "gsap";
import { useEffect } from "react";

export function PortfolioMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let context: gsap.Context | null = null;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ default: gsapModule }, { ScrollTrigger }]) => {
      if (disposed) return;
      gsapModule.registerPlugin(ScrollTrigger);

      context = gsapModule.context(() => {
        const heroHeadings = gsapModule.utils.toArray<HTMLElement>(".hero-title, .page-hero-copy h1");
        if (heroHeadings.length > 0) {
          gsapModule.from(heroHeadings, { y: 48, opacity: 0, duration: 1.1, ease: "power4.out" });
        }
        const heroSupport = gsapModule.utils.toArray<HTMLElement>(".hero-bottom, .hero-support, .page-hero-copy > p, .page-hero-aside");
        if (heroSupport.length > 0) {
          gsapModule.from(heroSupport, { y: 30, opacity: 0, duration: 0.9, delay: 0.16, stagger: 0.08, ease: "power3.out" });
        }

        gsapModule.utils.toArray<HTMLElement>(".reveal-block").forEach((element) => {
          gsapModule.from(element, { y: 58, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 88%", once: true } });
        });

        gsapModule.utils.toArray<HTMLElement>("[data-visual-frame]").forEach((frame) => {
          gsapModule.timeline({ scrollTrigger: { trigger: frame, start: "top 94%", end: "bottom 10%", scrub: 1 } })
            .fromTo(frame, { scale: 0.84, opacity: 0.3 }, { scale: 1, opacity: 1, ease: "none", duration: 0.58 })
            .to(frame, { scale: 0.97, opacity: 0.5, ease: "none", duration: 0.42 });
        });

        ScrollTrigger.matchMedia({
          "(min-width: 901px)": () => {
            gsapModule.utils.toArray<HTMLElement>(".pin-layout").forEach((layout) => {
              const copy = layout.querySelector<HTMLElement>(".pin-copy");
              const stack = layout.querySelector<HTMLElement>(".pin-stack");
              if (!copy || !stack) return;
              ScrollTrigger.create({ trigger: layout, start: "top 12%", endTrigger: stack, end: "bottom 72%", pin: copy, pinSpacing: false });
            });
          },
        });
      });
    });

    return () => {
      disposed = true;
      context?.revert();
    };
  }, []);

  return null;
}
