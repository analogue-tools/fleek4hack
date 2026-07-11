import { Award, Globe2, Package, Star, TrendingUp } from "lucide-react";
import { SellerSummaryCard as SellerSummaryCardType } from "@/lib/schema/sellerSummary";

const BADGE_LABELS: Record<string, string> = {
  fast_responder: "Fast responder",
  grade_accurate: "Grade accurate",
  volume_seller: "Volume seller",
  repeat_favorite: "Repeat favorite",
};

function trustColor(score: number) {
  if (score >= 85) return "text-[var(--green)] border-[var(--green)]/30 bg-[var(--green)]/10";
  if (score >= 65) return "text-[var(--amber)] border-[var(--amber)]/30 bg-[var(--amber)]/10";
  return "text-[var(--muted)] border-[var(--card-border)] bg-black/5";
}

export function SellerSummaryCard({ card }: { card: SellerSummaryCardType }) {
  const memberYear = new Date(card.member_since).getFullYear();

  return (
    <article className="space-y-5 rounded-3xl border border-[var(--card-border)] bg-[var(--card)] p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--pill-dark)] text-sm font-bold text-white">
          {card.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-bold">{card.name}</p>
          <p className="text-xs text-[var(--muted)]">
            {card.location} · Since {memberYear}
          </p>
        </div>
        <div
          className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold ${trustColor(card.trust_score)}`}
        >
          {card.trust_score}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--accent-dim)]/40 bg-[var(--accent)]/20 p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--label)]">
          Agent summary
        </p>
        <p className="mt-1.5 text-sm font-medium leading-relaxed text-[var(--foreground)]">
          {card.specialty_line}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl border border-[var(--card-border)] bg-black/[0.02] py-2.5">
          <p className="text-lg font-bold">{card.total_sales}</p>
          <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
            Historical sales
          </p>
        </div>
        <div className="rounded-xl border border-[var(--card-border)] bg-black/[0.02] py-2.5">
          <p className="flex items-center justify-center gap-1 text-lg font-bold">
            <Star className="h-3.5 w-3.5 fill-[var(--amber)] text-[var(--amber)]" />
            {card.avg_rating.toFixed(1)}
          </p>
          <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">Buyer rating</p>
        </div>
        <div className="rounded-xl border border-[var(--card-border)] bg-black/[0.02] py-2.5">
          <p className="text-lg font-bold">£{card.price_range.avg}</p>
          <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">Avg price</p>
        </div>
      </div>

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--label)]">
          <Package className="h-3.5 w-3.5" /> Top categories
        </p>
        <div className="space-y-1.5">
          {card.top_categories.map((c) => (
            <div key={c.category} className="flex items-center gap-2">
              <span className="w-24 shrink-0 truncate text-xs font-medium">{c.label}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
                <div
                  className="h-full rounded-full bg-[var(--accent-dim)]"
                  style={{ width: `${Math.round(c.share * 100)}%` }}
                />
              </div>
              <span className="w-9 shrink-0 text-right text-xs text-[var(--muted)]">
                {Math.round(c.share * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--label)]">
          <TrendingUp className="h-3.5 w-3.5" /> Top brands
        </p>
        <div className="flex flex-wrap gap-2">
          {card.top_brands.map((b) => (
            <span
              key={b.brand}
              className="rounded-full bg-[var(--pill-dark)] px-2.5 py-1 text-xs font-medium text-white"
            >
              {b.brand} <span className="text-white/60">×{b.count}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-[var(--card-border)] bg-black/[0.02] px-3 py-2.5 text-xs">
        <span className="text-[var(--muted)]">Price band</span>
        <span className="font-semibold">
          £{card.price_range.min} – £{card.price_range.max}
        </span>
      </div>

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--label)]">
          <Globe2 className="h-3.5 w-3.5" /> Ships to
        </p>
        <div className="flex flex-wrap gap-2">
          {card.ships_to.slice(0, 6).map((c) => (
            <span
              key={c.country}
              className="rounded-full bg-[var(--pill-soft)] px-2.5 py-1 text-xs font-medium text-[var(--pill-soft-text)]"
            >
              {c.country} <span className="opacity-70">×{c.count}</span>
            </span>
          ))}
        </div>
      </div>

      {card.badges.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {card.badges.map((b) => (
            <span
              key={b}
              className="flex items-center gap-1 rounded-full bg-[var(--green)]/15 px-2.5 py-1 text-xs font-semibold text-[var(--green)]"
            >
              <Award className="h-3 w-3" />
              {BADGE_LABELS[b] ?? b}
            </span>
          ))}
        </div>
      )}

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--label)]">
          Recent sales
        </p>
        <div className="space-y-1.5">
          {card.recent_sales.map((s) => (
            <div
              key={s.sale_id}
              className="flex items-center justify-between text-xs text-[var(--muted)]"
            >
              <span className="truncate">
                {s.brand} · Grade {s.condition_grade} · {s.buyer_country}
              </span>
              <span className="shrink-0 font-semibold text-[var(--foreground)]">
                £{s.price_gbp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
