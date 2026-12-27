import { z } from "zod";
import type { Product } from "@/features/products/model/product";
import { requestJson } from "../request";

const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  binomialName: z.string(),
  price: z.number(),
  // The browser rejects the certificate of the API, so the application serves
  // each image from the same path. See src/app/images.
  imgUrl: z.url().transform((url) => new URL(url).pathname),
  wateringsPerWeek: z.number(),
  fertilizerType: z.string(),
}) satisfies z.ZodType<Product>;

const productListSchema = z.array(productSchema);

export const products = {
  list: () => requestJson("/api/v1/product", productListSchema),
  get: (id: string) =>
    requestJson(`/api/v1/product/${encodeURIComponent(id)}`, productSchema),
};
