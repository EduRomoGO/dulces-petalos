# Product detail

The page of a product shows its name, binomial name, photo, price, and care: how often to water it and which fertilizer it needs. A breadcrumb returns to the list with the search that the customer came from.

## Sub-features

- `detail-error` shows an error with a retry button when the API fails.
- `detail-data` shows the data and the care of the product.
- `detail-return` returns to the filtered list with `Inicio`.
- `detail-missing` shows a 404 page with a link to the catalog.
- `detail-photo` serves the photo through the application.

## How to get to it (user POV)

- Choose a card on the list or in the results of a search.
- Open the URL of a product, such as `/product/ZmGrkLRPXOTpxsU4jjAcv`.

## Driving it with verify

Preconditions:

- The session is new and has not opened the list, which loads products in advance.

Steps:

- **Break the API.** Run `npm run -s verify -- api fail` and `npm run -s verify -- goto /product/ZmGrkLRPXOTpxsU4jjAcv`. It prints `500`. Then `npm run -s verify -- expect-visible heading "No hemos podido cargar el producto"` passes. Save it with `npm run -s verify -- proof product-detail/error`.
- **Retry.** Run `npm run -s verify -- api recover` and `npm run -s verify -- click button "Reintentar"`. Then `npm run -s verify -- expect-visible heading "Orquídea"` passes.
- **Open from a search.** Run `npm run -s verify -- goto "/?q=rosa"` and `npm run -s verify -- click link "Rosa de damasco"`. Then `npm run -s verify -- expect-url "/product/ND1elEt4nqZrCeFflDUZ2?q=rosa"` and `npm run -s verify -- expect-visible heading "Rosa de damasco"` pass.
- **Read the data.** Run `npm run -s verify -- snapshot`. It shows the title `Rosa de damasco | Dulces Pétalos`, `Rosa damascena`, `€10.50`, `Regar 3 veces por semana`, and `Fertilizar con nitrógeno`. Save it with `npm run -s verify -- proof product-detail/data`.
- **Return to the search.** Run `npm run -s verify -- click link "Inicio"`. Then `npm run -s verify -- expect-url "/?q=rosa"` and `npm run -s verify -- expect-text status "3 productos para «rosa»"` pass.
- **Open a missing product.** Run `npm run -s verify -- goto /product/missing-product`. It prints `404`. Then `npm run -s verify -- expect-visible heading "No encontramos este producto"` passes. Save it with `npm run -s verify -- proof product-detail/missing`.
- **Leave the missing product.** Run `npm run -s verify -- click link "Ver el catálogo"`. Then `npm run -s verify -- expect-url /` and `npm run -s verify -- expect-count listitem 8` pass.
- **Request the photo.** Run `npm run -s verify -- http "/_next/image?url=%2Fimages%2FophrysTenthredinifera.jpeg&w=384&q=75"`. It prints `200 image/jpeg`.

## Gotchas

- `api fail` has no effect on a product that is already in the cache, and a visit to the list puts the visible products there.
- The page with the error answers with status 500, and a missing product with 404.
- The canonical URL and `og:image` start with `https://dulces-petalos.example`, the `SITE_URL` that `e2e/app.ts` sets.
- The browser receives photos as WebP. `http` receives JPEG, because it does not ask for WebP.
