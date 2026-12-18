import { test, expect } from "@playwright/test";
import { t } from "../src/i18n";
import { iconLinks, manifestIcons } from "../src/data/site-icons";

function pngSize(bytes: Buffer): string {
  expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect(bytes.subarray(12, 16).toString("ascii")).toBe("IHDR");
  return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
}

function icoSizes(bytes: Buffer): string[] {
  expect(bytes.readUInt16LE(0)).toBe(0);
  expect(bytes.readUInt16LE(2)).toBe(1);
  return Array.from({ length: bytes.readUInt16LE(4) }, (_, index) => {
    const offset = 6 + index * 16;
    const width = bytes[offset] === 0 ? 256 : bytes[offset];
    const height = bytes[offset + 1] === 0 ? 256 : bytes[offset + 1];
    return `${width}x${height}`;
  });
}

test("Static category and tag pages are rendered", async ({ page }) => {
  await page.goto("/categories/frontend/");
  await expect(page.locator(".hero-title")).toContainText(
    t("category.frontend"),
  );
  const categoryCards = page.locator(".post-card");
  expect(await categoryCards.count()).toBeGreaterThan(0);
  for (const card of await categoryCards.all()) {
    await expect(card).toHaveAttribute("data-category", "frontend");
  }
  await expect(page.locator(".feed-tabs")).toHaveCount(0);

  const tagUrl = `/tags/${encodeURIComponent("Astro")}/`;
  const response = await page.goto(tagUrl);
  expect(response?.status()).toBe(200);
  expect(await page.locator(".post-card").count()).toBeGreaterThan(0);
});

test("Structured data covers site, person, and article", async ({ page }) => {
  await page.goto("/");
  const siteLd = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent())!,
  );
  const siteTypes = siteLd["@graph"].map(
    (item: { "@type": string }) => item["@type"],
  );
  expect(siteTypes).toContain("WebSite");
  expect(siteTypes).toContain("Person");

  await page.goto("/posts/hello-kanade/");
  const articleLd = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent())!,
  );
  const article = articleLd["@graph"].find(
    (item: { "@type": string }) => item["@type"] === "BlogPosting",
  );
  expect(article.headline).toBeTruthy();
  expect(article.datePublished).toMatch(/^2026-09-18/);
  expect(article.author["@type"]).toBe("Person");
});

test("Site icons and web manifest match their declarations", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const declaredLinks = await page
    .locator('head link[rel="icon"], head link[rel="apple-touch-icon"]')
    .evaluateAll((nodes) =>
      nodes.map((node) => ({
        rel: node.getAttribute("rel"),
        href: node.getAttribute("href"),
        type: node.getAttribute("type"),
        sizes: node.getAttribute("sizes"),
      })),
    );
  expect(declaredLinks).toEqual(
    iconLinks.map(({ rel, href, type = null, sizes = null }) => ({
      rel,
      href,
      type,
      sizes,
    })),
  );

  for (const { href, type, sizes } of declaredLinks) {
    const response = await request.get(href!);
    expect(response.status(), href!).toBe(200);
    const body = await response.body();
    const contentType = response.headers()["content-type"];
    expect(contentType, href!).toBeTruthy();
    if (href!.endsWith(".ico")) {
      expect(contentType).toContain("icon");
      expect(sizes!.split(" ").sort()).toEqual(icoSizes(body).sort());
    } else {
      expect(type, href!).toBeTruthy();
      expect(contentType).toContain(type!);
      if (type === "image/png") {
        expect(pngSize(body), href!).toBe(sizes);
      }
    }
  }

  const manifestHref = await page
    .locator('head link[rel="manifest"]')
    .getAttribute("href");
  expect(manifestHref).toBeTruthy();
  const manifestResponse = await request.get(manifestHref!);
  expect(manifestResponse.status()).toBe(200);
  expect(manifestResponse.headers()["content-type"]).toContain(
    "application/manifest+json",
  );
  const themeColor = await page
    .locator('meta[name="theme-color"]')
    .getAttribute("content");
  const manifest = await manifestResponse.json();
  expect(manifest).toMatchObject({
    id: "/",
    name: await page.title(),
    short_name: await page
      .locator('meta[property="og:site_name"]')
      .getAttribute("content"),
    description: await page
      .locator('meta[name="description"]')
      .getAttribute("content"),
    start_url: "/",
    display: "standalone",
    background_color: themeColor,
    theme_color: themeColor,
    icons: manifestIcons,
  });
  for (const icon of manifestIcons) {
    const response = await request.get(icon.src);
    expect(response.status(), icon.src).toBe(200);
    expect(response.headers()["content-type"]).toContain(icon.type);
    expect(pngSize(await response.body()), icon.src).toBe(icon.sizes);
  }
});
