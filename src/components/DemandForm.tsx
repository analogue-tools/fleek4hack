"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Wand2 } from "lucide-react";
import { Bid } from "@/lib/schema/bid";

const DEMO_QUERY =
  "Looking for 90s/y2k gorpcore jackets, boxy fit, earth tones, L-XL, grade B or better, under £45";

interface Mapping {
  phrase: string;
  mapped_to: string[];
}

interface DemandFormProps {
  onParsed?: (bid: Bid, mappings: Mapping[]) => void;
}

export function DemandForm({ onParsed }: DemandFormProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [bid, setBid] = useState<Bid | null>(null);
  const [mappings, setMappings] = useState<Mapping[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function parseQuery(text: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/demand/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text }),
      });
      if (!res.ok) throw new Error("Parse failed");
      const data = await res.json();
      setBid(data.bid);
      setMappings(data.mappings ?? []);
      onParsed?.(data.bid, data.mappings ?? []);
      return data.bid as Bid;
    } catch {
      setError("Failed to parse demand. Try again.");
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = await parseQuery(query);
    if (parsed) router.push(`/demand/matches?bidId=${parsed.bid_id}`);
  }

  async function loadDemo() {
    setQuery(DEMO_QUERY);
    const parsed = await parseQuery(DEMO_QUERY);
    if (parsed) router.push(`/demand/matches?bidId=${parsed.bid_id}`);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="demand" className="mb-2 block text-sm font-medium text-zinc-300">
            What are you looking for?
          </label>
          <textarea
            id="demand"
            rows={4}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. 90s gorpcore jackets, boxy fit, earth tones, L-XL, grade B, under £45"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm placeholder:text-zinc-600 focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-black disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            Parse & Find Matches
          </button>
          <button
            type="button"
            onClick={loadDemo}
            disabled={loading}
            className="rounded-xl border border-zinc-700 px-4 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
          >
            Load demo bid
          </button>
        </div>
      </form>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {bid && (
        <div className="space-y-4">
          {mappings.length > 0 && (
            <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-4">
              <h3 className="mb-2 text-sm font-semibold text-[var(--accent)]">Enum mapping</h3>
              <ul className="space-y-2 text-sm">
                {mappings.map((m) => (
                  <li key={m.phrase} className="flex flex-wrap gap-2">
                    <span className="text-zinc-400">&quot;{m.phrase}&quot;</span>
                    <span className="text-zinc-600">→</span>
                    {m.mapped_to.map((v) => (
                      <span
                        key={v}
                        className="rounded-md bg-zinc-800 px-2 py-0.5 font-mono text-xs text-zinc-200"
                      >
                        {v}
                      </span>
                    ))}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-xl border border-zinc-800 bg-[var(--card)] p-4">
            <h3 className="mb-2 text-sm font-semibold text-zinc-300">Parsed bid</h3>
            <pre className="overflow-x-auto text-xs text-zinc-400">
              {JSON.stringify(bid, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
