import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { api } from "@/api";
import { readEnv } from "@/api/env";
import { LoadError } from "@/app/load-error";
import {
  formatFertilizer,
  formatWaterings,
} from "@/features/products/model/care";
import { formatPrice } from "@/features/products/model/format-price";
import type { Product } from "@/features/products/model/product";
import { productUrl, readSearchText } from "@/features/products/model/urls";
import { ProductBreadcrumb } from "@/features/products/ui/product-breadcrumb";
import { ProductDetail } from "@/features/products/ui/product-detail";

export async function generateMetadata({
  params,
}: PageProps<"/product/[id]">): Promise<Metadata> {
  const { id } = await params;
  const result = await api.products.get(id);

  if (!result.ok) {
    if (result.error.type === "not-found") {
      notFound();
    }
    return {};
  }

  return productMetadata(result.data);
}

export default async function ProductPage({
  params,
  searchParams,
}: PageProps<"/product/[id]">) {
  const [{ id }, { q }] = await Promise.all([params, searchParams]);
  const searchText = readSearchText(q);
  const result = await api.products.get(id);

  if (!result.ok) {
    if (result.error.type === "not-found") {
      notFound();
    }
    return (
      <main className="mx-auto max-w-308 px-xs py-xl">
        <LoadError title="No hemos podido cargar el producto" />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-308 px-xs py-xl">
      <div className="flex flex-col gap-xl">
        <ProductBreadcrumb name={result.data.name} searchText={searchText} />
        <ProductDetail product={result.data} />
      </div>
    </main>
  );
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
      images: [{ url: product.imgUrl, alt: product.name }],
    },
  };
}
