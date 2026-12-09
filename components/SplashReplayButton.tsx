"use client";

import { BRAND_SPLASH_REPLAY_EVENT } from "./brandSplashEvent";

export function SplashReplayButton() {
  return (
    <button
      className="hero-replay"
      type="button"
      onClick={() => window.dispatchEvent(new Event(BRAND_SPLASH_REPLAY_EVENT))}
    >
      <span>Replay intro</span>
    </button>
  );
}
