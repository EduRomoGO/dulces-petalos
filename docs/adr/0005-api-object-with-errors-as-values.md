# One `api` object that returns errors as values

Server code reads the external API through one object with a property for each resource, such as `api.products.list()` and `api.products.get(id)`. Each method holds its own path and its own Zod schema, and TypeScript infers the result from the schema. The caller knows neither of them.

`api.products.list()` validates each product on its own. It leaves out the invalid ones and logs the `id` and the reason of each, so one wrong product does not empty the shop. When the response is not a list, or when it has products and all are invalid, the result is `invalid-response`, because "no products" would hide the failure. `api.products.get(id)` returns `invalid-response` for an invalid product.

A product keeps its place when its photo has a valid URL that the application cannot serve. The API layer logs it and gives the product a path that the photo route answers with `404`, because the original path could lead the browser to another site. The page shows the gray box of a [failed photo](0009-next-image-for-the-product-photos.md). The photo route does not log a rejected name, because any visitor could fill the log with invented ones.

`src/api/request.ts` is the only file that calls `fetch`. It sets the base URL and the cache, and it turns each failure into a value. `src/api/connection.ts` adds the timeouts and the [certificate exception](0007-certificate-exception-for-the-api.md). Only the methods of `api` use it.

A method returns `{ ok: true, data }` or `{ ok: false, error }`. The `type` of the error is one of these:

| Type               | Cause                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| `network`          | The connection failed, the API took too long, or it answered a redirect                           |
| `not-found`        | The API answered `404`                                                                            |
| `http`             | The API answered any other error status, which the error includes                                 |
| `invalid-response` | The body is not JSON, does not match the schema, has no valid product, or is not an allowed image |

Expected failures are values because TypeScript then makes the caller check `ok` before it reads `data`. Next.js also recommends return values for expected errors, and exceptions for unexpected ones. An error value contains only its type and the HTTP status, so it does not reveal internal details. The server log records every failure except `not-found`, which a wrong link can cause.

A page turns the value into what the customer and the crawlers receive. For `not-found` it answers `404`. For any other error it throws, and Next.js answers `500` with `noindex`, so a monitor detects the failure and a search engine does not store it. The list and the detail have their own `error.tsx`, with a message about what did not load and a button that calls `retry`. The files of the list are in the `(catalog)` route group, so that its message does not replace the general one in `src/app/error.tsx`. With data in the cache, the page answers `200` as usual.

The disadvantage is that the HTML of a `500` has no content when the customer enters directly. JavaScript paints the page, including the header, so a browser without JavaScript shows a blank page. We accept it because it needs three things at once: the API is down, the cache has no data, and the browser has no JavaScript.

An invalid environment variable is a configuration mistake, so it throws. `src/instrumentation.ts` checks the variables when the server starts. The build does not need them.
