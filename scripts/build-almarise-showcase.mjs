import { chromium } from "@playwright/test";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SITE_URL = "https://almarisedbrand.com/";
const ABOUT_URL = "https://almarisedbrand.com/about";
const FPS = 30;
const LOOP_XFADE_SEC = 0.85;
const ACT_XFADE_SEC = 0.55;
const SPIRAL_TEXTURE_COUNT = 9;

const ROOT_DIR = process.cwd();
const OUT_VIDEO_DIR = path.join(ROOT_DIR, "public", "videos", "work");
const OUT_IMAGE_DIR = path.join(ROOT_DIR, "public", "images", "work");

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const easeInOutQuint = (t) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

const clamp01 = (v) => Math.max(0, Math.min(1, v));

function spawnClipEncoder(outputPath, width, height) {
  const args = [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "image2pipe",
    "-vcodec",
    "mjpeg",
    "-framerate",
    String(FPS),
    "-i",
    "-",
    "-vf",
    `scale=${width}:${height}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1`,
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "14",
    "-pix_fmt",
    "yuv420p",
    "-r",
    String(FPS),
    outputPath,
  ];
  const proc = spawn("ffmpeg", args, { stdio: ["pipe", "ignore", "pipe"] });
  let stderr = "";
  let spawnError = null;
  proc.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
  });
  proc.on("error", (err) => {
    spawnError = err;
  });

  const writeFrame = (buffer) =>
    new Promise((resolve, reject) => {
      if (spawnError) return reject(spawnError);
      if (!proc.stdin.write(buffer)) {
        proc.stdin.once("drain", resolve);
      } else {
        resolve();
      }
    });

  const finish = () =>
    new Promise((resolve, reject) => {
      if (spawnError) return reject(spawnError);
      proc.on("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`ffmpeg clip encode failed (${code}): ${stderr}`));
      });
      proc.stdin.end();
    });

  return { writeFrame, finish };
}

async function installStepClock(context) {
  await context.addInitScript(() => {
    const nativePerfNow = performance.now.bind(performance);
    const nativeDateNow = Date.now.bind(Date);
    const nativeRAF = window.requestAnimationFrame.bind(window);
    const nativeCAF = window.cancelAnimationFrame.bind(window);

    let enabled = false;
    let virtualPerf = 0;
    let virtualDate = 0;
    let nextId = 1;
    const pending = new Map();

    window.__nativeRAF = nativeRAF;
    performance.now = () => (enabled ? virtualPerf : nativePerfNow());
    Date.now = () => (enabled ? virtualDate : nativeDateNow());

    window.requestAnimationFrame = (cb) => {
      if (!enabled) return nativeRAF(cb);
      const id = nextId++;
      pending.set(id, cb);
      return id;
    };

    window.cancelAnimationFrame = (id) => {
      if (pending.has(id)) {
        pending.delete(id);
        return;
      }
      return nativeCAF(id);
    };

    window.__stepClock = {
      enable() {
        if (enabled) return Promise.resolve();
        virtualPerf = nativePerfNow();
        virtualDate = nativeDateNow();
        enabled = true;
        return new Promise((resolve) =>
          nativeRAF(() => nativeRAF(() => resolve())),
        );
      },
      disable() {
        if (!enabled) return;
        enabled = false;
        const callbacks = Array.from(pending.values());
        pending.clear();
        for (const cb of callbacks) {
          nativeRAF(cb);
        }
      },
      advance(dtMs) {
        if (!enabled) return Promise.resolve();
        virtualPerf += dtMs;
        virtualDate += dtMs;
        const batch = Array.from(pending.entries());
        pending.clear();
        for (const [, cb] of batch) {
          try {
            cb(virtualPerf);
          } catch {
            // Ignore animation callback errors during deterministic stepping.
          }
        }
        return new Promise((resolve) => nativeRAF(() => resolve()));
      },
    };
  });
}

async function prepareCleanPage(page) {
  await page.evaluate(async () => {
    const consentBtn = document.querySelector(".cookie-consent-btn");
    if (consentBtn) consentBtn.click();

    const style = document.createElement("style");
    style.id = "showcase-capture-overrides";
    style.textContent = `
      .chat-launcher,
      .cookie-consent,
      [role="dialog"][aria-label*="cookie" i] {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
      }
      ::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
      }
      html, body {
        scrollbar-width: none !important;
      }
    `;
    document.head.appendChild(style);

    // Eager-load every image so scroll captures have zero pop-in.
    for (const img of document.querySelectorAll("img")) {
      img.loading = "eager";
    }
    await document.fonts.ready;
  });
}

async function warmImagesAndSpiral(page, maxScroll, spiralY, loadedSpiralSlides) {
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const y = Math.round((maxScroll * i) / steps);
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(140);
  }

  // Park squarely on #summer until all 9 WebGL spiral textures finish loading & uploading.
  await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: "instant" }), spiralY);
  const deadline = Date.now() + 18000;
  while (loadedSpiralSlides.size < SPIRAL_TEXTURE_COUNT && Date.now() < deadline) {
    await page.waitForTimeout(200);
  }
  console.log(`  Spiral textures loaded: ${loadedSpiralSlides.size}/${SPIRAL_TEXTURE_COUNT}`);
  await page.waitForTimeout(900);

  // Decode all DOM images (including both light and dark header logo variants).
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? img.decode().catch(() => {})
          : new Promise((resolve) => {
              img.addEventListener("load", resolve, { once: true });
              img.addEventListener("error", resolve, { once: true });
              setTimeout(resolve, 2500);
            }),
      ),
    );
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForTimeout(350);
}

async function scrollToExact(page, y) {
  await page.evaluate(
    (pos) =>
      new Promise((resolve) => {
        const raf = window.__nativeRAF || window.requestAnimationFrame.bind(window);
        window.scrollTo({ top: pos, behavior: "instant" });
        raf(() => raf(resolve));
      }),
    y,
  );
}

async function captureClip({ page, outputPath, width, height, totalFrames, onFrame }) {
  const encoder = spawnClipEncoder(outputPath, width, height);
  for (let frame = 0; frame < totalFrames; frame++) {
    await onFrame(frame, totalFrames);
    const jpeg = await page.screenshot({ type: "jpeg", quality: 94 });
    await encoder.writeFrame(jpeg);
  }
  await encoder.finish();
}

function stitchClipsWithCrossfades({ clips, xfadeDurations, outputPath, crf }) {
  const inputs = clips.flatMap((clip) => ["-i", clip.path]);
  const filterParts = [];

  for (let i = 0; i < clips.length; i++) {
    filterParts.push(`[${i}:v]setpts=PTS-STARTPTS,format=yuv420p[v${i}]`);
  }

  let currentLabel = "v0";
  let cumulativeDuration = clips[0].duration;

  for (let i = 1; i < clips.length; i++) {
    const fadeDur = xfadeDurations[i - 1];
    const offset = Math.max(0, cumulativeDuration - fadeDur);
    const outLabel = i === clips.length - 1 ? "vout" : `xf${i}`;
    filterParts.push(
      `[${currentLabel}][v${i}]xfade=transition=fade:duration=${fadeDur.toFixed(3)}:offset=${offset.toFixed(3)}[${outLabel}]`,
    );
    cumulativeDuration = offset + clips[i].duration;
    currentLabel = outLabel;
  }

  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      ...inputs,
      "-filter_complex",
      filterParts.join(";"),
      "-map",
      `[${currentLabel}]`,
      "-c:v",
      "libx264",
      "-profile:v",
      "high",
      "-level",
      "4.1",
      "-pix_fmt",
      "yuv420p",
      "-colorspace",
      "bt709",
      "-color_primaries",
      "bt709",
      "-color_trc",
      "bt709",
      "-crf",
      String(crf),
      "-preset",
      "slow",
      "-r",
      String(FPS),
      "-movflags",
      "+faststart",
      "-an",
      outputPath,
    ],
    { stdio: "inherit" },
  );

  return cumulativeDuration;
}

function exportPosterWebp(videoPath, outWebpPath, quality = 86) {
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-i",
      videoPath,
      "-frames:v",
      "1",
      "-c:v",
      "libwebp",
      "-quality",
      String(quality),
      outWebpPath,
    ],
    { stdio: "inherit" },
  );
}

async function buildVariant(browser, variant) {
  const { name, width, height, crf, outputVideo, posterOutputs, acts } = variant;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `almarise-${name}-`));
  console.log(`\n=== Building ${name} showcase (${width}x${height} @ ${FPS}fps) ===`);

  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: "no-preference",
  });
  await installStepClock(context);
  const page = await context.newPage();

  const loadedSpiralSlides = new Set();
  page.on("response", (res) => {
    const url = res.url();
    if (res.status() === 200 && /\/images\/maria\/spiral\/slide-\d+\.webp/i.test(url)) {
      loadedSpiralSlides.add(url);
    }
  });

  await page.goto(SITE_URL, { waitUntil: "load", timeout: 45000 });
  await page.waitForTimeout(1600);
  await prepareCleanPage(page);

  const metrics = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
  }));
  await warmImagesAndSpiral(page, metrics.scrollHeight, acts.summerSpiral.startY, loadedSpiralSlides);

  const renderedClips = [];

  // Act 1: Editorial portrait hero -> kinetic marquee & manifesto reveal
  {
    const act = acts.heroReveal;
    const clipPath = path.join(tmpDir, "01_hero.mp4");
    const totalFrames = Math.round(act.duration * FPS);
    const holdFrames = Math.round(act.heroHold * FPS);
    const tailFrames = Math.round(act.tailHold * FPS);
    const moveFrames = totalFrames - holdFrames - tailFrames;
    console.log(`  [1/6] Editorial hero & marquee reveal (${act.duration}s, ${totalFrames}f)...`);
    await scrollToExact(page, 0);
    await page.waitForTimeout(250);
    await captureClip({
      page,
      outputPath: clipPath,
      width,
      height,
      totalFrames,
      onFrame: async (frame) => {
        if (frame < holdFrames) {
          await scrollToExact(page, 0);
        } else {
          const p = clamp01((frame - holdFrames) / Math.max(1, moveFrames - 1));
          const y = Math.round(act.endY * easeInOutQuint(p));
          await scrollToExact(page, y);
        }
      },
    });
    renderedClips.push({ path: clipPath, duration: totalFrames / FPS });
  }

  // Act 2: Three lines, one origin (Reborn -> Organic -> Home Decor)
  {
    const act = acts.threeLines;
    const clipPath = path.join(tmpDir, "02_lines.mp4");
    const totalFrames = Math.round(act.duration * FPS);
    const leadFrames = Math.round(0.45 * FPS);
    const tailFrames = Math.round(0.45 * FPS);
    const moveFrames = totalFrames - leadFrames - tailFrames;
    console.log(`  [2/6] Three lines collection sweep (${act.duration}s, ${totalFrames}f)...`);
    // Scroll slightly inside #lines first so the header contrast & dark logo settle cleanly.
    await scrollToExact(page, act.startY);
    await page.waitForTimeout(450);
    await page.evaluate(async () => {
      const headerImgs = Array.from(document.querySelectorAll("header img"));
      await Promise.all(headerImgs.map((img) => img.decode().catch(() => {})));
    });
    await captureClip({
      page,
      outputPath: clipPath,
      width,
      height,
      totalFrames,
      onFrame: async (frame) => {
        const p = clamp01((frame - leadFrames) / Math.max(1, moveFrames - 1));
        const y = Math.round(act.startY + (act.endY - act.startY) * easeInOutCubic(p));
        await scrollToExact(page, y);
      },
    });
    renderedClips.push({ path: clipPath, duration: totalFrames / FPS });
  }

  // Act 3: Coming soon for summer — 3D WebGL rotating spiral gallery (deterministic 30fps!)
  {
    const act = acts.summerSpiral;
    const clipPath = path.join(tmpDir, "03_summer_spiral.mp4");
    const totalFrames = Math.round(act.duration * FPS);
    console.log(`  [3/6] 3D WebGL summer spiral (${act.duration}s, ${totalFrames}f)...`);
    await scrollToExact(page, act.startY);
    await page.waitForTimeout(500);
    await page.evaluate(() => window.__stepClock.enable());
    try {
      await captureClip({
        page,
        outputPath: clipPath,
        width,
        height,
        totalFrames,
        onFrame: async (frame) => {
          const p = clamp01(frame / Math.max(1, totalFrames - 1));
          const y = Math.round(act.startY + (act.endY - act.startY) * easeInOutCubic(p));
          await scrollToExact(page, y);
          await page.evaluate((dt) => window.__stepClock.advance(dt), act.stepMs);
        },
      });
    } finally {
      await page.evaluate(() => window.__stepClock.disable());
    }
    renderedClips.push({ path: clipPath, duration: totalFrames / FPS });
  }

  // Act 5 (recorded before leaving homepage, stitched after /about): Atelier & Interactive Early List
  {
    const act = acts.atelierEarlyList;
    const clipPath = path.join(tmpDir, "05_atelier.mp4");
    const totalFrames = Math.round(act.duration * FPS);
    const clickFrame = Math.round(act.b2bClickSec * FPS);
    console.log(`  [4/6] Sunlit atelier & interactive early list (${act.duration}s, ${totalFrames}f)...`);
    await scrollToExact(page, act.startY);
    await page.waitForTimeout(400);
    await captureClip({
      page,
      outputPath: clipPath,
      width,
      height,
      totalFrames,
      onFrame: async (frame) => {
        if (frame === clickFrame) {
          await page
            .getByText(/Boutique or store/i)
            .first()
            .click({ force: true, timeout: 1500 })
            .catch(() => {});
        }
        const p = clamp01(frame / Math.max(1, totalFrames - 1));
        const y = Math.round(act.startY + (act.endY - act.startY) * easeInOutCubic(p));
        await scrollToExact(page, y);
      },
    });
    renderedClips.push({ path: clipPath, duration: totalFrames / FPS, slot: "atelier" });
  }

  // Loop-back clip (exact return to y=0 hero so loop seam into Frame 0 is 100% seamless)
  {
    const clipPath = path.join(tmpDir, "06_loopback.mp4");
    const totalFrames = Math.round(LOOP_XFADE_SEC * FPS);
    console.log(`  [5/6] Seamless hero loop-back tail (${LOOP_XFADE_SEC}s, ${totalFrames}f)...`);
    await scrollToExact(page, 0);
    await page.waitForTimeout(400);
    await captureClip({
      page,
      outputPath: clipPath,
      width,
      height,
      totalFrames,
      onFrame: async () => {
        await scrollToExact(page, 0);
      },
    });
    renderedClips.push({ path: clipPath, duration: totalFrames / FPS, slot: "loopback" });
  }

  // Act 4 (stitched between 3D spiral and atelier for dark -> light -> warm-photo rhythm): /about Story
  {
    const act = acts.aboutStory;
    const clipPath = path.join(tmpDir, "04_about.mp4");
    const totalFrames = Math.round(act.duration * FPS);
    const leadFrames = Math.round(0.45 * FPS);
    const tailFrames = Math.round(0.45 * FPS);
    const moveFrames = totalFrames - leadFrames - tailFrames;
    console.log(`  [6/6] About story & artisan craft (${act.duration}s, ${totalFrames}f)...`);
    await page.goto(ABOUT_URL, { waitUntil: "load", timeout: 45000 });
    await page.waitForTimeout(1200);
    await prepareCleanPage(page);
    await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll("img"));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? img.decode().catch(() => {})
            : new Promise((resolve) => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
                setTimeout(resolve, 2500);
              }),
        ),
      );
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    await page.waitForTimeout(300);

    await captureClip({
      page,
      outputPath: clipPath,
      width,
      height,
      totalFrames,
      onFrame: async (frame) => {
        const p = clamp01((frame - leadFrames) / Math.max(1, moveFrames - 1));
        const y = Math.round(act.startY + (act.endY - act.startY) * easeInOutCubic(p));
        await scrollToExact(page, y);
      },
    });

    // Final order: hero -> lines -> spiral -> about -> atelier -> loopback
    const atelierClip = renderedClips.splice(renderedClips.findIndex((c) => c.slot === "atelier"), 1)[0];
    const loopbackClip = renderedClips.splice(renderedClips.findIndex((c) => c.slot === "loopback"), 1)[0];
    renderedClips.push({ path: clipPath, duration: totalFrames / FPS });
    renderedClips.push(atelierClip);
    renderedClips.push(loopbackClip);
  }

  await context.close();

  const xfadeDurations = [
    ACT_XFADE_SEC,
    ACT_XFADE_SEC,
    ACT_XFADE_SEC,
    ACT_XFADE_SEC,
    LOOP_XFADE_SEC,
  ];

  console.log(`  Stitching ${renderedClips.length} acts into ${path.relative(ROOT_DIR, outputVideo)}...`);
  const finalDuration = stitchClipsWithCrossfades({
    clips: renderedClips,
    xfadeDurations,
    outputPath: outputVideo,
    crf,
  });

  for (const posterPath of posterOutputs) {
    exportPosterWebp(outputVideo, posterPath);
  }

  const stat = fs.statSync(outputVideo);
  console.log(
    `  Done ${name}: ${finalDuration.toFixed(2)}s, ${(stat.size / (1024 * 1024)).toFixed(2)} MB`,
  );

  fs.rmSync(tmpDir, { recursive: true, force: true });
}

async function main() {
  fs.mkdirSync(OUT_VIDEO_DIR, { recursive: true });
  fs.mkdirSync(OUT_IMAGE_DIR, { recursive: true });

  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await buildVariant(browser, {
      name: "desktop",
      width: 1440,
      height: 900,
      crf: 21,
      outputVideo: path.join(OUT_VIDEO_DIR, "almarise-d-brand-desktop.mp4"),
      posterOutputs: [path.join(OUT_IMAGE_DIR, "almarise-d-brand-desktop-poster.webp")],
      acts: {
        heroReveal: { duration: 4.8, heroHold: 0.9, tailHold: 0.55, endY: 1820 },
        threeLines: { duration: 5.2, startY: 2860, endY: 4350 },
        summerSpiral: { duration: 4.8, startY: 5224, endY: 6200, stepMs: 44 },
        aboutStory: { duration: 3.2, startY: 0, endY: 460 },
        atelierEarlyList: { duration: 3.4, startY: 7180, endY: 7500, b2bClickSec: 1.45 },
      },
    });

    await buildVariant(browser, {
      name: "mobile",
      width: 390,
      height: 844,
      crf: 22,
      outputVideo: path.join(OUT_VIDEO_DIR, "almarise-d-brand-mobile.mp4"),
      posterOutputs: [path.join(OUT_IMAGE_DIR, "almarise-d-brand-mobile-poster.webp")],
      acts: {
        heroReveal: { duration: 3.6, heroHold: 1.05, tailHold: 0.5, endY: 310 },
        threeLines: { duration: 5.0, startY: 1050, endY: 2170 },
        summerSpiral: { duration: 4.4, startY: 2997, endY: 2997, stepMs: 52 },
        aboutStory: { duration: 3.4, startY: 0, endY: 1120 },
        atelierEarlyList: { duration: 3.4, startY: 3841, endY: 3920, b2bClickSec: 1.45 },
      },
    });
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
