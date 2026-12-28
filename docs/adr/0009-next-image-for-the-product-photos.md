# `next/image` for the product photos

The product photos use `next/image`, which converts them to WebP and resizes them. It requests each photo from `/images/[fileName]`, because the browser rejects the [certificate of the API](0007-certificate-exception-for-the-api.md).

The photo fills a box with a fixed height, so the card has the same size while the photo loads and when it fails. The `alt` text is empty because the name of the product is next to the photo. A failed photo therefore leaves a gray box, with no repeated name, and the card needs no JavaScript to handle the failure.

The first three photos of the list load at once, and the others load when the customer comes near them. Three is the widest row of the design. The server does not know the size of the screen, so a mobile phone also loads the second and the third photo at once, although they are below the first screen.

This choice comes from a measurement of the Largest Contentful Paint (LCP) of the list, on December 28, 2026. The largest element is the first photo in both sizes. Each number is the median of five visits, with the range in parentheses.

| Screen  | All photos lazy          | First three at once |
| ------- | ------------------------ | ------------------- |
| Mobile  | 1,264 ms (1,260 – 1,272) | 612 ms (608 – 652)  |
| Desktop | 1,452 ms (1,452 – 1,468) | 592 ms (592 – 604)  |

The browser requests a lazy photo only after it calculates the layout, at about 600 ms, and the photo then shares the connection with the JavaScript. It finds an eager photo in the HTML and requests it at about 170 ms. The test used the production build on a laptop, the real API, an empty browser cache, a network of 1.6 Mbps with 150 ms of latency, and, on mobile, a processor four times slower. The two versions took turns, and a first set of visits gave the same result.

## Considered options

The numbers were measured on December 27, 2026, with the production build on a laptop.

| Criterion                                                         | `next/image` (chosen)                                                                                                                                                                                                                                     | `<img>`                                                              |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| ⭐ Size of the eight photos of the catalog in the first visit     | **102 KB, as WebP with a width of 384 pixels.**                                                                                                                                                                                                           | 172 KB, as the original JPEG. Compression with `gzip` saves only 1%. |
| Work of the server the first time that a browser requests a photo | ⚠️ Between 11 and 17 ms to convert each photo, and 87 ms for the first one after the server starts. _Mitigation:_ Next.js keeps the result on disk for one day, and the next requests take about 2 ms. Each new width or format needs its own conversion. | **None. The server sends the file that it receives from the API.**   |
