# Dulces Pétalos verification map

This directory is the maintained source for verifying what a customer can do in Dulces Pétalos. Read this index, then use the file of the feature as the recipe.

## Baseline preconditions

- A session from `npm run -s verify -- launch`, and `npm run -s verify -- doctor` exits with 0.
- The catalog is `e2e/fake-api/data/products.json`: 8 products, 3 of which match `rosa`.
- The browser window is 1280 by 720 pixels.

## Driving conventions

- Each recipe starts in a new session and runs in order. The steps that break the API come first, because the application caches each successful response for 5 minutes.
- To run recipes in parallel, give each one its own `VERIFY_SESSION` and use `launch --reuse-build`.
- Treat every command as literal. The names are in Spanish and need their accents.

## Proof and skip reporting

- Save a `proof` of each state that the recipe names, and look at the screenshot.
- Report the feature ID and the entry point with each proof.
- Report an unreachable path with the command and the precondition that failed. A path proved through another entry point counts as not verified.

## Feature entry contract

Each file has an H1, one paragraph about what the customer sees, and four H2 sections in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with verify`, and `Gotchas`. The driving section starts with `Preconditions:`, and each bullet pairs an action with its command and its observable result.

## Features

- [Product list](product-list.md): the catalog, its cards, its columns, and the error with its retry.
- [Product search](product-search.md): the filter, the shareable URL, the clear button, the empty result, and the keyboard.
- [Product detail](product-detail.md): the data and care of a product, the way back to the search, the missing product, and the error with its retry.
- [Unknown address](unknown-address.md): the 404 page of an address that does not exist.
