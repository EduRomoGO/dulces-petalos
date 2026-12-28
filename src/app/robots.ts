import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { readEnv } from "@/api/env";

export default async function robots(): Promise<MetadataRoute.Robots> {
  // SITE_URL does not exist during the build.
  await connection();

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", readEnv().SITE_URL).href,
  };
}
