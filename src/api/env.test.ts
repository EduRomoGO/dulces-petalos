import { afterEach, expect, test, vi } from "vitest";
import { readEnv } from "./env";

afterEach(() => {
  vi.unstubAllEnvs();
});

test("rejects an invalid certificate unless the variable allows it", () => {
  vi.stubEnv("API_URL", "https://example.com");
  vi.stubEnv("SITE_URL", "https://dulces-petalos.example");
  vi.stubEnv("API_ALLOW_INVALID_CERTIFICATE", undefined);

  expect(readEnv().API_ALLOW_INVALID_CERTIFICATE).toBe(false);
});

test.each([
  ["API_URL", "is missing", undefined],
  ["API_URL", "is not a URL", "dulces-petalos"],
  ["API_URL", "uses another protocol", "ftp://example.com"],
  ["SITE_URL", "is missing", undefined],
  ["SITE_URL", "is not a URL", "dulces-petalos"],
  ["SITE_URL", "uses another protocol", "ftp://example.com"],
])("names %s in the error when it %s", (name, _case, value) => {
  vi.stubEnv("API_URL", "https://example.com");
  vi.stubEnv("SITE_URL", "https://dulces-petalos.example");
  vi.stubEnv(name, value);

  expect(readEnv).toThrow(name);
});
