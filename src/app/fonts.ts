import { DM_Sans, Nunito } from "next/font/google";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

export const fontVariables = [nunito.variable, dmSans.variable];
