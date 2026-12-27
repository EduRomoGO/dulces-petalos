import { afterEach, expect, test, vi } from "vitest";
import { readEnv } from "./env";

afterEach(() => {
  vi.unstubAllEnvs();
});

test("rejects an invalid certificate unless the variable allows it", () => {
  vi.stubEnv("API_URL", "https://example.com");
  vi.stubEnv("API_ALLOW_INVALID_CERTIFICATE", undefined);

  expect(readEnv().API_ALLOW_INVALID_CERTIFICATE).toBe(false);
});

test.each([
  ["is missing", undefined],
  ["is not a URL", "dulces-petalos"],
])("names API_URL in the error when it %s", (_case, value) => {
  vi.stubEnv("API_URL", value);

  expect(readEnv).toThrow("API_URL");
});
