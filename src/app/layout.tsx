import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fleek Agents",
  description: "Otta-style wholesale vintage matching agents",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <header className="sticky top-0 z-50 border-b border-[var(--card-border)] bg-[var(--background)]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-extrabold tracking-tight text-[var(--foreground)]">
              Fleek<span className="text-[var(--accent-dim)]">Match</span>
            </Link>
            <nav className="flex gap-4 text-sm font-medium text-[var(--muted)]">
              <Link href="/agent/demand-parse" className="hover:text-[var(--foreground)]">
                Demand
              </Link>
              <Link href="/agent/seller-summary" className="hover:text-[var(--foreground)]">
                Sellers
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto min-h-[calc(100dvh-57px)] max-w-lg px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
