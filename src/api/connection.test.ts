// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";
import { z } from "zod";
import { json, setUpLocalApi } from "./local-api";
import { requestJson } from "./request";

const localApi = setUpLocalApi();
const networkFailure = { ok: false, error: { type: "network" } };

afterEach(() => {
  vi.useRealTimers();
});

// This test goes first because undici keeps one timer for all its requests. An
// earlier request would create it with the real clock.
test("stops waiting for a response that takes too long", async () => {
  const { promise: requested, resolve: markRequested } =
    Promise.withResolvers<void>();
  localApi.respondWith(() => markRequested());
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });

  const result = requestJson("/value", z.unknown());
  await requested;
  await vi.advanceTimersByTimeAsync(15_000);

  expect(await result).toEqual(networkFailure);
});

test("does not follow a redirect", async () => {
  localApi.serve({
    "/value": (_request, response) =>
      response.writeHead(302, { Location: "/other" }).end(),
    "/other": json({}),
  });

  expect(await requestJson("/value", z.unknown())).toEqual(networkFailure);
});
