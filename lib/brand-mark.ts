export type Point2D = readonly [x: number, y: number];

export const BRAND_MARK_VIEWBOX = "0 0 100 100";
export const BRAND_MARK_CENTER: Point2D = [50, 50];
export const BRAND_MARK_OUTER_RADIUS = 44;
export const BRAND_MARK_CORE_RADIUS = 25;
export const BRAND_MARK_SIDES = 7;
export const BRAND_MARK_ROTATION_DEG = 360 / (BRAND_MARK_SIDES * 2);

function roundCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

export function regularPolygonVertices(
  sides: number,
  radius: number,
  startAngleDeg: number,
  center: Point2D = BRAND_MARK_CENTER,
): readonly Point2D[] {
  const [cx, cy] = center;
  const vertices: Point2D[] = [];
  for (let i = 0; i < sides; i += 1) {
    const rad = ((startAngleDeg + (i * 360) / sides) * Math.PI) / 180;
    vertices.push([
      roundCoord(cx + radius * Math.cos(rad)),
      roundCoord(cy + radius * Math.sin(rad)),
    ]);
  }
  return vertices;
}

export function formatPolygonPoints(vertices: readonly Point2D[]): string {
  return vertices.map(([x, y]) => `${x},${y}`).join(" ");
}

/**
 * Primary upright regular 7-gon (apex at -90 deg).
 */
export const HEPTAGON_PRIMARY = regularPolygonVertices(
  BRAND_MARK_SIDES,
  BRAND_MARK_OUTER_RADIUS,
  -90,
);

/**
 * Counter-rotated regular 7-gon offset by exactly half a sector (25.7143 deg),
 * producing exact vertical reflection symmetry with HEPTAGON_PRIMARY.
 */
export const HEPTAGON_SECONDARY = regularPolygonVertices(
  BRAND_MARK_SIDES,
  BRAND_MARK_OUTER_RADIUS,
  -90 + BRAND_MARK_ROTATION_DEG,
);

export const HEPTAGON_PRIMARY_POINTS = formatPolygonPoints(HEPTAGON_PRIMARY);
export const HEPTAGON_SECONDARY_POINTS = formatPolygonPoints(HEPTAGON_SECONDARY);

const DIAG = roundCoord(BRAND_MARK_CORE_RADIUS * Math.SQRT1_2);
const [CX, CY] = BRAND_MARK_CENTER;

/**
 * Two Euclidean hourglasses (vertical and 45-degree rotated) whose 8 outer
 * vertices all lie on the exact r = 25 circumcircle centered at (50, 50).
 */
export const CORE_HOURGLASS_VERTICAL_PATH = [
  `M ${CX} ${CY} L ${roundCoord(CX - DIAG)} ${roundCoord(CY - DIAG)} L ${roundCoord(CX + DIAG)} ${roundCoord(CY - DIAG)} Z`,
  `M ${CX} ${CY} L ${roundCoord(CX - DIAG)} ${roundCoord(CY + DIAG)} L ${roundCoord(CX + DIAG)} ${roundCoord(CY + DIAG)} Z`,
].join(" ");

export const CORE_HOURGLASS_DIAGONAL_PATH = [
  `M ${CX} ${CY} L ${CX} ${CY - BRAND_MARK_CORE_RADIUS} L ${CX - BRAND_MARK_CORE_RADIUS} ${CY} Z`,
  `M ${CX} ${CY} L ${CX + BRAND_MARK_CORE_RADIUS} ${CY} L ${CX} ${CY + BRAND_MARK_CORE_RADIUS} Z`,
].join(" ");

export const CORE_DUAL_HOURGLASS_PATH = `${CORE_HOURGLASS_VERTICAL_PATH} ${CORE_HOURGLASS_DIAGONAL_PATH}`;
