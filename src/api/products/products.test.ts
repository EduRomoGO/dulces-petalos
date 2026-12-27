// @vitest-environment node
import { expect, test } from "vitest";
import { api } from "@/api";
import { json, setUpLocalApi } from "../local-api";

const localApi = setUpLocalApi();
const externalOrchid = {
  id: "ZmGrkLRPXOTpxsU4jjAcv",
  name: "Orquídea",
  binomialName: "Ophrys tenthredinifera",
  price: 4.95,
  imgUrl: "https://dulces-petalos.jakala.es/images/orchid.jpeg",
  wateringsPerWeek: 1,
  fertilizerType: "phosphorus",
  heightInCm: 30,
};
const orchid = {
  id: "ZmGrkLRPXOTpxsU4jjAcv",
  name: "Orquídea",
  binomialName: "Ophrys tenthredinifera",
  price: 4.95,
  imgUrl: "/images/orchid.jpeg",
  wateringsPerWeek: 1,
  fertilizerType: "phosphorus",
};

test("lists the products", async () => {
  localApi.serve({ "/api/v1/product": json([externalOrchid]) });

  expect(await api.products.list()).toEqual({ ok: true, data: [orchid] });
});

test("gets a product by its id", async () => {
  localApi.serve({ [`/api/v1/product/${orchid.id}`]: json(externalOrchid) });

  expect(await api.products.get(orchid.id)).toEqual({ ok: true, data: orchid });
});

test("keeps an id inside the product path", async () => {
  localApi.serve({ "/api/v1/other": json(externalOrchid) });

  expect(await api.products.get("../other")).toEqual({
    ok: false,
    error: { type: "not-found" },
  });
});

test("rejects a product that lacks a field", async () => {
  localApi.serve({
    "/api/v1/product": json([{ ...externalOrchid, name: undefined }]),
  });

  expect(await api.products.list()).toEqual({
    ok: false,
    error: { type: "invalid-response" },
  });
});

test("accepts a fertilizer that it does not know", async () => {
  localApi.serve({
    "/api/v1/product/1": json({ ...externalOrchid, fertilizerType: "iron" }),
  });

  expect(await api.products.get("1")).toMatchObject({
    data: { fertilizerType: "iron" },
  });
});
