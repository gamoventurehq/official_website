type ArrowIconProps = {
  direction?: "up-right" | "down-right";
  className?: string;
};

export function ArrowIcon({ direction = "up-right", className }: ArrowIconProps) {
  return (
    <svg
      className={className ? `icon-arrow ${className}` : "icon-arrow"}
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
      aria-hidden="true"
    >
      {direction === "down-right" ? (
        <path d="M3 3L11 11M11 5V11H5" />
      ) : (
        <path d="M3 11L11 3M5 3H11V9" />
      )}
    </svg>
  );
}
