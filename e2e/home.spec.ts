import { expect, test } from "./test";

test("the home page loads", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { level: 1, name: "Dulces Pétalos" }),
  ).toBeVisible();
});
