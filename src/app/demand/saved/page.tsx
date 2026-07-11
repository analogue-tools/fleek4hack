"use client";

import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, Star } from "lucide-react";
import { useDeckStore } from "@/store/deckStore";

function SavedContent() {
  const searchParams = useSearchParams();
  const bidId = searchParams.get("bidId") ?? "bid_demo_001";
  const savedCards = useDeckStore((s) => s.savedCards);

  if (savedCards.length === 0) {
    return (
      <div className="space-y-4 py-10 text-center">
        <p className="text-zinc-400">No saved matches yet.</p>
        <Link href={`/demand/matches?bidId=${bidId}`} className="text-sm text-[var(--accent)] underline">
          Back to deck
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/demand/matches?bidId=${bidId}`} className="text-zinc-400 hover:text-white">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold">Compare saved</h1>
          <p className="text-sm text-zinc-400">{savedCards.length} shortlisted matches</p>
        </div>
      </div>

      <div className="space-y-4">
        {savedCards.map((card) => (
          <div
            key={card.match_id}
            className="overflow-hidden rounded-2xl border border-zinc-800 bg-[var(--card)]"
          >
            <div className="flex gap-4 p-4">
              <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-zinc-800">
                <Image
                  src={card.item.image_url}
                  alt={card.item.title}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold leading-snug">{card.item.title}</h2>
                  <span className="shrink-0 text-sm font-bold text-[var(--green)]">
                    {card.match_score}%
                  </span>
                </div>
                <p className="text-sm text-zinc-400">
                  £{card.item.price_gbp} · Grade {card.item.condition.grade} · Size{" "}
                  {card.item.size.label}
                </p>
                <p className="line-clamp-2 text-xs text-zinc-500">{card.narrative.match_reason}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-px border-t border-zinc-800 bg-zinc-800 text-center text-xs">
              <div className="bg-[var(--card)] p-3">
                <p className="text-zinc-500">Supplier</p>
                <p className="mt-1 font-medium">{card.supplier.name}</p>
              </div>
              <div className="bg-[var(--card)] p-3">
                <p className="text-zinc-500">Trust</p>
                <p className="mt-1 flex items-center justify-center gap-1 font-medium text-[var(--green)]">
                  <Star className="h-3 w-3 fill-current" />
                  {card.supplier.trust_score}
                </p>
              </div>
              <div className="bg-[var(--card)] p-3">
                <p className="text-zinc-500">Fill rate</p>
                <p className="mt-1 font-medium">
                  {Math.round(card.supplier.category_fill_rate * 100)}%
                </p>
              </div>
            </div>

            <div className="border-t border-zinc-800 px-4 py-3 text-xs text-zinc-400">
              {card.narrative.pricing_note}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SavedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-zinc-500" />
        </div>
      }
    >
      <SavedContent />
    </Suspense>
  );
}
