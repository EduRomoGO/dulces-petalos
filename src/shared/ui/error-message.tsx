"use client";

import { useTransition } from "react";
import { Button } from "./button";

type ErrorMessageProps = {
  title: string;
  description: string;
  onRetry: () => void;
};

/** Takes the place of the content of a page, so its title is the main heading. */
export function ErrorMessage({
  title,
  description,
  onRetry,
}: ErrorMessageProps) {
  const [isRetrying, startRetry] = useTransition();

  return (
    <div role="alert" className="flex flex-col items-center gap-xs text-center">
      <h1 className="font-heading text-h4">{title}</h1>
      <p className="text-neutral-800">{description}</p>
      <Button
        disabled={isRetrying}
        focusableWhenDisabled
        onClick={() => startRetry(onRetry)}
      >
        {isRetrying ? "Reintentando…" : "Reintentar"}
      </Button>
    </div>
  );
}
