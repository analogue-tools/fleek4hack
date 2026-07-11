import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fleek Demand Intelligence",
  description: "Otta-style wholesale vintage matching",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <header className="sticky top-0 z-50 border-b border-zinc-800 bg-[#0a0a0b]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              Fleek<span className="text-[var(--accent)]">Match</span>
            </Link>
            <nav className="flex gap-4 text-sm text-zinc-400">
              <Link href="/demand/new" className="hover:text-white">
                Demand
              </Link>
              <Link href="/seller" className="hover:text-white">
                Seller
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto min-h-[calc(100dvh-57px)] max-w-lg px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
