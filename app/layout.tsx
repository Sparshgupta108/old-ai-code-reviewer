import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/lib/StoreProvider";
const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
export const metadata: Metadata = {
  title: "DevCollab — Your AI Developer Workspace",
  description: "Review code, debug faster, run tests and follow curated developer learning paths.",
  applicationName: "DevCollab",
  keywords: ["AI code review", "developer workspace", "coding practice", "DSA", "documentation"]
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${geist.variable} ${geistMono.variable}`}><StoreProvider>{children}</StoreProvider></body></html>;
}