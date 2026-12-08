"use client";

import { useEffect, useRef } from "react";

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

  vec3 paperWhite = vec3(0.985, 0.98, 0.968);
  vec3 warmApricot = vec3(1.0, 0.72, 0.54);
  vec3 moltenEmber = vec3(1.0, 0.43, 0.24);

  vec3 midMix = mix(paperWhite, warmApricot, smoothstep(0.0, 0.45, vHeat));
  vec3 color = mix(midMix, moltenEmber, smoothstep(0.38, 1.0, vHeat));
  color *= 1.0 + vHeat * 0.28;

  gl_FragColor = vec4(color * alpha, alpha);
}
`;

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

export function HeroWordmark() {
  const headingRef = useRef<HTMLParagraphElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const heading = headingRef.current;
    const canvas = canvasRef.current;
    if (!heading || !canvas) return;

    const heroSection = heading.closest<HTMLElement>(".hero");
    if (!heroSection) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotionQuery.matches) {
      heading.dataset.particlesReady = "false";
      return;
    }

    const gl =
      canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: "high-performance",
      }) ??
      canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: "high-performance",
      });

    if (!gl) {
      heading.dataset.particlesReady = "false";
      return;
    }

    const program = createParticleProgram(gl);
    const vertexBuffer = gl.createBuffer();
    if (!program || !vertexBuffer) {
      if (program) gl.deleteProgram(program);
      if (vertexBuffer) gl.deleteBuffer(vertexBuffer);
      heading.dataset.particlesReady = "false";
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
    let dpr = 1;
    let pointBaseSize = 2.6;
    let disposed = false;

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    let hasInitializedOnce = false;

    const buildParticlesFromHeading = () => {
      if (disposed || reducedMotionQuery.matches) return;

      const stageRect = canvas.getBoundingClientRect();
      const headingRect = heading.getBoundingClientRect();
      if (stageRect.width < 10 || stageRect.height < 10 || headingRect.width < 10 || headingRect.height < 10) {
        return;
      }

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssWidth = stageRect.width;
      cssHeight = stageRect.height;
      canvas.width = Math.max(1, Math.round(cssWidth * dpr));
      canvas.height = Math.max(1, Math.round(cssHeight * dpr));

      const offscreen = document.createElement("canvas");
      const ctx = offscreen.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      const style = window.getComputedStyle(heading);
      const fontFamily = style.fontFamily || "Megrim, sans-serif";
      const text = (heading.textContent || "GAMOVENTURE").trim().toUpperCase();
      const chars = [...text];

      // Measure at a 100px reference size, then scale to fill ~90% of the inner banner width.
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
      pointBaseSize = cssWidth < 640 ? 2.05 : 2.5;

      const headingCenterY = headingRect.top - stageRect.top + headingRect.height * 0.5;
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

      if (sampledX.length === 0) return;

      particleCount = sampledX.length;
      homeX = new Float32Array(particleCount);
      homeY = new Float32Array(particleCount);
      posX = new Float32Array(particleCount);
      posY = new Float32Array(particleCount);
      velX = new Float32Array(particleCount);
      velY = new Float32Array(particleCount);
      heat = new Float32Array(particleCount);
      baseAlpha = new Float32Array(particleCount);
      seeds = new Float32Array(particleCount);
      gpuBuffer = new Float32Array(particleCount * FLOATS_PER_PARTICLE);

      for (let i = 0; i < particleCount; i += 1) {
        const hx = sampledX[i];
        const hy = sampledY[i];
        const s = hashSeed(i + 19);
        const s2 = hashSeed(i + 83);
        homeX[i] = hx;
        homeY[i] = hy;
        if (!hasInitializedOnce) {
          posX[i] = hx + (s - 0.5) * 44;
          posY[i] = hy + (s2 - 0.5) * 34;
          heat[i] = s * 0.65;
        } else {
          posX[i] = hx;
          posY[i] = hy;
        }
        baseAlpha[i] = sampledAlpha[i];
        seeds[i] = s;
      }

      hasInitializedOnce = true;
      gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, gpuBuffer.byteLength, gl.DYNAMIC_DRAW);
      heading.dataset.particlesReady = "true";
    };

    const stepAndRender = (timeSeconds: number) => {
      if (particleCount === 0 || cssWidth <= 0 || cssHeight <= 0) return;

      const interactRadius = cssWidth < 640 ? 62 : 106;
      const interactRadiusSq = interactRadius * interactRadius;
      const pointerSpeed = Math.hypot(pointer.vx, pointer.vy);
      const speedBoost = Math.min(1.8, pointerSpeed * 0.045);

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

        // Airborne ember curl drift while hot, plus subtle edge breathing at rest.
        if (h > 0.02) {
          const angle = timeSeconds * 2.6 + s * 37.7;
          vx += Math.cos(angle) * h * 0.28;
          vy += (Math.sin(angle) * 0.24 - 0.14) * h;
        } else if (s > 0.9) {
          const idleAngle = timeSeconds * 1.4 + s * 62.8;
          vx += Math.cos(idleAngle) * 0.035;
          vy += Math.sin(idleAngle) * 0.035;
        }

        // Spring reformation back into exact Megrim coordinates.
        const spring = 0.056;
        vx = (vx + (hx - px) * spring) * 0.855;
        vy = (vy + (hy - py) * spring) * 0.855;

        px += vx;
        py += vy;
        h *= 0.958;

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
      stepAndRender((now - startTime) * 0.001);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (disposed || reducedMotionQuery.matches || document.hidden || !isVisible || rafId !== 0) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const init = async () => {
      try {
        if (document.fonts?.ready) {
          await document.fonts.ready;
        }
      } catch {
        // Proceed with fallback font metrics if FontFaceSet rejects.
      }
      if (disposed) return;
      buildParticlesFromHeading();
      stepAndRender(0);
      startLoop();
    };

    void init();

    const resizeObserver = new ResizeObserver(() => {
      buildParticlesFromHeading();
      stepAndRender((performance.now() - startTime) * 0.001);
    });
    resizeObserver.observe(heroSection);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(heroSection);

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotionQuery.matches) return;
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
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const onMotionChange = () => {
      if (reducedMotionQuery.matches) {
        stopLoop();
        heading.dataset.particlesReady = "false";
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      } else {
        buildParticlesFromHeading();
        startLoop();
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
      heading.dataset.particlesReady = "false";
      gl.deleteBuffer(vertexBuffer);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <>
      <canvas className="hero-wordmark-canvas" ref={canvasRef} aria-hidden="true" />
      <p className="hero-banner-name brand-wordmark" ref={headingRef} data-particles-ready="false" aria-hidden="true">
        Gamoventure
      </p>
    </>
  );
}
