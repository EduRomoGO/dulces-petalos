import type { ReactNode } from "react";

export function PageLayout({ children }: { children: ReactNode }) {
  return <main className="mx-auto max-w-308 px-xs py-xl">{children}</main>;
}
