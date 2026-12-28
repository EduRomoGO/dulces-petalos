import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header } from "@/shared/ui/header";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Dulces Pétalos",
    template: "%s | Dulces Pétalos",
  },
  description: "Catálogo de plantas de la floristería Dulces Pétalos.",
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
