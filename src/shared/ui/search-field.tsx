"use client";

import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { useRef } from "react";
import { CloseIcon, SearchIcon } from "./icons";
import { PendingIndicator } from "./pending-indicator";

type SearchFieldProps = {
  /** Name of the field when a form sends it. */
  name: string;
  label: string;
  value: string;
  isPending: boolean;
  onValueChange: (value: string) => void;
};

export function SearchField({
  name,
  label,
  value,
  isPending,
  onValueChange,
}: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function clear() {
    onValueChange("");
    inputRef.current?.focus();
  }

  return (
    <div className="flex items-center gap-2.5 rounded-2xs border border-neutral-400 bg-neutral-100 px-xs py-[calc(var(--spacing-2xs)-1px)] outline-offset-2 outline-accent-600 has-[input:focus-visible]:outline-2">
      <label className="flex min-w-0 grow items-center gap-2.5">
        <span className="sr-only">{label}</span>
        <span className="relative">
          <SearchIcon className="text-neutral-500" />
          <PendingIndicator isPending={isPending} className="inset-0" />
        </span>
        <Input
          ref={inputRef}
          type="search"
          name={name}
          placeholder={label}
          value={value}
          onValueChange={onValueChange}
          className="min-w-0 grow outline-none placeholder:text-neutral-800 [&::-webkit-search-cancel-button]:hidden"
        />
      </label>
      {value !== "" && (
        <Button
          aria-label="Borrar búsqueda"
          onClick={clear}
          className="cursor-pointer rounded-full text-neutral-800 outline-accent-600 focus-visible:outline-2"
        >
          <CloseIcon />
        </Button>
      )}
    </div>
  );
}
