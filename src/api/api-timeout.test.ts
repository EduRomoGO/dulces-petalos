// @vitest-environment node
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { expect, onTestFinished, test, vi } from "vitest";
import { api } from "@/api";

// This test has its own file because undici keeps one timer for all its
// requests. A request from another test would create it with the real clock.
test("reports a response that takes too long as a network failure", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const { promise: requested, resolve: markRequested } =
    Promise.withResolvers<void>();
  const server = createServer(() => markRequested());
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  vi.stubEnv("API_URL", `http://127.0.0.1:${port}`);
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  onTestFinished(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    server.closeAllConnections();
    server.close();
  });

  const result = api.products.list();
  await requested;
  await vi.advanceTimersByTimeAsync(15_000);

  expect(await result).toEqual({ ok: false, error: { type: "network" } });
});
