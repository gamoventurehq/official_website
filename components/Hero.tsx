import { ArrowIcon } from "./ArrowIcon";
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
          <h1 className="hero-lead open-heading">
            Brand identity, custom websites, and studio visuals under one roof.
          </h1>

          <div className="hero-bottom-right">
            <a className="hero-explore" href="#selected-work">
              Work in the wild <ArrowIcon direction="down-right" />
            </a>
            <SplashReplayButton />
          </div>
        </div>
      </div>
    </section>
  );
}
