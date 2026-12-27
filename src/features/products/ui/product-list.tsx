import type { Product } from "../model/product";
import { ProductCard } from "./product-card";

export function ProductList({ products }: { products: readonly Product[] }) {
  return (
    <ul className="grid gap-s md:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <li key={product.id} className="min-w-0">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
