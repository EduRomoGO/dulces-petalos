import products from "./fake-api/data/products.json";
import { expect, test } from "./test";

test.describe("without JavaScript in the browser", () => {
  test.use({ javaScriptEnabled: false });

  test("the server sends the heading and every product with its data and its link", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1, name: "Dulces Pétalos" }),
    ).toBeVisible();
    const cards = page.getByRole("listitem");
    await expect(cards).toHaveCount(products.length);
    for (const [index, { id, name, binomialName }] of products.entries()) {
      const card = cards.nth(index);
      await expect(card.getByRole("link", { name })).toHaveAttribute(
        "href",
        `/product/${id}`,
      );
      await expect(card.getByText(binomialName, { exact: true })).toBeVisible();
    }
    await expect(cards.first().getByText("€4.95")).toBeVisible();
  });
});

for (const { device, width, columns } of [
  { device: "mobile", width: 393, columns: 1 },
  { device: "tablet", width: 768, columns: 2 },
  { device: "desktop", width: 1280, columns: 3 },
]) {
  test(`the list has ${columns} columns on ${device}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");

    const lefts = await page
      .getByRole("listitem")
      .evaluateAll((cards) =>
        cards.map((card) => card.getBoundingClientRect().left),
      );
    expect(lefts).toHaveLength(products.length);
    expect(new Set(lefts).size).toBe(columns);
  });
}

for (const { part, selector } of [
  { part: "photo", selector: "img" },
  { part: "price", selector: "text=€4.95" },
  { part: "arrow", selector: "svg" },
  { part: "binomial name", selector: "text=Ophrys tenthredinifera" },
]) {
  test(`a click on the ${part} of a card opens the product`, async ({
    page,
  }) => {
    await page.goto("/");

    // The link covers the card, so a click on the element itself would fail.
    await page
      .getByRole("listitem")
      .first()
      .locator(selector)
      .click({ force: true });

    await expect(
      page.getByRole("heading", { level: 1, name: "Orquídea" }),
    ).toBeVisible();
  });
}

test("a card keeps its data and its size when its image fails", async ({
  api,
  page,
  request,
}) => {
  const card = page.getByRole("listitem").first();
  const image = card.locator("img");

  // The first request leaves the list in the cache, so only the images fail.
  await request.get("/");
  api.fail();
  await page.goto("/");
  await expect(image).toHaveJSProperty("complete", true);
  await expect(image).toHaveJSProperty("naturalWidth", 0);
  await expect(card.getByRole("link", { name: "Orquídea" })).toBeVisible();
  await expect(card.getByText("€4.95")).toBeVisible();
  const sizeWithoutImage = await card.boundingBox();

  api.recover();
  await page.reload();
  await expect(image).not.toHaveJSProperty("naturalWidth", 0);
  expect(await card.boundingBox()).toEqual(sizeWithoutImage);
});

test("the list leaves out an invalid product and shows the others", async ({
  api,
  page,
}) => {
  const [orchid, ...others] = products;
  api.respondToList([{ ...orchid, price: "free" }, ...others]);

  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(page.getByRole("listitem")).toHaveCount(others.length);
  await expect(page.getByRole("link", { name: "Orquídea" })).toHaveCount(0);
});

test("a product whose photo cannot be served keeps its name, price, and photo box", async ({
  api,
  page,
}) => {
  const [orchid, ...others] = products;
  api.respondToList([
    { ...orchid, imgUrl: "https://example.com/photos/orchid.jpeg" },
    ...others,
  ]);

  await page.goto("/");

  const cards = page.getByRole("listitem");
  const card = cards.nth(0);
  const photo = card.locator("img");
  await expect(card.getByRole("link", { name: "Orquídea" })).toBeVisible();
  await expect(card.getByText("€4.95")).toBeVisible();
  await expect(photo).toHaveJSProperty("complete", true);
  await expect(photo).toHaveJSProperty("naturalWidth", 0);
  // The photo fills its box. The cards of a row always have the same height.
  const nextPhoto = cards.nth(1).locator("img");
  await expect(nextPhoto).not.toHaveJSProperty("naturalWidth", 0);
  const box = await photo.boundingBox();
  const nextBox = await nextPhoto.boundingBox();
  expect(box?.height).toBe(nextBox?.height);
});

test("a customer can retry when the API fails", async ({ api, page }) => {
  api.fail();
  const response = await page.goto("/");
  expect(response?.status()).toBe(500);
  expect(await response?.text()).toContain(
    '<meta name="robots" content="noindex"/>',
  );
  await expect(
    page.getByRole("heading", { name: "No hemos podido cargar el catálogo" }),
  ).toBeVisible();

  api.recover();
  await page.getByRole("button", { name: "Reintentar" }).click();

  await expect(page.getByRole("listitem")).toHaveCount(products.length);
});
