import { SITE_URL } from "./app";
import products from "./fake-api/data/products.json";
import { expect, test } from "./test";

test("a search has the canonical URL of the catalog and the data to share it", async ({
  page,
}) => {
  await page.goto("/?q=rosa");

  await expect(page).toHaveTitle("Dulces Pétalos");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    SITE_URL,
  );
  for (const [property, content] of [
    ["og:title", "Dulces Pétalos"],
    ["og:description", "Catálogo de plantas de la floristería Dulces Pétalos."],
    ["og:url", SITE_URL],
    ["og:site_name", "Dulces Pétalos"],
    ["og:locale", "es_ES"],
  ] as const) {
    await expect(page.locator(`meta[property="${property}"]`)).toHaveAttribute(
      "content",
      content,
    );
  }
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);
});

test("the sitemap has the catalog and every product", async ({ request }) => {
  const response = await request.get("/sitemap.xml");

  expect(response.status()).toBe(200);
  const urls = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(
    ([, url]) => url,
  );
  expect(urls).toEqual([
    `${SITE_URL}/`,
    ...products.map(({ id }) => `${SITE_URL}/product/${id}`),
  ]);
});

test("the sitemap fails when the API fails and works when it recovers", async ({
  api,
  request,
}) => {
  api.fail();
  expect((await request.get("/sitemap.xml")).status()).toBe(500);

  api.recover();
  expect((await request.get("/sitemap.xml")).status()).toBe(200);
});

test("robots.txt allows every page and links the sitemap", async ({
  request,
}) => {
  const response = await request.get("/robots.txt");

  expect(response.status()).toBe(200);
  expect(await response.text()).toBe(
    `User-Agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
  );
});

test("the tab shows the logo of the shop", async ({ page, request }) => {
  await page.goto("/");

  const icon = page.locator('link[rel="icon"]');
  await expect(icon).toHaveAttribute("type", "image/svg+xml");
  const response = await request.get((await icon.getAttribute("href")) ?? "");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/svg+xml");
});
