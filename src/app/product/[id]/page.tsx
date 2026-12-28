import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { api } from "@/api";
import { readEnv } from "@/api/env";
import {
  formatFertilizer,
  formatWaterings,
} from "@/features/products/model/care";
import { formatPrice } from "@/features/products/model/format-price";
import type { Product } from "@/features/products/model/product";
import { productUrl, readSearchText } from "@/features/products/model/urls";
import { ProductBreadcrumb } from "@/features/products/ui/product-breadcrumb";
import { ProductDetail } from "@/features/products/ui/product-detail";
import { PageLayout } from "@/shared/ui/page-layout";

export async function generateMetadata({
  params,
}: PageProps<"/product/[id]">): Promise<Metadata> {
  const { id } = await params;
  return productMetadata(await loadProduct(id));
}

export default async function ProductPage({
  params,
  searchParams,
}: PageProps<"/product/[id]">) {
  const [{ id }, { q }] = await Promise.all([params, searchParams]);
  const searchText = readSearchText(q);
  const product = await loadProduct(id);

  return (
    <PageLayout>
      <div className="flex flex-col gap-xl">
        <ProductBreadcrumb name={product.name} searchText={searchText} />
        <ProductDetail product={product} />
      </div>
    </PageLayout>
  );
}

async function loadProduct(id: string): Promise<Product> {
  const result = await api.products.get(id);
  if (result.ok) return result.data;
  if (result.error.type === "not-found") notFound();
  throw new Error("The product is not available", { cause: result.error });
}

function productMetadata(product: Product): Metadata {
  const description = [
    `${product.name} (${product.binomialName}), ${formatPrice(product.price)}.`,
    `${formatWaterings(product.wateringsPerWeek)}.`,
    `${formatFertilizer(product.fertilizerType)}.`,
  ].join(" ");
  const canonical = productUrl(product.id, "");

  return {
    metadataBase: new URL(readEnv().SITE_URL),
    title: product.name,
    description,
    alternates: { canonical },
    openGraph: {
      title: product.name,
      description,
      url: canonical,
      type: "website",
      siteName: "Dulces Pétalos",
      locale: "es_ES",
      images: [{ url: product.imagePath, alt: product.name }],
    },
  };
}
