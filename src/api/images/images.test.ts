// @vitest-environment node
import { http, HttpResponse } from "msw";
import { expect, test, vi } from "vitest";
import { api } from "@/api";
import { FAKE_API_URL, setUpFakeApi } from "../fake-api";

const fakeApi = setUpFakeApi();
const IMAGE_URL = `${FAKE_API_URL}/images/orchid.jpeg`;

test("gets an image", async () => {
  fakeApi.use(http.get(IMAGE_URL, () => image("image/jpeg")));

  const result = await api.images.get("orchid.jpeg");

  expect(result).toMatchObject({ data: { contentType: "image/jpeg" } });
  expect(result.ok && new TextDecoder().decode(result.data.bytes)).toBe(
    "bytes",
  );
});

test("gets an image with dots in its name", async () => {
  fakeApi.use(
    http.get(`${FAKE_API_URL}/images/rosa.v2.jpeg`, () => image("image/jpeg")),
  );

  expect(await api.images.get("rosa.v2.jpeg")).toMatchObject({ ok: true });
});

test.each([
  "../api/v1/product",
  "..%2Fsecret.jpeg",
  "//other.com/a.jpeg",
  "..",
  "a..jpeg",
  "unavailable",
])("rejects the image name %s without a request", async (fileName) => {
  const anyRequest = vi.fn(() => image("image/jpeg"));
  fakeApi.use(http.get("*", anyRequest));

  expect(await api.images.get(fileName)).toEqual({
    ok: false,
    error: { type: "not-found" },
  });
  expect(anyRequest).not.toHaveBeenCalled();
  expect(console.error).not.toHaveBeenCalled();
});

test.each(["text/html", "image/svg+xml"])(
  "rejects an image with the content type %s",
  async (contentType) => {
    fakeApi.use(http.get(IMAGE_URL, () => image(contentType)));

    expect(await api.images.get("orchid.jpeg")).toEqual({
      ok: false,
      error: { type: "invalid-response" },
    });
  },
);

function image(contentType: string) {
  return new HttpResponse("bytes", {
    headers: { "Content-Type": contentType },
  });
}
