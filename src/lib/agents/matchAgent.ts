import { Bid } from "@/lib/schema/bid";
import { ItemMetadata } from "@/lib/schema/item";
import { SupplierProfile, getCategoryStats } from "@/lib/schema/supplier";
import { hardFilter } from "@/lib/matching/hardFilter";
import { softScore, getTraitBreakdown } from "@/lib/matching/softScore";
import { supplierMultiplier } from "@/lib/matching/supplierMultiplier";

/** Scored lot returned by the match agent (deterministic fallback; LLM path TBD). */
export interface ScoredMatch {
  item: ItemMetadata;
  supplier: SupplierProfile;
  match_score: number;
  match_reason: string;
  seller_profile: string;
  recommended_action: "make_offer" | "handpick" | "save_for_later" | "pass";
  risk_flags: string[];
  hard_details: ReturnType<typeof hardFilter>["details"];
  soft_breakdown: ReturnType<typeof getTraitBreakdown>;
}

/**
 * Rank hard-filtered lots for a bid.
 * Uses the local matcher; structured LLM batch scoring can replace this later.
 */
export async function runMatchAgent(
  bid: Bid,
  items: ItemMetadata[],
  suppliers: SupplierProfile[],
): Promise<ScoredMatch[]> {
  const supplierMap = new Map(suppliers.map((s) => [s.supplier_id, s]));
  const scored: ScoredMatch[] = [];

  for (const item of items) {
    const { pass, details } = hardFilter(bid, item);
    if (!pass) continue;

    const soft = softScore(bid, item);
    if (soft < bid.match_threshold) continue;

    const supplier = supplierMap.get(item.supplier_id);
    if (!supplier) continue;

    const multiplier = supplierMultiplier(bid, supplier);
    const composite = soft * multiplier;
    const stats = getCategoryStats(supplier, bid.hard.category);
    const breakdown = getTraitBreakdown(bid, item);

    const risks: string[] = [];
    if ((stats?.avg_grade_accuracy ?? 1) < 0.85) {
      risks.push("Grade accuracy below 85% in this category");
    }
    if ((stats?.avg_response_hours ?? 0) > 24) {
      risks.push("Slow average response in this category");
    }

    scored.push({
      item,
      supplier,
      match_score: Math.round(Math.min(composite, 1) * 100),
      match_reason: `Soft-trait fit ${(soft * 100).toFixed(0)}% with supplier multiplier ${multiplier.toFixed(2)}.`,
      seller_profile: `${supplier.name} · trust ${supplier.overall_trust_score} · fill ${Math.round((stats?.fill_rate ?? 0) * 100)}% in category.`,
      recommended_action: composite >= 0.85 ? "make_offer" : composite >= 0.75 ? "save_for_later" : "pass",
      risk_flags: risks,
      hard_details: details,
      soft_breakdown: breakdown,
    });
  }

  scored.sort((a, b) => b.match_score - a.match_score);
  return scored.slice(0, 10);
}
