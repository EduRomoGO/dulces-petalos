import type { Product } from "../model/product";
import { ProductCard } from "./product-card";

type ProductListProps = {
  products: readonly Product[];
  searchText: string;
};

export function ProductList({ products, searchText }: ProductListProps) {
  return (
    <ul className="grid gap-s md:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <li key={product.id} className="min-w-0">
          <ProductCard product={product} searchText={searchText} />
        </li>
      ))}
    </ul>
  );
}
