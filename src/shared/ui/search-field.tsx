"use client";

import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { type ReactNode, useRef } from "react";

type SearchFieldProps = {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
};

export function SearchField({ label, value, onValueChange }: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function clear() {
    onValueChange("");
    inputRef.current?.focus();
  }

  return (
    <div className="flex items-center gap-2.5 rounded-2xs border border-neutral-400 bg-neutral-100 px-xs py-[calc(var(--spacing-2xs)-1px)] outline-offset-2 outline-accent-600 has-[input:focus-visible]:outline-2">
      <label className="flex min-w-0 grow items-center gap-2.5">
        <span className="sr-only">{label}</span>
        <Icon className="text-neutral-500">
          <circle cx="10" cy="10" r="7" />
          <path d="m21 21-6-6" />
        </Icon>
        <Input
          ref={inputRef}
          type="search"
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
          <Icon>
            <path d="m6 6 12 12M18 6 6 18" />
          </Icon>
        </Button>
      )}
    </div>
  );
}

function Icon({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      className={`size-6 shrink-0 ${className}`}
    >
      {children}
    </svg>
  );
}
