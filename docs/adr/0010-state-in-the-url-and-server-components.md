# State in the URL and Server Components

Each kind of state lives in one place, matched to how long it lasts and who reads it.

| Kind of state      | Where it lives                                                    | Why                                                                                                                       |
| ------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Server data        | Server Components (`api.products.list()`, `api.products.get(id)`) | The browser does not mutate data, and Next.js already [caches the API responses](0006-cache-api-responses-with-fetch.md). |
| Search text        | The `q` parameter of the URL                                      | Reloading, sharing links, and browser history work with one source of truth.                                              |
| Text being written | Local draft state in `ProductSearch`                              | Typing stays immediate while consecutive keystrokes are grouped for 300 ms before updating the URL.                       |
| Global state       | None                                                              | Views share no client state; the search text travels to the product page in the URL.                                      |

Updating the search text uses `router.replace`, so typing does not add entries to the browser history. When the 300 ms pass, when the customer presses Enter, or when the field loses the focus, `ProductSearch` replaces the URL and clears the draft inside `startTransition`, so the draft disappears in the same commit that brings the new search text from the server.

Search also works without JavaScript, in two cases. A URL that has `q` returns the filtered list from the server. The field is in a native `GET` form with the action `/`, so Enter loads that URL as a new page. With JavaScript, the form does not send: Enter uses the same function as the 300 ms delay. An empty field leads to `/?q=` without JavaScript and to `/` with it, and both show the complete catalog.

A search or a product that takes more than 150 ms shows an indicator over the icon of the field or of the card. `useTransition` and `useLinkStatus` provide that state. There is no `loading.tsx`, because it would send the headers before the page knows whether the product exists, and a missing product would answer `200` instead of `404`.

We do not use `useMemo`, `useCallback`, `memo`, or React Compiler, because filtering runs on the server and the only interactive controls are the search field and the retry button.

## Considered options

- **TanStack Query for server data:** adds client-side cache management and bundle weight with no benefit while the application only reads public catalog data on the server.
- **The `Form` component of Next.js:** adds navigation in the browser, which `ProductSearch` already does while the customer writes.
- **Client state for the search text:** breaks link sharing, page reloads, and rendering the filtered catalog without JavaScript, or requires duplicating the URL in React state.
