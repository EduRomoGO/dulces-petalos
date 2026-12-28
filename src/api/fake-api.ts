import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest";

export const FAKE_API_URL = "https://api.test";
export const FAKE_SITE_URL = "https://dulces-petalos.example";

/** Answers the requests of a test file to API_URL with the handlers of each test. */
export function setUpFakeApi() {
  const server = setupServer();

  beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("API_URL", FAKE_API_URL);
    vi.stubEnv("SITE_URL", FAKE_SITE_URL);
  });

  afterEach(() => {
    server.resetHandlers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  afterAll(() => server.close());

  return server;
}
