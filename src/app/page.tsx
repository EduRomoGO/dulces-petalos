import { connection } from "next/server";
import { api } from "@/api";
import { ProductList } from "@/features/products/ui/product-list";
import { ProductListError } from "./product-list-error";

export default async function HomePage() {
  // Without this, the build would request the products from the API.
  await connection();
  const products = await api.products.list();

  return (
    <main className="mx-auto max-w-308 px-xs py-xl">
      {products.ok ? (
        <>
          <h1 className="sr-only">Dulces Pétalos</h1>
          <ProductList products={products.data} />
        </>
      ) : (
        <ProductListError />
      )}
    </main>
  );
}
