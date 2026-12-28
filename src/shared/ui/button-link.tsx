import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClassName } from "./button-class-name";

type ButtonLinkProps = { href: string; children: ReactNode };

export function ButtonLink(props: ButtonLinkProps) {
  return <Link {...props} className={buttonClassName} />;
}
