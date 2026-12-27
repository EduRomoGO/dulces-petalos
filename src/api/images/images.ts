import { type ApiResult, fail, request } from "../request";

type Image = { bytes: ArrayBuffer; contentType: string };

const FILE_NAME = /^[\w-]+\.\w+$/;
// SVG is missing on purpose: it can run scripts on the application's origin.
const CONTENT_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export const images = {
  async get(fileName: string): Promise<ApiResult<Image>> {
    if (!FILE_NAME.test(fileName)) {
      return { ok: false, error: { type: "not-found" } };
    }

    const path = `/images/${fileName}`;
    const result = await request(path, async (response) => ({
      bytes: await response.arrayBuffer(),
      contentType: response.headers.get("content-type") ?? "",
    }));

    return result.ok && !CONTENT_TYPES.includes(result.data.contentType)
      ? fail(path, { type: "invalid-response" }, result.data.contentType)
      : result;
  },
};
