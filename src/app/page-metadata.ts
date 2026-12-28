import type { Metadata } from "next";
import { readEnv } from "@/api/env";

export const SITE_NAME = "Dulces Pétalos";
export const SITE_DESCRIPTION =
  "Catálogo de plantas de la floristería Dulces Pétalos.";

type PageMetadata = {
  title: string;
  description: string;
  /** Path of the page without the search text. */
  canonical: string;
  image?: { url: string; alt: string };
};

/** Reads SITE_URL, so call it only while the server answers a request. */
export function pageMetadata({
  title,
  description,
  canonical,
  image,
}: PageMetadata): Metadata {
  return {
    metadataBase: new URL(readEnv().SITE_URL),
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      siteName: SITE_NAME,
      locale: "es_ES",
      ...(image && { images: [image] }),
    },
  };
}
