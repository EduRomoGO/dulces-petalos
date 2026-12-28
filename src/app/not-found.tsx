import type { Metadata } from "next";
import { NotFoundMessage } from "@/shared/ui/not-found-message";
import { PageLayout } from "@/shared/ui/page-layout";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

export default function NotFound() {
  return (
    <PageLayout>
      <NotFoundMessage
        title="No encontramos esta página"
        description="Es posible que ya no exista o que el enlace no sea correcto."
      />
    </PageLayout>
  );
}
