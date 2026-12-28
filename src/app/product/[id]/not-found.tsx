import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Producto no encontrado",
};

export default function ProductNotFound() {
  return (
    <main className="mx-auto max-w-308 px-xs py-xl">
      <div className="flex flex-col items-center gap-xs text-center">
        <h1 className="font-heading text-h4">No encontramos este producto</h1>
        <p className="text-neutral-800">
          Es posible que ya no esté disponible o que el enlace no sea correcto.
        </p>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-full bg-accent-600 px-xs py-2xs text-b2 text-neutral-100 outline-offset-2 outline-accent-600 focus-visible:outline-2"
        >
          Ver el catálogo
        </Link>
      </div>
    </main>
  );
}
