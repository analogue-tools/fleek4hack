# Fleek Fit Check

Standing demand meets curated wholesale supply. Buyers post what they need in plain English, get a short ranked match deck with supplier trust and lot economics, then pass, save, or request a Handpick call. Matching recommends. It does not auto-sell.

Built for the Fleek x a16z Hackathon.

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

## Quick start

```bash
git clone https://github.com/analogue-tools/fleek4hack.git
cd fleek4hack
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Optional: reset seed data with `POST /api/seed`.

## Repo map

| Area | Path |
|------|------|
| Demand parser | `src/lib/demand/parseDemand.ts` |
| Hard / soft / supplier rank | `src/lib/matching/` |
| Schemas (bid, item, supplier, match) | `src/lib/schema/` |
| Match narrative templates | `src/lib/narrative/` |
| Seller extract (mock VLM) | `src/lib/vlm/` |
| Demand + deck UI | `src/app/demand/` |
| Full spec | [HACKATHON_MASTER_PLAN.md](./HACKATHON_MASTER_PLAN.md) |
