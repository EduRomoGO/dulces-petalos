"use client";

import { ErrorMessage } from "@/shared/ui/error-message";
import { PageLayout } from "@/shared/ui/page-layout";

export default function CatalogError({ retry }: { retry: () => void }) {
  return (
    <PageLayout>
      <ErrorMessage
        title="No hemos podido cargar el catálogo"
        description="Vuelve a intentarlo en unos minutos."
        onRetry={retry}
      />
    </PageLayout>
  );
}
