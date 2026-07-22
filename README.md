# Fit Check

Standing demand meets curated wholesale supply. Buyers post what they need in plain English, get a short ranked match deck with supplier trust and lot economics, then pass, save, or request a Handpick call. Matching recommends. It does not auto-sell.

Built for the Fleek x a16z Hackathon. Repo: **fitcheck**.

## Live demo

**[https://fit-check-ashy.vercel.app/](https://fit-check-ashy.vercel.app/)**

## What it solves

Wholesale vintage buying is evaluative, not browsable. Flat Demand Hub lists bury the few lots that matter and hide category-specific supplier risk. Fit Check replaces that with an Otta-style decision deck: hard constraints must pass, soft traits score fit, supplier history re-ranks, and buyers shortlist before negotiating.

## How matching works

```
Buyer demand (freetext)
  -> Bid (closed enums: hard + soft traits)
  -> hard filter (category, size, grade, price)
  -> soft score (era, fit, colors, style, brand)
  -> supplier multiplier (fill rate, grade accuracy, response, specialization)
  -> ranked MatchCards
  -> Pass / Save / Handpick
```

Seller inventory is structured the same way (trait metadata + confidence), so both sides share one schema.

## Product flow

- **Demand:** post item description, quantity, price, grade.
- **Matches:** sequential lots with hard-filter breakdown, soft-trait overlap, and seller profile context.
- **Basket:** compare saved lots, MOQ totals, request a Handpick call.

## What's new

Beyond the core matcher, the latest work adds a two-sided Fit Check loop:

- **Demand agent** maps freetext into a typed Bid (closed enums + soft weights) via the Vercel AI Gateway.
- **Sell agent** runs a photo-to-spec pass and returns a closed-enum draft with per-field confidence.
- **Bid order book** (`/api/bids`) shows standing trait bids with live match meters against inventory.
- **Lots feed** (`/api/lots`) surfaces live lots for the swipe deck and clears new listings against open bids.
- **Structured match assessments** (batch `generateObject`) add match score, reason, seller profile, recommended action, and risk flags.
- **Fit Check UI** wires Demand, Matches (swipe pass/add), and Basket into one phone shell on the honey + ink design system.

Gateway auth uses `AI_GATEWAY_API_KEY` (or a pulled `VERCEL_OIDC_TOKEN`). Optional model override: `FIT_CHECK_MODEL` (default `anthropic/claude-haiku-4.5`).

## Repo map

| Area | Path |
|------|------|
| Fit Check app shell | `src/components/FitCheckApp.tsx` |
| Demand / Matches / Basket views | `src/components/views/` |
| Demand + sell + match agents | `src/lib/agents/` |
| Seller summary agent | `src/lib/agent/sellerSummaryAgent.ts` |
| Match view + presenter | `src/lib/fitcheck/` |
| Hard / soft / supplier rank | `src/lib/matching/` |
| Schemas (bid, item, supplier, match, sellerSummary) | `src/lib/schema/` |
| File-backed JSON store | `src/lib/db/jsonStore.ts` |
| Seed data | `src/data/` |
| API routes (demand, matches, bids, lots, sell, sellers, seed, shortlist) | `src/app/api/` |
| Gateway + match probe scripts | `scripts/` |
| HTML/CSS design prototypes | `design-reference/` |
| Full spec | [HACKATHON_MASTER_PLAN.md](./HACKATHON_MASTER_PLAN.md) |
