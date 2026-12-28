import { expect, test } from "./test";

for (const { name, path, status } of [
  { name: "a page", path: "/", status: 200 },
  { name: "a missing product", path: "/product/missing-product", status: 404 },
  { name: "a photo", path: "/images/ophrysTenthredinifera.jpeg", status: 200 },
]) {
  test(`${name} has the security headers and does not name the framework`, async ({
    request,
  }) => {
    const response = await request.get(path);

    expect(response.status()).toBe(status);
    const headers = response.headers();
    expect(headers).toMatchObject({
      "content-security-policy": "frame-ancestors 'none'",
      "referrer-policy": "strict-origin-when-cross-origin",
      "x-content-type-options": "nosniff",
    });
    expect(headers).not.toHaveProperty("x-powered-by");
  });
}
