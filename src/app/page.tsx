import Link from "next/link";
import { ArrowRight, Bot, Sparkles, Store } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-8">
      <section className="space-y-4 pt-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--label)]">
          Fleek × a16z Hackathon
        </p>
        <h1 className="text-3xl font-extrabold leading-tight text-balance">
          Two agents, one demand layer
        </h1>
        <p className="leading-relaxed text-[var(--muted)]">
          Run the Demand Agent to turn plain-English buyer requests into ranked match cards.
          Run the Seller Agent to turn a seller&apos;s trading history into a specialty card.
        </p>
      </section>

      <div className="grid gap-3">
        <Link
          href="/agent/demand-parse"
          className="group flex items-center gap-4 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-5 shadow-sm transition hover:border-[var(--foreground)]/30"
        >
          <div className="rounded-xl bg-[var(--accent)]/30 p-3">
            <Sparkles className="h-6 w-6 text-[var(--pill-dark)]" />
          </div>
          <div className="flex-1">
            <h2 className="flex items-center gap-1.5 font-bold">
              <Bot className="h-4 w-4 text-[var(--label)]" /> Demand Agent
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Freetext → enum mapping → hard/soft filters → match deck
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-[var(--muted)] group-hover:text-[var(--foreground)]" />
        </Link>

        <Link
          href="/agent/seller-summary"
          className="group flex items-center gap-4 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-5 shadow-sm transition hover:border-[var(--foreground)]/30"
        >
          <div className="rounded-xl bg-[var(--pill-soft)] p-3">
            <Store className="h-6 w-6 text-[var(--pill-soft-text)]" />
          </div>
          <div className="flex-1">
            <h2 className="flex items-center gap-1.5 font-bold">
              <Bot className="h-4 w-4 text-[var(--label)]" /> Seller Agent
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Historical sales → specialty card, brands, price bands, trust
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-[var(--muted)] group-hover:text-[var(--foreground)]" />
        </Link>
      </div>
    </div>
  );
}
