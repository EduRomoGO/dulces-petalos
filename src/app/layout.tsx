import type { Metadata } from "next";
import type { StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { Header } from "@/shared/ui/header";
import logo from "@/shared/ui/logo.svg";
import { fontVariables } from "./fonts";
import { SITE_DESCRIPTION, SITE_NAME } from "./page-metadata";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  icons: {
    // Next.js types an SVG import as any.
    icon: { url: (logo as StaticImageData).src, type: "image/svg+xml" },
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={fontVariables.join(" ")}>
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
