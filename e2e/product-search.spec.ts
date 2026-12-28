import type { Page } from "@playwright/test";
import products from "./fake-api/data/products.json";
import { expect, test } from "./test";

const SEARCH_LABEL = "Busca en nuestra tienda";
// It has no role, because the search status already announces the result.
const PENDING_INDICATOR = "span[aria-hidden]";

test.describe("without JavaScript in the browser", () => {
  test.use({ javaScriptEnabled: false });

  test("opening a URL with q returns the filtered list and the text in the field", async ({
    page,
  }) => {
    await page.goto("/?q=rosa");

    await expect(
      page.getByRole("searchbox", { name: SEARCH_LABEL }),
    ).toHaveValue("rosa");
    await expect(page.getByRole("status")).toHaveText(
      "3 productos para «rosa»",
    );

    const cards = page.getByRole("listitem");
    await expect(cards).toHaveCount(3);
    for (const name of ["Rosa de damasco", "Rosa china", "Rosa silvestre"]) {
      await expect(page.getByRole("link", { name })).toHaveAttribute(
        "href",
        /\/product\/[^?]+\?q=rosa$/,
      );
    }
  });

  test("Enter in the search field filters the list", async ({ page }) => {
    await page.goto("/");

    const search = page
      .getByRole("search")
      .getByRole("searchbox", { name: SEARCH_LABEL });
    await search.fill("rosa");
    await search.press("Enter");

    await expect(page).toHaveURL(/\/\?q=rosa$/);
    await expect(page.getByRole("listitem")).toHaveCount(3);
    await expect(search).toHaveValue("rosa");

    await search.fill("");
    await search.press("Enter");

    await expect(page.getByRole("listitem")).toHaveCount(products.length);
  });

  test("uses the first value when q is repeated in the URL", async ({
    page,
  }) => {
    await page.goto("/?q=aloe&q=rosa");

    await expect(
      page.getByRole("searchbox", { name: SEARCH_LABEL }),
    ).toHaveValue("aloe");
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await expect(page.getByRole("link", { name: "Aloe" })).toBeVisible();
  });
});

test("filters without accents, keeps focus and the document, updates status and links, and clears", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => {
    Object.assign(window, { __sameDocument: true });
  });

  const search = page.getByRole("searchbox", { name: SEARCH_LABEL });
  const status = page.getByRole("status");
  await expect(status).toHaveText("8 productos");

  await search.click();
  await search.fill("orquidea");

  await expect(page).toHaveURL(/\/\?q=orquidea$/);
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Orquídea" })).toHaveAttribute(
    "href",
    "/product/ZmGrkLRPXOTpxsU4jjAcv?q=orquidea",
  );
  await expect(status).toHaveText("1 producto para «orquidea»");
  await expect(search).toBeFocused();
  expect(await page.evaluate(() => "__sameDocument" in window)).toBe(true);

  await search.fill("aloe");
  await expect(status).toHaveText("1 producto para «aloe»");

  await page.getByRole("button", { name: "Borrar búsqueda" }).click();

  await expect(search).toHaveValue("");
  await expect(search).toBeFocused();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("listitem")).toHaveCount(products.length);
  await expect(status).toHaveText("8 productos");
  await expect(page.getByRole("link", { name: "Orquídea" })).toHaveAttribute(
    "href",
    "/product/ZmGrkLRPXOTpxsU4jjAcv",
  );
});

test("Enter searches at once, without a new document, and removes an empty q", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  // The delay for keystrokes does not end, so only Enter can start the search.
  await page.clock.pauseAt(Date.now() + 60_000);
  await page.evaluate(() => {
    Object.assign(window, { __sameDocument: true });
  });
  const searches: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.pathname === "/") searches.push(url.searchParams.get("q") ?? "");
  });
  const search = page.getByRole("searchbox", { name: SEARCH_LABEL });

  await search.fill("rosa");
  expect(searches).toEqual([]);
  await search.press("Enter");

  await expect(page).toHaveURL(/\/\?q=rosa$/);
  await expect(page.getByRole("listitem")).toHaveCount(3);
  await expect(search).toBeFocused();
  // Enter must have cancelled the delay for keystrokes.
  await page.clock.runFor(1_000);
  expect(searches).toEqual(["rosa"]);

  await search.fill("");
  await search.press("Enter");

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("listitem")).toHaveCount(products.length);
  expect(await page.evaluate(() => "__sameDocument" in window)).toBe(true);
});

test("shows a visible message with the search text when no product matches", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("searchbox", { name: SEARCH_LABEL }).fill("cactus");

  await expect(page).toHaveURL(/\/\?q=cactus$/);
  await expect(page.getByRole("listitem")).toHaveCount(0);
  const status = page.getByRole("status");
  await expect(status).toBeVisible();
  await expect(status).toHaveText(
    "No hay productos que coincidan con «cactus»",
  );
});

test("writing several words slowly loses no characters and does not grow history", async ({
  page,
}) => {
  await page.goto("/");
  const initialHistoryLength = await page.evaluate(() => history.length);
  const search = page.getByRole("searchbox", { name: SEARCH_LABEL });

  await search.click();
  await search.pressSequentially("rosa ", { delay: 350 });
  await search.pressSequentially("de damasco", { delay: 100 });

  await expect(page).toHaveURL(/\/\?q=rosa\+de\+damasco$/);
  await expect(search).toHaveValue("rosa de damasco");
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "Rosa de damasco" }),
  ).toBeVisible();
  expect(await page.evaluate(() => history.length)).toBe(initialHistoryLength);
});

test("back and forward keep the search field and the list in sync", async ({
  page,
}) => {
  await page.goto("/");

  const search = page.getByRole("searchbox", { name: SEARCH_LABEL });
  await search.fill("rosa");
  await expect(page).toHaveURL(/\/\?q=rosa$/);
  await expect(page.getByRole("listitem")).toHaveCount(3);

  await page.getByRole("link", { name: "Rosa de damasco" }).click();
  await expect(page).toHaveURL(/\/product\/ND1elEt4nqZrCeFflDUZ2\?q=rosa$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/\?q=rosa$/);
  await expect(search).toHaveValue("rosa");
  await expect(page.getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("status")).toHaveText("3 productos para «rosa»");

  await page.goForward();
  await expect(page).toHaveURL(/\/product\/ND1elEt4nqZrCeFflDUZ2\?q=rosa$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/\?q=rosa$/);
  await expect(search).toHaveValue("rosa");
  await expect(page.getByRole("listitem")).toHaveCount(3);

  await page.goto("/?q=aloe");
  await expect(search).toHaveValue("aloe");
  await expect(page.getByRole("listitem")).toHaveCount(1);

  await page.goBack();
  await expect(page).toHaveURL(/\/\?q=rosa$/);
  await expect(search).toHaveValue("rosa");
  await expect(page.getByRole("listitem")).toHaveCount(3);

  await page.goForward();
  await expect(page).toHaveURL(/\/\?q=aloe$/);
  await expect(search).toHaveValue("aloe");
  await expect(page.getByRole("listitem")).toHaveCount(1);
});

test("searching uses the cached catalog without calling the API again", async ({
  api,
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("listitem")).toHaveCount(products.length);

  api.fail();
  await page.getByRole("searchbox", { name: SEARCH_LABEL }).fill("aloe");

  await expect(page).toHaveURL(/\/\?q=aloe$/);
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Aloe" })).toBeVisible();
});

test("the search field shows that a search is in progress on a slow network", async ({
  page,
}) => {
  await page.goto("/");
  const respond = await holdNavigations(page);
  const indicator = page.getByRole("search").locator(PENDING_INDICATOR);
  await expect(indicator).toHaveCSS("opacity", "0");

  await page.getByRole("searchbox", { name: SEARCH_LABEL }).fill("rosa");

  await expect(indicator).toHaveCSS("opacity", "1");
  respond();
  await expect(page.getByRole("listitem")).toHaveCount(3);
  await expect(indicator).toHaveCSS("opacity", "0");
});

for (const { reducedMotion, animation } of [
  { reducedMotion: "no-preference", animation: "spin" },
  { reducedMotion: "reduce", animation: "none" },
] as const) {
  test(`a card shows that its product is opening, with the ${animation} animation for ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    const respond = await holdNavigations(page);
    await page.goto("/");
    const link = page.getByRole("link", { name: "Orquídea" });
    const indicator = link.locator(PENDING_INDICATOR);
    await expect(indicator).toHaveCSS("opacity", "0");

    await link.click();

    await expect(indicator).toHaveCSS("opacity", "1");
    await expect(indicator.locator("span")).toHaveCSS(
      "animation-name",
      animation,
    );
    await expect(
      page.getByRole("link", { name: "Aloe" }).locator(PENDING_INDICATOR),
    ).toHaveCSS("opacity", "0");
    respond();
    await expect(
      page.getByRole("heading", { level: 1, name: "Orquídea" }),
    ).toBeVisible();
  });
}

test("a card opens on a slow network when the customer clicks it right after writing", async ({
  page,
}) => {
  await page.goto("/");
  // The search must still be on its way when the delay for keystrokes ends.
  await page.route(/_rsc/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    await route.continue();
  });

  await page.getByRole("searchbox", { name: SEARCH_LABEL }).fill("rosa");
  await page.getByRole("link", { name: "Orquídea" }).click();

  await expect(page).toHaveURL(/\/product\/ZmGrkLRPXOTpxsU4jjAcv$/);
});

/** Keeps the navigations waiting until the function that it returns is called. */
async function holdNavigations(page: Page) {
  const released = Promise.withResolvers<void>();
  await page.route(/_rsc/, async (route) => {
    await released.promise;
    await route.continue();
  });
  return released.resolve;
}
