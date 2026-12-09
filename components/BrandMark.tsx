import {
  BRAND_MARK_VIEWBOX,
  CORE_HOURGLASS_DIAGONAL_PATH,
  CORE_HOURGLASS_VERTICAL_PATH,
  HEPTAGON_PRIMARY_POINTS,
  HEPTAGON_SECONDARY_POINTS,
} from "@/lib/brand-mark";

export type BrandMarkVariant = "nav" | "footer" | "display";

type BrandMarkProps = {
  variant?: BrandMarkVariant;
  size?: number;
  className?: string;
  decorative?: boolean;
};

/**
 * Mathematically constructed Gamoventure vector emblem:
 * pure monochrome (currentColor) twin regular heptagons offset by pi/7
 * (25.7143 deg) enclosing a single-pass Euclidean dual-hourglass on an r = 25 circle.
 */
export function BrandMark({
  variant = "nav",
  size = 30,
  className,
  decorative = true,
}: BrandMarkProps) {
  const isDisplay = variant === "display";
  const isNav = variant === "nav";

  const outerStrokeWidth = isDisplay ? 2.15 : isNav ? 3.8 : 3.4;
  const secondaryStrokeWidth = isDisplay ? 2.0 : 2.8;
  const coreStrokeWidth = isDisplay ? 2.45 : isNav ? 3.6 : 3.2;

  return (
    <svg
      className={`brand-mark brand-mark--${variant}${className ? ` ${className}` : ""}`}
      width={isDisplay ? undefined : size}
      height={isDisplay ? undefined : size}
      viewBox={BRAND_MARK_VIEWBOX}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={decorative ? "true" : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "Gamoventure emblem"}
      focusable="false"
    >
      {isDisplay ? (
        <g className="brand-mark-guides" aria-hidden="true">
          <circle
            cx="50"
            cy="50"
            r="44"
            stroke="currentColor"
            strokeWidth="0.65"
            strokeDasharray="2 3.5"
            opacity="0.22"
          />
          <circle
            cx="50"
            cy="50"
            r="25"
            stroke="currentColor"
            strokeWidth="0.6"
            strokeDasharray="1.5 3"
            opacity="0.18"
          />
          <line x1="50" y1="3" x2="50" y2="97" stroke="currentColor" strokeWidth="0.6" opacity="0.15" />
          <line x1="3" y1="50" x2="97" y2="50" stroke="currentColor" strokeWidth="0.6" opacity="0.15" />
        </g>
      ) : null}

      <polygon
        className="brand-mark-ring brand-mark-ring--secondary"
        points={HEPTAGON_SECONDARY_POINTS}
        stroke="currentColor"
        strokeWidth={secondaryStrokeWidth}
        strokeLinejoin="miter"
        strokeMiterlimit={4}
        opacity={isDisplay ? 0.56 : isNav ? 0.44 : 0.48}
        pathLength={isDisplay ? 100 : undefined}
      />

      <polygon
        className="brand-mark-ring brand-mark-ring--primary"
        points={HEPTAGON_PRIMARY_POINTS}
        stroke="currentColor"
        strokeWidth={outerStrokeWidth}
        strokeLinejoin="miter"
        strokeMiterlimit={4}
        pathLength={isDisplay ? 100 : undefined}
      />

      <path
        className="brand-mark-core brand-mark-core--vertical"
        d={CORE_HOURGLASS_VERTICAL_PATH}
        stroke="currentColor"
        strokeWidth={coreStrokeWidth}
        strokeLinejoin="miter"
        strokeMiterlimit={4}
        pathLength={isDisplay ? 100 : undefined}
      />

      <path
        className="brand-mark-core brand-mark-core--diagonal"
        d={CORE_HOURGLASS_DIAGONAL_PATH}
        stroke="currentColor"
        strokeWidth={coreStrokeWidth}
        strokeLinejoin="miter"
        strokeMiterlimit={4}
        pathLength={isDisplay ? 100 : undefined}
      />

      <circle
        className="brand-mark-pivot"
        cx="50"
        cy="50"
        r={isDisplay ? 2.2 : 2.5}
        fill="currentColor"
      />
    </svg>
  );
}
