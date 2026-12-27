# A certificate exception that covers only the API

The certificate of `https://dulces-petalos.jakala.es` expired on April 2, 2026, and Node rejects the connection with `CERT_HAS_EXPIRED`. We do not control that server, and the application has no other source of products.

When `API_ALLOW_INVALID_CERTIFICATE` is `true`, `src/api/connection.ts` sends the requests through an `undici` agent that accepts an invalid certificate. Without the variable, the application rejects the certificate. Only the requests to `API_URL` use that agent. They fail on a redirect, because a redirect could take the exception to another domain.

`undici` is a dependency because Node includes it but does not export its `Agent`. Keep its major version equal to `process.versions.undici`, because the `fetch` of Node receives the agent.

The browser rejects the certificate too, so `/images/[fileName]` serves the images of the API. The route accepts a file name and never a URL, so it cannot request another origin or another path. It returns only JPEG, PNG, WebP, and AVIF images. SVG is excluded because it can run scripts on our origin.

We accept that the exception skips every check of the certificate, not only its date. Someone who intercepts the connection could change the products. The data is public and read-only, and the application sends no credentials.

## Remove the exception

When the certificate is renewed, delete `API_ALLOW_INVALID_CERTIFICATE` from `.env.local` and restart the server. The application then checks the certificate, with no change in the code.

To delete the code of the exception too:

1. In `src/api/connection.ts`, delete `invalidCertificateAgent` and always use `strictAgent`.
2. Delete the variable from `src/api/env.ts` and `.env.example`.

Keep `undici`, because `strictAgent` also sets the [timeouts](0006-cache-api-responses-for-one-hour.md). The image route can stay, because it also works with a valid certificate.

## Considered options

We rejected `NODE_TLS_REJECT_UNAUTHORIZED=0` because it disables the check for every connection of the process.
