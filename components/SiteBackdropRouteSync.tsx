"use client";

import { useLayoutEffect } from "react";

export type BackdropRouteState = {
  voidText?: string;
};

type Listener = (state: BackdropRouteState) => void;

let currentBackdropState: BackdropRouteState = {};
const listeners = new Set<Listener>();

export function getBackdropRouteState(): BackdropRouteState {
  return currentBackdropState;
}

export function setBackdropRouteState(next: BackdropRouteState): void {
  const normalizedVoid = next.voidText?.trim() || undefined;
  if (currentBackdropState.voidText === normalizedVoid) {
    // Still notify on route transitions so hero/scroll metrics re-sync cleanly.
    listeners.forEach((listener) => listener(currentBackdropState));
    return;
  }
  currentBackdropState = { voidText: normalizedVoid };
  listeners.forEach((listener) => listener(currentBackdropState));
}

export function subscribeBackdropRouteState(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Synchronously notifies the persistent root-level SiteParticleField about the
 * active route's voidText and hero state before the browser paints.
 */
export function SiteBackdropRouteSync({ voidText }: { voidText?: string }) {
  useLayoutEffect(() => {
    setBackdropRouteState({ voidText });
    return () => {
      if (voidText) {
        setBackdropRouteState({ voidText: undefined });
      }
    };
  }, [voidText]);

  return null;
}
