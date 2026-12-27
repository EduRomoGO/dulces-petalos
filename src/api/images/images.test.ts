// @vitest-environment node
import { expect, test, vi } from "vitest";
import { api } from "@/api";
import { file, setUpLocalApi } from "../local-api";

const localApi = setUpLocalApi();

test("gets an image", async () => {
  localApi.serve({ "/images/orchid.jpeg": file("image/jpeg", "bytes") });

  const image = await api.images.get("orchid.jpeg");

  expect(image).toMatchObject({ data: { contentType: "image/jpeg" } });
  expect(image.ok && new TextDecoder().decode(image.data.bytes)).toBe("bytes");
});

test.each([
  "../api/v1/product",
  "..%2Fsecret.jpeg",
  "//other.com/a.jpeg",
  "..",
])("rejects the image name %s without a request", async (fileName) => {
  const listener = vi.fn(file("image/jpeg", "bytes"));
  localApi.respondWith(listener);

  expect(await api.images.get(fileName)).toEqual({
    ok: false,
    error: { type: "not-found" },
  });
  expect(listener).not.toHaveBeenCalled();
});

test.each(["text/html", "image/svg+xml"])(
  "rejects an image with the content type %s",
  async (contentType) => {
    localApi.respondWith(file(contentType, "<svg></svg>"));

    expect(await api.images.get("orchid.jpeg")).toEqual({
      ok: false,
      error: { type: "invalid-response" },
    });
  },
);
