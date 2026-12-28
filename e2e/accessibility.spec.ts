import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import products from "./fake-api/data/products.json";
import { expect, test } from "./test";

const [orchid, damaskRose] = products;
if (!orchid || !damaskRose) {
  throw new Error("The fake API catalog needs at least two products.");
}
const SEARCH_LABEL = "Busca en nuestra tienda";
const MOBILE = { width: 393, height: 852 };

for (const { name, path, heading } of [
  { name: "the list", path: "/", heading: "Dulces Pétalos" },
  {
    name: "a search with no results",
    path: "/?q=cactus",
    heading: "Dulces Pétalos",
  },
  {
    name: "the detail",
    path: `/product/${orchid.id}?q=orquidea`,
    heading: orchid.name,
  },
  {
    name: "a missing product",
    path: "/product/missing-product",
    heading: "No encontramos este producto",
  },
  {
    name: "an unknown address",
    path: "/unknown/address",
    heading: "No encontramos esta página",
  },
]) {
  test(`${name} has no accessibility violations on desktop and mobile`, async ({
    page,
  }) => {
    await page.goto(path);
    await expect(
      page.getByRole("heading", { level: 1, name: heading }),
    ).toBeVisible();
    await expectNoViolations(page);

    await page.setViewportSize(MOBILE);
    await expectNoViolations(page);
  });
}

test("the message for a failed API has no accessibility violations", async ({
  api,
  page,
}) => {
  api.fail();
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Reintentar" })).toBeVisible();

  await expectNoViolations(page);
});

test("a customer searches, opens a product, and returns with the keyboard only", async ({
  page,
}) => {
  await page.goto("/");

  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("searchbox", { name: SEARCH_LABEL }),
  ).toBeFocused();
  await expectVisibleFocus(page);
  await page.keyboard.type("rosa");
  await expect(page.getByRole("listitem")).toHaveCount(3);

  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Borrar búsqueda" }),
  ).toBeFocused();
  await expectVisibleFocus(page);

  for (const name of ["Rosa de damasco", "Rosa china", "Rosa silvestre"]) {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name })).toBeFocused();
    await expectVisibleFocus(page);
  }

  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { level: 1, name: damaskRose.name }),
  ).toBeVisible();

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Inicio" })).toBeFocused();
  await expectVisibleFocus(page);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/\?q=rosa$/);
  await expect(page.getByRole("listitem")).toHaveCount(3);
});

test("the pages fit narrow and tablet screens without horizontal scroll", async ({
  page,
}) => {
  for (const path of ["/", `/product/${damaskRose.id}`]) {
    await page.goto(path);
    for (const width of [320, 768, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      const contentWidth = await page.evaluate(
        () => document.documentElement.scrollWidth,
      );
      expect(contentWidth, `${path} at ${width} pixels`).toBe(width);
    }
  }
});

test("the first three photos of the list and the detail photo load at once, and the others load lazily", async ({
  page,
}) => {
  await page.goto("/");
  // Chrome decides how near a lazy photo must be, so the test checks the request.
  const photos = page.getByRole("listitem").locator("img");
  await expect(photos).toHaveCount(products.length);
  for (const [index, photo] of (await photos.all()).entries()) {
    await expect(photo).toHaveAttribute(
      "loading",
      index < 3 ? "eager" : "lazy",
    );
  }

  await page.goto(`/product/${orchid.id}`);
  await expect(page.getByRole("article").locator("img")).toHaveAttribute(
    "loading",
    "eager",
  );
});

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    // axe leaves this WCAG 2.2 AA rule off by default.
    .options({ rules: { "target-size": { enabled: true } } })
    .analyze();
  expect(violations).toEqual([]);
}

/** The outline can be on a box around the focused element, such as a card. */
async function expectVisibleFocus(page: Page) {
  const hasOutline = await page.evaluate(() => {
    for (
      let element = document.activeElement;
      element && element !== document.body;
      element = element.parentElement
    ) {
      const { outlineStyle, outlineWidth } = getComputedStyle(element);
      if (outlineStyle !== "none" && parseFloat(outlineWidth) >= 2) return true;
    }
    return false;
  });
  expect(hasOutline).toBe(true);
}
