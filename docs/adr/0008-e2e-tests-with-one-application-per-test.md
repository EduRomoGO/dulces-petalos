# E2E tests with one application and one fake API per test

The E2E tests use Playwright against the production build, because Vitest does not support async server components. The requests to the API come from the Next.js server, and Playwright intercepts only the requests of the browser. The fake API is therefore a real HTTP server, and `API_URL` points to it.

Next.js keeps the API responses and the optimized images in `.next/cache`. With a shared cache, a test that needs a failed image can receive the image that another test requested. Each test therefore starts its own fake API and its own application, with an empty cache. `e2e/app.ts` links the project and the build into a temporary directory and leaves out `.next/cache`. It also leaves out the `.env` files, so a local configuration cannot change a result.

The fake API answers with `e2e/fake-api/data/products.json`, the recorded response of the real API. When the contract changes, record it again:

```bash
curl --insecure https://dulces-petalos.jakala.es/api/v1/product > e2e/fake-api/data/products.json
npx prettier --write e2e/fake-api/data/products.json
```

Each resource of the fake API has its own file with its routes, such as `e2e/fake-api/products.ts`. To add a resource, write its file and add its routes to `e2e/fake-api/fake-api.ts`.

Every product has the same small image, so the repository does not store the photos.

## Considered options

| Criterion                                                | One application per test (chosen)                                                                                | One application for all the tests                                                        |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| ⭐ Whether the cache of a test can change another result | **No. Each test has its own cache.**                                                                             | Yes. The application would need a way to empty its cache that exists only for the tests. |
| Tests that make the API fail                             | **They can run in parallel with the rest.**                                                                      | They must run alone, because the failure affects every test.                             |
| Work for each test                                       | ⚠️ One more server start, which took less than 0.4 seconds on a laptop. _Mitigation:_ the tests run in parallel. | **None. The server starts once.**                                                        |
