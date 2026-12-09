import { chromium } from "@playwright/test";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SITE_URL = "https://karmarisedglobal.com/";
const BRIEF_URL = "https://karmarisedglobal.com/product-brief";
const FPS = 30;
const HERO_START_SEC = 8.5;
const LOOP_XFADE_SEC = 0.85;
const ACT_XFADE_SEC = 0.55;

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

async function prepareCleanPage(page) {
  await page.evaluate(async () => {
    const consentBtn = document.querySelector(".cookie-consent-btn");
    if (consentBtn) consentBtn.click();

    const style = document.createElement("style");
    style.id = "showcase-capture-overrides";
    style.textContent = `
      .chat-launcher,
      .cookie-consent,
      .hero-video-toggle,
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

async function warmImages(page, maxScroll) {
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const y = Math.round((maxScroll * i) / steps);
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(120);
  }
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
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(250);
}

async function primeHeroVideo(page) {
  await page.evaluate(async () => {
    const video = document.querySelector("video");
    if (!video) return;
    video.muted = true;
    video.removeAttribute("poster");
    try {
      await video.play();
    } catch {
      // Ignore autoplay errors; seeking still works once metadata loads.
    }
    video.pause();
  });
}

async function seekHeroVideo(page, timeSec) {
  await page.evaluate(
    (sec) =>
      new Promise((resolve) => {
        const video = document.querySelector("video");
        if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
          resolve();
          return;
        }
        const target = sec % video.duration;
        video.pause();
        if (Math.abs(video.currentTime - target) < 0.008) {
          requestAnimationFrame(() => requestAnimationFrame(resolve));
          return;
        }
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          requestAnimationFrame(() => requestAnimationFrame(resolve));
        };
        video.addEventListener("seeked", done, { once: true });
        video.currentTime = target;
        setTimeout(done, 1200);
      }),
    timeSec,
  );
}

async function scrollToExact(page, y) {
  await page.evaluate(
    (pos) =>
      new Promise((resolve) => {
        window.scrollTo({ top: pos, behavior: "instant" });
        requestAnimationFrame(() => requestAnimationFrame(resolve));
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
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `karmarise-${name}-`));
  console.log(`\n=== Building ${name} showcase (${width}x${height} @ ${FPS}fps) ===`);

  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();

  await page.goto(SITE_URL, { waitUntil: "load", timeout: 40000 });
  await page.waitForTimeout(1600);
  await prepareCleanPage(page);

  const metrics = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
  }));
  await warmImages(page, metrics.scrollHeight);
  await primeHeroVideo(page);

  const renderedClips = [];

  // Act 1: Living cinema hero -> editorial ownership reveal
  {
    const act = acts.heroToOwnership;
    const clipPath = path.join(tmpDir, "01_hero.mp4");
    const totalFrames = Math.round(act.duration * FPS);
    const holdFrames = Math.round(act.heroHold * FPS);
    console.log(`  [1/7] Hero cinema & manifesto (${act.duration}s, ${totalFrames}f)...`);
    await captureClip({
      page,
      outputPath: clipPath,
      width,
      height,
      totalFrames,
      onFrame: async (frame) => {
        const t = frame / FPS;
        await seekHeroVideo(page, HERO_START_SEC + t);
        if (frame < holdFrames) {
          await scrollToExact(page, 0);
        } else {
          const p = clamp01((frame - holdFrames) / Math.max(1, totalFrames - holdFrames - 1));
          const y = Math.round(act.endY * easeInOutQuint(p));
          await scrollToExact(page, y);
        }
      },
    });
    renderedClips.push({ path: clipPath, duration: totalFrames / FPS });
  }

  // Act 2: Four crafts scroll choreography
  {
    const act = acts.fourCrafts;
    const clipPath = path.join(tmpDir, "02_crafts.mp4");
    const totalFrames = Math.round(act.duration * FPS);
    const leadFrames = Math.round(0.35 * FPS);
    const tailFrames = Math.round(0.35 * FPS);
    const moveFrames = totalFrames - leadFrames - tailFrames;
    console.log(`  [2/7] Four crafts showcase (${act.duration}s, ${totalFrames}f)...`);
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

  // Act 3: Founders pinned scroll morph
  {
    const act = acts.founders;
    const clipPath = path.join(tmpDir, "03_founders.mp4");
    const totalFrames = Math.round(act.duration * FPS);
    const leadFrames = Math.round(0.65 * FPS);
    const tailFrames = Math.round(0.55 * FPS);
    const moveFrames = totalFrames - leadFrames - tailFrames;
    console.log(`  [3/7] Founders pinned morph (${act.duration}s, ${totalFrames}f)...`);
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

  // Act 4: Four checkpoints accordion carousel
  {
    const act = acts.checkpoints;
    const clipPath = path.join(tmpDir, "04_checkpoints.mp4");
    const totalFrames = Math.round(act.duration * FPS);
    const leadFrames = Math.round(0.45 * FPS);
    const tailFrames = Math.round(0.45 * FPS);
    const moveFrames = totalFrames - leadFrames - tailFrames;
    console.log(`  [4/7] Four checkpoints carousel (${act.duration}s, ${totalFrames}f)...`);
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

  // Act 5: Closing botanical arches (before navigating away from homepage!)
  {
    const act = acts.closingArches;
    const clipPath = path.join(tmpDir, "06_arches.mp4");
    const totalFrames = Math.round(act.duration * FPS);
    const leadFrames = Math.round(0.45 * FPS);
    const tailFrames = Math.round(0.7 * FPS);
    const moveFrames = totalFrames - leadFrames - tailFrames;
    console.log(`  [5/7] Layered botanical arches (${act.duration}s, ${totalFrames}f)...`);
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
    renderedClips.push({ path: clipPath, duration: totalFrames / FPS, slot: "arches" });
  }

  // Loop-back clip (exact pre-roll into HERO_START_SEC so loop seam is 1 frame apart!)
  {
    const clipPath = path.join(tmpDir, "07_loopback.mp4");
    const totalFrames = Math.round(LOOP_XFADE_SEC * FPS);
    console.log(`  [6/7] Seamless hero loop-back tail (${LOOP_XFADE_SEC}s, ${totalFrames}f)...`);
    await scrollToExact(page, 0);
    await captureClip({
      page,
      outputPath: clipPath,
      width,
      height,
      totalFrames,
      onFrame: async (frame) => {
        const offsetFromEnd = (totalFrames - frame) / FPS;
        await seekHeroVideo(page, HERO_START_SEC - offsetFromEnd);
        await scrollToExact(page, 0);
      },
    });
    renderedClips.push({ path: clipPath, duration: totalFrames / FPS, slot: "loopback" });
  }

  // Act 5b (inserted before arches in final edit): Interactive /product-brief
  {
    const act = acts.productBrief;
    const clipPath = path.join(tmpDir, "05_brief.mp4");
    const totalFrames = Math.round(act.duration * FPS);
    console.log(`  [7/7] Interactive Product Brief (${act.duration}s, ${totalFrames}f)...`);
    await page.goto(BRIEF_URL, { waitUntil: "load", timeout: 40000 });
    await page.waitForTimeout(1000);
    await prepareCleanPage(page);
    await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll("img"));
      await Promise.all(imgs.map((img) => img.decode().catch(() => {})));
    });

    const clickFrame1 = Math.round(0.75 * FPS);
    const clickFrame2 = Math.round(1.55 * FPS);

    await captureClip({
      page,
      outputPath: clipPath,
      width,
      height,
      totalFrames,
      onFrame: async (frame) => {
        if (frame === clickFrame1) {
          await page
            .getByText(/Leather goods/i)
            .first()
            .click({ force: true, timeout: 1500 })
            .catch(() => {});
        } else if (frame === clickFrame2) {
          await page
            .getByText(/Clothing/i)
            .first()
            .click({ force: true, timeout: 1500 })
            .catch(() => {});
        }
        const p = clamp01(frame / Math.max(1, totalFrames - 1));
        const y = Math.round(act.startY + (act.endY - act.startY) * easeInOutCubic(p));
        await scrollToExact(page, y);
      },
    });

    // Order: hero -> crafts -> founders -> checkpoints -> brief -> arches -> loopback
    const archesClip = renderedClips.splice(renderedClips.findIndex((c) => c.slot === "arches"), 1)[0];
    const loopbackClip = renderedClips.splice(renderedClips.findIndex((c) => c.slot === "loopback"), 1)[0];
    renderedClips.push({ path: clipPath, duration: totalFrames / FPS });
    renderedClips.push(archesClip);
    renderedClips.push(loopbackClip);
  }

  await context.close();

  const xfadeDurations = [
    ACT_XFADE_SEC,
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
      outputVideo: path.join(OUT_VIDEO_DIR, "karmarise-d-global-desktop.mp4"),
      posterOutputs: [
        path.join(OUT_IMAGE_DIR, "karmarise-d-global-desktop-poster.webp"),
        path.join(OUT_IMAGE_DIR, "karmarise-d-global-hero.webp"),
      ],
      acts: {
        heroToOwnership: { duration: 4.8, heroHold: 2.8, endY: 960 },
        fourCrafts: { duration: 4.0, startY: 1690, endY: 2680 },
        founders: { duration: 4.4, startY: 3360, endY: 5380 },
        checkpoints: { duration: 4.4, startY: 6120, endY: 8960 },
        productBrief: { duration: 2.8, startY: 0, endY: 180 },
        closingArches: { duration: 3.4, startY: 11040, endY: 12680 },
      },
    });

    await buildVariant(browser, {
      name: "mobile",
      width: 390,
      height: 844,
      crf: 22,
      outputVideo: path.join(OUT_VIDEO_DIR, "karmarise-d-global-mobile.mp4"),
      posterOutputs: [path.join(OUT_IMAGE_DIR, "karmarise-d-global-mobile-poster.webp")],
      acts: {
        heroToOwnership: { duration: 4.4, heroHold: 2.6, endY: 890 },
        fourCrafts: { duration: 3.8, startY: 1720, endY: 3480 },
        founders: { duration: 3.8, startY: 4680, endY: 5720 },
        checkpoints: { duration: 3.8, startY: 6410, endY: 7500 },
        productBrief: { duration: 2.6, startY: 0, endY: 260 },
        closingArches: { duration: 3.0, startY: 9520, endY: 10220 },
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
