# Next.js with the App Router instead of React with Vite

The application is the public catalog of a flower shop, which people reach through search engines and shared links. Therefore, it uses Next.js with the App Router: the server requests the data and returns the HTML of each product with its content and metadata.

## Considered options

| Criterion | Next.js (chosen) | React with Vite |
|---|---|---|
| ⭐ What a search engine or a social network receives when it requests a product page (a commercial catalog spreads through those channels) | **HTML with the name, the price, and the metadata of the product, because the server requests the data.** | An empty document with the same metadata for every product, until the JavaScript runs. |
| Concepts a developer must understand to maintain two read-only views | ⚠️ Server and client components, and a server cache: a mistake at the boundary between them breaks the page. *Mitigation:* the pages will request the data and pass it to components that have no access to the API. | **Browser code only, with a single execution model.** |
| How the application consumes the API while its certificate is expired | ⚠️ It needs an exception on the server and a dedicated route for the images. *Mitigation:* both will be limited to the API domain and removed when the certificate is renewed. | **The development proxy handles data and images with one option, although only locally.** |

## Consequences

The advantage depends on requesting the data in server components. If a page requested it from the browser, the initial HTML would arrive without products and the reason for this choice would be lost.
