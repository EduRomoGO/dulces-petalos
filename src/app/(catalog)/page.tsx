import type { Metadata } from "next";
import { connection } from "next/server";
import { api } from "@/api";
import { filterProducts } from "@/features/products/model/filter-products";
import { catalogUrl, readSearchText } from "@/features/products/model/urls";
import { ProductList } from "@/features/products/ui/product-list";
import { SearchStatus } from "@/features/products/ui/search-status";
import { PageLayout } from "@/shared/ui/page-layout";
import { pageMetadata, SITE_DESCRIPTION, SITE_NAME } from "../page-metadata";
import { ProductSearch } from "./product-search";

export async function generateMetadata(): Promise<Metadata> {
  // SITE_URL does not exist during the build.
  await connection();
  return pageMetadata({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    canonical: catalogUrl(""),
  });
}

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const { q } = await searchParams;
  const searchText = readSearchText(q);
  const products = await api.products.list();

  if (!products.ok) {
    throw new Error("The catalog is not available", { cause: products.error });
  }

  const filteredProducts = filterProducts(products.data, searchText);

  return (
    <PageLayout>
      <div className="flex flex-col gap-xl">
        <h1 className="sr-only">Dulces Pétalos</h1>
        <ProductSearch searchText={searchText} />
        <SearchStatus searchText={searchText} count={filteredProducts.length} />
        {filteredProducts.length > 0 && (
          <ProductList products={filteredProducts} searchText={searchText} />
        )}
      </div>
    </PageLayout>
  );
}
