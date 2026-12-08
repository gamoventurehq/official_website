"use client";

import { useEffect, useRef, useState } from "react";

type LiveSiteViewportProps = {
  title: string;
  domain: string;
  href: string;
};

const DESKTOP_WIDTH = 1440;
const DESKTOP_HEIGHT = 900;

export function LiveSiteViewport({ title, domain, href }: LiveSiteViewportProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.42);
  const [shouldMount, setShouldMount] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateScale = () => {
      const width = stage.getBoundingClientRect().width;
      if (width > 0) setScale(width / DESKTOP_WIDTH);
    };

    updateScale();

    const resizeObserver = new ResizeObserver(updateScale);
    resizeObserver.observe(stage);

    if (typeof IntersectionObserver === "undefined") {
      const frame = window.requestAnimationFrame(() => setShouldMount(true));
      return () => {
        window.cancelAnimationFrame(frame);
        resizeObserver.disconnect();
      };
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMount(true);
          intersectionObserver.disconnect();
        }
      },
      { rootMargin: "280px 0px" },
    );
    intersectionObserver.observe(stage);

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  return (
    <div className="live-site-viewport">
      <div className="live-site-bar">
        <span className="live-site-address">
          <i className="live-site-dot" aria-hidden="true" />
          {domain}
        </span>
        <div className="live-site-actions">
          <button
            className="live-site-toggle"
            type="button"
            aria-pressed={interactive}
            onClick={() => setInteractive((current) => !current)}
          >
            {interactive ? "Lock scroll" : "Interact"}
          </button>
          <a
            className="live-site-open"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <div
        className={`live-site-stage${interactive ? " is-interactive" : ""}${loaded ? " is-loaded" : ""}`}
        ref={stageRef}
      >
        <div className="live-site-backdrop" aria-hidden={loaded}>
          <span>{domain}</span>
        </div>
        {shouldMount ? (
          <iframe
            className="live-site-frame"
            src={href}
            title={`${title} live website`}
            width={DESKTOP_WIDTH}
            height={DESKTOP_HEIGHT}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-popups"
            referrerPolicy="no-referrer"
            tabIndex={interactive ? 0 : -1}
            onLoad={() => setLoaded(true)}
            style={{ transform: `scale(${scale})` }}
          />
        ) : null}
      </div>
    </div>
  );
}
