import type { SellerSummaryCard } from "@/lib/schema/sellerSummary";

/**
 * Optional LLM polish for the specialty line.
 * Returns the card unchanged when no gateway key is configured.
 */
export async function enhanceSpecialtyLine(
  card: SellerSummaryCard,
): Promise<SellerSummaryCard> {
  // TODO: call AI Gateway to rewrite specialty_line when AI_GATEWAY_API_KEY is set.
  return card;
}
