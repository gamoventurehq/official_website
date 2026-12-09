"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowIcon } from "./ArrowIcon";
import type { ClientWork } from "./siteContent";
import { useMediaQuery, useShowcaseVideoPlayback } from "./useShowcaseMedia";

type WorkShowcaseIndexProps = {
  clients: readonly ClientWork[];
};

function WorkGalleryMedia({ client, priority }: { client: ClientWork; priority: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { hydrated, reducedMotion, userPaused, activeVideo, activePoster, togglePlayback } =
    useShowcaseVideoPlayback({
      media: client.portalMedia,
      stageRef,
      videoRef,
      threshold: 0.18,
      rootMargin: "200px 0px",
    });

  const hasVideo = Boolean(activeVideo);

  return (
    <div
      className={`work-gallery-stage work-gallery-stage--${client.slug}`}
      ref={stageRef}
    >
      <div className="work-gallery-media-inner">
        <picture className="work-gallery-poster">
          <source media="(max-width: 768px)" srcSet={client.portalMedia.mobilePoster} />
          <img
            src={client.portalMedia.desktopPoster}
            alt={client.portalMedia.posterAlt ?? `${client.name} website preview`}
            width={1440}
            height={900}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
          />
        </picture>

        {hydrated && !reducedMotion && activeVideo ? (
          <video
            key={activeVideo}
            ref={videoRef}
            className="work-gallery-video"
            src={activeVideo}
            poster={activePoster}
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            aria-label={`${client.name} silent website showcase`}
          />
        ) : null}
      </div>

      <Link
        className="work-showcase-link"
        href={`/work/${client.slug}`}
        aria-label={`Read ${client.name} case study`}
      />

      {hydrated && !reducedMotion && hasVideo ? (
        <button
          type="button"
          className="work-showcase-toggle"
          aria-label={
            userPaused
              ? `Play ${client.name} showcase video`
              : `Pause ${client.name} showcase video`
          }
          onClick={togglePlayback}
        >
          {userPaused ? (
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M4.5 2.75L13 8l-8.5 5.25V2.75z" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <rect x="3.5" y="2.75" width="3" height="10.5" rx="0.6" />
              <rect x="9.5" y="2.75" width="3" height="10.5" rx="0.6" />
            </svg>
          )}
        </button>
      ) : null}
    </div>
  );
}

export function WorkShowcaseIndex({ clients }: WorkShowcaseIndexProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion || typeof IntersectionObserver === "undefined") return;

    const items = Array.from(root.querySelectorAll<HTMLElement>(".work-gallery-item"));
    const foldThreshold = window.innerHeight * 0.94;
    const toObserve: HTMLElement[] = [];

    for (const item of items) {
      if (item.getBoundingClientRect().top > foldThreshold) {
        item.dataset.reveal = "pending";
        toObserve.push(item);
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
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );

    for (const item of toObserve) {
      observer.observe(item);
    }

    return () => {
      observer.disconnect();
      for (const item of toObserve) {
        delete item.dataset.reveal;
      }
    };
  }, [reducedMotion]);

  return (
    <div className="work-gallery" ref={rootRef}>
      {clients.map((client, index) => (
        <article className="work-gallery-item" id={client.slug} key={client.slug}>
          <div className="work-gallery-copy">
            <p className="work-gallery-sector">{client.sector}</p>
            <h2>{client.name}</h2>
            <p className="work-gallery-summary">{client.summary}</p>
            <div className="work-gallery-links">
              <Link className="text-link" href={`/work/${client.slug}`}>
                Read case study <ArrowIcon />
              </Link>
              <a
                className="text-link work-gallery-domain"
                href={client.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {client.domain} <ArrowIcon />
              </a>
            </div>
          </div>

          <WorkGalleryMedia client={client} priority={index === 0} />
        </article>
      ))}
    </div>
  );
}
