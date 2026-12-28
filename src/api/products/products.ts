import { z } from "zod";
import type { Product } from "@/features/products/model/product";
import { readImagePath } from "../images/image-path";
import { type ApiResult, fail, requestJson } from "../request";

const LIST_PATH = "/api/v1/product";

const productSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    binomialName: z.string(),
    price: z.number(),
    imgUrl: z.url({ protocol: /^https?$/ }),
    wateringsPerWeek: z.number(),
    fertilizerType: z.string(),
  })
  .transform(({ imgUrl, ...product }) => ({
    ...product,
    imagePath: readImagePath(product.id, imgUrl),
  })) satisfies z.ZodType<Product>;

export const products = {
  async list(): Promise<ApiResult<Product[]>> {
    const result = await requestJson(LIST_PATH, z.array(z.unknown()));
    if (!result.ok) return result;

    const validProducts = result.data.flatMap(readListedProduct);
    return validProducts.length === 0 && result.data.length > 0
      ? fail(LIST_PATH, { type: "invalid-response" }, "No product is valid")
      : { ok: true, data: validProducts };
  },
  get: (id: string) =>
    requestJson(`${LIST_PATH}/${encodeURIComponent(id)}`, productSchema),
};

function readListedProduct(item: unknown): Product[] {
  const product = productSchema.safeParse(item);
  if (product.success) return [product.data];

  console.error(
    "The catalog leaves out an invalid product",
    item,
    product.error,
  );
  return [];
}
