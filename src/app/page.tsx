import { api } from "@/api";
import { filterProducts } from "@/features/products/model/filter-products";
import { ProductList } from "@/features/products/ui/product-list";
import { SearchStatus } from "@/features/products/ui/search-status";
import { ProductListError } from "./product-list-error";
import { ProductSearch } from "./product-search";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const { q } = await searchParams;
  const searchText = readSearchText(q);
  const products = await api.products.list();

  if (!products.ok) {
    return (
      <main className="mx-auto max-w-308 px-xs py-xl">
        <ProductListError />
      </main>
    );
  }

  const filteredProducts = filterProducts(products.data, searchText);

  return (
    <main className="mx-auto max-w-308 px-xs py-xl">
      <div className="flex flex-col gap-xl">
        <h1 className="sr-only">Dulces Pétalos</h1>
        <ProductSearch searchText={searchText} />
        <SearchStatus searchText={searchText} count={filteredProducts.length} />
        {filteredProducts.length > 0 && (
          <ProductList products={filteredProducts} searchText={searchText} />
        )}
      </div>
    </main>
  );
}

function readSearchText(q: string | string[] | undefined): string {
  if (Array.isArray(q)) {
    return q[0] ?? "";
  }
  return q ?? "";
}
