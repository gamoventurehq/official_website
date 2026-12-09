export type GradientStop = {
  readonly offset: number;
  readonly hex: string;
};

export type CubicBezier = readonly [number, number, number, number];

export type VoronoiSeedConfig = {
  readonly baseX: number;
  readonly baseY: number;
  readonly ampX: number;
  readonly ampY: number;
  readonly freqX: number;
  readonly freqY: number;
  readonly phaseX: number;
  readonly phaseY: number;
};

export const GRADIENT_TEXTURE_WIDTH = 2000;
export const EASE_TEXTURE_WIDTH = 256;
export const MESH_SEGMENTS = 32;
export const VORONOI_RESOLUTION_SCALE = 0.25;

/**
 * Gamoventure molten-ember obsidian palette for the 1D gradient map.
 * Preserves vibrant coral-orange engraving and stippled grain while trimming the harsh
 * pale-peach glare ceiling (#ffb36b/#ffd7b4) so particles stay rich and luminous.
 */
export const GAMOVENTURE_ORANGE_GRADIENT: readonly GradientStop[] = [
  { offset: 0.0, hex: "#0a0807" },
  { offset: 0.25, hex: "#140a06" },
  { offset: 0.44, hex: "#63200a" },
  { offset: 0.6, hex: "#a83c13" },
  { offset: 0.76, hex: "#e05b2b" },
  { offset: 0.88, hex: "#f4723e" },
  { offset: 0.96, hex: "#ff8852" },
  { offset: 1.0, hex: "#ffa16a" },
];

/**
 * Eight Voronoi seeds: most placed outside [0, 1] so only broad sweeping
 * cell borders cross the viewport, with slow sine-wave drift on active seeds.
 */
export const VORONOI_SEEDS: readonly VoronoiSeedConfig[] = [
  { baseX: 0.44, baseY: 0.48, ampX: 0.07, ampY: 0.06, freqX: 0.16, freqY: 0.13, phaseX: 0.4, phaseY: 1.1 },
  { baseX: -0.36, baseY: 0.16, ampX: 0.1, ampY: 0.08, freqX: 0.14, freqY: 0.19, phaseX: 2.1, phaseY: 0.6 },
  { baseX: 1.38, baseY: 0.2, ampX: 0.1, ampY: 0.08, freqX: 0.16, freqY: 0.12, phaseX: 4.0, phaseY: 2.8 },
  { baseX: -0.3, baseY: 1.02, ampX: 0.09, ampY: 0.1, freqX: 0.13, freqY: 0.17, phaseX: 1.3, phaseY: 3.7 },
  { baseX: 1.32, baseY: 0.96, ampX: 0.11, ampY: 0.08, freqX: 0.18, freqY: 0.15, phaseX: 5.1, phaseY: 1.9 },
  { baseX: 0.48, baseY: -0.44, ampX: 0.09, ampY: 0.05, freqX: 0.11, freqY: 0.14, phaseX: 3.2, phaseY: 4.5 },
  { baseX: 0.54, baseY: 1.44, ampX: 0.1, ampY: 0.06, freqX: 0.15, freqY: 0.11, phaseX: 0.9, phaseY: 5.4 },
  { baseX: 1.04, baseY: 0.52, ampX: 0.08, ampY: 0.09, freqX: 0.2, freqY: 0.15, phaseX: 2.7, phaseY: 0.2 },
];

export const STROKE_A_EASE: CubicBezier = [0.22, 0.0, 0.34, 1.0];
export const STROKE_B_EASE: CubicBezier = [0.42, 0.0, 0.2, 1.0];

export type VoidStagePreset = {
  readonly orangeFloor: number;
  readonly edgeFlowAmp: number;
  readonly spreadRatio: number;
  readonly centerYDesktop: number;
  readonly centerYMobile: number;
};

/**
 * Canonical uniform preset for negative-space carved status pages (404 / 500)
 * rendered directly inside the flowing Propagande procedural organic ink shader.
 * The whole viewport stays blanketed in flowing molten orange engraving and stippled
 * grain while the true Euclidean SDF of 404/500 carves the dark void and lets drifting
 * Voronoi lobes, vertex Simplex noise, and pointer wake break organically across its edges.
 */
export const DEFAULT_VOID_PRESET: VoidStagePreset = {
  orangeFloor: 0.46,
  edgeFlowAmp: 0.34,
  spreadRatio: 0.14,
  centerYDesktop: 0.44,
  centerYMobile: 0.36,
};

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function parseHexColor(hex: string): readonly [number, number, number] {
  const clean = hex.startsWith("#") ? hex.slice(1) : hex;
  if (clean.length !== 6) {
    throw new Error(`Expected 6-digit hex color, received "${hex}"`);
  }
  const value = Number.parseInt(clean, 16);
  if (Number.isNaN(value)) {
    throw new Error(`Invalid hex color "${hex}"`);
  }
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function sampleCubicBezier1D(t: number, p1: number, p2: number): number {
  const inv = 1 - t;
  return 3 * inv * inv * t * p1 + 3 * inv * t * t * p2 + t * t * t;
}

function sampleCubicBezierSlope(t: number, p1: number, p2: number): number {
  const inv = 1 - t;
  return 3 * inv * inv * p1 + 6 * inv * t * (p2 - p1) + 3 * t * t * (1 - p2);
}

/**
 * Solves y(x) for a cubic Bezier easing curve defined by control points (x1, y1, x2, y2).
 */
export function evaluateCubicBezier(x: number, curve: CubicBezier): number {
  const [x1, y1, x2, y2] = curve;
  const target = clamp01(x);
  if (target <= 0) return 0;
  if (target >= 1) return 1;

  let t = target;
  for (let i = 0; i < 6; i += 1) {
    const currentX = sampleCubicBezier1D(t, x1, x2) - target;
    const slope = sampleCubicBezierSlope(t, x1, x2);
    if (Math.abs(slope) < 1e-5) break;
    t = clamp01(t - currentX / slope);
  }
  return clamp01(sampleCubicBezier1D(t, y1, y2));
}

/**
 * Bakes a cubic Bezier easing curve into a 1D RGBA byte array sampled at texel centers.
 */
export function buildEaseTextureData(curve: CubicBezier, width = EASE_TEXTURE_WIDTH): Uint8Array {
  const data = new Uint8Array(width * 4);
  for (let i = 0; i < width; i += 1) {
    const u = (i + 0.5) / width;
    const eased = Math.round(evaluateCubicBezier(u, curve) * 255);
    const offset = i * 4;
    data[offset] = eased;
    data[offset + 1] = eased;
    data[offset + 2] = eased;
    data[offset + 3] = 255;
  }
  return data;
}

/**
 * Bakes color stops into a 1D RGBA gradient lookup table (2000x1 by default).
 */
export function buildGradientTextureData(
  stops: readonly GradientStop[],
  width = GRADIENT_TEXTURE_WIDTH,
): Uint8Array {
  if (stops.length < 2) {
    throw new Error("Gradient requires at least two stops");
  }
  const parsed = stops.map((stop) => ({
    offset: clamp01(stop.offset),
    rgb: parseHexColor(stop.hex),
  }));
  const data = new Uint8Array(width * 4);

  for (let i = 0; i < width; i += 1) {
    const t = (i + 0.5) / width;
    let left = parsed[0];
    let right = parsed[parsed.length - 1];

    for (let s = 0; s < parsed.length - 1; s += 1) {
      const current = parsed[s];
      const next = parsed[s + 1];
      if (t >= current.offset && t <= next.offset) {
        left = current;
        right = next;
        break;
      }
    }

    const span = right.offset - left.offset;
    const localT = span > 1e-6 ? clamp01((t - left.offset) / span) : 0;
    const offset = i * 4;
    data[offset] = Math.round(left.rgb[0] + (right.rgb[0] - left.rgb[0]) * localT);
    data[offset + 1] = Math.round(left.rgb[1] + (right.rgb[1] - left.rgb[1]) * localT);
    data[offset + 2] = Math.round(left.rgb[2] + (right.rgb[2] - left.rgb[2]) * localT);
    data[offset + 3] = 255;
  }

  return data;
}

/**
 * Updates Voronoi seed coordinates in place for the current animation time (seconds).
 */
export function updateVoronoiSeedsInPlace(
  target: Float32Array,
  seeds: readonly VoronoiSeedConfig[],
  timeSeconds: number,
): void {
  for (let i = 0; i < seeds.length; i += 1) {
    const seed = seeds[i];
    const index = i * 2;
    target[index] = seed.baseX + Math.sin(timeSeconds * seed.freqX + seed.phaseX) * seed.ampX;
    target[index + 1] = seed.baseY + Math.sin(timeSeconds * seed.freqY + seed.phaseY) * seed.ampY;
  }
}

/**
 * Builds a subdivided 2D plane mesh (32x32 segments = 1,089 vertices) for vertex-stage noise.
 */
export function buildPlaneMesh(segments = MESH_SEGMENTS): {
  positions: Float32Array;
  uvs: Float32Array;
  indices: Uint16Array;
} {
  const stride = segments + 1;
  const vertexCount = stride * stride;
  const positions = new Float32Array(vertexCount * 2);
  const uvs = new Float32Array(vertexCount * 2);
  const indices = new Uint16Array(segments * segments * 6);

  let vIdx = 0;
  for (let y = 0; y <= segments; y += 1) {
    const v = y / segments;
    for (let x = 0; x <= segments; x += 1) {
      const u = x / segments;
      positions[vIdx] = u * 2 - 1;
      positions[vIdx + 1] = v * 2 - 1;
      uvs[vIdx] = u;
      uvs[vIdx + 1] = v;
      vIdx += 2;
    }
  }

  let iIdx = 0;
  for (let y = 0; y < segments; y += 1) {
    for (let x = 0; x < segments; x += 1) {
      const topLeft = y * stride + x;
      const topRight = topLeft + 1;
      const bottomLeft = topLeft + stride;
      const bottomRight = bottomLeft + 1;

      indices[iIdx++] = topLeft;
      indices[iIdx++] = bottomLeft;
      indices[iIdx++] = topRight;
      indices[iIdx++] = topRight;
      indices[iIdx++] = bottomLeft;
      indices[iIdx++] = bottomRight;
    }
  }

  return { positions, uvs, indices };
}

const INF_DIST = 1e12;

function edt1d(
  f: Float32Array,
  n: number,
  v: Int32Array,
  z: Float32Array,
  out: Float32Array,
): void {
  let k = 0;
  v[0] = 0;
  z[0] = -INF_DIST;
  z[1] = INF_DIST;

  for (let q = 1; q < n; q += 1) {
    let s = 0;
    while (k >= 0) {
      const vk = v[k];
      s = ((f[q] + q * q) - (f[vk] + vk * vk)) / (2 * q - 2 * vk);
      if (s <= z[k]) k -= 1;
      else break;
    }
    k += 1;
    v[k] = q;
    z[k] = s;
    z[k + 1] = INF_DIST;
  }

  k = 0;
  for (let q = 0; q < n; q += 1) {
    while (z[k + 1] < q) k += 1;
    const dx = q - v[k];
    out[q] = dx * dx + f[v[k]];
  }
}

function edt2d(binaryMask: Uint8Array, width: number, height: number, targetValue: number): Float32Array {
  const total = width * height;
  const grid = new Float32Array(total);
  for (let i = 0; i < total; i += 1) {
    grid[i] = binaryMask[i] === targetValue ? 0 : INF_DIST;
  }

  const maxDim = Math.max(width, height);
  const f = new Float32Array(maxDim);
  const out = new Float32Array(maxDim);
  const v = new Int32Array(maxDim);
  const z = new Float32Array(maxDim + 1);

  // Transform along columns
  for (let x = 0; x < width; x += 1) {
    for (let y = 0; y < height; y += 1) {
      f[y] = grid[y * width + x];
    }
    edt1d(f, height, v, z, out);
    for (let y = 0; y < height; y += 1) {
      grid[y * width + x] = out[y];
    }
  }

  // Transform along rows
  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    for (let x = 0; x < width; x += 1) {
      f[x] = grid[row + x];
    }
    edt1d(f, width, v, z, out);
    for (let x = 0; x < width; x += 1) {
      grid[row + x] = Math.sqrt(Math.max(0, out[x]));
    }
  }

  return grid;
}

/**
 * Computes an exact O(W * H) Euclidean Signed Distance Field in pixels from a
 * normalized [0, 1] glyph alpha mask:
 * - negative values lie inside the carved numeral void
 * - 0 sits on the geometric contour
 * - positive values extend outward into the molten orange field
 */
export function computeSignedDistanceField(
  alphaMask: Float32Array,
  width: number,
  height: number,
): Float32Array {
  const total = width * height;
  if (total <= 0) return new Float32Array(0);

  const binary = new Uint8Array(total);
  for (let i = 0; i < total; i += 1) {
    binary[i] = alphaMask[i] >= 0.5 ? 1 : 0;
  }

  const distToInside = edt2d(binary, width, height, 1);
  const distToOutside = edt2d(binary, width, height, 0);
  const signed = new Float32Array(total);
  for (let i = 0; i < total; i += 1) {
    signed[i] = distToInside[i] - distToOutside[i];
  }
  return signed;
}

/**
 * Packs a true Euclidean Signed Distance Field into a 2D RGBA Uint8Array for gl.texImage2D:
 * - R: normalized signed distance in [0, 1] (0.5 = glyph contour, <0.5 = dark void, >0.5 = orange field)
 * - G: crisp anti-aliased glyph alpha
 */
export function packVoidMaskRgba(
  alphaMask: Float32Array,
  width: number,
  height: number,
  spreadPx = 48,
): Uint8Array {
  const total = width * height;
  const sdf = computeSignedDistanceField(alphaMask, width, height);
  const safeSpread = Math.max(4, spreadPx);
  const rgba = new Uint8Array(total * 4);
  for (let i = 0; i < total; i += 1) {
    const offset = i * 4;
    const normalizedSdf = clamp01(0.5 + (sdf[i] / safeSpread) * 0.5);
    rgba[offset] = Math.round(normalizedSdf * 255);
    rgba[offset + 1] = Math.round(clamp01(alphaMask[i]) * 255);
    rgba[offset + 2] = 0;
    rgba[offset + 3] = 255;
  }
  return rgba;
}

const SIMPLEX_3D_GLSL = `
vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

export const VORONOI_VERTEX_SHADER = `
precision highp float;

attribute vec2 aPosition;
attribute vec2 aUv;

uniform float uTime;
uniform float uScrollOffset;

varying vec2 vUv;
varying vec2 vWarp;

${SIMPLEX_3D_GLSL}

void main() {
  vUv = aUv;
  // Evaluate broad displacement noise once per vertex on the 32x32 grid, drifting gently with scroll.
  vec2 scrolledUv = aUv + vec2(0.0, uScrollOffset * 0.35);
  vec3 warpCoord = vec3(scrolledUv * 2.0, uTime * 0.1);
  vWarp = vec2(
    snoise(warpCoord),
    snoise(warpCoord + vec3(31.7, 17.3, 11.1))
  );
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const VORONOI_FRAGMENT_SHADER = `
precision highp float;

#define SEED_COUNT 8

uniform vec2 uSeeds[SEED_COUNT];
uniform float uAspect;
uniform float uWarpStrength;
uniform float uLineBand;
uniform vec2 uPointer;
uniform vec2 uPointerVel;
uniform float uPointerStrength;

varying vec2 vUv;
varying vec2 vWarp;

float voronoiEdges(vec2 uv) {
  vec2 aspectScale = uAspect >= 1.0 ? vec2(uAspect, 1.0) : vec2(1.0, 1.0 / uAspect);
  vec2 p = (uv - 0.5) * aspectScale;

  int closestIndex = 0;
  vec2 closestVec = vec2(0.0);
  float closestDistSq = 1e6;

  for (int i = 0; i < SEED_COUNT; i++) {
    vec2 diff = (uSeeds[i] - 0.5) * aspectScale - p;
    float d2 = dot(diff, diff);
    if (d2 < closestDistSq) {
      closestDistSq = d2;
      closestVec = diff;
      closestIndex = i;
    }
  }

  float minEdgeDist = 1e6;
  for (int i = 0; i < SEED_COUNT; i++) {
    if (i == closestIndex) continue;
    vec2 diff = (uSeeds[i] - 0.5) * aspectScale - p;
    vec2 delta = diff - closestVec;
    float deltaLen = length(delta);
    if (deltaLen > 1e-4) {
      float edgeDist = dot(0.5 * (closestVec + diff), delta / deltaLen);
      minEdgeDist = min(minEdgeDist, edgeDist);
    }
  }

  return max(minEdgeDist, 0.0);
}

void main() {
  vec2 aspectScale = uAspect >= 1.0 ? vec2(uAspect, 1.0) : vec2(1.0, 1.0 / uAspect);
  vec2 fromPointer = (vUv - uPointer) * aspectScale;
  float pointerDistSq = dot(fromPointer, fromPointer);

  // Smooth C-infinity radial lens (zero at distance 0, Jacobian > 0 everywhere) plus gentle fluid wake.
  float lensEnvelope = exp(-pointerDistSq * 3.8) * uPointerStrength;
  vec2 lensOffset = (fromPointer * (0.26 * lensEnvelope)) / aspectScale;
  vec2 wakeOffset = uPointerVel * (0.22 * exp(-pointerDistSq * 4.5) * uPointerStrength);

  vec2 warpedUv = vUv + vWarp * uWarpStrength - lensOffset - wakeOffset;
  float edgeDist = voronoiEdges(warpedUv);
  // Keep cell interiors deep obsidian and lift sweeping cell borders into glowing orange ridges.
  float rawLevel = 1.0 - smoothstep(0.0, uLineBand, edgeDist);
  float voronoiLevel = pow(rawLevel, 1.35);
  gl_FragColor = vec4(voronoiLevel, voronoiLevel, voronoiLevel, 1.0);
}
`;

export const COMPOSITE_VERTEX_SHADER = `
precision highp float;

attribute vec2 aPosition;
attribute vec2 aUv;

uniform float uTime;

varying vec2 vUv;
varying float vInkMask;
varying float vGrainMask;
varying vec2 vVoidWarp;

${SIMPLEX_3D_GLSL}

float remapClamp(float value, float inMin, float inMax, float outMin, float outMax) {
  float t = clamp((value - inMin) / (inMax - inMin), 0.0, 1.0);
  return mix(outMin, outMax, t);
}

float easeInOut5(float x) {
  return x < 0.5
    ? 16.0 * x * x * x * x * x
    : 1.0 - pow(-2.0 * x + 2.0, 5.0) * 0.5;
}

void main() {
  vUv = aUv;

  // Two unrelated low-frequency vertex-stage noises separate hatching and grain territories.
  float rawInk = snoise(vec3(aUv * 1.8, uTime * 0.06));
  float rawGrain = snoise(vec3(aUv * 0.8 + vec2(253.0, -290.0), uTime * 0.1));

  vInkMask = remapClamp(rawInk, -0.6, 2.0, 0.0, 1.0);
  vGrainMask = easeInOut5(remapClamp(rawGrain, -0.6, 0.4, 0.2, 1.0));

  // Vertex-stage organic flow warp breaks the carved 404/500 SDF edges fluidly in sync with the ink.
  vec3 voidWarpCoord = vec3(aUv * 2.8 + vec2(41.3, -19.7), uTime * 0.16);
  vVoidWarp = vec2(
    snoise(voidWarpCoord),
    snoise(voidWarpCoord + vec3(13.9, 27.1, 7.3))
  );

  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const COMPOSITE_FRAGMENT_SHADER = `
precision highp float;

uniform sampler2D uVoronoiTex;
uniform sampler2D uEaseA;
uniform sampler2D uEaseB;
uniform sampler2D uGradientMap;
uniform sampler2D uVoidMask;

uniform vec2 uResolution;
uniform float uStrokeWidth;
uniform float uSlant;
uniform float uNoiseAmp;
uniform float uSeed;
uniform float uInkGain;
uniform float uStrokeGrain;
uniform float uEdge;
uniform float uGrainGain;
uniform float uCalmFactor;
uniform float uVoidStrength;
uniform float uFieldLift;
uniform float uVoidRimBoost;
uniform float uVoidScrollY;
uniform vec2 uPointer;
uniform vec2 uPointerVel;
uniform float uPointerStrength;

varying vec2 vUv;
varying float vInkMask;
varying float vGrainMask;
varying vec2 vVoidWarp;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float pattern(float coord, sampler2D easeTex) {
  float saw = mod(coord, uStrokeWidth) / uStrokeWidth;
  return texture2D(easeTex, vec2(saw, 0.5)).r;
}

void main() {
  float voronoiLevel = texture2D(uVoronoiTex, vUv).r;
  vec2 px = gl_FragCoord.xy;

  // Multiplicative per-pixel white noise keeps 0 grooves solid while fracturing ridges.
  float hash = hash12(floor(px) + uSeed);

  // Optional negative-space carved SDF void (404 / 500):
  // The whole viewport stays blanketed in flowing molten orange engraving and stippled grain,
  // while drifting Voronoi lobes, vertex Simplex warp, and cursor lens wake flow directly
  // through and break the edges of 404/500 into the dark void.
  float voidStrength = clamp(uVoidStrength, 0.0, 1.0);
  float fieldLevel = voronoiLevel;
  float voidInteriorMask = 0.0;

  if (voidStrength > 0.001) {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 aspectScale = aspect >= 1.0 ? vec2(aspect, 1.0) : vec2(1.0, 1.0 / aspect);
    vec2 fromPointer = (vUv - uPointer) * aspectScale;
    float pointerDistSq = dot(fromPointer, fromPointer);
    float pointerLens = exp(-pointerDistSq * 5.2) * uPointerStrength;
    vec2 pointerPush = (fromPointer * (0.042 * pointerLens)) / aspectScale;
    vec2 pointerWake = uPointerVel * (0.048 * exp(-pointerDistSq * 5.5) * uPointerStrength);

    float voidY = (1.0 - vUv.y) + uVoidScrollY;
    vec2 sdfUv = vec2(vUv.x, voidY)
      + vVoidWarp * vec2(0.009, 0.011)
      + vec2(-pointerPush.x - pointerWake.x, pointerPush.y + pointerWake.y);

    float signedDist = 1.0;
    if (sdfUv.x >= 0.0 && sdfUv.x <= 1.0 && sdfUv.y >= 0.0 && sdfUv.y <= 1.0) {
      float sdfSample = texture2D(uVoidMask, sdfUv).r;
      signedDist = (sdfSample - 0.5) * 2.0;
    }

    // Drifting Voronoi rivers & slow ink territory push orange tongues into the 404 edges,
    // breaking straight contours organically while preserving the dark core of each numeral.
    float edgeFlow = (voronoiLevel - 0.42) * uVoidRimBoost
      + (vInkMask - 0.35) * 0.18
      + pointerLens * 0.14;
    float flowedDist = signedDist + edgeFlow;

    // Smooth transition band feeds directly into Bezier cross-hatching + pixel-dithered grain!
    float voidOpen = smoothstep(-0.26, 0.28, flowedDist);
    float flowingOrange = mix(uFieldLift, 0.94, 0.30 + 0.70 * voronoiLevel);
    float voidField = flowingOrange * voidOpen;

    fieldLevel = mix(voronoiLevel, voidField, voidStrength);
    voidInteriorMask = (1.0 - smoothstep(-0.34, -0.02, flowedDist + (hash - 0.5) * 0.1)) * voidStrength;
  }

  // Synthetic engraving: slanted straight hatching multiplied by curved hatching.
  float strokeA = pattern(px.x + px.y * uSlant, uEaseA);
  float curveBase = (vUv.y - 0.9) * length(uResolution) * 0.5;
  float strokeB = pattern(curveBase * (vUv.x + 1.2), uEaseB);
  float strokes = strokeA * strokeB;

  float whiteNoise = hash * uNoiseAmp;
  float strokeNoise = strokes * whiteNoise;

  // Tone to engraved ink strokes.
  float inkDepth = clamp(fieldLevel + vInkMask * uInkGain, 0.0, 0.85) - hash * uStrokeGrain;
  float ink = smoothstep(strokeNoise, strokeNoise + uEdge, inkDepth);

  // Pure stippled grain layer and per-pixel dithered handoff.
  float lifted = mix(0.1, 1.0, clamp(fieldLevel + mix(uGrainGain, 0.0, vGrainMask), 0.0, 1.0));
  float grainFactor = mix(0.8, 1.8, hash);
  float grainyLevel = lifted * grainFactor;
  float grain = clamp((smoothstep(0.12, 1.0, grainyLevel) + hash * 0.2) / 1.2, 0.0, 1.0);

  float value = mix(ink, grain, clamp(grainyLevel, 0.0, 1.0));
  // Keep the opening hero and carved-void stages vibrant in molten coral-orange; as the
  // visitor scrolls into reading chapters, calm the center reading corridor into roasted
  // espresso-ember while letting luminous coral ridges breathe cleanly along the margins.
  float calm = clamp(uCalmFactor, 0.0, 1.0);
  float edgeDist = abs(vUv.x - 0.5) * 2.0;
  float corridorCalm = smoothstep(1.0, 0.66, edgeDist);
  float crestKeep = smoothstep(0.62, 0.96, value);
  float marginGain = mix(mix(1.0, 0.52, calm), mix(1.0, 0.62, calm), crestKeep);
  float centerGain = mix(1.0, 0.42, calm);
  value *= mix(marginGain, centerGain, corridorCalm);

  // Settle the deep core of 404/500 cleanly into pure dark void (#0A0807) while leaving
  // the outer breaking edge completely driven by cross-hatching and stippled grain.
  if (voidInteriorMask > 0.001) {
    value *= 1.0 - voidInteriorMask;
  }

  vec3 color = texture2D(uGradientMap, vec2(clamp(value, 0.0, 1.0), 0.5)).rgb;

  gl_FragColor = vec4(color, 1.0);
}
`;
