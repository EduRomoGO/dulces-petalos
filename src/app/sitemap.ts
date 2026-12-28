import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { api } from "@/api";
import { readEnv } from "@/api/env";
import { catalogUrl, productUrl } from "@/features/products/model/urls";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // The build has no variables and does not call the API.
  await connection();
  const products = await api.products.list();

  if (!products.ok) {
    // An empty sitemap would tell the crawlers that there are no products.
    throw new Error("The sitemap has no catalog", { cause: products.error });
  }

  const paths = [
    catalogUrl(""),
    ...products.data.map(({ id }) => productUrl(id, "")),
  ];
  const { SITE_URL } = readEnv();
  return paths.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
