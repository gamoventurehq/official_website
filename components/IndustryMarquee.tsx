import { studioMediums } from "./siteContent";

type StudioMedium = (typeof studioMediums)[number];

function MediumSymbol({ medium }: { medium: StudioMedium }) {
  const commonProps = {
    className: "industry-marquee-symbol",
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (medium) {
    case "Brand Identity Systems":
      return (
        <svg {...commonProps}>
          <polygon points="16 5 27 16 16 27 5 16" />
          <circle cx="16" cy="16" r="3" />
        </svg>
      );
    case "Flagship Websites & Motion":
      return (
        <svg {...commonProps}>
          <rect x="5" y="7" width="22" height="18" />
          <path d="M5 12h22M12 12v13" />
        </svg>
      );
    case "Photo Shoots & AI Visuals":
      return (
        <svg {...commonProps}>
          <rect x="5" y="9" width="22" height="16" />
          <circle cx="16" cy="17" r="4.5" />
          <path d="M11 9l2-3h6l2 3" />
        </svg>
      );
    case "Instagram & LinkedIn Presence":
      return (
        <svg {...commonProps}>
          <path d="M6 21c4-9 8 5 12-5s6 3 8-4" />
          <circle cx="11" cy="10" r="2" />
          <circle cx="22" cy="22" r="2" />
        </svg>
      );
  }
}

export function IndustryMarquee() {
  return (
    <div className="industry-marquee" role="region" aria-label="What Gamoventure builds">
      <ul className="page-shell industry-strip-list">
        {studioMediums.map((medium) => (
          <li className="industry-marquee-item" key={medium}>
            <MediumSymbol medium={medium} />
            <strong>{medium}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
