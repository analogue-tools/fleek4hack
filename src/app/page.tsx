import Link from "next/link";
import { ArrowRight, Layers, Sparkles, Store } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-8">
      <section className="space-y-4 pt-4">
        <p className="text-xs font-medium uppercase tracking-widest text-[var(--accent)]">
          Fleek × a16z Hackathon
        </p>
        <h1 className="text-3xl font-bold leading-tight text-balance">
          Standing demand meets structured supply
        </h1>
        <p className="text-zinc-400 leading-relaxed">
          Post what you want. Get curated match cards — not another flat list. Evaluate like
          hiring decisions: Pass, Save, Make Offer.
        </p>
      </section>

      <div className="grid gap-3">
        <Link
          href="/demand/new"
          className="group flex items-center gap-4 rounded-2xl border border-zinc-800 bg-[var(--card)] p-5 transition hover:border-zinc-600"
        >
          <div className="rounded-xl bg-[var(--accent)]/10 p-3">
            <Sparkles className="h-6 w-6 text-[var(--accent)]" />
          </div>
          <div className="flex-1">
            <h2 className="font-semibold">Buyer — Post Demand</h2>
            <p className="text-sm text-zinc-400">Parse traits → match deck → save & compare</p>
          </div>
          <ArrowRight className="h-5 w-5 text-zinc-600 group-hover:text-white" />
        </Link>

        <Link
          href="/seller"
          className="group flex items-center gap-4 rounded-2xl border border-zinc-800 bg-[var(--card)] p-5 transition hover:border-zinc-600"
        >
          <div className="rounded-xl bg-zinc-800 p-3">
            <Store className="h-6 w-6 text-zinc-300" />
          </div>
          <div className="flex-1">
            <h2 className="font-semibold">Seller — Upload Item</h2>
            <p className="text-sm text-zinc-400">Photo → VLM extract → validate → save</p>
          </div>
          <ArrowRight className="h-5 w-5 text-zinc-600 group-hover:text-white" />
        </Link>
      </div>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-zinc-300">
          <Layers className="h-4 w-4" />
          Demo flow
        </div>
        <ol className="space-y-2 text-sm text-zinc-400">
          <li>1. Load demo bid (90s gorpcore jackets)</li>
          <li>2. See enum mapping: earth tones → forest_green, brown, tan</li>
          <li>3. Review 3–5 ranked match cards</li>
          <li>4. Pass / Save → Compare saved</li>
        </ol>
      </section>
    </div>
  );
}
