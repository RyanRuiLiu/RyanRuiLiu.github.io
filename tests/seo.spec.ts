import { test, expect } from "@playwright/test";
import { t } from "../src/i18n";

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
