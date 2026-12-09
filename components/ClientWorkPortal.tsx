"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowIcon } from "./ArrowIcon";
import type { ClientWork } from "./siteContent";
import { useMediaQuery, useShowcaseVideoPlayback } from "./useShowcaseMedia";

type ClientWorkShowcaseProps = {
  clients: readonly ClientWork[];
};

function ShowcaseVideoSpread({
  client,
  spreadClassName,
  frameClassName,
}: {
  client: ClientWork;
  spreadClassName: string;
  frameClassName: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { hydrated, reducedMotion, userPaused, activeVideo, activePoster, togglePlayback } =
    useShowcaseVideoPlayback({
      media: client.portalMedia,
      stageRef,
      videoRef,
      threshold: 0.2,
      rootMargin: "200px 0px",
    });

  return (
    <div className={spreadClassName}>
      <div
        className={`work-still-tile work-showcase-frame ${frameClassName}`}
        ref={stageRef}
      >
        <picture className="work-showcase-poster">
          <source media="(max-width: 768px)" srcSet={client.portalMedia.mobilePoster} />
          <img
            src={client.portalMedia.desktopPoster}
            alt={client.portalMedia.posterAlt ?? `${client.name} live website showcase`}
            width={1440}
            height={900}
            loading="lazy"
            decoding="async"
          />
        </picture>

        {hydrated && !reducedMotion && activeVideo ? (
          <video
            key={activeVideo}
            ref={videoRef}
            className="work-showcase-video"
            src={activeVideo}
            poster={activePoster}
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            aria-label={`${client.name} silent website showcase reel`}
          />
        ) : null}

        <Link
          className="work-showcase-link"
          href={`/work/${client.slug}`}
          aria-label={`Read ${client.name} case study`}
        />

        {hydrated && !reducedMotion && activeVideo ? (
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
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M4.5 2.75L13 8l-8.5 5.25V2.75z" />
              </svg>
            ) : (
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="3.5" y="2.75" width="3" height="10.5" rx="0.6" />
                <rect x="9.5" y="2.75" width="3" height="10.5" rx="0.6" />
              </svg>
            )}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function AlmaRiseSpread({ client }: { client: ClientWork }) {
  return (
    <ShowcaseVideoSpread
      client={client}
      spreadClassName="work-spread-almarise"
      frameClassName="work-showcase-frame--almarise"
    />
  );
}

function KarmaRiseSpread({ client }: { client: ClientWork }) {
  return (
    <ShowcaseVideoSpread
      client={client}
      spreadClassName="work-spread-karmarise"
      frameClassName="work-showcase-frame--karmarise"
    />
  );
}

function ShreeMarutiSpread({ client }: { client: ClientWork }) {
  return (
    <div className="work-spread-maruti">
      <Link
        className="work-still-tile work-still-tile--maruti"
        href={`/work/${client.slug}`}
        aria-label={`Read ${client.name} case study`}
      >
        <picture className="work-maruti-picture">
          <source media="(max-width: 768px)" srcSet={client.portalMedia.mobilePoster} />
          <img
            src={client.portalMedia.desktopPoster}
            alt={client.portalMedia.posterAlt ?? `${client.name} live website showcase`}
            width={1440}
            height={900}
            loading="lazy"
            decoding="async"
          />
        </picture>
      </Link>
    </div>
  );
}

function ClientStoryChapter({ client }: { client: ClientWork }) {
  const modifier =
    client.slug === "almarise-d-brand"
      ? "work-story--almarise"
      : client.slug === "karmarise-d-global"
        ? "work-story--karmarise"
        : "work-story--maruti";

  return (
    <article className={`work-story ${modifier}`}>
      <header className="work-story-bar">
        <div className="work-story-identity">
          <h3>{client.name}</h3>
          <p className="work-story-tag">{client.sector}</p>
        </div>
        <Link className="work-story-link" href={`/work/${client.slug}`}>
          Read case study <ArrowIcon />
        </Link>
      </header>

      {client.slug === "almarise-d-brand" ? (
        <AlmaRiseSpread client={client} />
      ) : client.slug === "karmarise-d-global" ? (
        <KarmaRiseSpread client={client} />
      ) : (
        <ShreeMarutiSpread client={client} />
      )}
    </article>
  );
}

export function ClientWorkShowcase({ clients }: ClientWorkShowcaseProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion || typeof IntersectionObserver === "undefined") return;

    const tiles = Array.from(root.querySelectorAll<HTMLElement>(".work-still-tile"));
    const foldThreshold = window.innerHeight * 0.94;
    const toObserve: HTMLElement[] = [];

    for (const tile of tiles) {
      if (tile.getBoundingClientRect().top > foldThreshold) {
        tile.dataset.reveal = "pending";
        toObserve.push(tile);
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

    for (const tile of toObserve) {
      observer.observe(tile);
    }

    return () => {
      observer.disconnect();
      for (const tile of toObserve) {
        delete tile.dataset.reveal;
      }
    };
  }, [reducedMotion]);

  return (
    <div className="page-shell work-story-stack" ref={rootRef}>
      {clients.map((client) => (
        <ClientStoryChapter client={client} key={client.slug} />
      ))}
    </div>
  );
}
