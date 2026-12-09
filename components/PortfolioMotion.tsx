"use client";

import { useEffect } from "react";

/**
 * Zero-dependency, compositor-only scroll reveal observer.
 * Above-the-fold elements remain immediately visible (zero post-hydration flash);
 * below-the-fold `.reveal-block` elements glide in smoothly via GPU transforms.
 */
export function PortfolioMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const elements = Array.from(document.querySelectorAll<HTMLElement>(".reveal-block"));
    if (elements.length === 0) return;

    if (typeof IntersectionObserver === "undefined") return;

    const foldThreshold = window.innerHeight * 0.94;
    const toObserve: HTMLElement[] = [];

    for (const element of elements) {
      const rect = element.getBoundingClientRect();
      if (rect.top > foldThreshold) {
        element.dataset.reveal = "pending";
        toObserve.push(element);
      }
    }

    if (toObserve.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            target.dataset.reveal = "visible";
            observer.unobserve(target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.01 },
    );

    for (const element of toObserve) {
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      for (const element of toObserve) {
        delete element.dataset.reveal;
      }
    };
  }, []);

  return null;
}
