"use client";

import { useLinkStatus } from "next/link";
import { PendingIndicator } from "@/shared/ui/pending-indicator";

/** Covers the arrow of the card. It works only inside the link of the card. */
export function ProductLinkStatus() {
  const { pending } = useLinkStatus();

  return (
    <PendingIndicator
      isPending={pending}
      className="right-s bottom-s z-1 size-10 rounded-full"
    />
  );
}
