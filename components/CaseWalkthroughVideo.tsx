"use client";

import { useRef } from "react";
import type { ClientWorkPortalMedia, ClientWorkSlug } from "./siteContent";
import { useShowcaseVideoPlayback } from "./useShowcaseMedia";

type CaseWalkthroughVideoProps = {
  slug?: ClientWorkSlug;
  title: string;
  domain: string;
  media: ClientWorkPortalMedia;
};

export function CaseWalkthroughVideo({ slug, title, domain, media }: CaseWalkthroughVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { hydrated, reducedMotion, userPaused, shouldLoadVideo, activeVideo, activePoster, togglePlayback } =
    useShowcaseVideoPlayback({
      media,
      stageRef: containerRef,
      videoRef,
      threshold: 0.2,
      rootMargin: "160px 0px",
    });

  if (!media.desktopVideo && !media.mobileVideo && !media.desktopPoster && !media.mobilePoster) {
    return null;
  }

  const stageModifier = slug ? ` case-walkthrough-stage--${slug}` : "";

  return (
    <div className="case-walkthrough" ref={containerRef} data-domain={domain}>
      <div className={`case-walkthrough-stage${stageModifier}`}>
        <picture className="case-walkthrough-poster">
          <source media="(max-width: 768px)" srcSet={media.mobilePoster} />
          <img
            src={media.desktopPoster}
            alt={media.posterAlt ?? `${title} website showcase preview`}
            loading="eager"
            decoding="async"
          />
        </picture>

        {hydrated && !reducedMotion && activeVideo ? (
          <video
            key={activeVideo}
            ref={videoRef}
            className="case-walkthrough-video"
            src={shouldLoadVideo ? activeVideo : undefined}
            poster={activePoster}
            muted
            loop
            playsInline
            preload="none"
            aria-label={`${title} silent website showcase walkthrough`}
          />
        ) : null}

        {hydrated && !reducedMotion && activeVideo ? (
          <button
            type="button"
            className="work-showcase-toggle"
            aria-label={
              userPaused
                ? `Play ${title} showcase video`
                : `Pause ${title} showcase video`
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
    </div>
  );
}
