"use client";

import Image from "next/image";
import { AlertTriangle, Package, Star } from "lucide-react";
import { MatchCard } from "@/lib/schema/match";

interface MatchCardProps {
  card: MatchCard;
  index: number;
  total: number;
}

function scoreColor(score: number) {
  if (score >= 85) return "text-[var(--green)] bg-[var(--green)]/10 border-[var(--green)]/30";
  if (score >= 75) return "text-[var(--amber)] bg-[var(--amber)]/10 border-[var(--amber)]/30";
  return "text-zinc-400 bg-zinc-800 border-zinc-700";
}

export function MatchCardComponent({ card, index, total }: MatchCardProps) {
  const badgeClass = scoreColor(card.match_score);

  return (
    <article className="overflow-hidden rounded-2xl border border-zinc-800 bg-[var(--card)] shadow-xl">
      <div className="relative aspect-[4/5] w-full bg-zinc-900">
        <Image
          src={card.item.image_url}
          alt={card.item.title}
          fill
          className="object-cover"
          sizes="(max-width: 512px) 100vw, 512px"
          unoptimized
        />
        <div className="absolute left-3 top-3 rounded-full bg-black/60 px-2 py-1 text-xs text-zinc-300">
          {index + 1} of {total}
        </div>
        <div
          className={`absolute right-3 top-3 rounded-full border px-3 py-1 text-sm font-bold ${badgeClass}`}
        >
          {card.match_score}% {card.match_label}
        </div>
      </div>

      <div className="space-y-4 p-4">
        <div>
          <h2 className="text-lg font-semibold leading-snug">{card.item.title}</h2>
          <p className="mt-1 text-sm text-zinc-400">
            {card.item.listing_type === "bundle" && card.item.bundle ? (
              <>
                £{card.item.bundle.price_per_unit_gbp}/pc · MOQ {card.item.bundle.moq} · £
                {card.item.bundle.total_price_gbp} lot
              </>
            ) : (
              <>£{card.item.price_gbp}/unit</>
            )}
          </p>
        </div>

        {card.item.listing_type === "bundle" && card.item.bundle && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            <Package className="h-4 w-4 shrink-0" />
            Bundle · {card.item.bundle.qty} pcs · Grade mix{" "}
            {card.item.bundle.grade_mix?.join("–") ?? "B–C"} · Handpick available
          </div>
        )}

        <p className="text-sm leading-relaxed text-zinc-300">{card.narrative.match_reason}</p>

        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-zinc-800 px-2.5 py-1 text-xs">{card.item.era}</span>
          {card.item.style_tags.map((tag) => (
            <span key={tag} className="rounded-full bg-zinc-800 px-2.5 py-1 text-xs">
              {tag}
            </span>
          ))}
          <span className="rounded-full border border-zinc-700 px-2.5 py-1 text-xs">
            Grade {card.item.condition.grade}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-700 text-xs font-bold">
              {card.supplier.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium">{card.supplier.name}</p>
              <p className="text-xs text-zinc-500">
                {Math.round(card.supplier.category_fill_rate * 100)}% fill ·{" "}
                {Math.round(card.supplier.category_grade_accuracy * 100)}% grade accuracy
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-[var(--green)]/10 px-2.5 py-1 text-sm font-semibold text-[var(--green)]">
            <Star className="h-3.5 w-3.5 fill-current" />
            {card.supplier.trust_score}
          </div>
        </div>

        <p className="text-xs italic text-zinc-500">{card.narrative.supplier_note}</p>
        <p className="text-xs text-zinc-400">{card.narrative.pricing_note}</p>

        {card.narrative.risk_flags.length > 0 && (
          <div className="space-y-1">
            {card.narrative.risk_flags.map((flag) => (
              <div
                key={flag}
                className="flex items-start gap-2 text-xs text-amber-400/90"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {flag}
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
