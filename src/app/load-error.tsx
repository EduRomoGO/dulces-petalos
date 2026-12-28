"use client";

import { useRouter } from "next/navigation";
import { ErrorMessage } from "@/shared/ui/error-message";

export function LoadError({ title }: { title: string }) {
  const router = useRouter();

  return (
    <ErrorMessage
      title={title}
      description="Vuelve a intentarlo en unos minutos."
      onRetry={() => router.refresh()}
    />
  );
}
