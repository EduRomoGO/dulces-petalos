import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Header } from "@/shared/ui/header";
import "./globals.css";

const nunito = localFont({
  src: "./fonts/nunito/nunito-latin-wght-normal.woff2",
  weight: "200 1000",
  variable: "--font-nunito",
});

const dmSans = localFont({
  src: "./fonts/dm-sans/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000",
  variable: "--font-dm-sans",
});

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
