<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# Agent Logic — handoff notes

Two "agent" flows are built and working end-to-end on this branch (`metadata_vlm`). The UI at their routes is a **functional reference implementation only** — cream/black "bumble" theme, unstyled-for-final-demo. Whoever builds the final demo UI should call the same lib functions / API routes below rather than re-deriving the logic; restyle freely.

## 1. Demand Agent — freetext → hard filters + soft traits + ranked matches

Route: `/agent/demand-parse` (reference UI). Flow: textarea → `POST /api/demand/parse` → preview (hard filters / soft traits / enum mapping) → `GET /api/matches` → match deck (Pass/Save/Offer) → shortlist.

| Step | Endpoint | Logic file | Notes |
|------|----------|------------|-------|
| Parse freetext → `Bid` | `POST /api/demand/parse` `{ query }` → `{ bid, mappings }` | `src/lib/demand/parseDemand.ts` | Rule-based (no LLM). Also persists the bid via `saveBid()`. `mappings` = `{ phrase, mapped_to[] }[]` for the "earth tones → forest_green, brown, tan" style display. |
| Run matcher for a bid | `GET /api/matches?bidId=<id>` → `{ bid, results, cards, count }` | `src/lib/matching/{hardFilter,softScore,supplierMultiplier,matcher}.ts` | Hard filter → weighted soft (Jaccard) score → supplier trust multiplier → composite rank. Returns `MatchCard[]` (`src/lib/schema/match.ts`), already narrated. |
| Narrative copy | — | `src/lib/narrative/templates.ts` | Deterministic, facts-only (no LLM) — safe fallback if an LLM narrative is added later. |
| Save a match | `POST /api/shortlist` `{ match_id, bid_id, card_snapshot }` | `src/lib/db/jsonStore.ts` | Powers "Compare saved". |

Client-side deck/save state: `src/store/deckStore.ts` (Zustand, persisted) — `setBid`, `setCards`, `passCurrent`, `saveCurrent`, `savedCards`.

`Bid` schema + demo bid constant: `src/lib/schema/bid.ts` (`DEMO_BID`, `DEMO_BID_ID`).

## 2. Seller Agent — historical sales → seller specialty card

Route: `/agent/seller-summary` (reference UI). Flow: pick seller → `POST /api/agent/seller-summary` → specialty card.

| Step | Endpoint | Logic file | Notes |
|------|----------|------------|-------|
| List sellers | `GET /api/agent/seller-summary` → `{ sellers: [{ supplier_id, name, location, avatar_url }] }` | — | Picker source. |
| Run the agent | `POST /api/agent/seller-summary` `{ seller_id }` → `{ card: SellerSummaryCard }` | `src/lib/agent/sellerSummaryAgent.ts` (`runSellerSummaryAgent`) | Pure aggregation over a seller's historical sales — no LLM. Computes specialty line, top categories/brands, price band, ships-to countries, avg rating, trust score, recent sales. |

`SellerSummaryCard` / `SaleRecord` schemas: `src/lib/schema/sellerSummary.ts`.
Historical sales seed data (97 records across the 5 existing demo suppliers — brand, category, price, grade, buyer country, buyer rating): `src/data/seed-sales-history.json`, read via `getSalesHistory(sellerId?)` in `src/lib/db/jsonStore.ts`.

## Data layer (shared by both agents)

File-backed JSON store: `src/lib/db/jsonStore.ts` → reads/writes `data/store.json` (gitignored, generated on first run from `src/data/seed-*.json`). Reset to fresh seed data anytime: `POST /api/seed`.

`getSuppliers()`, `getItems()`, `getBids()` / `getBid()` / `saveBid()`, `getSalesHistory()`, shortlist helpers are all exported from `jsonStore.ts` — call these directly from new API routes/pages rather than re-reading the seed JSON files.

## What was removed this branch

The old non-agent `/demand/new`, `/demand/matches`, `/demand/saved`, `/seller` pages (and their now-unused `DemandForm`, `MetadataEditor`, mock-VLM `extract.mock.ts`, `/api/items*` routes) were deleted — superseded by the two agent flows above. The underlying matching engine, demand parser, and schemas they depended on were kept and are what the agents reuse.

## Theme

Light "bumble" theme tokens live in `src/app/globals.css` (`--background`, `--foreground`, `--card`, `--accent`, `--pill-dark`, `--pill-soft`, `--label`, etc.) — swap these (or the whole stylesheet) freely for the final demo UI; the two agent pages are the pattern to follow (`Run agent` button → staged "thinking" checklist → reveal card) but not the final visual design.
