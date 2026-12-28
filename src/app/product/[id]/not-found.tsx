import type { Metadata } from "next";
import { NotFoundMessage } from "@/shared/ui/not-found-message";
import { PageLayout } from "@/shared/ui/page-layout";

export const metadata: Metadata = {
  title: "Producto no encontrado",
};

export default function ProductNotFound() {
  return (
    <PageLayout>
      <NotFoundMessage
        title="No encontramos este producto"
        description="Es posible que ya no esté disponible o que el enlace no sea correcto."
      />
    </PageLayout>
  );
}
