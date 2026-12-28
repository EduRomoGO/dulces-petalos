import type { Metadata } from "next";
import { ButtonLink } from "@/shared/ui/button-link";
import { PageLayout } from "@/shared/ui/page-layout";

export const metadata: Metadata = {
  title: "Producto no encontrado",
};

export default function ProductNotFound() {
  return (
    <PageLayout>
      <div className="flex flex-col items-center gap-xs text-center">
        <h1 className="font-heading text-h4">No encontramos este producto</h1>
        <p className="text-neutral-800">
          Es posible que ya no esté disponible o que el enlace no sea correcto.
        </p>
        <ButtonLink href="/">Ver el catálogo</ButtonLink>
      </div>
    </PageLayout>
  );
}
