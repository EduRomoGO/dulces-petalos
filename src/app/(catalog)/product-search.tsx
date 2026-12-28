"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect, useRef, useState } from "react";
import { catalogUrl } from "@/features/products/model/urls";
import { SearchField } from "@/shared/ui/search-field";

export function ProductSearch({ searchText }: { searchText: string }) {
  const router = useRouter();
  // The text that the URL does not have yet, or null when both match.
  const [draft, setDraft] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function write(text: string) {
    setDraft(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => search(text), 300);
  }

  function search(text: string) {
    clearTimeout(timer.current);
    startTransition(() => {
      router.replace(catalogUrl(text), { scroll: false });
      setDraft(null);
    });
  }

  function handleBlur() {
    // A search that starts after a click on a card would cancel its navigation.
    if (draft !== null) search(draft);
  }

  return (
    <div onBlur={handleBlur} className="mx-auto w-full max-w-150">
      <SearchField
        label="Busca en nuestra tienda"
        value={draft ?? searchText}
        onValueChange={write}
      />
    </div>
  );
}
