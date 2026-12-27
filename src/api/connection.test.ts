// @vitest-environment node
import { expect, test, vi } from "vitest";
import { z } from "zod";
import { json, setUpLocalApi } from "./local-api";
import { requestJson } from "./request";

vi.mock("./timeout", () => ({ TIMEOUT_MS: 200 }));

const localApi = setUpLocalApi();
const networkFailure = { ok: false, error: { type: "network" } };

test("stops waiting for a response that takes too long", async () => {
  localApi.respondWith(() => {});

  expect(await requestJson("/value", z.unknown())).toEqual(networkFailure);
});

test("stops waiting for a body that takes too long", async () => {
  localApi.respondWith((_request, response) => {
    response.writeHead(200).write("{");
  });

  expect(await requestJson("/value", z.unknown())).toEqual(networkFailure);
});

test("does not follow a redirect", async () => {
  const other = vi.fn(json({}));
  localApi.serve({
    "/value": (_request, response) =>
      response.writeHead(302, { Location: "/other" }).end(),
    "/other": other,
  });

  expect(await requestJson("/value", z.unknown())).toEqual(networkFailure);
  expect(other).not.toHaveBeenCalled();
});
