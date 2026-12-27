"use client";

import { useRouter } from "next/navigation";
import { ErrorMessage } from "@/shared/ui/error-message";

export function CatalogError() {
  const router = useRouter();

  return (
    <ErrorMessage
      title="No hemos podido cargar el catálogo"
      description="Vuelve a intentarlo en unos minutos."
      onRetry={() => router.refresh()}
    />
  );
}
