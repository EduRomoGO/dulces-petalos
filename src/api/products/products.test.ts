// @vitest-environment node
import { http, HttpResponse, type JsonBodyType } from "msw";
import { expect, test } from "vitest";
import { api } from "@/api";
import { FAKE_API_URL, setUpFakeApi } from "../fake-api";

const fakeApi = setUpFakeApi();
const LIST_URL = `${FAKE_API_URL}/api/v1/product`;
const PRODUCT_URL = `${LIST_URL}/:id`;
const sameInBoth = {
  id: "ZmGrkLRPXOTpxsU4jjAcv",
  name: "Orquídea",
  binomialName: "Ophrys tenthredinifera",
  price: 4.95,
  wateringsPerWeek: 1,
  fertilizerType: "phosphorus",
};
const apiOrchid = {
  ...sameInBoth,
  imgUrl: "https://dulces-petalos.jakala.es/images/orchid.jpeg",
  heightInCm: 30,
};
const expectedOrchid = { ...sameInBoth, imagePath: "/images/orchid.jpeg" };
const invalidResponse = { ok: false, error: { type: "invalid-response" } };

test("lists the products", async () => {
  fakeApi.use(http.get(LIST_URL, () => HttpResponse.json([apiOrchid])));

  expect(await api.products.list()).toEqual({
    ok: true,
    data: [expectedOrchid],
  });
});

test("gets a product by its id", async () => {
  fakeApi.use(
    http.get(`${LIST_URL}/${apiOrchid.id}`, () => HttpResponse.json(apiOrchid)),
  );

  expect(await api.products.get(apiOrchid.id)).toEqual({
    ok: true,
    data: expectedOrchid,
  });
});

test("keeps an id inside the product path", async () => {
  fakeApi.use(
    http.get(PRODUCT_URL, () => new HttpResponse(null, { status: 404 })),
    http.get(`${FAKE_API_URL}/api/v1/other`, () =>
      HttpResponse.json(apiOrchid),
    ),
  );

  expect(await api.products.get("../other")).toEqual({
    ok: false,
    error: { type: "not-found" },
  });
});

test("leaves an invalid product out of the list and logs it with the reason", async () => {
  const withoutName = { ...apiOrchid, id: "without-name", name: undefined };
  listResponds([withoutName, apiOrchid]);

  expect(await api.products.list()).toEqual({
    ok: true,
    data: [expectedOrchid],
  });
  expect(console.error).toHaveBeenCalledExactlyOnceWith(
    expect.any(String),
    expect.objectContaining({ id: "without-name" }),
    expect.objectContaining({
      issues: [expect.objectContaining({ path: ["name"] })],
    }),
  );
});

test.each([
  ["has no id", { ...apiOrchid, id: undefined }],
  ["is not an object", null],
])("leaves out a product that %s", async (_case, item) => {
  listResponds([item, apiOrchid]);

  expect(await api.products.list()).toEqual({
    ok: true,
    data: [expectedOrchid],
  });
  expect(console.error).toHaveBeenCalledOnce();
});

test("accepts an empty list", async () => {
  listResponds([]);

  expect(await api.products.list()).toEqual({ ok: true, data: [] });
});

test.each([
  ["every product is invalid", [{ ...apiOrchid, name: undefined }, null]],
  ["the response is not a list", { products: [apiOrchid] }],
])("fails when %s", async (_case, body) => {
  listResponds(body);

  expect(await api.products.list()).toEqual(invalidResponse);
});

test("fails when the product that it gets is invalid", async () => {
  fakeApi.use(
    http.get(PRODUCT_URL, () =>
      HttpResponse.json({ ...apiOrchid, name: undefined }),
    ),
  );

  expect(await api.products.get(apiOrchid.id)).toEqual(invalidResponse);
});

test("accepts a photo with dots in its name", async () => {
  listResponds([
    { ...apiOrchid, imgUrl: "https://example.com/images/rosa.v2.jpeg" },
  ]);

  expect(await api.products.list()).toMatchObject({
    data: [{ imagePath: "/images/rosa.v2.jpeg" }],
  });
  expect(console.error).not.toHaveBeenCalled();
});

test.each([
  "https://example.com/photos/orchid.jpeg",
  "https://example.com/images/2026/orchid.jpeg",
  "https://example.com/images/orchid",
  "https://example.com//other.example/orchid.svg",
])("keeps a product with the photo %s and logs it", async (imgUrl) => {
  listResponds([{ ...apiOrchid, imgUrl }]);

  expect(await api.products.list()).toMatchObject({
    data: [{ name: apiOrchid.name, imagePath: "/images/unavailable" }],
  });
  expect(console.error).toHaveBeenCalledExactlyOnceWith(expect.any(String), {
    id: apiOrchid.id,
    imgUrl,
  });
});

test("accepts a fertilizer that it does not know", async () => {
  fakeApi.use(
    http.get(PRODUCT_URL, () =>
      HttpResponse.json({ ...apiOrchid, fertilizerType: "iron" }),
    ),
  );

  expect(await api.products.get("1")).toMatchObject({
    data: { fertilizerType: "iron" },
  });
});

function listResponds(body: JsonBodyType) {
  fakeApi.use(http.get(LIST_URL, () => HttpResponse.json(body)));
}
