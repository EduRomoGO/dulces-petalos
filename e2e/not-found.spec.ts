import products from "./fake-api/data/products.json";
import { expect, test } from "./test";

test("an unknown address returns 404 in Spanish and links to the catalog", async ({
  page,
}) => {
  const response = await page.goto("/unknown/address");

  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle("Página no encontrada | Dulces Pétalos");
  await expect(
    page.getByRole("heading", { level: 1, name: "No encontramos esta página" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Ver el catálogo" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("listitem")).toHaveCount(products.length);
});
