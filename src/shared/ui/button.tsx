import {
  Button as BaseButton,
  type ButtonProps as BaseButtonProps,
} from "@base-ui/react/button";
import Link from "next/link";
import type { ReactNode } from "react";

const className =
  "flex h-11 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-accent-600 px-xs py-2xs text-b2 text-neutral-100 outline-offset-2 outline-accent-600 focus-visible:outline-2 data-disabled:cursor-not-allowed data-disabled:opacity-50";

type ButtonProps = Omit<BaseButtonProps, "className" | "style">;

export function Button(props: ButtonProps) {
  return <BaseButton {...props} className={className} />;
}

type ButtonLinkProps = { href: string; children: ReactNode };

/** A link with the look of a button. */
export function ButtonLink(props: ButtonLinkProps) {
  return <Link {...props} className={className} />;
}
