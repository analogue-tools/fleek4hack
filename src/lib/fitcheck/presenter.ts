import type { Bid } from "@/lib/schema/bid";
import type { ItemMetadata } from "@/lib/schema/item";
import type { SupplierProfile } from "@/lib/schema/supplier";
import { hardFilter } from "@/lib/matching/hardFilter";
import { softScore } from "@/lib/matching/softScore";

function leaf(category: string): string {
  return category.split(">").pop()?.trim() ?? category;
}

function itemTitle(item: ItemMetadata): string {
  const era = item.era !== "unknown" ? item.era : null;
  return [era, item.brand.name, item.fit, leaf(item.category)].filter(Boolean).join(" ");
}

/** Deck card for /api/lots — lot tagged with open-bid match meters. */
export function toDeckCard(item: ItemMetadata, bids: Bid[], index: number) {
  const matches = bids
    .map((bid) => {
      const hard = hardFilter(bid, item);
      if (!hard.pass) return null;
      const soft = softScore(bid, item);
      return {
        bid_id: bid.bid_id,
        soft_score: soft,
        match_pct: Math.round(soft * 100),
        raw_query: bid.raw_query,
      };
    })
    .filter(Boolean);

  return {
    index,
    item_id: item.item_id,
    title: itemTitle(item),
    image_url: item.image_url,
    grade: item.condition.grade,
    price_gbp: item.price_gbp,
    listing_type: item.listing_type,
    bundle: item.bundle,
    supplier_id: item.supplier_id,
    open_bid_matches: matches,
    match_count: matches.length,
  };
}

/** Order-book row for /api/bids — standing trait bid with live inventory meters. */
export function toBookEntry(
  bid: Bid,
  items: ItemMetadata[],
  suppliers: SupplierProfile[],
) {
  void suppliers;
  const live = items
    .map((item) => {
      const hard = hardFilter(bid, item);
      if (!hard.pass) return null;
      const soft = softScore(bid, item);
      if (soft < bid.match_threshold) return null;
      return { item_id: item.item_id, soft_score: soft, match_pct: Math.round(soft * 100) };
    })
    .filter(Boolean);

  return {
    bid_id: bid.bid_id,
    buyer_id: bid.buyer_id,
    created_at: bid.created_at,
    expires: bid.expires,
    hard: bid.hard,
    soft: bid.soft,
    match_threshold: bid.match_threshold,
    raw_query: bid.raw_query,
    live_matches: live.length,
    top_matches: live.slice(0, 5),
  };
}
