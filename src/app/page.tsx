import { api } from "@/api";
import { filterProducts } from "@/features/products/model/filter-products";
import { readSearchText } from "@/features/products/model/urls";
import { ProductList } from "@/features/products/ui/product-list";
import { SearchStatus } from "@/features/products/ui/search-status";
import { PageLayout } from "@/shared/ui/page-layout";
import { LoadError } from "./load-error";
import { ProductSearch } from "./product-search";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const { q } = await searchParams;
  const searchText = readSearchText(q);
  const products = await api.products.list();

  if (!products.ok) {
    return (
      <PageLayout>
        <LoadError title="No hemos podido cargar el catálogo" />
      </PageLayout>
    );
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
