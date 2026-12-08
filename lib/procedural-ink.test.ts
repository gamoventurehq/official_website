import assert from "node:assert/strict";
import test from "node:test";
import {
  buildEaseTextureData,
  buildGradientTextureData,
  buildPlaneMesh,
  EASE_TEXTURE_WIDTH,
  evaluateCubicBezier,
  GAMOVENTURE_ORANGE_GRADIENT,
  GRADIENT_TEXTURE_WIDTH,
  MESH_SEGMENTS,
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

test("buildGradientTextureData bakes 2000x1 orange-obsidian stops accurately", () => {
  const data = buildGradientTextureData(GAMOVENTURE_ORANGE_GRADIENT);
  assert.equal(data.length, GRADIENT_TEXTURE_WIDTH * 4);
  // Dark obsidian start (#0b0908)
  assert.ok(data[0] <= 14 && data[1] <= 12 && data[2] <= 12);
  // Warm apricot-cream highlight end (#f5ccb4)
  const last = (GRADIENT_TEXTURE_WIDTH - 1) * 4;
  assert.ok(data[last] >= 240 && data[last + 1] >= 195 && data[last + 2] >= 170);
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
});
