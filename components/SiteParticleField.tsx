"use client";

import { useLayoutEffect, useRef } from "react";
import {
  buildEaseTextureData,
  buildGradientTextureData,
  buildPlaneMesh,
  COMPOSITE_FRAGMENT_SHADER,
  COMPOSITE_VERTEX_SHADER,
  DEFAULT_VOID_PRESET,
  EASE_TEXTURE_WIDTH,
  GAMOVENTURE_ORANGE_GRADIENT,
  GRADIENT_TEXTURE_WIDTH,
  MESH_SEGMENTS,
  packVoidMaskRgba,
  STROKE_A_EASE,
  STROKE_B_EASE,
  updateVoronoiSeedsInPlace,
  VORONOI_FRAGMENT_SHADER,
  VORONOI_RESOLUTION_SCALE,
  VORONOI_SEEDS,
  VORONOI_VERTEX_SHADER,
} from "@/lib/procedural-ink";
import {
  getBackdropRouteState,
  subscribeBackdropRouteState,
} from "./SiteBackdropRouteSync";

type CachedVoidMask = {
  data: Uint8Array;
  width: number;
  height: number;
};

// Bilinearly interpolated Euclidean SDFs are mathematically smooth at 280px max dimension
// (~49k pixels vs 784k at 1120px = 16x less CPU work with identical visual contours).
const VOID_MASK_MAX_DIM = 280;
const VOID_MASK_CACHE_LIMIT = 8;
const voidMaskCache = new Map<string, CachedVoidMask>();

// Cache static CPU LUT/mesh buffers once per browser session.
let cachedPlaneMesh: ReturnType<typeof buildPlaneMesh> | null = null;
let cachedEaseA: Uint8Array | null = null;
let cachedEaseB: Uint8Array | null = null;
let cachedGradient: Uint8Array | null = null;

function getStaticBuffers() {
  if (!cachedPlaneMesh) cachedPlaneMesh = buildPlaneMesh(MESH_SEGMENTS);
  if (!cachedEaseA) cachedEaseA = buildEaseTextureData(STROKE_A_EASE);
  if (!cachedEaseB) cachedEaseB = buildEaseTextureData(STROKE_B_EASE);
  if (!cachedGradient) cachedGradient = buildGradientTextureData(GAMOVENTURE_ORANGE_GRADIENT);
  return {
    mesh: cachedPlaneMesh,
    easeA: cachedEaseA,
    easeB: cachedEaseB,
    gradient: cachedGradient,
  };
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string,
): WebGLProgram | null {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) {
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function create1DTexture(gl: WebGLRenderingContext, data: Uint8Array, width: number): WebGLTexture | null {
  const texture = gl.createTexture();
  if (!texture) return null;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  return texture;
}

function createRenderTargetTexture(gl: WebGLRenderingContext, width: number, height: number): WebGLTexture | null {
  const texture = gl.createTexture();
  if (!texture) return null;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  return texture;
}

function create2DTexture(
  gl: WebGLRenderingContext,
  data: Uint8Array,
  width: number,
  height: number,
): WebGLTexture | null {
  const texture = gl.createTexture();
  if (!texture) return null;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  return texture;
}

function buildVoidMaskPixels(
  text: string,
  cssWidth: number,
  cssHeight: number,
): { mask: CachedVoidMask; key: string } | null {
  const rootStyle = window.getComputedStyle(document.documentElement);
  const displayFont =
    rootStyle.getPropertyValue("--font-space-grotesk").trim() ||
    '"Space Grotesk", -apple-system, BlinkMacSystemFont, sans-serif';
  const primaryDisplayFont = displayFont.split(",")[0]?.trim() || '"Space Grotesk"';

  const scale = Math.min(1, VOID_MASK_MAX_DIM / Math.max(cssWidth, cssHeight, 1));
  const maskW = Math.max(64, Math.round(cssWidth * scale));
  const maskH = Math.max(64, Math.round(cssHeight * scale));
  const isMobile = cssWidth <= 640;
  let fontLoaded = true;
  if (typeof document !== "undefined" && document.fonts) {
    try {
      fontLoaded =
        document.fonts.check(`700 48px ${primaryDisplayFont}`, text) ||
        document.fonts.check('700 48px "Space Grotesk"', text);
    } catch {
      fontLoaded = false;
    }
  }
  const cacheKey = `${text.trim()}|${maskW}x${maskH}|${isMobile ? "m" : "d"}|${fontLoaded ? "1" : "0"}`;

  const cached = voidMaskCache.get(cacheKey);
  if (cached) {
    return { mask: cached, key: cacheKey };
  }

  const offscreen = document.createElement("canvas");
  offscreen.width = maskW;
  offscreen.height = maskH;
  const ctx = offscreen.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  const chars = [...text.trim()];
  if (chars.length === 0) return null;

  const refSize = 100;
  const trackingRatio = -0.04;
  ctx.font = `700 ${refSize}px ${displayFont}`;
  const refAdvances = chars.map((ch) => ctx.measureText(ch).width);
  const refWidth =
    refAdvances.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * (refSize * trackingRatio);

  const maxTargetWidth = maskW * (isMobile ? 0.86 : 0.78);
  const maxTargetHeight = maskH * (isMobile ? 0.36 : 0.56);
  const fittedFontSize = Math.min(
    maxTargetHeight,
    (refSize * maxTargetWidth) / Math.max(1, refWidth),
  );
  const trackingPx = fittedFontSize * trackingRatio;

  ctx.clearRect(0, 0, maskW, maskH);
  ctx.font = `700 ${fittedFontSize}px ${displayFont}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";

  const advances = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    advances.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * trackingPx;

  let cursorX = (maskW - totalWidth) * 0.5;
  const centerY =
    maskH * (isMobile ? DEFAULT_VOID_PRESET.centerYMobile : DEFAULT_VOID_PRESET.centerYDesktop);
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], cursorX + advances[i] * 0.5, centerY);
    cursorX += advances[i] + trackingPx;
  }

  const image = ctx.getImageData(0, 0, maskW, maskH).data;
  const total = maskW * maskH;
  const alpha = new Float32Array(total);
  for (let i = 0; i < total; i += 1) {
    alpha[i] = image[i * 4 + 3] / 255;
  }

  const spreadPx = Math.max(8, Math.round(fittedFontSize * DEFAULT_VOID_PRESET.spreadRatio));
  const mask: CachedVoidMask = {
    data: packVoidMaskRgba(alpha, maskW, maskH, spreadPx),
    width: maskW,
    height: maskH,
  };

  if (voidMaskCache.size >= VOID_MASK_CACHE_LIMIT) {
    const oldestKey = voidMaskCache.keys().next().value;
    if (oldestKey !== undefined) voidMaskCache.delete(oldestKey);
  }
  voidMaskCache.set(cacheKey, mask);

  return { mask, key: cacheKey };
}

export type SiteParticleFieldProps = {
  voidText?: string;
};

export function SiteParticleField({ voidText: initialVoidText }: SiteParticleFieldProps = {}) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const fieldEl = fieldRef.current;
    const canvas = canvasRef.current;
    if (!canvas || !fieldEl) return;
    fieldEl.dataset.webglReady = "false";

    const contextOptions: WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    };

    const gl2 = canvas.getContext("webgl2", contextOptions);
    const gl: WebGLRenderingContext | null = gl2 ?? canvas.getContext("webgl", contextOptions);
    if (!gl) return;

    let isSoftwareRenderer = false;
    try {
      const debugRendererInfo = gl.getExtension("WEBGL_debug_renderer_info");
      if (debugRendererInfo) {
        const rendererName = String(gl.getParameter(debugRendererInfo.UNMASKED_RENDERER_WEBGL) ?? "");
        isSoftwareRenderer = /swiftshader|llvmpipe|software|mesa offscreen|angle.*warp/i.test(rendererName);
      }
    } catch {
      isSoftwareRenderer = false;
    }

    const voronoiProgram = createProgram(gl, VORONOI_VERTEX_SHADER, VORONOI_FRAGMENT_SHADER);
    const compositeProgram = createProgram(gl, COMPOSITE_VERTEX_SHADER, COMPOSITE_FRAGMENT_SHADER);
    if (!voronoiProgram || !compositeProgram) {
      if (voronoiProgram) gl.deleteProgram(voronoiProgram);
      if (compositeProgram) gl.deleteProgram(compositeProgram);
      return;
    }

    const { mesh, easeA, easeB, gradient } = getStaticBuffers();
    const positionBuffer = gl.createBuffer();
    const uvBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();
    const voronoiFbo = gl.createFramebuffer();
    if (!positionBuffer || !uvBuffer || !indexBuffer || !voronoiFbo) {
      gl.deleteProgram(voronoiProgram);
      gl.deleteProgram(compositeProgram);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.uvs, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

    const easeATexture = create1DTexture(gl, easeA, EASE_TEXTURE_WIDTH);
    const easeBTexture = create1DTexture(gl, easeB, EASE_TEXTURE_WIDTH);
    const gradientTexture = create1DTexture(gl, gradient, GRADIENT_TEXTURE_WIDTH);
    const dummyVoidPixel = new Uint8Array([0, 0, 0, 255]);
    let voidMaskTexture = create2DTexture(gl, dummyVoidPixel, 1, 1);
    if (!easeATexture || !easeBTexture || !gradientTexture || !voidMaskTexture) {
      if (easeATexture) gl.deleteTexture(easeATexture);
      if (easeBTexture) gl.deleteTexture(easeBTexture);
      if (gradientTexture) gl.deleteTexture(gradientTexture);
      if (voidMaskTexture) gl.deleteTexture(voidMaskTexture);
      gl.deleteProgram(voronoiProgram);
      gl.deleteProgram(compositeProgram);
      return;
    }

    let voronoiTexture: WebGLTexture | null = null;
    let fboWidth = 0;
    let fboHeight = 0;
    let canvasWidth = 0;
    let canvasHeight = 0;
    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = 1;
    let activeVoidText: string | undefined = initialVoidText ?? getBackdropRouteState().voidText;
    let hasVoidMask = false;
    let lastVoidMaskKey = "";

    const voronoiLoc = {
      aPosition: gl.getAttribLocation(voronoiProgram, "aPosition"),
      aUv: gl.getAttribLocation(voronoiProgram, "aUv"),
      uTime: gl.getUniformLocation(voronoiProgram, "uTime"),
      uScrollOffset: gl.getUniformLocation(voronoiProgram, "uScrollOffset"),
      uSeeds: gl.getUniformLocation(voronoiProgram, "uSeeds[0]"),
      uAspect: gl.getUniformLocation(voronoiProgram, "uAspect"),
      uWarpStrength: gl.getUniformLocation(voronoiProgram, "uWarpStrength"),
      uLineBand: gl.getUniformLocation(voronoiProgram, "uLineBand"),
      uPointer: gl.getUniformLocation(voronoiProgram, "uPointer"),
      uPointerVel: gl.getUniformLocation(voronoiProgram, "uPointerVel"),
      uPointerStrength: gl.getUniformLocation(voronoiProgram, "uPointerStrength"),
    };

    const compositeLoc = {
      aPosition: gl.getAttribLocation(compositeProgram, "aPosition"),
      aUv: gl.getAttribLocation(compositeProgram, "aUv"),
      uTime: gl.getUniformLocation(compositeProgram, "uTime"),
      uVoronoiTex: gl.getUniformLocation(compositeProgram, "uVoronoiTex"),
      uEaseA: gl.getUniformLocation(compositeProgram, "uEaseA"),
      uEaseB: gl.getUniformLocation(compositeProgram, "uEaseB"),
      uGradientMap: gl.getUniformLocation(compositeProgram, "uGradientMap"),
      uVoidMask: gl.getUniformLocation(compositeProgram, "uVoidMask"),
      uResolution: gl.getUniformLocation(compositeProgram, "uResolution"),
      uStrokeWidth: gl.getUniformLocation(compositeProgram, "uStrokeWidth"),
      uSlant: gl.getUniformLocation(compositeProgram, "uSlant"),
      uNoiseAmp: gl.getUniformLocation(compositeProgram, "uNoiseAmp"),
      uSeed: gl.getUniformLocation(compositeProgram, "uSeed"),
      uInkGain: gl.getUniformLocation(compositeProgram, "uInkGain"),
      uStrokeGrain: gl.getUniformLocation(compositeProgram, "uStrokeGrain"),
      uEdge: gl.getUniformLocation(compositeProgram, "uEdge"),
      uGrainGain: gl.getUniformLocation(compositeProgram, "uGrainGain"),
      uCalmFactor: gl.getUniformLocation(compositeProgram, "uCalmFactor"),
      uVoidStrength: gl.getUniformLocation(compositeProgram, "uVoidStrength"),
      uFieldLift: gl.getUniformLocation(compositeProgram, "uFieldLift"),
      uVoidRimBoost: gl.getUniformLocation(compositeProgram, "uVoidRimBoost"),
      uVoidScrollY: gl.getUniformLocation(compositeProgram, "uVoidScrollY"),
      uPointer: gl.getUniformLocation(compositeProgram, "uPointer"),
      uPointerVel: gl.getUniformLocation(compositeProgram, "uPointerVel"),
      uPointerStrength: gl.getUniformLocation(compositeProgram, "uPointerStrength"),
    };

    // Bind constant static uniforms & LUT textures ONCE instead of every frame.
    gl.useProgram(voronoiProgram);
    gl.uniform1f(voronoiLoc.uWarpStrength, 0.14);

    gl.useProgram(compositeProgram);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, easeATexture);
    gl.uniform1i(compositeLoc.uEaseA, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, easeBTexture);
    gl.uniform1i(compositeLoc.uEaseB, 2);

    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, gradientTexture);
    gl.uniform1i(compositeLoc.uGradientMap, 3);

    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, voidMaskTexture);
    gl.uniform1i(compositeLoc.uVoidMask, 4);

    gl.uniform1i(compositeLoc.uVoronoiTex, 0);
    gl.uniform1f(compositeLoc.uSlant, 0.78);
    gl.uniform1f(compositeLoc.uNoiseAmp, 0.94);
    gl.uniform1f(compositeLoc.uSeed, 17.4);

    const bindPlaneAttributes = (positionAttr: number, uvAttr: number) => {
      if (positionAttr >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.enableVertexAttribArray(positionAttr);
        gl.vertexAttribPointer(positionAttr, 2, gl.FLOAT, false, 0, 0);
      }
      if (uvAttr >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
        gl.enableVertexAttribArray(uvAttr);
        gl.vertexAttribPointer(uvAttr, 2, gl.FLOAT, false, 0, 0);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    };

    let voronoiVao: WebGLVertexArrayObject | null = null;
    let compositeVao: WebGLVertexArrayObject | null = null;
    if (gl2) {
      voronoiVao = gl2.createVertexArray();
      if (voronoiVao) {
        gl2.bindVertexArray(voronoiVao);
        bindPlaneAttributes(voronoiLoc.aPosition, voronoiLoc.aUv);
      }
      compositeVao = gl2.createVertexArray();
      if (compositeVao) {
        gl2.bindVertexArray(compositeVao);
        bindPlaneAttributes(compositeLoc.aPosition, compositeLoc.aUv);
      }
      gl2.bindVertexArray(null);
    }

    const seedUniformArray = new Float32Array(VORONOI_SEEDS.length * 2);
    const indexCount = mesh.indices.length;
    const INITIAL_TIME_OFFSET = 14.2;

    const pointer = {
      x: 0.5,
      y: 0.5,
      targetX: 0.5,
      targetY: 0.5,
      vx: 0,
      vy: 0,
      strength: 0,
      targetStrength: 0,
    };

    const scrollState = {
      calm: 0,
      targetCalm: 0,
      offset: 0,
      targetOffset: 0,
      voidStrength: activeVoidText ? 1 : 0,
      targetVoidStrength: activeVoidText ? 1 : 0,
      voidScrollY: 0,
      targetVoidScrollY: 0,
    };

    // Cached layout metrics so scroll events NEVER trigger DOM queries or synchronous layout reflows.
    let cachedHasOpeningHero = false;
    let cachedMaxScroll = 1;
    let cachedViewportHeight = Math.max(window.innerHeight, 1);

    const refreshLayoutMetrics = () => {
      cachedHasOpeningHero = Boolean(document.querySelector(".hero"));
      cachedViewportHeight = Math.max(window.innerHeight, 1);
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - cachedViewportHeight);
    };

    const rebuildVoidMask = (nextCssWidth: number, nextCssHeight: number) => {
      if (!activeVoidText || nextCssWidth < 10 || nextCssHeight < 10) {
        hasVoidMask = false;
        lastVoidMaskKey = "";
        return;
      }
      const built = buildVoidMaskPixels(activeVoidText, nextCssWidth, nextCssHeight);
      if (!built) return;
      if (built.key === lastVoidMaskKey && hasVoidMask) return;

      const nextTex = create2DTexture(gl, built.mask.data, built.mask.width, built.mask.height);
      if (!nextTex) return;
      if (voidMaskTexture) gl.deleteTexture(voidMaskTexture);
      voidMaskTexture = nextTex;
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, voidMaskTexture);
      hasVoidMask = true;
      lastVoidMaskKey = built.key;
    };

    const resize = (forceVoidRebuild = false) => {
      const rect = canvas.getBoundingClientRect();
      cssWidth = rect.width;
      cssHeight = rect.height;
      // Cap software/mobile fillrate to preserve main-thread headroom while keeping desktop sharp.
      const maxDpr = isSoftwareRenderer
        ? 1
        : cssWidth <= 768
          ? 1.25
          : 1.5;
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const nextWidth = Math.max(1, Math.round(cssWidth * dpr));
      const nextHeight = Math.max(1, Math.round(cssHeight * dpr));
      const sizeChanged = nextWidth !== canvasWidth || nextHeight !== canvasHeight || !voronoiTexture;
      if (!sizeChanged && !forceVoidRebuild) return;

      if (sizeChanged) {
        canvasWidth = nextWidth;
        canvasHeight = nextHeight;
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;

        fboWidth = Math.max(64, Math.round(canvasWidth * VORONOI_RESOLUTION_SCALE));
        fboHeight = Math.max(64, Math.round(canvasHeight * VORONOI_RESOLUTION_SCALE));

        if (voronoiTexture) gl.deleteTexture(voronoiTexture);
        voronoiTexture = createRenderTargetTexture(gl, fboWidth, fboHeight);
        if (!voronoiTexture) return;

        gl.bindFramebuffer(gl.FRAMEBUFFER, voronoiFbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, voronoiTexture, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, voronoiTexture);

        const strokePeriod = (cssWidth < 640 ? 5.5 : 7.5) * dpr;
        gl.useProgram(compositeProgram);
        gl.uniform2f(compositeLoc.uResolution, canvasWidth, canvasHeight);
        gl.uniform1f(compositeLoc.uStrokeWidth, strokePeriod);
        gl.useProgram(voronoiProgram);
        gl.uniform1f(voronoiLoc.uAspect, canvasWidth / canvasHeight);
      }

      if (activeVoidText) {
        rebuildVoidMask(cssWidth, cssHeight);
      }
      refreshLayoutMetrics();
    };

    const renderFrame = (elapsedSeconds: number, dtScale = 1) => {
      if (!voronoiTexture || canvasWidth <= 0 || canvasHeight <= 0) return;

      const t = elapsedSeconds + INITIAL_TIME_OFFSET;
      updateVoronoiSeedsInPlace(seedUniformArray, VORONOI_SEEDS, t);

      const lerpFactor = (base: number) => 1 - Math.pow(1 - base, dtScale);
      const prevX = pointer.x;
      const prevY = pointer.y;
      const pLerp = lerpFactor(0.075);
      pointer.x += (pointer.targetX - pointer.x) * pLerp;
      pointer.y += (pointer.targetY - pointer.y) * pLerp;
      const velDecay = Math.pow(0.88, dtScale);
      pointer.vx = pointer.vx * velDecay + (pointer.x - prevX) * 1.35;
      pointer.vy = pointer.vy * velDecay + (pointer.y - prevY) * 1.35;
      const velMag = Math.hypot(pointer.vx, pointer.vy);
      if (velMag > 0.14) {
        const scale = 0.14 / velMag;
        pointer.vx *= scale;
        pointer.vy *= scale;
      }
      pointer.strength += (pointer.targetStrength - pointer.strength) * lerpFactor(0.055);

      const sLerp = lerpFactor(0.08);
      scrollState.calm += (scrollState.targetCalm - scrollState.calm) * sLerp;
      scrollState.offset += (scrollState.targetOffset - scrollState.offset) * sLerp;
      scrollState.voidStrength += (scrollState.targetVoidStrength - scrollState.voidStrength) * lerpFactor(0.14);
      scrollState.voidScrollY = scrollState.targetVoidScrollY;

      // Subtle vertical seed drift as the visitor travels down the page.
      for (let i = 0; i < VORONOI_SEEDS.length; i += 1) {
        const direction = i % 2 === 0 ? 1 : -0.7;
        seedUniformArray[i * 2 + 1] += Math.sin(scrollState.offset * 0.6 + i) * 0.06 * direction;
      }

      // Pass 1: Quarter-resolution Voronoi pre-pass with vertex-stage warp noise.
      gl.bindFramebuffer(gl.FRAMEBUFFER, voronoiFbo);
      gl.viewport(0, 0, fboWidth, fboHeight);
      gl.useProgram(voronoiProgram);
      if (gl2 && voronoiVao) {
        gl2.bindVertexArray(voronoiVao);
      } else {
        bindPlaneAttributes(voronoiLoc.aPosition, voronoiLoc.aUv);
      }
      gl.uniform1f(voronoiLoc.uTime, t);
      gl.uniform1f(voronoiLoc.uScrollOffset, scrollState.offset);
      gl.uniform2fv(voronoiLoc.uSeeds, seedUniformArray);
      gl.uniform1f(voronoiLoc.uLineBand, 0.28 - scrollState.calm * 0.04);
      gl.uniform2f(voronoiLoc.uPointer, pointer.x, pointer.y);
      gl.uniform2f(voronoiLoc.uPointerVel, pointer.vx, pointer.vy);
      gl.uniform1f(voronoiLoc.uPointerStrength, pointer.strength);
      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);

      // Pass 2: Full-resolution hatching, multiplicative white noise, grain, and orange gradient map.
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvasWidth, canvasHeight);
      gl.useProgram(compositeProgram);
      if (gl2 && compositeVao) {
        gl2.bindVertexArray(compositeVao);
      } else {
        bindPlaneAttributes(compositeLoc.aPosition, compositeLoc.aUv);
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, voronoiTexture);

      gl.uniform1f(compositeLoc.uTime, t);
      gl.uniform1f(compositeLoc.uInkGain, 0.29 - scrollState.calm * 0.05);
      gl.uniform1f(compositeLoc.uStrokeGrain, 0.13 + scrollState.calm * 0.05);
      gl.uniform1f(compositeLoc.uEdge, 0.22 + scrollState.calm * 0.06);
      gl.uniform1f(compositeLoc.uGrainGain, 0.15 - scrollState.calm * 0.03);
      gl.uniform1f(compositeLoc.uCalmFactor, scrollState.calm);
      const activeVoidStrength = hasVoidMask ? scrollState.voidStrength : 0;
      gl.uniform1f(compositeLoc.uVoidStrength, activeVoidStrength);
      gl.uniform1f(
        compositeLoc.uFieldLift,
        activeVoidStrength > 0 ? DEFAULT_VOID_PRESET.orangeFloor * (1 - scrollState.calm * 0.7) : 0,
      );
      gl.uniform1f(
        compositeLoc.uVoidRimBoost,
        activeVoidStrength > 0 ? DEFAULT_VOID_PRESET.edgeFlowAmp : 0,
      );
      gl.uniform1f(compositeLoc.uVoidScrollY, scrollState.voidScrollY);
      gl.uniform2f(compositeLoc.uPointer, pointer.x, pointer.y);
      gl.uniform2f(compositeLoc.uPointerVel, pointer.vx, pointer.vy);
      gl.uniform1f(compositeLoc.uPointerStrength, pointer.strength);

      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
    };

    resize();
    fieldEl.dataset.webglReady = "true";
    document.documentElement.dataset.webglReady = "true";

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    let rafId = 0;
    let frameTimerId = 0;
    let startTimestamp = performance.now();
    let lastDrawTimestamp = startTimestamp;
    let pausedElapsed = 0;
    let portalOccluded = false;
    let disposed = false;

    const getBaseFrameIntervalMs = () => {
      if (isSoftwareRenderer) return 140;
      if (cssWidth <= 768 || !finePointerQuery.matches) return 1000 / 30;
      return 1000 / 60;
    };
    let adaptiveIntervalMs = getBaseFrameIntervalMs();

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (frameTimerId !== 0) {
        window.clearTimeout(frameTimerId);
        frameTimerId = 0;
      }
    };

    const scheduleNextFrame = () => {
      if (disposed || reducedMotionQuery.matches || document.hidden || portalOccluded) return;
      if (rafId !== 0 || frameTimerId !== 0) return;
      if (adaptiveIntervalMs > 45) {
        frameTimerId = window.setTimeout(() => {
          frameTimerId = 0;
          if (!disposed && !reducedMotionQuery.matches && !document.hidden && !portalOccluded && rafId === 0) {
            rafId = window.requestAnimationFrame(tick);
          }
        }, Math.round(adaptiveIntervalMs));
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed || reducedMotionQuery.matches || document.hidden || portalOccluded) return;

      const deltaMs = now - lastDrawTimestamp;
      if (deltaMs < adaptiveIntervalMs - 1.5) {
        scheduleNextFrame();
        return;
      }
      lastDrawTimestamp = now;
      pausedElapsed = (now - startTimestamp) * 0.001;
      const dtScale = Math.min(2.5, Math.max(0.5, deltaMs / 16.6667));

      const frameStart = performance.now();
      renderFrame(pausedElapsed, dtScale);
      const renderCostMs = performance.now() - frameStart;

      const baseInterval = getBaseFrameIntervalMs();
      if (renderCostMs > 20 || isSoftwareRenderer) {
        const targetCooldown = Math.min(480, Math.max(baseInterval, renderCostMs * 2.5));
        adaptiveIntervalMs = adaptiveIntervalMs * 0.5 + targetCooldown * 0.5;
      } else {
        adaptiveIntervalMs = Math.max(baseInterval, adaptiveIntervalMs * 0.85 + baseInterval * 0.15);
      }

      scheduleNextFrame();
    };

    const startLoop = () => {
      if (disposed) return;
      if (reducedMotionQuery.matches) {
        stopLoop();
        renderFrame(0);
        return;
      }
      if (document.hidden || portalOccluded || rafId !== 0 || frameTimerId !== 0) return;
      const now = performance.now();
      startTimestamp = now - pausedElapsed * 1000;
      lastDrawTimestamp = now - adaptiveIntervalMs;
      scheduleNextFrame();
    };

    const syncScroll = (snapImmediate = false) => {
      const hasVoidStage = Boolean(activeVoidText);
      const vh = cachedViewportHeight;
      const y = Math.max(window.scrollY, 0);
      const voidScrollSpan = Math.min(vh * 0.85, cachedMaxScroll);

      if (reducedMotionQuery.matches) {
        if (hasVoidStage) {
          const scrollRatio = y / vh;
          const progress = Math.min(1, y / voidScrollSpan);
          scrollState.targetCalm = progress * 0.9;
          scrollState.calm = scrollState.targetCalm;
          scrollState.targetOffset = 0;
          scrollState.offset = 0;
          scrollState.targetVoidScrollY = scrollRatio;
          scrollState.voidScrollY = scrollRatio;
          scrollState.targetVoidStrength = Math.max(0, 1 - Math.max(0, (progress - 0.45) / 0.55));
          scrollState.voidStrength = scrollState.targetVoidStrength;
          renderFrame(0);
          return;
        }
        const baseCalm = cachedHasOpeningHero ? 0 : 0.68;
        const nextCalm = Math.min(0.86, baseCalm + (0.86 - baseCalm) * Math.min(1, y / (vh * 0.85)));
        scrollState.targetCalm = nextCalm;
        scrollState.calm = nextCalm;
        scrollState.targetOffset = 0;
        scrollState.offset = 0;
        scrollState.targetVoidStrength = 0;
        scrollState.voidStrength = 0;
        renderFrame(0);
        return;
      }

      if (hasVoidStage) {
        const progress = Math.min(1, y / voidScrollSpan);
        scrollState.targetCalm = progress * 0.86;
        scrollState.targetOffset = y / vh;
        scrollState.targetVoidScrollY = y / vh;
        scrollState.targetVoidStrength = Math.max(0, 1 - Math.max(0, (progress - 0.45) / 0.55));
      } else {
        const baseCalm = cachedHasOpeningHero ? 0 : 0.66;
        scrollState.targetCalm = Math.min(0.86, baseCalm + (0.86 - baseCalm) * Math.min(1, y / (vh * 0.85)));
        scrollState.targetOffset = y / vh;
        scrollState.targetVoidStrength = 0;
        scrollState.targetVoidScrollY = 0;
      }

      if (snapImmediate) {
        scrollState.calm = scrollState.targetCalm;
        scrollState.offset = scrollState.targetOffset;
        scrollState.voidStrength = scrollState.targetVoidStrength;
        scrollState.voidScrollY = scrollState.targetVoidScrollY;
      }
    };

    const occludedPortals = new Set<Element>();
    let portalObserver: IntersectionObserver | null = null;

    const observePortals = () => {
      portalObserver?.disconnect();
      occludedPortals.clear();
      const portalElements = document.querySelectorAll('[data-portal-opaque="true"]');
      if (typeof IntersectionObserver !== "undefined" && portalElements.length > 0) {
        portalObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.intersectionRatio >= 0.94) occludedPortals.add(entry.target);
              else occludedPortals.delete(entry.target);
            }
            const nextOccluded = occludedPortals.size > 0;
            if (nextOccluded !== portalOccluded) {
              portalOccluded = nextOccluded;
              if (portalOccluded) stopLoop();
              else startLoop();
            }
          },
          { threshold: [0.85, 0.94, 0.99] },
        );
        portalElements.forEach((el) => portalObserver?.observe(el));
      } else if (portalOccluded) {
        portalOccluded = false;
        startLoop();
      }
    };

    const applyRouteState = (nextVoidText?: string) => {
      if (disposed) return;
      activeVoidText = nextVoidText;
      if (activeVoidText) {
        rebuildVoidMask(cssWidth, cssHeight);
      } else {
        hasVoidMask = false;
        lastVoidMaskKey = "";
      }
      refreshLayoutMetrics();
      observePortals();
      syncScroll(true);
      renderFrame(reducedMotionQuery.matches ? 0 : pausedElapsed);
      if (!reducedMotionQuery.matches) startLoop();
    };

    refreshLayoutMetrics();
    observePortals();
    syncScroll(true);
    renderFrame(0);
    startLoop();

    const unsubscribeRoute = subscribeBackdropRouteState((nextState) => {
      applyRouteState(nextState.voidText);
    });

    const onFontsReady = () => {
      if (disposed || !activeVoidText) return;
      rebuildVoidMask(cssWidth, cssHeight);
      renderFrame(reducedMotionQuery.matches ? 0 : pausedElapsed);
    };
    if (typeof document !== "undefined" && document.fonts) {
      void document.fonts.ready.then(onFontsReady).catch(() => undefined);
      document.fonts.addEventListener?.("loadingdone", onFontsReady);
    }

    const resizeObserver = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      if (Math.round(rect.width) === Math.round(cssWidth) && Math.round(rect.height) === Math.round(cssHeight)) {
        return;
      }
      resize();
      renderFrame(reducedMotionQuery.matches ? 0 : pausedElapsed);
    });
    resizeObserver.observe(canvas);

    const onVisibilityChange = () => {
      if (document.hidden || portalOccluded) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotionQuery.matches || !finePointerQuery.matches) return;
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      pointer.targetX = event.clientX / vw;
      pointer.targetY = 1 - event.clientY / vh;
      pointer.targetStrength = 1;
    };

    const onPointerLeave = () => {
      pointer.targetStrength = 0;
    };

    const onScroll = () => syncScroll(false);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const onMotionChange = () => {
      if (reducedMotionQuery.matches) {
        pointer.targetStrength = 0;
        pointer.strength = 0;
        pointer.vx = 0;
        pointer.vy = 0;
        stopLoop();
        syncScroll(true);
        renderFrame(0);
      } else {
        syncScroll(true);
        startLoop();
      }
    };
    reducedMotionQuery.addEventListener("change", onMotionChange);

    return () => {
      disposed = true;
      unsubscribeRoute();
      stopLoop();
      resizeObserver.disconnect();
      portalObserver?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener("change", onMotionChange);
      document.fonts?.removeEventListener?.("loadingdone", onFontsReady);
      fieldEl.dataset.webglReady = "false";
      delete document.documentElement.dataset.webglReady;
      if (gl2 && voronoiVao) gl2.deleteVertexArray(voronoiVao);
      if (gl2 && compositeVao) gl2.deleteVertexArray(compositeVao);
      if (voronoiTexture) gl.deleteTexture(voronoiTexture);
      if (voidMaskTexture) gl.deleteTexture(voidMaskTexture);
      gl.deleteTexture(easeATexture);
      gl.deleteTexture(easeBTexture);
      gl.deleteTexture(gradientTexture);
      gl.deleteFramebuffer(voronoiFbo);
      gl.deleteBuffer(positionBuffer);
      gl.deleteBuffer(uvBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteProgram(voronoiProgram);
      gl.deleteProgram(compositeProgram);
    };
  }, [initialVoidText]);

  return (
    <div className="site-particle-field" ref={fieldRef} data-webgl-ready="false" aria-hidden="true">
      <canvas className="site-particle-canvas" ref={canvasRef} />
    </div>
  );
}
