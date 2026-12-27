// @vitest-environment node
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { delay, http, HttpResponse, passthrough } from "msw";
import { expect, onTestFinished, test, vi } from "vitest";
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

// This test uses a real server because MSW ends an unfinished body without an
// error when the timeout expires.
test("stops waiting for a body that takes too long", async () => {
  const server = createServer((_request, response) => {
    response.writeHead(200).write("{");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  onTestFinished(() => {
    server.closeAllConnections();
    server.close();
  });
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  vi.stubEnv("API_URL", url);
  fakeApi.use(http.get(`${url}/value`, () => passthrough()));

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
