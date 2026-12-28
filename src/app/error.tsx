"use client";

import { ErrorMessage } from "@/shared/ui/error-message";
import { PageLayout } from "@/shared/ui/page-layout";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <PageLayout>
      <ErrorMessage
        title="Algo ha fallado"
        description="Ha ocurrido un error inesperado. Vuelve a intentarlo."
        onRetry={retry}
      />
    </PageLayout>
  );
}
