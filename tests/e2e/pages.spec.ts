import { expect, test } from "@playwright/test";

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
];

test("capability detail panels keep brand colors and readable text", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/capabilities");
  const panels = page.locator(".capability-detail-card");
  await expect(panels).toHaveCount(4);
  const results = await panels.evaluateAll((elements) => {
    const luminance = (color: string) => {
      const channels = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    };
    return elements.map((element) => {
      const background = getComputedStyle(element).backgroundColor;
      const ratios = [...element.querySelectorAll("h3, p, li")].map((text) => {
        const foreground = luminance(getComputedStyle(text).color);
        const surface = luminance(background);
        return (Math.max(foreground, surface) + 0.05) / (Math.min(foreground, surface) + 0.05);
      });
      return { background, ratios };
    });
  });
  expect(new Set(results.map((result) => result.background)).size).toBe(3);
  for (const result of results) for (const ratio of result.ratios) expect(ratio).toBeGreaterThanOrEqual(4.5);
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
    ["/llms-full.txt", "shreemarutitransport.in"],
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

  const missing = await page.goto("/missing-route-check");
  expect(missing?.status()).toBe(404);
  await expect(page.locator("main h1")).toHaveText("Page not found.");
  await expect(page.getByRole("navigation", { name: "Recovery links" }).locator("a")).toHaveCount(5);
});

test("colored capability cards retain readable heading contrast on hover", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const cards = page.locator(".capability-card");
  expect(await cards.count()).toBe(4);
  for (const card of await cards.all()) {
    await card.hover();
    await expect.poll(() => card.evaluate((element) => {
      const heading = element.querySelector("h3") ?? element;
      const foreground = getComputedStyle(heading).color;
      const background = getComputedStyle(element).backgroundColor;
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
    })).toBeGreaterThanOrEqual(3);
  }
});
