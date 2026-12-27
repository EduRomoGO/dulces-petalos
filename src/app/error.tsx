"use client";

import { ErrorMessage } from "@/shared/ui/error-message";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="px-xs py-xl">
      <ErrorMessage
        title="Algo ha fallado"
        description="Ha ocurrido un error inesperado. Vuelve a intentarlo."
        onRetry={retry}
      />
    </main>
  );
}
