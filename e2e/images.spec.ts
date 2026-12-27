import { expect, test } from "./test";

// The address that next/image requests for an image of the catalog.
const IMAGE_URL =
  "/_next/image?url=%2Fimages%2FophrysTenthredinifera.jpeg&w=384&q=75";

test.use({ extraHTTPHeaders: { Accept: "image/webp" } });

test("the application serves an image of the API as WebP", async ({
  request,
}) => {
  const response = await request.get(IMAGE_URL);

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/webp");
});

test("an image is available again when the API recovers", async ({
  api,
  request,
}) => {
  api.fail();
  expect((await request.get(IMAGE_URL)).status()).toBe(502);

  api.recover();
  expect((await request.get(IMAGE_URL)).status()).toBe(200);
});
