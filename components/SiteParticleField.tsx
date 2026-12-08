"use client";

import { useEffect, useRef } from "react";
import {
  buildEaseTextureData,
  buildGradientTextureData,
  buildPlaneMesh,
  COMPOSITE_FRAGMENT_SHADER,
  COMPOSITE_VERTEX_SHADER,
  EASE_TEXTURE_WIDTH,
  GAMOVENTURE_ORANGE_GRADIENT,
  GRADIENT_TEXTURE_WIDTH,
  MESH_SEGMENTS,
  STROKE_A_EASE,
  STROKE_B_EASE,
  updateVoronoiSeedsInPlace,
  VORONOI_FRAGMENT_SHADER,
  VORONOI_RESOLUTION_SCALE,
  VORONOI_SEEDS,
  VORONOI_VERTEX_SHADER,
} from "@/lib/procedural-ink";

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

export function SiteParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const contextOptions: WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    };

    const gl = canvas.getContext("webgl2", contextOptions) ?? canvas.getContext("webgl", contextOptions);
    if (!gl) return;

    const voronoiProgram = createProgram(gl, VORONOI_VERTEX_SHADER, VORONOI_FRAGMENT_SHADER);
    const compositeProgram = createProgram(gl, COMPOSITE_VERTEX_SHADER, COMPOSITE_FRAGMENT_SHADER);
    if (!voronoiProgram || !compositeProgram) {
      if (voronoiProgram) gl.deleteProgram(voronoiProgram);
      if (compositeProgram) gl.deleteProgram(compositeProgram);
      return;
    }

    const mesh = buildPlaneMesh(MESH_SEGMENTS);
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

    const easeATexture = create1DTexture(gl, buildEaseTextureData(STROKE_A_EASE), EASE_TEXTURE_WIDTH);
    const easeBTexture = create1DTexture(gl, buildEaseTextureData(STROKE_B_EASE), EASE_TEXTURE_WIDTH);
    const gradientTexture = create1DTexture(
      gl,
      buildGradientTextureData(GAMOVENTURE_ORANGE_GRADIENT),
      GRADIENT_TEXTURE_WIDTH,
    );
    if (!easeATexture || !easeBTexture || !gradientTexture) {
      gl.deleteProgram(voronoiProgram);
      gl.deleteProgram(compositeProgram);
      return;
    }

    let voronoiTexture: WebGLTexture | null = null;
    let fboWidth = 0;
    let fboHeight = 0;
    let canvasWidth = 0;
    let canvasHeight = 0;
    let dpr = 1;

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
    };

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
    };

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

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.max(1, Math.round(rect.width * dpr));
      const nextHeight = Math.max(1, Math.round(rect.height * dpr));
      if (nextWidth === canvasWidth && nextHeight === canvasHeight && voronoiTexture) return;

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
    };

    const renderFrame = (elapsedSeconds: number) => {
      if (!voronoiTexture || canvasWidth <= 0 || canvasHeight <= 0) return;

      const t = elapsedSeconds + INITIAL_TIME_OFFSET;
      updateVoronoiSeedsInPlace(seedUniformArray, VORONOI_SEEDS, t);

      const prevX = pointer.x;
      const prevY = pointer.y;
      pointer.x += (pointer.targetX - pointer.x) * 0.075;
      pointer.y += (pointer.targetY - pointer.y) * 0.075;
      pointer.vx = pointer.vx * 0.88 + (pointer.x - prevX) * 1.35;
      pointer.vy = pointer.vy * 0.88 + (pointer.y - prevY) * 1.35;
      const velMag = Math.hypot(pointer.vx, pointer.vy);
      if (velMag > 0.14) {
        const scale = 0.14 / velMag;
        pointer.vx *= scale;
        pointer.vy *= scale;
      }
      pointer.strength += (pointer.targetStrength - pointer.strength) * 0.055;

      scrollState.calm += (scrollState.targetCalm - scrollState.calm) * 0.08;
      scrollState.offset += (scrollState.targetOffset - scrollState.offset) * 0.08;

      // Subtle vertical seed drift as the visitor travels down the page.
      for (let i = 0; i < VORONOI_SEEDS.length; i += 1) {
        const direction = i % 2 === 0 ? 1 : -0.7;
        seedUniformArray[i * 2 + 1] += Math.sin(scrollState.offset * 0.6 + i) * 0.06 * direction;
      }

      // Pass 1: Quarter-resolution Voronoi pre-pass with vertex-stage warp noise.
      gl.bindFramebuffer(gl.FRAMEBUFFER, voronoiFbo);
      gl.viewport(0, 0, fboWidth, fboHeight);
      gl.useProgram(voronoiProgram);
      bindPlaneAttributes(voronoiLoc.aPosition, voronoiLoc.aUv);
      gl.uniform1f(voronoiLoc.uTime, t);
      gl.uniform1f(voronoiLoc.uScrollOffset, scrollState.offset);
      gl.uniform2fv(voronoiLoc.uSeeds, seedUniformArray);
      gl.uniform1f(voronoiLoc.uAspect, canvasWidth / canvasHeight);
      gl.uniform1f(voronoiLoc.uWarpStrength, 0.14);
      gl.uniform1f(voronoiLoc.uLineBand, 0.28 - scrollState.calm * 0.04);
      gl.uniform2f(voronoiLoc.uPointer, pointer.x, pointer.y);
      gl.uniform2f(voronoiLoc.uPointerVel, pointer.vx, pointer.vy);
      gl.uniform1f(voronoiLoc.uPointerStrength, pointer.strength);
      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);

      // Pass 2: Full-resolution hatching, multiplicative white noise, grain, and orange gradient map.
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvasWidth, canvasHeight);
      gl.useProgram(compositeProgram);
      bindPlaneAttributes(compositeLoc.aPosition, compositeLoc.aUv);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, voronoiTexture);
      gl.uniform1i(compositeLoc.uVoronoiTex, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, easeATexture);
      gl.uniform1i(compositeLoc.uEaseA, 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, easeBTexture);
      gl.uniform1i(compositeLoc.uEaseB, 2);

      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, gradientTexture);
      gl.uniform1i(compositeLoc.uGradientMap, 3);

      gl.uniform1f(compositeLoc.uTime, t);
      gl.uniform2f(compositeLoc.uResolution, canvasWidth, canvasHeight);
      const cssWidth = canvasWidth / dpr;
      const strokePeriod = (cssWidth < 640 ? 5.5 : 7.5) * dpr;
      gl.uniform1f(compositeLoc.uStrokeWidth, strokePeriod);
      gl.uniform1f(compositeLoc.uSlant, 0.78);
      gl.uniform1f(compositeLoc.uNoiseAmp, 0.94);
      gl.uniform1f(compositeLoc.uSeed, 17.4);
      gl.uniform1f(compositeLoc.uInkGain, 0.3 - scrollState.calm * 0.05);
      gl.uniform1f(compositeLoc.uStrokeGrain, 0.13 + scrollState.calm * 0.05);
      gl.uniform1f(compositeLoc.uEdge, 0.22 + scrollState.calm * 0.06);
      gl.uniform1f(compositeLoc.uGrainGain, 0.16 + scrollState.calm * 0.04);
      gl.uniform1f(compositeLoc.uCalmFactor, scrollState.calm);

      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
    };

    resize();

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    let rafId = 0;
    let startTimestamp = performance.now();
    let pausedElapsed = 0;

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (reducedMotionQuery.matches || document.hidden) return;
      pausedElapsed = (now - startTimestamp) * 0.001;
      renderFrame(pausedElapsed);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotionQuery.matches) {
        stopLoop();
        renderFrame(0);
        return;
      }
      if (document.hidden || rafId !== 0) return;
      startTimestamp = performance.now() - pausedElapsed * 1000;
      rafId = window.requestAnimationFrame(tick);
    };

    const syncScroll = () => {
      if (reducedMotionQuery.matches) {
        scrollState.targetCalm = 0;
        scrollState.targetOffset = 0;
        return;
      }
      const vh = Math.max(window.innerHeight, 1);
      const y = Math.max(window.scrollY, 0);
      scrollState.targetCalm = Math.min(1, y / (vh * 0.85));
      scrollState.targetOffset = y / vh;
    };

    syncScroll();
    scrollState.calm = scrollState.targetCalm;
    scrollState.offset = scrollState.targetOffset;
    renderFrame(0);
    startLoop();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      renderFrame(pausedElapsed);
    });
    resizeObserver.observe(canvas);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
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

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("scroll", syncScroll, { passive: true });

    const onMotionChange = () => {
      if (reducedMotionQuery.matches) {
        pointer.targetStrength = 0;
        pointer.strength = 0;
        pointer.vx = 0;
        pointer.vy = 0;
        scrollState.targetCalm = 0;
        scrollState.calm = 0;
        scrollState.targetOffset = 0;
        scrollState.offset = 0;
        stopLoop();
        renderFrame(0);
      } else {
        syncScroll();
        startLoop();
      }
    };
    reducedMotionQuery.addEventListener("change", onMotionChange);

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", syncScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener("change", onMotionChange);
      if (voronoiTexture) gl.deleteTexture(voronoiTexture);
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
  }, []);

  return (
    <div className="site-particle-field" aria-hidden="true">
      <canvas className="site-particle-canvas" ref={canvasRef} />
    </div>
  );
}
