# One `api` object that returns errors as values

Server code reads the external API through one object with a property for each resource, such as `api.products.list()` and `api.products.get(id)`. Each method holds its own path and its own Zod schema, and TypeScript infers the result from the schema. The caller knows neither of them.

`src/api/request.ts` is the only file that calls `fetch`. It sets the base URL and the cache, and it turns each failure into a value. `src/api/connection.ts` adds the timeouts and the [certificate exception](0007-certificate-exception-for-the-api.md). Only the methods of `api` use it.

A method returns `{ ok: true, data }` or `{ ok: false, error }`. The `type` of the error is one of these:

| Type               | Cause                                                                       |
| ------------------ | --------------------------------------------------------------------------- |
| `network`          | The connection failed, the API took too long, or it answered a redirect     |
| `not-found`        | The API answered `404`                                                      |
| `http`             | The API answered any other error status, which the error includes           |
| `invalid-response` | The body is not JSON, does not match the schema, or is not an allowed image |

Expected failures are values because TypeScript then makes the caller check `ok` before it reads `data`. Next.js also recommends return values for expected errors, and exceptions for unexpected ones. An error value contains only its type and the HTTP status, so a page that shows it does not reveal internal details. The server log records every failure except `not-found`, which a wrong link can cause.

An invalid environment variable is a configuration mistake, so it throws. `src/instrumentation.ts` checks the variables when the server starts. The build does not need them.
