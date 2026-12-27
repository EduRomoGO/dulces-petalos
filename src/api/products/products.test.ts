// @vitest-environment node
import { http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { api } from "@/api";
import { FAKE_API_URL, setUpFakeApi } from "../fake-api";

const fakeApi = setUpFakeApi();
const LIST_URL = `${FAKE_API_URL}/api/v1/product`;
const PRODUCT_URL = `${LIST_URL}/:id`;
const apiOrchid = {
  id: "ZmGrkLRPXOTpxsU4jjAcv",
  name: "Orquídea",
  binomialName: "Ophrys tenthredinifera",
  price: 4.95,
  imgUrl: "https://dulces-petalos.jakala.es/images/orchid.jpeg",
  wateringsPerWeek: 1,
  fertilizerType: "phosphorus",
  heightInCm: 30,
};
const expectedOrchid = {
  id: "ZmGrkLRPXOTpxsU4jjAcv",
  name: "Orquídea",
  binomialName: "Ophrys tenthredinifera",
  price: 4.95,
  imgUrl: "/images/orchid.jpeg",
  wateringsPerWeek: 1,
  fertilizerType: "phosphorus",
};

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

test("rejects a product that lacks a field", async () => {
  fakeApi.use(
    http.get(LIST_URL, () =>
      HttpResponse.json([{ ...apiOrchid, name: undefined }]),
    ),
  );

  expect(await api.products.list()).toEqual({
    ok: false,
    error: { type: "invalid-response" },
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
