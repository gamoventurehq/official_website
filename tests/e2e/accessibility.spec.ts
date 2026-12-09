import { expect, test } from "@playwright/test";

test("home content and skip link work without JavaScript", async ({ browser, baseURL, viewport }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.locator(".brand-splash")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
  await expect(page.locator("main")).not.toHaveAttribute("inert", "");
  await context.close();
});

test("introduction skips, restores access, runs once, and supports replay", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const dialog = page.getByRole("dialog", { name: "Gamoventure introduction" });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("button", { name: "Skip introduction" })).toBeFocused();
  await page.getByRole("button", { name: "Skip introduction" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator(".site-frame")).not.toHaveAttribute("inert", "");
  await page.goto("/about");
  await page.goBack();
  await expect(page.locator("main h1")).toBeVisible();
  await expect(dialog).toHaveCount(0);
  const replay = page.getByRole("button", { name: "Replay intro" });
  await replay.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(replay).toBeFocused();
});

test("reduced motion skips the introduction and hides replay", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".brand-splash")).toHaveCount(0);
  await expect(page.locator(".hero-replay")).toBeHidden();
  await expect(page.locator(".industry-marquee-item")).toHaveCount(4);
});

test("work page renders frameless client showcases without iframes or chrome controls", async ({ page }) => {
  await page.goto("/work");
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Interact" })).toHaveCount(0);
  await expect(page.locator(".work-gallery-item")).toHaveCount(3);

  for (const id of ["karmarise-d-global", "almarise-d-brand"] as const) {
    const showcaseVideo = page.locator(`#${id} video.work-gallery-video`);
    await expect(showcaseVideo).toHaveCount(1);
    const audioState = await showcaseVideo.evaluate((el: HTMLVideoElement) => ({
      muted: el.muted,
      defaultMuted: el.defaultMuted,
      volume: el.volume,
    }));
    expect(audioState.muted).toBe(true);
    expect(audioState.defaultMuted).toBe(true);
    expect(audioState.volume).toBe(0);
  }

  await expect(
    page.locator('#shree-maruti-transport a[href="https://www.shreemarutitransportservice.in/"]'),
  ).toBeVisible();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator("video.work-gallery-video")).toHaveCount(0);
  await expect(page.locator(".work-gallery-poster img")).toHaveCount(3);
});

test("studio mediums strip renders four static pillars without infinite marquee animation", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("gamoventure:splash-seen", "true"));
  await page.goto("/");
  await expect(page.locator(".industry-strip-list .industry-marquee-item")).toHaveCount(4);
  await expect(page.locator(".industry-marquee-track")).toHaveCount(0);
});

test("persistent navigation shows inline links on desktop and minimal dropdown on mobile", async ({ page }, testInfo) => {
  await page.addInitScript(() => sessionStorage.setItem("gamoventure:splash-seen", "true"));
  await page.goto("/");

  await expect(page.locator(".site-nav-wrap")).toHaveCSS("position", "fixed");

  if (testInfo.project.name === "desktop") {
    const desktopLinks = page.locator(".desktop-nav-links a");
    await expect(desktopLinks).toHaveCount(3);
    await expect(page.locator(".nav-menu-trigger")).toBeHidden();
    await expect(page.locator("#mobile-nav-menu")).toBeHidden();

    await page.locator(".desktop-nav-links").getByRole("link", { name: "Work" }).click();
    await expect(page).toHaveURL(/\/work$/);
    await expect(page.locator(".desktop-nav-links").getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");
  } else {
    const trigger = page.locator(".nav-menu-trigger");
    const dropdown = page.locator("#mobile-nav-menu");
    await expect(page.locator(".desktop-nav-links")).toBeHidden();
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-label", "Open navigation menu");
    await expect(dropdown).toHaveAttribute("data-open", "false");

    await trigger.click();
    await expect(dropdown).toHaveAttribute("data-open", "true");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toHaveAttribute("aria-label", "Close navigation menu");

    // Outside tap dismisses the dropdown.
    await page.locator("main").click({ position: { x: 20, y: 420 } });
    await expect(dropdown).toHaveAttribute("data-open", "false");

    await trigger.click();
    await dropdown.getByRole("link", { name: "Work" }).click();
    await expect(page).toHaveURL(/\/work$/);
    await expect(dropdown).toHaveAttribute("data-open", "false");
  }
});

test("mobile dropdown navigation handles Escape and reduced motion cleanly", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "desktop", "Dropdown menu is shown on compact viewports only");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const dropdown = page.locator("#mobile-nav-menu");
  await expect(dropdown).toHaveAttribute("data-open", "true");

  await page.keyboard.press("Escape");
  await expect(dropdown).toHaveAttribute("data-open", "false");
  await expect(dropdown).toHaveAttribute("data-instant", "true");
  await expect(page.locator(".nav-menu-trigger")).toBeFocused();

  // Moving keyboard focus outside the header closes the dropdown automatically.
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(dropdown).toHaveAttribute("data-open", "true");
  await page.locator(".hero-explore").focus();
  await expect(dropdown).toHaveAttribute("data-open", "false");
});

test("vector brand mark floats boxlessly over particles and loader centers emblem without wordmark text", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  // Loader renders only the centered inline SVG emblem animation (zero wordmark text, zero raster PNG layers).
  const dialog = page.getByRole("dialog", { name: "Gamoventure introduction" });
  await expect(dialog).toBeVisible();
  const dialogSnapshot = await page.evaluate(() => {
    const dlg = document.querySelector<HTMLElement>('[role="dialog"][aria-label="Gamoventure introduction"]');
    const emblem = dlg?.querySelector<HTMLElement>(".splash-emblem");
    if (!dlg || !emblem) return null;
    const rect = emblem.getBoundingClientRect();
    return {
      dx: Math.abs((rect.left + rect.width * 0.5) - window.innerWidth * 0.5),
      dy: Math.abs((rect.top + rect.height * 0.5) - window.innerHeight * 0.5),
      brandMarks: dlg.querySelectorAll("svg.brand-mark").length,
      wordmarks: dlg.querySelectorAll(".splash-wordmark").length,
      imgs: dlg.querySelectorAll("img").length,
    };
  });
  expect(dialogSnapshot).not.toBeNull();
  expect(dialogSnapshot!.dx).toBeLessThanOrEqual(4);
  expect(dialogSnapshot!.dy).toBeLessThanOrEqual(4);
  expect(dialogSnapshot!.brandMarks).toBe(1);
  expect(dialogSnapshot!.wordmarks).toBe(0);
  expect(dialogSnapshot!.imgs).toBe(0);

  // Navbar emblem floats directly over particles (no dark sticker box, no border, inline SVG only).
  const navIcon = page.locator(".site-nav .wordmark--icon");
  await expect(navIcon).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(navIcon).toHaveCSS("border-top-width", "0px");
  await expect(navIcon.locator("svg.brand-mark")).toHaveCount(1);
  await expect(navIcon.locator("img")).toHaveCount(0);

  // Loader exits cleanly on its own and clears the pre-paint splash gate.
  await expect(dialog).toHaveCount(0, { timeout: 6000 });
  const gateAttr = await page.evaluate(() => document.documentElement.dataset.splashGate ?? null);
  expect(gateAttr).toBeNull();
});

test("AlmaRise and KarmaRise landing and case showcase videos play silently, toggle playback, and respect reduced motion", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("gamoventure:splash-seen", "true"));
  await page.goto("/");

  for (const entry of [
    { selector: ".work-showcase-frame--almarise", name: "AlmaRise D Brand" },
    { selector: ".work-showcase-frame--karmarise", name: "KarmaRise D Global" },
  ] as const) {
    const frame = page.locator(entry.selector);
    await expect(frame).toBeVisible();
    const video = frame.locator("video.work-showcase-video");
    await expect(video).toHaveCount(1);
    const audioState = await video.evaluate((el: HTMLVideoElement) => ({
      muted: el.muted,
      defaultMuted: el.defaultMuted,
      volume: el.volume,
    }));
    expect(audioState.muted).toBe(true);
    expect(audioState.defaultMuted).toBe(true);
    expect(audioState.volume).toBe(0);

    const toggle = frame.getByRole("button", { name: new RegExp(`Pause ${entry.name} showcase video`, "i") });
    await expect(toggle).toBeVisible();
    const box = await toggle.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);

    await toggle.click();
    const playToggle = frame.getByRole("button", { name: new RegExp(`Play ${entry.name} showcase video`, "i") });
    await expect(playToggle).toBeVisible();
    await expect(playToggle).not.toHaveAttribute("aria-pressed");
    expect(await video.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true);
  }

  await page.goto("/work/almarise-d-brand");
  const caseStage = page.locator(".case-walkthrough-stage--almarise-d-brand");
  await expect(caseStage).toBeVisible();
  const caseVideo = caseStage.locator("video.case-walkthrough-video");
  await expect(caseVideo).toHaveCount(1);
  const caseAudio = await caseVideo.evaluate((el: HTMLVideoElement) => ({
    muted: el.muted,
    defaultMuted: el.defaultMuted,
    volume: el.volume,
  }));
  expect(caseAudio.muted).toBe(true);
  expect(caseAudio.defaultMuted).toBe(true);
  expect(caseAudio.volume).toBe(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(caseStage.locator("video.case-walkthrough-video")).toHaveCount(0);
  await expect(caseStage.locator(".case-walkthrough-poster img")).toBeVisible();

  await page.goto("/");
  await expect(page.locator("video.work-showcase-video")).toHaveCount(0);
  await expect(page.locator(".work-showcase-frame--almarise .work-showcase-poster img")).toBeVisible();
  await expect(page.locator(".work-showcase-frame--karmarise .work-showcase-poster img")).toBeVisible();
});
