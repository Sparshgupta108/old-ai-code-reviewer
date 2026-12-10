import type { Metadata } from "next";
import "./globals.css";
import StoreProvider from "@/lib/StoreProvider";
export const metadata: Metadata = {
 title: "DevCollab — Your AI Developer Workspace",
 description: "Review code, debug faster, run tests and follow curated developer learning paths.",
 applicationName: "DevCollab",
 keywords: ["AI code review", "developer workspace", "coding practice", "DSA", "documentation"]
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="en"><body><StoreProvider>{children}</StoreProvider></body></html>;
}