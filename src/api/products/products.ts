import { z } from "zod";
import type { Product } from "@/features/products/model/product";
import { requestJson } from "../request";

const productSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    binomialName: z.string(),
    price: z.number(),
    imgUrl: z.url(),
    wateringsPerWeek: z.number(),
    fertilizerType: z.string(),
  })
  // The browser rejects the certificate of the API, so the application serves
  // each image from the same path. See src/app/images.
  .transform(({ imgUrl, ...product }) => ({
    ...product,
    imagePath: new URL(imgUrl).pathname,
  })) satisfies z.ZodType<Product>;

const productListSchema = z.array(productSchema);

export const products = {
  list: () => requestJson("/api/v1/product", productListSchema),
  get: (id: string) =>
    requestJson(`/api/v1/product/${encodeURIComponent(id)}`, productSchema),
};
