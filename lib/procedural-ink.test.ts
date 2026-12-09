import assert from "node:assert/strict";
import test from "node:test";
import {
  buildEaseTextureData,
  buildGradientTextureData,
  buildPlaneMesh,
  COMPOSITE_FRAGMENT_SHADER,
  computeSignedDistanceField,
  DEFAULT_VOID_PRESET,
  EASE_TEXTURE_WIDTH,
  evaluateCubicBezier,
  GAMOVENTURE_ORANGE_GRADIENT,
  GRADIENT_TEXTURE_WIDTH,
  MESH_SEGMENTS,
  packVoidMaskRgba,
  STROKE_A_EASE,
  updateVoronoiSeedsInPlace,
  VORONOI_FRAGMENT_SHADER,
  VORONOI_SEEDS,
} from "./procedural-ink";

test("evaluateCubicBezier anchors endpoints and stays within [0, 1]", () => {
  assert.equal(evaluateCubicBezier(0, STROKE_A_EASE), 0);
  assert.equal(evaluateCubicBezier(1, STROKE_A_EASE), 1);
  const mid = evaluateCubicBezier(0.5, STROKE_A_EASE);
  assert.ok(mid > 0 && mid < 1, `expected midpoint in (0, 1), received ${mid}`);
});

test("buildEaseTextureData bakes monotonically rising RGBA texels", () => {
  const data = buildEaseTextureData(STROKE_A_EASE);
  assert.equal(data.length, EASE_TEXTURE_WIDTH * 4);
  assert.equal(data[3], 255);
  assert.ok(data[0] < data[(EASE_TEXTURE_WIDTH - 1) * 4]);
});

test("buildGradientTextureData bakes 2000x1 molten-ember obsidian stops without pastel glare", () => {
  const data = buildGradientTextureData(GAMOVENTURE_ORANGE_GRADIENT);
  assert.equal(data.length, GRADIENT_TEXTURE_WIDTH * 4);
  // Dark obsidian start (#0a0807)
  assert.ok(data[0] <= 14 && data[1] <= 12 && data[2] <= 12);
  // Vibrant molten ember peak (#ffa16a) — glowing coral-orange without pale-peach #ffd7b4 glare
  const last = (GRADIENT_TEXTURE_WIDTH - 1) * 4;
  assert.ok(data[last] >= 245);
  assert.ok(data[last + 1] >= 145 && data[last + 1] <= 175);
  assert.ok(data[last + 2] >= 90 && data[last + 2] <= 125);
  assert.equal(data[last + 3], 255);
});

test("buildPlaneMesh creates a 32x32 subdivided grid", () => {
  const mesh = buildPlaneMesh(MESH_SEGMENTS);
  const expectedVertices = (MESH_SEGMENTS + 1) * (MESH_SEGMENTS + 1);
  assert.equal(mesh.positions.length, expectedVertices * 2);
  assert.equal(mesh.uvs.length, expectedVertices * 2);
  assert.equal(mesh.indices.length, MESH_SEGMENTS * MESH_SEGMENTS * 6);
});

test("updateVoronoiSeedsInPlace drifts seed coordinates smoothly over time", () => {
  const first = new Float32Array(VORONOI_SEEDS.length * 2);
  const second = new Float32Array(VORONOI_SEEDS.length * 2);
  updateVoronoiSeedsInPlace(first, VORONOI_SEEDS, 0);
  updateVoronoiSeedsInPlace(second, VORONOI_SEEDS, 4.5);
  assert.notDeepEqual([...first], [...second]);
});

test("voronoi cursor lens avoids origin normalize discontinuity and dark cutout", () => {
  assert.equal(VORONOI_FRAGMENT_SHADER.includes("normalize(fromPointer"), false);
  assert.equal(VORONOI_FRAGMENT_SHADER.includes("voronoiLevel *="), false);
  assert.equal(VORONOI_FRAGMENT_SHADER.includes("uPointerVel"), true);
  assert.equal(COMPOSITE_FRAGMENT_SHADER.includes("corridorCalm"), true);
  assert.equal(COMPOSITE_FRAGMENT_SHADER.includes("uVoidMask"), true);
  assert.equal(COMPOSITE_FRAGMENT_SHADER.includes("uVoidStrength"), true);
  assert.equal(COMPOSITE_FRAGMENT_SHADER.includes("uVoidScrollY"), true);
  assert.equal(COMPOSITE_FRAGMENT_SHADER.includes("flowedDist"), true);
  assert.equal(COMPOSITE_FRAGMENT_SHADER.includes("vVoidWarp"), true);
  assert.equal(COMPOSITE_FRAGMENT_SHADER.includes("uPointer"), true);
  assert.equal(COMPOSITE_FRAGMENT_SHADER.includes("voidCut"), false);
  assert.ok(DEFAULT_VOID_PRESET.orangeFloor >= 0.4);
});

test("computeSignedDistanceField returns negative inside, positive outside, and Euclidean distances", () => {
  const width = 15;
  const height = 15;
  const alpha = new Float32Array(width * height);
  for (let y = 5; y <= 9; y += 1) {
    for (let x = 5; x <= 9; x += 1) {
      alpha[y * width + x] = 1;
    }
  }

  const sdf = computeSignedDistanceField(alpha, width, height);
  assert.equal(sdf.length, width * height);
  // Center of 5x5 square (7,7) is 3px from outside pixel (4,7) -> negative
  assert.ok(sdf[7 * width + 7] < -2.5);
  // Outside pixel (2,7) is 3px from inside pixel (5,7) -> positive
  assert.ok(sdf[7 * width + 2] > 2.5);
  // Symmetric horizontally and vertically
  assert.ok(Math.abs(sdf[7 * width + 2] - sdf[7 * width + 12]) < 1e-5);
  assert.ok(Math.abs(sdf[2 * width + 7] - sdf[12 * width + 7]) < 1e-5);
});

test("packVoidMaskRgba encodes normalized SDF in R and crisp glyph alpha in G", () => {
  const width = 15;
  const height = 15;
  const alpha = new Float32Array(width * height);
  for (let y = 5; y <= 9; y += 1) {
    for (let x = 5; x <= 9; x += 1) {
      alpha[y * width + x] = 1;
    }
  }

  const rgba = packVoidMaskRgba(alpha, width, height, 6);
  assert.equal(rgba.length, width * height * 4);

  const centerOffset = (7 * width + 7) * 4;
  assert.ok(rgba[centerOffset] < 100, "expected inside SDF below 0.5 (128)");
  assert.equal(rgba[centerOffset + 1], 255);
  assert.equal(rgba[centerOffset + 3], 255);

  const outsideOffset = (7 * width + 1) * 4;
  assert.ok(rgba[outsideOffset] > 180, "expected outside SDF above 0.5 (128)");
  assert.equal(rgba[outsideOffset + 1], 0);
  assert.ok(DEFAULT_VOID_PRESET.orangeFloor > 0.3 && DEFAULT_VOID_PRESET.edgeFlowAmp > 0.2);
});
