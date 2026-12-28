import { type ApiResult, fail, request } from "../request";
import { isImageFileName } from "./image-path";

type Image = { bytes: ArrayBuffer; contentType: string };

// SVG is missing on purpose: it can run scripts on the application's origin.
const CONTENT_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export const images = {
  async get(fileName: string): Promise<ApiResult<Image>> {
    if (!isImageFileName(fileName)) {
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
