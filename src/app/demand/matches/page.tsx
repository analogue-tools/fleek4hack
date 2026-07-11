"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bookmark, Hand, Loader2, ThumbsDown, Wallet } from "lucide-react";
import { MatchCardComponent } from "@/components/MatchCard";
import { MatchCard } from "@/lib/schema/match";
import { Bid } from "@/lib/schema/bid";
import { useDeckStore } from "@/store/deckStore";

function MatchesContent() {
  const searchParams = useSearchParams();
  const bidId = searchParams.get("bidId") ?? "bid_demo_001";
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { cards, currentIndex, savedCards, setBid, setCards, passCurrent, saveCurrent } =
    useDeckStore();

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/matches?bidId=${bidId}`);
      if (!res.ok) throw new Error("Failed to load matches");
      const data = await res.json();
      setBid(data.bid as Bid);
      setCards(data.cards as MatchCard[]);
    } catch {
      setError("Could not load matches.");
    } finally {
      setLoading(false);
    }
  }, [bidId, setBid, setCards]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  async function handleSave() {
    const card = cards[currentIndex];
    if (!card) return;
    saveCurrent();
    await fetch("/api/shortlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        match_id: card.match_id,
        bid_id: card.bid_id,
        card_snapshot: card,
      }),
    });
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-zinc-400">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p>Running matcher…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4 py-10 text-center">
        <p className="text-red-400">{error}</p>
        <button onClick={loadMatches} className="text-sm text-[var(--accent)] underline">
          Retry
        </button>
      </div>
    );
  }

  const current = cards[currentIndex];
  const finished = currentIndex >= cards.length;

  if (cards.length === 0) {
    return (
      <div className="space-y-4 py-10 text-center">
        <p className="text-zinc-400">No matches cleared your threshold.</p>
        <Link href="/demand/new" className="text-sm text-[var(--accent)] underline">
          Adjust demand
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Match deck</h1>
          <p className="text-sm text-zinc-400">
            {finished
              ? "Deck complete"
              : `${cards.length - currentIndex} remaining · ${savedCards.length} saved`}
          </p>
        </div>
        {savedCards.length > 0 && (
          <Link
            href={`/demand/saved?bidId=${bidId}`}
            className="text-sm font-medium text-[var(--accent)]"
          >
            Compare saved ({savedCards.length})
          </Link>
        )}
      </div>

      {!finished && current ? (
        <>
          <MatchCardComponent card={current} index={currentIndex} total={cards.length} />

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={passCurrent}
              className="flex flex-col items-center gap-1 rounded-xl border border-zinc-700 py-3 text-sm text-zinc-400 hover:bg-zinc-800"
            >
              <ThumbsDown className="h-5 w-5" />
              Pass
            </button>
            <button
              onClick={handleSave}
              className="flex flex-col items-center gap-1 rounded-xl border border-[var(--accent)]/50 bg-[var(--accent)]/10 py-3 text-sm font-medium text-[var(--accent)]"
            >
              <Bookmark className="h-5 w-5" />
              Save
            </button>
            <button
              onClick={() => alert("Make Offer — mock submit for demo")}
              className="flex flex-col items-center gap-1 rounded-xl border border-zinc-700 py-3 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              <Wallet className="h-5 w-5" />
              Offer
            </button>
          </div>
          <button
            onClick={() => alert("Handpick — mock for bundle selection")}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-700 py-2 text-xs text-zinc-500"
          >
            <Hand className="h-4 w-4" />
            Handpick from bundle
          </button>
        </>
      ) : (
        <div className="space-y-4 rounded-2xl border border-zinc-800 bg-[var(--card)] p-8 text-center">
          <p className="text-lg font-semibold">You&apos;ve reviewed all matches</p>
          <p className="text-sm text-zinc-400">
            {savedCards.length} saved · {currentIndex - savedCards.length} passed
          </p>
          <div className="flex flex-col gap-2 pt-2">
            {savedCards.length > 0 && (
              <Link
                href={`/demand/saved?bidId=${bidId}`}
                className="rounded-xl bg-[var(--accent)] py-3 text-sm font-semibold text-black"
              >
                Compare saved matches
              </Link>
            )}
            <Link href="/demand/new" className="text-sm text-zinc-400 underline">
              Post new demand
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MatchesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-zinc-500" />
        </div>
      }
    >
      <MatchesContent />
    </Suspense>
  );
}
