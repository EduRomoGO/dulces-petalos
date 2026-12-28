# `next/image` for the product photos

The product photos use `next/image`, which converts them to WebP and resizes them. It requests each photo from `/images/[fileName]`, because the browser rejects the [certificate of the API](0007-certificate-exception-for-the-api.md).

The photo fills a box with a fixed height, so the card has the same size while the photo loads and when it fails. The `alt` text is empty because the name of the product is next to the photo. A failed photo therefore leaves a gray box, with no repeated name, and the card needs no JavaScript to handle the failure.

## Considered options

The numbers were measured on December 27, 2026, with the production build on a laptop.

| Criterion                                                         | `next/image` (chosen)                                                                                                                                                                                                                                     | `<img>`                                                              |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| ⭐ Size of the eight photos of the catalog in the first visit     | **102 KB, as WebP with a width of 384 pixels.**                                                                                                                                                                                                           | 172 KB, as the original JPEG. Compression with `gzip` saves only 1%. |
| Work of the server the first time that a browser requests a photo | ⚠️ Between 11 and 17 ms to convert each photo, and 87 ms for the first one after the server starts. _Mitigation:_ Next.js keeps the result on disk for one day, and the next requests take about 2 ms. Each new width or format needs its own conversion. | **None. The server sends the file that it receives from the API.**   |
