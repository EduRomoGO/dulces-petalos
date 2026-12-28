"use client";

import { useRouter } from "next/navigation";
import {
  type SubmitEvent,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { catalogUrl } from "@/features/products/model/urls";
import { SearchField } from "@/shared/ui/search-field";

export function ProductSearch({ searchText }: { searchText: string }) {
  const router = useRouter();
  // The text that the URL does not have yet, or null when both match.
  const [draft, setDraft] = useState<string | null>(null);
  const [isPending, startSearch] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function write(text: string) {
    setDraft(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => search(text), 300);
  }

  function search(text: string) {
    clearTimeout(timer.current);
    startSearch(() => {
      router.replace(catalogUrl(text), { scroll: false });
      setDraft(null);
    });
  }

  function searchDraft() {
    if (draft !== null) search(draft);
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    searchDraft();
  }

  return (
    // The browser sends the form on its own when there is no JavaScript.
    <form
      action="/"
      role="search"
      onSubmit={handleSubmit}
      // A search that starts after a click on a card would cancel its navigation.
      onBlur={searchDraft}
      className="mx-auto w-full max-w-150"
    >
      <SearchField
        name="q"
        label="Busca en nuestra tienda"
        value={draft ?? searchText}
        isPending={isPending}
        onValueChange={write}
      />
    </form>
  );
}
