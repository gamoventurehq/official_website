import assert from "node:assert/strict";
import test from "node:test";
import {
  BRAND_MARK_CENTER,
  BRAND_MARK_CORE_RADIUS,
  BRAND_MARK_OUTER_RADIUS,
  BRAND_MARK_ROTATION_DEG,
  BRAND_MARK_SIDES,
  CORE_DUAL_HOURGLASS_PATH,
  HEPTAGON_PRIMARY,
  HEPTAGON_SECONDARY,
} from "./brand-mark";

test("primary and secondary heptagons share exact circumradius and half-sector symmetry", () => {
  assert.equal(HEPTAGON_PRIMARY.length, BRAND_MARK_SIDES);
  assert.equal(HEPTAGON_SECONDARY.length, BRAND_MARK_SIDES);
  assert.ok(Math.abs(BRAND_MARK_ROTATION_DEG - 360 / 14) < 1e-9);

  const [cx, cy] = BRAND_MARK_CENTER;
  for (const [x, y] of [...HEPTAGON_PRIMARY, ...HEPTAGON_SECONDARY]) {
    const dist = Math.hypot(x - cx, y - cy);
    assert.ok(
      Math.abs(dist - BRAND_MARK_OUTER_RADIUS) < 0.02,
      `Expected vertex (${x}, ${y}) at radius ${BRAND_MARK_OUTER_RADIUS}, got ${dist}`,
    );
  }

  // Top apex of primary heptagon mirrors bottom apex of secondary heptagon exactly.
  assert.deepEqual(HEPTAGON_PRIMARY[0], [50, 6]);
  assert.deepEqual(HEPTAGON_SECONDARY[3], [50, 94]);
});

test("inner Euclidean dual-hourglass vertices lie on the exact r = 25 circumcircle", () => {
  const [cx, cy] = BRAND_MARK_CENTER;
  const matches = [...CORE_DUAL_HOURGLASS_PATH.matchAll(/[ML]\s+([\d.]+)\s+([\d.]+)/g)];
  assert.equal(matches.length, 12);

  for (const [, rawX, rawY] of matches) {
    const x = Number(rawX);
    const y = Number(rawY);
    const dist = Math.hypot(x - cx, y - cy);
    const isCenter = dist < 1e-6;
    const isOnCircumcircle = Math.abs(dist - BRAND_MARK_CORE_RADIUS) < 0.02;
    assert.ok(
      isCenter || isOnCircumcircle,
      `Expected hourglass vertex (${x}, ${y}) at center or r=${BRAND_MARK_CORE_RADIUS}, got ${dist}`,
    );
  }
});
