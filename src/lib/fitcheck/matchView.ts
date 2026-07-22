import type { Bid } from "@/lib/schema/bid";
import type { ScoredMatch } from "@/lib/agents/matchAgent";

export interface MatchViewHardRow {
  want: string;
  got: string;
}

export interface MatchViewSoftChip {
  t: string;
  m: number;
}

/** UI-facing match card for the Fit Check swipe deck / basket. */
export interface MatchView {
  id: string;
  title: string;
  grade: string;
  match: number;
  gallery: string[];
  price: string;
  lot: string;
  units: number;
  lotVal: number;
  hard: MatchViewHardRow[];
  soft: MatchViewSoftChip[];
  supplier: string;
  rating: number;
  reviews: number;
  risks: string[];
  aiProfile: string;
}

function leafCategory(category: string): string {
  return category.split(">").pop()?.trim() ?? category;
}

function titleFor(m: ScoredMatch): string {
  const { item } = m;
  const era = item.era !== "unknown" ? item.era : null;
  return [era, item.brand.name, item.fit, leafCategory(item.category)].filter(Boolean).join(" ");
}

export function toMatchView(bid: Bid, m: ScoredMatch): MatchView {
  const { item, supplier } = m;
  const units = item.bundle?.moq ?? item.bundle?.qty ?? 1;
  const unitPrice = item.bundle?.price_per_unit_gbp ?? item.price_gbp;
  const lotVal = item.bundle?.total_price_gbp ?? unitPrice * units;

  const hard: MatchViewHardRow[] = [
    { want: leafCategory(bid.hard.category), got: leafCategory(item.category) },
    { want: bid.hard.size_label.join("/"), got: item.size.label },
    { want: `≥ ${bid.hard.condition_min}`, got: item.condition.grade },
    { want: `≤ £${bid.hard.max_price_gbp}`, got: `£${item.price_gbp}` },
  ];

  const soft: MatchViewSoftChip[] = m.soft_breakdown.map((row) => ({
    t: `${row.trait}: ${row.want.join(", ")}`,
    m: row.overlap,
  }));

  return {
    id: item.item_id,
    title: titleFor(m),
    grade: item.condition.grade,
    match: m.match_score,
    gallery: [item.image_url],
    price: `£${unitPrice}`,
    lot: item.listing_type === "bundle" ? `MOQ ${units}` : "1 unit",
    units,
    lotVal,
    hard,
    soft,
    supplier: supplier.name,
    rating: Math.min(5, Math.round((supplier.overall_trust_score / 20) * 10) / 10),
    reviews: Math.round((getCategoryFillProxy(supplier) ?? 0.5) * 40),
    risks: m.risk_flags,
    aiProfile: m.seller_profile,
  };
}

function getCategoryFillProxy(supplier: { overall_trust_score: number }): number {
  return supplier.overall_trust_score / 100;
}
