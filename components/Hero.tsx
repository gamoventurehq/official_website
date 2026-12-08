import Link from "next/link";
import { HeroWordmark } from "./HeroWordmark";
import { SplashReplayButton } from "./SplashReplayButton";

export function Hero() {
  return (
    <section className="hero" id="top">
      <div className="page-shell hero-layout">
        <div className="hero-center">
          <HeroWordmark />
        </div>

        <div className="hero-bottom">
          <div className="hero-copy">
            <h1 className="hero-lead">
              Brands, websites, and visuals built under one roof.
            </h1>
            <p className="hero-summary">
              Gamoventure is an independent studio crafting brand identities from scratch, custom
              websites, physical and AI-assisted studio visuals, and ongoing social presence for
              founders and operating businesses.
            </p>
          </div>

          <div className="hero-bottom-right">
            <div className="hero-actions">
              <Link className="button button-light" href="/contact">
                Start a project <span aria-hidden="true">↗</span>
              </Link>
              <Link className="button button-ghost" href="/work">
                Explore work <span aria-hidden="true">↘</span>
              </Link>
            </div>
            <SplashReplayButton />
          </div>
        </div>
      </div>
    </section>
  );
}
