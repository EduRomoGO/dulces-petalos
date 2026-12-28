import type { Product } from "../model/product";
import { ProductCard } from "./product-card";

// The server does not know the screen, so this is the widest row.
const FIRST_ROW = 3;

type ProductListProps = {
  products: readonly Product[];
  searchText: string;
};

export function ProductList({ products, searchText }: ProductListProps) {
  return (
    <ul className="grid gap-s md:grid-cols-2 lg:grid-cols-3">
      {products.map((product, index) => (
        <li key={product.id} className="min-w-0">
          <ProductCard
            product={product}
            searchText={searchText}
            photoLoading={index < FIRST_ROW ? "eager" : "lazy"}
          />
        </li>
      ))}
    </ul>
  );
}
