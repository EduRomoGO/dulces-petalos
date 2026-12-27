// @vitest-environment node
import { delay, http, HttpResponse } from "msw";
import { expect, test, vi } from "vitest";
import { z } from "zod";
import { FAKE_API_URL, setUpFakeApi } from "./fake-api";
import { requestJson } from "./request";

vi.mock("./timeout", () => ({ TIMEOUT_MS: 200 }));

const fakeApi = setUpFakeApi();
const networkFailure = { ok: false, error: { type: "network" } };

test("stops waiting for a response that takes too long", async () => {
  fakeApi.use(
    http.get(`${FAKE_API_URL}/value`, async () => {
      await delay("infinite");
    }),
  );

  expect(await requestJson("/value", z.unknown())).toEqual(networkFailure);
});

test("does not follow a redirect", async () => {
  const other = vi.fn(() => HttpResponse.json({}));
  fakeApi.use(
    http.get(`${FAKE_API_URL}/value`, () =>
      HttpResponse.redirect(`${FAKE_API_URL}/other`),
    ),
    http.get(`${FAKE_API_URL}/other`, other),
  );

  expect(await requestJson("/value", z.unknown())).toEqual(networkFailure);
  expect(other).not.toHaveBeenCalled();
});
