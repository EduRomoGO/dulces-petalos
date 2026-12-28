# Product list

The home page shows every product of the catalog as a card with its name, binomial name, photo, and price. The whole card opens the product.

## Sub-features

- `list-error` shows an error with a retry button when the API fails.
- `list-invalid` leaves out a product with invalid data and shows the others.
- `list-cards` shows the 8 products with their data.
- `list-open` opens a product from its card.
- `list-pending` covers the arrow of the card with a spinner while a slow product opens.
- `list-columns` shows 1, 2, or 3 columns according to the width of the window.
- `list-server` sends the complete list in the HTML, for browsers without JavaScript.
- `list-crawlers` gives the crawlers a canonical URL, a sitemap, and `robots.txt`.

## How to get to it (user POV)

- Open `/`.
- Choose `Inicio` in the breadcrumb of a product that was opened without a search.
- Choose `Ver el catálogo` on the page of a missing product or of an unknown address.

[Product detail](product-detail.md) and [Unknown address](unknown-address.md) drive the last entry point.

## Driving it with verify

Preconditions:

- The session is new, so the catalog is not in the cache.

Steps:

- **Break the API.** Run `npm run -s verify -- api fail` and `npm run -s verify -- goto /`. It prints `500`. Then `npm run -s verify -- expect-visible heading "No hemos podido cargar el catálogo"` passes. Save it with `npm run -s verify -- proof product-list/error`.
- **Retry.** Run `npm run -s verify -- api recover` and `npm run -s verify -- click button "Reintentar"`. The list replaces the error: `npm run -s verify -- expect-count listitem 8`.
- **Read the cards.** Run `npm run -s verify -- snapshot`. The first card has the link `Orquídea`, `Ophrys tenthredinifera`, and `€4.95`.
- **Open a card.** Run `npm run -s verify -- click link "Orquídea"`. Then `npm run -s verify -- expect-url /product/ZmGrkLRPXOTpxsU4jjAcv` and `npm run -s verify -- expect-visible heading "Orquídea"` pass.
- **Return with the breadcrumb.** Run `npm run -s verify -- click link "Inicio"`. Then `npm run -s verify -- expect-url /` and `npm run -s verify -- expect-count listitem 8` pass.
- **Mobile.** Run `npm run -s verify -- viewport 393 852` and `npm run -s verify -- proof product-list/mobile`. The screenshot has 1 column.
- **Tablet.** Run `npm run -s verify -- viewport 768 900` and `npm run -s verify -- proof product-list/tablet`. The screenshot has 2 columns.
- **Desktop.** Run `npm run -s verify -- viewport 1280 900` and `npm run -s verify -- proof product-list/desktop`. The screenshot has 3 columns.
- **Files for the crawlers.** Run `npm run -s verify -- http /robots.txt`. It prints `200 text/plain` and the address of the sitemap. Run `npm run -s verify -- http /sitemap.xml`. It prints `200 application/xml`.
- **HTML of the server.** Run `npm run -s verify -- http /`. It prints `200 text/html` and a body that contains `Girasol`, the last product.

- **Invalid product.** Run `npm run -s verify -- stop` and `npm run -s verify -- launch --reuse-build`, because the catalog is already in the cache. Then run `npm run -s verify -- api invalid-product` and `npm run -s verify -- goto /`. It prints `200`, and `npm run -s verify -- expect-count listitem 7` passes. Save it with `npm run -s verify -- proof product-list/invalid`.

## Gotchas

- The canonical URL of the list is always `https://dulces-petalos.example`, also in a search.
- All the photos are the same flat pink image, because the fake API has only one. A grey box is a photo that did not load.
- The list loads the detail of the visible products in advance, so `api requests` shows `/api/v1/product/<id>` calls that no click made.
- After one successful load, `api fail` no longer breaks the list. Launch a new session to see the error again.
- The page with the error answers with status 500, and its HTML has no content until JavaScript runs.
- `expect-count listitem` counts products only on the list. The detail page has list items of its own.
- The spinner of a card appears only on a slow network, which the session does not simulate. The tests in `e2e/product-search.spec.ts` cover it.
