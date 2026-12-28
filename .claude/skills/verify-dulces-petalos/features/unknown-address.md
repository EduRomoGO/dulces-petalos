# Unknown address

An address that the application does not have shows a 404 page in Spanish, with a link to the catalog.

## Sub-features

- `unknown-message` shows the message and answers with 404.
- `unknown-return` opens the catalog from the message.

## How to get to it (user POV)

- Open an address that does not exist, such as `/unknown/address`.

[Product detail](product-detail.md) drives the 404 page of a missing product, which has its own title and text.

## Driving it with verify

Preconditions:

- The session is healthy.

Steps:

- **Open the address.** Run `npm run -s verify -- goto /unknown/address`. It prints `404`. Then `npm run -s verify -- expect-visible heading "No encontramos esta página"` passes. Save it with `npm run -s verify -- proof unknown-address/message`.
- **Open the catalog.** Run `npm run -s verify -- click link "Ver el catálogo"`. Then `npm run -s verify -- expect-url /` and `npm run -s verify -- expect-count listitem 8` pass.

## Gotchas

- The build generates this page, so it does not call the API.
