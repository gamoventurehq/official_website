import zlib from "node:zlib";
import { expect, test } from "@playwright/test";

function decodePngMeanLuminance(
  buf: Buffer,
  rect: { x: number; y: number; width: number; height: number },
): number {
  let pos = 8;
  let width = 0;
  let height = 0;
  let colorType = 6;
  const idat: Buffer[] = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString("ascii");
    const data = buf.subarray(pos + 8, pos + 8 + len);
    pos += 12 + len;
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
  }
  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const px = new Uint8Array(width * height * bpp);
  const paeth = (a: number, b: number, c: number) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  let off = 0;
  for (let y = 0; y < height; y += 1) {
    const f = raw[off++];
    const row = y * stride;
    for (let x = 0; x < stride; x += 1) {
      const v = raw[off++];
      const a = x >= bpp ? px[row + x - bpp] : 0;
      const b = y > 0 ? px[row - stride + x] : 0;
      const c = x >= bpp && y > 0 ? px[row - stride + x - bpp] : 0;
      px[row + x] =
        f === 1 ? (v + a) & 255 : f === 2 ? (v + b) & 255 : f === 3 ? (v + ((a + b) >> 1)) & 255 : f === 4 ? (v + paeth(a, b, c)) & 255 : v;
    }
  }
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const x0 = Math.max(0, Math.floor(rect.x));
  const y0 = Math.max(0, Math.floor(rect.y));
  const x1 = Math.min(width - 1, Math.ceil(rect.x + rect.width));
  const y1 = Math.min(height - 1, Math.ceil(rect.y + rect.height));
  let sum = 0;
  let count = 0;
  for (let y = y0; y <= y1; y += 2) {
    for (let x = x0; x <= x1; x += 2) {
      const i = (y * width + x) * bpp;
      sum += 0.2126 * lin(px[i]) + 0.7152 * lin(px[i + 1]) + 0.0722 * lin(px[i + 2]);
      count += 1;
    }
  }
  return count > 0 ? sum / count : 0;
}

function rgbColorLuminance(color: string): number {
  const channels = color
    .match(/[\d.]+/g)!
    .slice(0, 3)
    .map(Number)
    .map((c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

const paths = [
  "/",
  "/about",
  "/capabilities",
  "/capabilities/brand-identity",
  "/capabilities/websites",
  "/capabilities/visual-production",
  "/capabilities/social-presence",
  "/work",
  "/work/karmarise-d-global",
  "/work/almarise-d-brand",
  "/work/shree-maruti-transport",
  "/contact",
  "/privacy",
  "/terms",
  "/for-ai",
];

test("capability detail blocks sit openly on the calmed WebGL canvas with readable rendered contrast", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/capabilities");
  const panels = page.locator(".capability-detail-card");
  await expect(panels).toHaveCount(4);
  await panels.first().scrollIntoViewIfNeeded();

  const textItems = await panels.first().evaluate((element) => {
    const background = getComputedStyle(element).backgroundColor;
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const items = [...element.querySelectorAll("h3, p, li")]
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          color: getComputedStyle(el).color,
          rect: {
            x: Math.max(0, r.left),
            y: Math.max(0, r.top),
            width: Math.min(vw, r.right) - Math.max(0, r.left),
            height: Math.min(vh, r.bottom) - Math.max(0, r.top),
          },
        };
      })
      .filter((item) => item.rect.width > 4 && item.rect.height > 4);
    return { background, items };
  });

  expect(textItems.background).toBe("rgba(0, 0, 0, 0)");
  expect(textItems.items.length).toBeGreaterThan(0);

  // Measure actual rendered WebGL canvas backdrop behind transparent text (not document.body fallback).
  await page.addStyleTag({
    content: "* { color: transparent !important; text-shadow: none !important; } svg { visibility: hidden !important; }",
  });
  const bgPng = await page.screenshot();
  for (const item of textItems.items) {
    const fgLum = rgbColorLuminance(item.color);
    const bgLum = decodePngMeanLuminance(bgPng, item.rect);
    const ratio = (Math.max(fgLum, bgLum) + 0.05) / (Math.min(fgLum, bgLum) + 0.05);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await panels.nth(1).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `/tmp/capability-colors-${testInfo.project.name}.png` });
});

for (const path of paths) {
  test(`${path} has canonical/social metadata and fits the viewport`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toBeVisible();
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toBeTruthy();
    const url = new URL(canonical!);
    expect(url.pathname).toBe(path);
    expect(url.protocol).toBe("https:");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical!);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /\S+/);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", /\S+/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https:\/\//);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", /^https:\/\//);
    const title = await page.title();
    expect(title.length).toBeGreaterThan(15);
    expect(title.length).toBeLessThanOrEqual(60);
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    expect(description?.length ?? 0).toBeGreaterThanOrEqual(120);
    expect(description?.length ?? 0).toBeLessThanOrEqual(160);
    const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
      scripts.map((script) => JSON.parse(script.textContent || "{}")),
    );
    expect(schemas.length).toBeGreaterThanOrEqual(2);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  });
}

test("robots, sitemap, redirects, 404 recovery, and AI discovery files work", async ({ page, request }) => {
  const favicon = await request.get("/favicon.ico");
  expect(favicon.status()).toBe(200);

  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Sitemap:");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const body = await sitemap.text();
  const locations = [...body.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  for (const path of paths) expect(locations).toContain(path);
  expect([...body.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].length).toBe(paths.length);

  for (const [source, destination] of [
    ["/services", "/capabilities"],
    ["/services/custom-business-software", "/capabilities"],
    ["/work/egg-express-pos", "/work"],
    ["/work/procedural-ink-engine", "/work"],
  ] as const) {
    const redirect = await request.get(source, { maxRedirects: 0 });
    expect(redirect.status()).toBe(308);
    expect(redirect.headers()["location"]).toBe(destination);
  }

  for (const [file, expected] of [
    ["/llms.txt", "https://www.gamoventure.in/capabilities/brand-identity"],
    ["/llms-full.txt", "karmarisedglobal.com"],
    ["/llms-full.txt", "almarisedbrand.com"],
    ["/llms-full.txt", "shreemarutitransportservice.in"],
    ["/pricing.md", "Up to 2 weeks"],
  ] as const) {
    const response = await request.get(file);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("charset=utf-8");
    const text = await response.text();
    expect(text).toContain(expected);
    expect(text).not.toContain("Egg Express");
    expect(text).not.toContain("Procedural Ink Engine");
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const footerLegal = page.locator(".footer-legal");
  await expect(footerLegal.getByRole("link", { name: "For AI" })).toHaveAttribute("href", "/for-ai");
  await expect(footerLegal.getByRole("link", { name: "LLMs.txt" })).toHaveCount(0);
  await expect(footerLegal.getByRole("link", { name: "Scope guide" })).toHaveCount(0);

  await page.goto("/for-ai");
  await expect(page.locator("main h1")).toHaveText("Gamoventure: studio specification for AI agents.");
  await expect(page.locator("#routing table tbody tr")).toHaveCount(11);
  await expect(page.locator("#capabilities table tbody tr")).toHaveCount(4);
  await expect(page.locator("#endpoints")).toContainText("/llms-full.txt");
  await expect(page.locator("#work")).toContainText("karmarisedglobal.com");
  await expect(page.locator(".ai-spec-table-wrap[tabindex='0'][role='region']")).toHaveCount(3);

  const missing = await page.goto("/missing-route-check");
  expect(missing?.status()).toBe(404);
  await expect(page.locator("main h1")).toHaveText("Page not found.");
  await expect(page.locator(".status-stage")).toBeVisible();
  await expect(page.locator("canvas.site-particle-canvas")).toBeVisible();
  await expect(page.locator(".status-stage-bottom")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator(".status-stage-bottom")).toHaveCSS("background-image", "none");
  await expect(page.locator(".status-stage-shell")).toHaveCSS("border-top-width", "0px");
  const recoveryLinks = page.getByRole("navigation", { name: "Recovery links" }).locator("a");
  await expect(recoveryLinks).toHaveCount(5);
  const heights = await recoveryLinks.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
  for (const height of heights) {
    expect(height).toBeGreaterThanOrEqual(44);
  }
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
});

test("open capability blocks retain readable heading contrast on hover", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const cards = page.locator(".capability-card");
  expect(await cards.count()).toBe(4);
  for (const card of await cards.all()) {
    await card.hover();
    await expect.poll(() => card.evaluate((element) => {
      const heading = element.querySelector("h3") ?? element;
      const foreground = getComputedStyle(heading).color;
      const ownBg = getComputedStyle(element).backgroundColor;
      const background = ownBg === "rgba(0, 0, 0, 0)" ? getComputedStyle(document.body).backgroundColor : ownBg;
      const luminance = (color: string) => {
        const channels = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map((channel) => {
          const value = channel / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
      };
      const light = luminance(foreground);
      const dark = luminance(background);
      return (Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05);
    })).toBeGreaterThanOrEqual(4.5);
  }
});

test("pages render without horizontal section or row breaking lines", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  const checks: Array<{ path: string; selectors: string[] }> = [
    { path: "/", selectors: [".site-footer", ".footer-legal", ".nav-mobile-menu", ".nav-mobile-link"] },
    { path: "/about", selectors: [".why-chapter", ".future-chapter", ".site-footer", ".footer-legal"] },
    { path: "/contact", selectors: [".contact-chapter", ".contact-methods", ".contact-methods a"] },
    { path: "/capabilities", selectors: [".comparison-table-wrap", ".comparison-table th", ".comparison-table td"] },
    { path: "/capabilities/websites", selectors: [".client-work-grid", ".comparison-table th", ".comparison-table td"] },
    { path: "/work", selectors: [".work-gallery-stage"] },
  ];

  for (const { path, selectors } of checks) {
    await page.goto(path);
    await expect(page.locator("hr")).toHaveCount(0);
    for (const selector of selectors) {
      const borders = await page.locator(selector).evaluateAll((elements) =>
        elements.map((el) => {
          const style = getComputedStyle(el);
          return {
            top: Number.parseFloat(style.borderTopWidth) || 0,
            bottom: Number.parseFloat(style.borderBottomWidth) || 0,
          };
        }),
      );
      for (const border of borders) {
        expect(border.top, `${path} ${selector} border-top-width`).toBe(0);
        expect(border.bottom, `${path} ${selector} border-bottom-width`).toBe(0);
      }
    }
  }
});

test("persistent WebGL backdrop survives route transitions without outline flashes or logo loader", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("gamoventure:splash-seen", "true"));
  await page.goto("/about");

  // Tag the live WebGL canvas instance so we can verify it is NEVER destroyed across navigations.
  const tagged = await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>("canvas.site-particle-canvas");
    if (!canvas) return false;
    canvas.dataset.persistentInstance = "alive";
    return document.documentElement.dataset.webglReady === "true";
  });
  expect(tagged).toBe(true);

  // Route transition bar is logo-free and lightweight.
  await expect(page.locator(".route-transition-bar")).toHaveCount(1);
  await expect(page.locator(".route-transition-bar svg.brand-mark")).toHaveCount(0);

  // Navigate client-side from /about back to / via the navbar home icon.
  await page.locator(".site-nav .wordmark--icon").click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("main h1")).toBeVisible();

  const homeState = await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>("canvas.site-particle-canvas");
    const heading = document.querySelector<HTMLElement>(".hero-banner-name");
    return {
      sameCanvas: canvas?.dataset.persistentInstance === "alive",
      particlesReady: heading?.dataset.particlesReady ?? null,
      fallbackColor: heading ? getComputedStyle(heading).color : null,
    };
  });
  expect(homeState.sameCanvas).toBe(true);
  expect(homeState.particlesReady).toBe("true");
  expect(homeState.fallbackColor).toBe("rgba(0, 0, 0, 0)");

  // Navigate directly to 404 and confirm zero 404 outline flash when WebGL is ready.
  const missing = await page.goto("/missing-route-check");
  expect(missing?.status()).toBe(404);
  const voidFallbackOpacity = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>(".status-void-fallback");
    return el ? getComputedStyle(el).opacity : null;
  });
  expect(voidFallbackOpacity).toBe("0");
});
