import type { Metadata } from "next";
import { DM_Sans, Nunito } from "next/font/google";
import type { ReactNode } from "react";
import { Header } from "@/shared/ui/header";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

export const metadata: Metadata = {
  title: "Dulces Pétalos",
  description: "Catálogo de plantas de la floristería Dulces Pétalos.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${nunito.variable} ${dmSans.variable}`}>
      <body className="bg-neutral-200 font-body text-b1 text-neutral-1000">
        <Header />
        {children}
      </body>
    </html>
  );
}
