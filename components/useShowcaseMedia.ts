"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import type { ClientWorkPortalMedia } from "./siteContent";

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onStoreChange);
      return () => mql.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

const subscribeHydrated = () => () => {};

function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false,
  );
}

export function useShowcaseVideoPlayback({
  media,
  stageRef,
  videoRef,
  threshold = 0.2,
  rootMargin = "200px 0px",
}: {
  media: ClientWorkPortalMedia;
  stageRef: RefObject<HTMLElement | null>;
  videoRef: RefObject<HTMLVideoElement | null>;
  threshold?: number;
  rootMargin?: string;
}) {
  const hydrated = useHydrated();
  const isMobileViewport = useMediaQuery("(max-width: 768px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [userPaused, setUserPaused] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const canLoadVideo = shouldLoadVideo || (hydrated && typeof IntersectionObserver === "undefined");

  const activeVideo = isMobileViewport
    ? media.mobileVideo ?? media.desktopVideo
    : media.desktopVideo;
  const activePoster = isMobileViewport ? media.mobilePoster : media.desktopPoster;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;

    if (!hydrated || reducedMotion || !activeVideo || userPaused) {
      video.pause();
      return;
    }
    const stage = stageRef.current;
    if (!stage) return;

    let isVisible = false;

    const syncPlayback = () => {
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;
      if (document.hidden || !isVisible || !canLoadVideo) {
        video.pause();
        return;
      }
      const promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => {
          // Static frame-0 poster remains visible if the browser blocks silent autoplay.
        });
      }
    };

    const handleVisibility = () => syncPlayback();
    document.addEventListener("visibilitychange", handleVisibility);

    if (typeof IntersectionObserver === "undefined") {
      isVisible = true;
      syncPlayback();
      return () => {
        document.removeEventListener("visibilitychange", handleVisibility);
        video.pause();
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible && !shouldLoadVideo) {
          setShouldLoadVideo(true);
        }
        syncPlayback();
      },
      { threshold, rootMargin },
    );
    observer.observe(stage);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      observer.disconnect();
      video.pause();
    };
  }, [hydrated, reducedMotion, activeVideo, userPaused, shouldLoadVideo, canLoadVideo, stageRef, videoRef, threshold, rootMargin]);

  const togglePlayback = () => {
    const nextPaused = !userPaused;
    setUserPaused(nextPaused);
    if (!nextPaused && !shouldLoadVideo) {
      setShouldLoadVideo(true);
    }
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    if (nextPaused) {
      video.pause();
    } else {
      void video.play().catch(() => {});
    }
  };

  return {
    hydrated,
    reducedMotion,
    userPaused,
    shouldLoadVideo: canLoadVideo,
    activeVideo,
    activePoster,
    togglePlayback,
  };
}
