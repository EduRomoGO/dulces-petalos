# Cache API responses for five minutes with `fetch`

Every request to the API uses `fetch` with `next: { revalidate: 300 }`. The cache protects the API from a request on each visit, and a search filters the cached list without a new request.

After five minutes, the next visit still gets the old data, and Next.js refreshes the data in the background. The visit after that one gets the change. With few visits, a change can therefore take longer than five minutes to appear. Next.js stores only the responses with status `200`, so a failure is never cached.

The browser keeps each image for one day, because the photo of a product rarely changes. The limit is not longer because the file names of the API do not change with the content, and we cannot remove an image from the browser of a customer.

The timeouts are options of the `undici` agent and not an `AbortSignal`. Next.js drops the signal when it refreshes the cache in the background, so that request would have no timeout of ours. It also stops deduplicating the identical requests of a render when they have a signal. The metadata and the page of a product would then request a missing product twice.

## Considered options

| Criterion                                                         | `fetch` with `revalidate` (chosen)                                                                                                                                                            | Cache Components                                                           |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| ⭐ What the product list needs to read the search text in the URL | **Nothing else. The page reads the parameter and filters.**                                                                                                                                   | A `Suspense` boundary around everything that depends on the search.        |
| What can be cached next to content for each user, such as a cart  | ⚠️ The response of each request, but not a rendered component. A page that mixes both kinds of content will need another strategy. _Mitigation:_ only `src/api/request.ts` defines the cache. | **Any async function or component, apart from the content for each user.** |
