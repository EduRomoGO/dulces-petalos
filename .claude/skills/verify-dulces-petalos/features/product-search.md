# Product search

The search field on the home page filters the catalog while the customer writes. It matches the name and the binomial name, and ignores accents and capital letters. The search text is in the URL, so a search can be shared and survives the way back from a product.

## Sub-features

- `search-filter` filters by name and by binomial name.
- `search-enter` applies the search at once with Enter, and also works without JavaScript.
- `search-pending` covers the magnifying glass with a spinner while a slow search is in progress.
- `search-clear` removes the search text and shows the complete catalog.
- `search-empty` shows a message when no product matches.
- `search-url` restores a search from its URL.
- `search-return` keeps the search after a visit to a product.
- `search-keyboard` works with the keyboard alone.

## How to get to it (user POV)

- Write in the field `Busca en nuestra tienda` on `/`.
- Open a URL with the search text, such as `/?q=rosa`.
- Go back from a product that was opened from a search, with the browser or with `Inicio`.

[Product detail](product-detail.md) drives the return with `Inicio`.

## Driving it with verify

Preconditions:

- The session is healthy.

Steps:

- **Start.** Run `npm run -s verify -- goto /`. Then `npm run -s verify -- expect-text status "8 productos"` passes.
- **Search by name, without the accent.** Run `npm run -s verify -- fill searchbox "Busca en nuestra tienda" orquidea`. Then `npm run -s verify -- expect-text status "1 producto para «orquidea»"`, `npm run -s verify -- expect-url "/?q=orquidea"`, and `npm run -s verify -- expect-focused searchbox "Busca en nuestra tienda"` pass.
- **Search by binomial name.** Run `npm run -s verify -- fill searchbox "Busca en nuestra tienda" damascena`. Then `npm run -s verify -- expect-text status "1 producto para «damascena»"` and `npm run -s verify -- expect-visible link "Rosa de damasco"` pass. Save it with `npm run -s verify -- proof product-search/results`.
- **Search with Enter.** Run `npm run -s verify -- fill searchbox "Busca en nuestra tienda" aloe` and `npm run -s verify -- press Enter`. Then `npm run -s verify -- expect-url "/?q=aloe"`, `npm run -s verify -- expect-text status "1 producto para «aloe»"`, and `npm run -s verify -- expect-focused searchbox "Busca en nuestra tienda"` pass.
- **Clear.** Run `npm run -s verify -- click button "Borrar búsqueda"`. Then `npm run -s verify -- expect-url /`, `npm run -s verify -- expect-count listitem 8`, and `npm run -s verify -- expect-focused searchbox "Busca en nuestra tienda"` pass.
- **No results.** Run `npm run -s verify -- fill searchbox "Busca en nuestra tienda" cactus`. Then `npm run -s verify -- expect-text status "No hay productos que coincidan con «cactus»"` and `npm run -s verify -- expect-count listitem 0` pass. Save it with `npm run -s verify -- proof product-search/no-results`.
- **Open a shared URL.** Run `npm run -s verify -- goto "/?q=rosa"`. Then `npm run -s verify -- expect-text status "3 productos para «rosa»"` passes, and `npm run -s verify -- snapshot` shows `rosa` in the search box.
- **Use the keyboard.** Run `npm run -s verify -- press Tab` three times, with a check after each one: `npm run -s verify -- expect-focused searchbox "Busca en nuestra tienda"`, `npm run -s verify -- press Tab`, `npm run -s verify -- expect-focused button "Borrar búsqueda"`, `npm run -s verify -- press Tab`, and `npm run -s verify -- expect-focused link "Rosa de damasco"`. Save the focus outline with `npm run -s verify -- proof product-search/focus`.
- **Open a result and go back.** Run `npm run -s verify -- press Enter`. Then `npm run -s verify -- expect-url "/product/ND1elEt4nqZrCeFflDUZ2?q=rosa"` passes. Run `npm run -s verify -- back`. Then `npm run -s verify -- expect-url "/?q=rosa"` and `npm run -s verify -- expect-text status "3 productos para «rosa»"` pass.

## Gotchas

- The search starts 300 milliseconds after the last change. Wait for the `status` text before you count the products, because the old list stays on the page until then.
- With results, the `status` text is only for screen readers, so screenshots do not show it.
- The search replaces the entry in the browser history. `back` leaves the list instead of undoing the last search.
- The session has JavaScript, so it does not drive the form that the browser sends without it. The tests in `e2e/product-search.spec.ts` cover it.
- `fill` sets the whole text at once. The tests in `e2e/product-search.spec.ts` cover slow typing, slow networks, and the spinner that a slow network shows.
- In zsh, a URL with `?` needs quotes.
