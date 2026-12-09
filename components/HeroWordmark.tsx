"use client";

import { useLayoutEffect, useRef } from "react";

const PARTICLE_VERTEX_SHADER = `
precision highp float;

attribute vec2 aPosition;
attribute float aHeat;
attribute float aAlpha;
attribute float aSeed;

uniform vec2 uResolution;
uniform float uDpr;
uniform float uBaseSize;

varying float vHeat;
varying float vAlpha;

void main() {
  vec2 clip = (aPosition / uResolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);

  // Settled particles form a dense crisp Megrim stroke; scattered embers break into fine sparks.
  float sizeScale = mix(1.0, 0.72 + aSeed * 0.62, aHeat);
  gl_PointSize = uBaseSize * uDpr * sizeScale;

  vHeat = aHeat;
  vAlpha = aAlpha;
}
`;

const PARTICLE_FRAGMENT_SHADER = `
precision highp float;

varying float vHeat;
varying float vAlpha;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered) * 2.0;
  if (dist > 1.0) discard;

  float disc = 1.0 - smoothstep(0.32, 1.0, dist);
  float alpha = disc * vAlpha * mix(0.98, 0.88, vHeat);

  vec3 paperWhite = vec3(0.984, 0.980, 0.969);
  vec3 warmApricot = vec3(0.941, 0.486, 0.271);
  vec3 moltenEmber = vec3(0.878, 0.384, 0.176);

  vec3 midMix = mix(paperWhite, warmApricot, smoothstep(0.0, 0.48, vHeat));
  vec3 color = mix(midMix, moltenEmber, smoothstep(0.42, 1.0, vHeat));
  color *= 1.0 + vHeat * 0.12;

  gl_FragColor = vec4(color * alpha, alpha);
}
`;

type CachedWordmarkGeometry = {
  homeX: Float32Array<ArrayBuffer>;
  homeY: Float32Array<ArrayBuffer>;
  baseAlpha: Float32Array<ArrayBuffer>;
  seeds: Float32Array<ArrayBuffer>;
  pointBaseSize: number;
  fittedFontSize: number;
  letterSpacingPx: number;
  totalWidth: number;
  wordmarkCenterYOffset: number;
};

const WORDMARK_CACHE_LIMIT = 6;
const wordmarkGeometryCache = new Map<string, CachedWordmarkGeometry>();
let hasAnimatedEntranceOnce = false;

function compileParticleShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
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

function createParticleProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vs = compileParticleShader(gl, gl.VERTEX_SHADER, PARTICLE_VERTEX_SHADER);
  const fs = compileParticleShader(gl, gl.FRAGMENT_SHADER, PARTICLE_FRAGMENT_SHADER);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function hashSeed(index: number): number {
  const x = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function getPrimaryFontFamily(fontFamily: string, fallback: string): string {
  const first = fontFamily.split(",")[0]?.trim();
  return first && first.length > 0 ? first : fallback;
}

function isMegrimLoaded(fontFamily: string): boolean {
  if (typeof document === "undefined" || !document.fonts) return true;
  const primary = getPrimaryFontFamily(fontFamily, '"Megrim"');
  try {
    return (
      document.fonts.check(`400 100px ${primary}`, "GAMOVENTURE") ||
      document.fonts.check('400 100px "Megrim"', "GAMOVENTURE")
    );
  } catch {
    return false;
  }
}

export function HeroWordmark() {
  const headingRef = useRef<HTMLParagraphElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const heading = headingRef.current;
    const canvas = canvasRef.current;
    if (!heading || !canvas) return;

    const heroSection = heading.closest<HTMLElement>(".hero");
    if (!heroSection) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotionQuery.matches) {
      heading.dataset.particlesReady = "fallback";
      window.dispatchEvent(new Event("gamoventure:wordmark-ready"));
      return;
    }

    const contextAttrs: WebGLContextAttributes = {
      alpha: true,
      antialias: true,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    };

    const gl = canvas.getContext("webgl2", contextAttrs) ?? canvas.getContext("webgl", contextAttrs);

    if (!gl) {
      heading.dataset.particlesReady = "fallback";
      window.dispatchEvent(new Event("gamoventure:wordmark-ready"));
      return;
    }

    const program = createParticleProgram(gl);
    const vertexBuffer = gl.createBuffer();
    if (!program || !vertexBuffer) {
      if (program) gl.deleteProgram(program);
      if (vertexBuffer) gl.deleteBuffer(vertexBuffer);
      heading.dataset.particlesReady = "fallback";
      window.dispatchEvent(new Event("gamoventure:wordmark-ready"));
      return;
    }

    const loc = {
      aPosition: gl.getAttribLocation(program, "aPosition"),
      aHeat: gl.getAttribLocation(program, "aHeat"),
      aAlpha: gl.getAttribLocation(program, "aAlpha"),
      aSeed: gl.getAttribLocation(program, "aSeed"),
      uResolution: gl.getUniformLocation(program, "uResolution"),
      uDpr: gl.getUniformLocation(program, "uDpr"),
      uBaseSize: gl.getUniformLocation(program, "uBaseSize"),
    };

    const FLOATS_PER_PARTICLE = 5;
    let particleCount = 0;
    let homeX = new Float32Array(0);
    let homeY = new Float32Array(0);
    let posX = new Float32Array(0);
    let posY = new Float32Array(0);
    let velX = new Float32Array(0);
    let velY = new Float32Array(0);
    let heat = new Float32Array(0);
    let baseAlpha = new Float32Array(0);
    let seeds = new Float32Array(0);
    let gpuBuffer = new Float32Array(0);

    let cssWidth = 0;
    let cssHeight = 0;
    let lastBuiltW = 0;
    let lastBuiltH = 0;
    let dpr = 1;
    let pointBaseSize = 2.6;
    let disposed = false;
    let isSettled = true;

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    const drawGpuBuffer = () => {
      if (particleCount === 0 || cssWidth <= 0 || cssHeight <= 0) return;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, gpuBuffer);

      const stride = FLOATS_PER_PARTICLE * 4;
      if (loc.aPosition >= 0) {
        gl.enableVertexAttribArray(loc.aPosition);
        gl.vertexAttribPointer(loc.aPosition, 2, gl.FLOAT, false, stride, 0);
      }
      if (loc.aHeat >= 0) {
        gl.enableVertexAttribArray(loc.aHeat);
        gl.vertexAttribPointer(loc.aHeat, 1, gl.FLOAT, false, stride, 8);
      }
      if (loc.aAlpha >= 0) {
        gl.enableVertexAttribArray(loc.aAlpha);
        gl.vertexAttribPointer(loc.aAlpha, 1, gl.FLOAT, false, stride, 12);
      }
      if (loc.aSeed >= 0) {
        gl.enableVertexAttribArray(loc.aSeed);
        gl.vertexAttribPointer(loc.aSeed, 1, gl.FLOAT, false, stride, 16);
      }

      gl.uniform2f(loc.uResolution, cssWidth, cssHeight);
      gl.uniform1f(loc.uDpr, dpr);
      gl.uniform1f(loc.uBaseSize, pointBaseSize);

      gl.drawArrays(gl.POINTS, 0, particleCount);
    };

    const packSettledBuffer = () => {
      for (let i = 0; i < particleCount; i += 1) {
        posX[i] = homeX[i];
        posY[i] = homeY[i];
        velX[i] = 0;
        velY[i] = 0;
        heat[i] = 0;
        const base = i * FLOATS_PER_PARTICLE;
        gpuBuffer[base] = homeX[i];
        gpuBuffer[base + 1] = homeY[i];
        gpuBuffer[base + 2] = 0;
        gpuBuffer[base + 3] = baseAlpha[i];
        gpuBuffer[base + 4] = seeds[i];
      }
      isSettled = true;
    };

    const buildParticlesFromHeading = (forceRebuild = false): boolean => {
      if (disposed || reducedMotionQuery.matches) return false;

      const stageRect = canvas.getBoundingClientRect();
      const headingRect = heading.getBoundingClientRect();
      if (stageRect.width < 10 || stageRect.height < 10 || headingRect.width < 10 || headingRect.height < 10) {
        return false;
      }

      const roundedW = Math.round(stageRect.width);
      const roundedH = Math.round(stageRect.height);
      if (!forceRebuild && roundedW === lastBuiltW && roundedH === lastBuiltH && particleCount > 0) {
        return false;
      }

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssWidth = stageRect.width;
      cssHeight = stageRect.height;
      lastBuiltW = roundedW;
      lastBuiltH = roundedH;
      canvas.width = Math.max(1, Math.round(cssWidth * dpr));
      canvas.height = Math.max(1, Math.round(cssHeight * dpr));

      const style = window.getComputedStyle(heading);
      const fontFamily = style.fontFamily || "Megrim, sans-serif";
      const headingCenterY = headingRect.top - stageRect.top + headingRect.height * 0.5;
      const fontReady = isMegrimLoaded(fontFamily);
      const cacheKey = `${roundedW}x${roundedH}|${Math.round(headingCenterY)}|${fontFamily}|${fontReady ? 1 : 0}`;

      let geometry = wordmarkGeometryCache.get(cacheKey);

      if (!geometry) {
        const offscreen = document.createElement("canvas");
        const ctx = offscreen.getContext("2d", { willReadFrequently: true });
        if (!ctx) return false;

        const text = (heading.textContent || "GAMOVENTURE").trim().toUpperCase();
        const chars = [...text];

        // Measure at a 100px reference size, then scale to fill ~92% of the inner banner width.
        const refSize = 100;
        const trackingRatio = 0.022;
        ctx.font = `400 ${refSize}px ${fontFamily}`;
        const refAdvances = chars.map((ch) => ctx.measureText(ch).width);
        const refTracking = refSize * trackingRatio;
        const refTotalWidth =
          refAdvances.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * refTracking;

        const gutter = Math.max(18, Math.min(64, cssWidth * 0.04));
        const availableWidth = Math.max(120, Math.min(1560, cssWidth - gutter * 2));
        const targetWidth = availableWidth * (cssWidth < 640 ? 0.96 : 0.92);
        const fittedFontSize = Math.min(220, Math.max(28, (refSize * targetWidth) / Math.max(1, refTotalWidth)));
        const letterSpacingPx = fittedFontSize * trackingRatio;

        const padX = 20;
        const padY = 24;
        const sampleW = Math.ceil(targetWidth + padX * 2);
        const sampleH = Math.ceil(fittedFontSize * 1.25 + padY * 2);
        offscreen.width = sampleW;
        offscreen.height = sampleH;

        ctx.clearRect(0, 0, sampleW, sampleH);
        ctx.font = `400 ${fittedFontSize}px ${fontFamily}`;
        ctx.textBaseline = "middle";
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1.4, fittedFontSize * 0.026);

        const advances = chars.map((ch) => ctx.measureText(ch).width);
        const totalWidth =
          advances.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * letterSpacingPx;

        let cursorX = (sampleW - totalWidth) * 0.5;
        const centerY = sampleH * 0.52;
        for (let i = 0; i < chars.length; i += 1) {
          ctx.strokeText(chars[i], cursorX, centerY);
          ctx.fillText(chars[i], cursorX, centerY);
          cursorX += advances[i] + letterSpacingPx;
        }

        const pixels = ctx.getImageData(0, 0, sampleW, sampleH).data;
        const gridStep = cssWidth < 640 ? 1.35 : 1.75;
        const nextPointBaseSize = cssWidth < 640 ? 2.05 : 2.5;

        const offsetLeft = (cssWidth - sampleW) * 0.5;
        const offsetTop = headingCenterY - sampleH * 0.5;

        const sampledX: number[] = [];
        const sampledY: number[] = [];
        const sampledAlpha: number[] = [];

        for (let y = 0; y < sampleH; y += gridStep) {
          const iy = Math.min(sampleH - 1, Math.round(y));
          for (let x = 0; x < sampleW; x += gridStep) {
            const ix = Math.min(sampleW - 1, Math.round(x));
            const alpha = pixels[(iy * sampleW + ix) * 4 + 3] / 255;
            if (alpha > 0.16) {
              const jitterIdx = sampledX.length;
              // Full stratified sub-cell jitter eliminates regular grid moire inside letter stems.
              const jx = (hashSeed(jitterIdx * 7 + 3) - 0.5) * gridStep * 0.96;
              const jy = (hashSeed(jitterIdx * 11 + 5) - 0.5) * gridStep * 0.96;
              sampledX.push(offsetLeft + x + jx);
              sampledY.push(offsetTop + y + jy);
              sampledAlpha.push(Math.min(1, alpha * 1.18));
            }
          }
        }

        if (sampledX.length === 0) return false;

        const count = sampledX.length;
        const nextHomeX = new Float32Array(count);
        const nextHomeY = new Float32Array(count);
        const nextBaseAlpha = new Float32Array(count);
        const nextSeeds = new Float32Array(count);
        for (let i = 0; i < count; i += 1) {
          nextHomeX[i] = sampledX[i];
          nextHomeY[i] = sampledY[i];
          nextBaseAlpha[i] = sampledAlpha[i];
          nextSeeds[i] = hashSeed(i + 19);
        }

        geometry = {
          homeX: nextHomeX,
          homeY: nextHomeY,
          baseAlpha: nextBaseAlpha,
          seeds: nextSeeds,
          pointBaseSize: nextPointBaseSize,
          fittedFontSize,
          letterSpacingPx,
          totalWidth,
          wordmarkCenterYOffset: offsetTop + centerY,
        };

        if (fontReady) {
          if (wordmarkGeometryCache.size >= WORDMARK_CACHE_LIMIT) {
            const oldestKey = wordmarkGeometryCache.keys().next().value;
            if (oldestKey !== undefined) wordmarkGeometryCache.delete(oldestKey);
          }
          wordmarkGeometryCache.set(cacheKey, geometry);
        }
      }

      // Publish exact rendered glyph geometry so BrandSplash can exit cleanly.
      heading.dataset.fittedFontSize = geometry.fittedFontSize.toFixed(2);
      heading.dataset.fittedLetterSpacing = geometry.letterSpacingPx.toFixed(2);
      heading.dataset.wordmarkWidth = geometry.totalWidth.toFixed(2);
      heading.dataset.wordmarkCenterX = (stageRect.left + cssWidth * 0.5).toFixed(2);
      heading.dataset.wordmarkCenterY = (stageRect.top + geometry.wordmarkCenterYOffset).toFixed(2);

      pointBaseSize = geometry.pointBaseSize;
      particleCount = geometry.homeX.length;
      homeX = geometry.homeX;
      homeY = geometry.homeY;
      baseAlpha = geometry.baseAlpha;
      seeds = geometry.seeds;

      posX = new Float32Array(particleCount);
      posY = new Float32Array(particleCount);
      velX = new Float32Array(particleCount);
      velY = new Float32Array(particleCount);
      heat = new Float32Array(particleCount);
      gpuBuffer = new Float32Array(particleCount * FLOATS_PER_PARTICLE);

      if (!hasAnimatedEntranceOnce) {
        // First-visit ember entrance settles gently into exact Megrim coordinates.
        for (let i = 0; i < particleCount; i += 1) {
          const s = seeds[i];
          const s2 = hashSeed(i + 83);
          posX[i] = homeX[i] + (s - 0.5) * 44;
          posY[i] = homeY[i] + (s2 - 0.5) * 34;
          heat[i] = s * 0.65;
          const base = i * FLOATS_PER_PARTICLE;
          gpuBuffer[base] = posX[i];
          gpuBuffer[base + 1] = posY[i];
          gpuBuffer[base + 2] = heat[i];
          gpuBuffer[base + 3] = baseAlpha[i];
          gpuBuffer[base + 4] = s;
        }
        hasAnimatedEntranceOnce = true;
        isSettled = false;
      } else {
        // Subsequent route navigations back to "/" render crisp, settled Megrim immediately on frame 0.
        packSettledBuffer();
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, gpuBuffer.byteLength, gl.DYNAMIC_DRAW);
      heading.dataset.particlesReady = "true";
      return true;
    };

    const stepAndRender = (timeSeconds: number): boolean => {
      if (particleCount === 0 || cssWidth <= 0 || cssHeight <= 0) return false;

      if (isSettled && !pointer.active) {
        drawGpuBuffer();
        return false;
      }

      const interactRadius = cssWidth < 640 ? 62 : 106;
      const interactRadiusSq = interactRadius * interactRadius;
      const pointerSpeed = Math.hypot(pointer.vx, pointer.vy);
      const speedBoost = Math.min(1.8, pointerSpeed * 0.045);

      let maxEnergy = 0;

      for (let i = 0; i < particleCount; i += 1) {
        let px = posX[i];
        let py = posY[i];
        let vx = velX[i];
        let vy = velY[i];
        let h = heat[i];
        const hx = homeX[i];
        const hy = homeY[i];
        const s = seeds[i];

        if (pointer.active) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < interactRadiusSq) {
            const dist = Math.sqrt(distSq) + 0.001;
            const falloff = 1 - dist / interactRadius;
            const f2 = falloff * falloff;
            const nx = dx / dist;
            const ny = dy / dist;

            // Radial scatter + directional cursor wake + turbulent curl swirl.
            const burst = (2.1 + s * 3.4) * f2 * (0.65 + speedBoost);
            const swirl = (s - 0.5) * 4.6 * f2;
            vx += nx * burst - ny * swirl + pointer.vx * 0.22 * falloff;
            vy += ny * burst + nx * swirl + pointer.vy * 0.22 * falloff;
            h = Math.min(1, h + f2 * 0.58 + speedBoost * 0.22 * falloff);
          }
        }

        // Airborne ember curl drift while hot.
        if (h > 0.02) {
          const angle = timeSeconds * 2.6 + s * 37.7;
          vx += Math.cos(angle) * h * 0.28;
          vy += (Math.sin(angle) * 0.24 - 0.14) * h;
        }

        // Spring reformation back into exact Megrim coordinates.
        const dxHome = hx - px;
        const dyHome = hy - py;
        const spring = 0.056;
        vx = (vx + dxHome * spring) * 0.855;
        vy = (vy + dyHome * spring) * 0.855;

        px += vx;
        py += vy;
        h *= 0.958;

        const energy = Math.abs(hx - px) + Math.abs(hy - py) + Math.abs(vx) + Math.abs(vy) + h;
        if (energy > maxEnergy) maxEnergy = energy;

        posX[i] = px;
        posY[i] = py;
        velX[i] = vx;
        velY[i] = vy;
        heat[i] = h;

        const base = i * FLOATS_PER_PARTICLE;
        gpuBuffer[base] = px;
        gpuBuffer[base + 1] = py;
        gpuBuffer[base + 2] = h;
        gpuBuffer[base + 3] = baseAlpha[i];
        gpuBuffer[base + 4] = s;
      }

      pointer.vx *= 0.78;
      pointer.vy *= 0.78;

      // Sleep cleanly at 0% CPU/GPU once all particles have settled back to exact Megrim coordinates.
      if (!pointer.active && maxEnergy < 0.015) {
        packSettledBuffer();
        drawGpuBuffer();
        return false;
      }

      isSettled = false;
      drawGpuBuffer();
      return true;
    };

    let rafId = 0;
    let isVisible = true;
    const startTime = performance.now();

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed || reducedMotionQuery.matches || document.hidden || !isVisible) return;
      const keepRunning = stepAndRender((now - startTime) * 0.001);
      if (keepRunning) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed || reducedMotionQuery.matches || document.hidden || !isVisible || rafId !== 0) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const style = window.getComputedStyle(heading);
    const fontFamily = style.fontFamily || '"Megrim", sans-serif';

    const finishInit = () => {
      if (disposed) return;
      buildParticlesFromHeading(true);
      const keepRunning = stepAndRender(0);
      if (keepRunning) startLoop();
      window.dispatchEvent(new Event("gamoventure:wordmark-ready"));
    };

    // Synchronous path when Megrim is already loaded (every client navigation back to "/"):
    // renders crisp particles BEFORE first browser paint with zero outline flash.
    if (isMegrimLoaded(fontFamily)) {
      finishInit();
    } else if (document.fonts) {
      const primary = getPrimaryFontFamily(fontFamily, '"Megrim"');
      void Promise.allSettled([
        document.fonts.load(`400 100px ${primary}`, "GAMOVENTURE"),
        document.fonts.load('400 100px "Megrim"', "GAMOVENTURE"),
        document.fonts.ready,
      ]).then(finishInit);
    } else {
      finishInit();
    }

    const onFontsLoadingDone = () => {
      if (disposed || reducedMotionQuery.matches) return;
      if (buildParticlesFromHeading(true)) {
        const keepRunning = stepAndRender((performance.now() - startTime) * 0.001);
        if (keepRunning) startLoop();
        window.dispatchEvent(new Event("gamoventure:wordmark-ready"));
      }
    };

    if (document.fonts && document.fonts.status !== "loaded") {
      document.fonts.addEventListener?.("loadingdone", onFontsLoadingDone);
    }

    const resizeObserver = new ResizeObserver(() => {
      if (buildParticlesFromHeading(false)) {
        const keepRunning = stepAndRender((performance.now() - startTime) * 0.001);
        if (keepRunning) startLoop();
      }
    });
    resizeObserver.observe(heroSection);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible && (!isSettled || pointer.active)) startLoop();
        else if (!isVisible) stopLoop();
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(heroSection);

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotionQuery.matches || !isVisible) return;
      const rect = canvas.getBoundingClientRect();
      const nextX = event.clientX - rect.left;
      const nextY = event.clientY - rect.top;
      if (nextX < 0 || nextX > rect.width || nextY < 0 || nextY > rect.height) {
        pointer.active = false;
        return;
      }
      if (pointer.active) {
        pointer.vx = nextX - pointer.x;
        pointer.vy = nextY - pointer.y;
      }
      pointer.x = nextX;
      pointer.y = nextY;
      pointer.active = true;
      isSettled = false;
      startLoop();
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (!isSettled || pointer.active) startLoop();
    };

    const onMotionChange = () => {
      if (reducedMotionQuery.matches) {
        stopLoop();
        heading.dataset.particlesReady = "fallback";
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      } else {
        buildParticlesFromHeading(true);
        const keepRunning = stepAndRender(0);
        if (keepRunning) startLoop();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionQuery.addEventListener("change", onMotionChange);

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener("change", onMotionChange);
      document.fonts?.removeEventListener?.("loadingdone", onFontsLoadingDone);
      gl.deleteBuffer(vertexBuffer);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <>
      <canvas className="hero-wordmark-canvas" ref={canvasRef} aria-hidden="true" />
      <p className="hero-banner-name brand-wordmark" ref={headingRef} data-particles-ready="pending" aria-hidden="true">
        Gamoventure
      </p>
    </>
  );
}
