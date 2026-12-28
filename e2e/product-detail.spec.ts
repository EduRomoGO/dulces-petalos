import { SITE_URL } from "./app";
import products from "./fake-api/data/products.json";
import { expect, test } from "./test";

const [orchid, damaskRose] = products;
if (!orchid || !damaskRose) {
  throw new Error("The fake API catalog needs at least two products.");
}
const SEARCH_LABEL = "Busca en nuestra tienda";

test.describe("without JavaScript in the browser", () => {
  test.use({ javaScriptEnabled: false });

  test("the server sends the product data, breadcrumb, care, and no add-to-cart button", async ({
    api,
    page,
  }) => {
    await page.goto(`/product/${orchid.id}`);

    const breadcrumb = page.getByRole("navigation", {
      name: "Ruta de navegación",
    });
    await expect(
      breadcrumb.getByRole("link", { name: "Inicio" }),
    ).toHaveAttribute("href", "/");
    await expect(breadcrumb.getByText(orchid.name)).toHaveAttribute(
      "aria-current",
      "page",
    );

    await expect(
      page.getByRole("heading", { level: 1, name: orchid.name }),
    ).toBeVisible();
    await expect(
      page.getByText(orchid.binomialName, { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("€4.95")).toBeVisible();
    await expect(page.getByText("Regar 1 vez por semana")).toBeVisible();
    await expect(page.getByText("Fertilizar con fósforo")).toBeVisible();
    await expect(page.getByText(/añadir al carrito/i)).toHaveCount(0);

    const productRequests = api
      .requests()
      .filter((request) => request.startsWith("GET /api/v1/product/"));
    expect(productRequests).toEqual([`GET /api/v1/product/${orchid.id}`]);
  });
});

test("opening a product from a search returns to the filtered list via Inicio and back", async ({
  page,
}) => {
  await page.goto("/");

  const search = page.getByRole("searchbox", { name: SEARCH_LABEL });
  await search.fill("rosa");
  await expect(page).toHaveURL(/\/\?q=rosa$/);
  await expect(page.getByRole("listitem")).toHaveCount(3);

  await page.getByRole("link", { name: damaskRose.name }).click();
  await expect(page).toHaveURL(
    new RegExp(`/product/${damaskRose.id}\\?q=rosa$`),
  );
  await expect(
    page.getByRole("heading", { level: 1, name: damaskRose.name }),
  ).toBeVisible();
  await expect(page.getByText("Regar 3 veces por semana")).toBeVisible();
  await expect(page.getByText("Fertilizar con nitrógeno")).toBeVisible();

  await page
    .getByRole("navigation", { name: "Ruta de navegación" })
    .getByRole("link", { name: "Inicio" })
    .click();

  await expect(page).toHaveURL(/\/\?q=rosa$/);
  await expect(search).toHaveValue("rosa");
  await expect(page.getByRole("listitem")).toHaveCount(3);

  await page.getByRole("link", { name: damaskRose.name }).click();
  await expect(page).toHaveURL(
    new RegExp(`/product/${damaskRose.id}\\?q=rosa$`),
  );

  await page.goBack();
  await expect(page).toHaveURL(/\/\?q=rosa$/);
  await expect(search).toHaveValue("rosa");
  await expect(page.getByRole("listitem")).toHaveCount(3);
});

test("sets product metadata with an absolute og:image and a canonical URL without q", async ({
  page,
}) => {
  await page.goto(`/product/${orchid.id}?q=orquidea`);

  await expect(page).toHaveTitle(`${orchid.name} | Dulces Pétalos`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Orquídea (Ophrys tenthredinifera), €4.95. Regar 1 vez por semana. Fertilizar con fósforo.",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    `${SITE_URL}/images/ophrysTenthredinifera.jpeg`,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    `${SITE_URL}/product/${orchid.id}`,
  );
});

test("a missing product returns 404, requests the API once, and links back to the catalog", async ({
  api,
  page,
}) => {
  const response = await page.goto("/product/missing-product");

  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle("Producto no encontrado | Dulces Pétalos");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "No encontramos este producto",
    }),
  ).toBeVisible();
  expect(api.requests()).toEqual(["GET /api/v1/product/missing-product"]);

  await page.getByRole("link", { name: "Ver el catálogo" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("listitem")).toHaveCount(products.length);
});

test("a customer can retry when the API fails on the product page", async ({
  api,
  page,
}) => {
  api.fail();
  const response = await page.goto(`/product/${orchid.id}`);

  expect(response?.status()).toBe(500);
  expect(await response?.text()).toContain(
    '<meta name="robots" content="noindex"/>',
  );
  await expect(
    page.getByRole("heading", { name: "No hemos podido cargar el producto" }),
  ).toBeVisible();

  api.recover();
  await page.getByRole("button", { name: "Reintentar" }).click();

  await expect(
    page.getByRole("heading", { level: 1, name: orchid.name }),
  ).toBeVisible();
});

test("a customer who opens a product from the list can retry when the API fails", async ({
  api,
  page,
  request,
}) => {
  // The first request leaves the list in the cache, so only the product fails.
  await request.get("/");
  api.fail();
  await page.goto("/");
  await page.getByRole("link", { name: orchid.name }).click();

  await expect(
    page.getByRole("heading", { name: "No hemos podido cargar el producto" }),
  ).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/product/${orchid.id}$`));

  api.recover();
  await page.getByRole("button", { name: "Reintentar" }).click();

  await expect(
    page.getByRole("heading", { level: 1, name: orchid.name }),
  ).toBeVisible();
});
