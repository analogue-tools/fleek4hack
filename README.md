# FleekMatch — Demand Intelligence

**One-liner:** Standing demand meets structured supply — evaluate wholesale vintage matches like hiring decisions, not scroll a marketplace.

Fleek × a16z Hackathon · Saturday 11 July 2026

---

## Quick start

```bash
git clone https://github.com/analogue-tools/fleek4hack.git
cd fleek4hack
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Windows EPERM fix:** If `npm install` fails on `@next/swc` binaries, delete `node_modules` and retry:

```powershell
Remove-Item -Recurse -Force node_modules
npm install
```

Verify production build:

```bash
npm run build
```

Optional: reset seed data via `POST http://localhost:3000/api/seed` (auto-loads on first run).

---

## 90-second demo script

| Sec | Action | Say |
|-----|--------|-----|
| 0–15 | Go to `/demand/new`, click **Load demo bid** | "Buyer posts demand in plain English." |
| 15–30 | Show enum mapping panel (earth tones → forest_green, brown, tan) | "We map freetext to closed enums — no freestyle." |
| 30–45 | Land on match deck — card 1 of 4+ | "Four curated matches, not a flat list of forty." |
| 45–60 | Point to match score, reason, supplier trust & fill rate | "92% match. This supplier is 94% fill rate in jackets." |
| 60–70 | Press **Save** on one card, **Pass** on the next | "Sequential evaluation — pass or save." |
| 70–80 | Tap **Compare saved** | "Shortlist before you negotiate." |
| 80–90 | Open `/seller` → **Run mock VLM extract** → save | "Seller uploads photo, VLM extracts traits, inventory feeds matching." |

**Fallback:** If parsing is slow, use **Load demo bid** — pre-tuned for 4 jacket matches.

Full pitch script and Q&A: [HACKATHON_MASTER_PLAN.md](./HACKATHON_MASTER_PLAN.md) (Part 6).

---

## File structure

```
fleek4hack/
├── HACKATHON_MASTER_PLAN.md   # Full spec, schemas, pitch, role assignments
├── README.md                 # This file — team quick-start
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Landing
│   │   ├── demand/new/page.tsx         # Demand intake
│   │   ├── demand/matches/page.tsx     # Otta-style match deck
│   │   ├── demand/saved/page.tsx       # Compare saved cards
│   │   ├── seller/page.tsx             # Seller upload wizard
│   │   └── api/
│   │       ├── demand/parse/route.ts   # Freetext → Bid JSON
│   │       ├── matches/route.ts        # Matching engine output
│   │       ├── items/route.ts          # Save inventory
│   │       ├── items/extract/route.ts  # Mock VLM extract
│   │       ├── shortlist/route.ts      # Persist saved cards
│   │       └── seed/route.ts           # Reset mock data
│   ├── components/
│   │   ├── DemandForm.tsx              # Parse + demo bid button
│   │   ├── MatchCard.tsx               # Thin match card
│   │   └── MetadataEditor.tsx          # Seller validation form
│   ├── lib/
│   │   ├── schema/                     # Zod schemas + closed enums
│   │   ├── matching/                   # hardFilter, softScore, rank
│   │   ├── demand/parseDemand.ts       # Rule-based demand parser
│   │   ├── narrative/templates.ts      # Deterministic match copy
│   │   ├── vlm/extract.mock.ts         # Mock seller VLM
│   │   └── db/jsonStore.ts             # File-backed JSON store
│   ├── data/
│   │   ├── seed-items.json             # 20 items, 5 suppliers
│   │   ├── seed-suppliers.json
│   │   └── seed-bids.json
│   └── store/deckStore.ts              # Zustand deck + saved state
└── data/store.json                     # Runtime store (gitignored)
```

---

## What's done vs. what's cut

### P0 — Shipped (demo-ready)

| Feature | Status |
|---------|--------|
| Seed data (5 suppliers, 20 items, demo bid) | ✅ |
| Demand form + **Load demo bid** | ✅ |
| Rule-based demand parser + enum mapping display | ✅ |
| Matching engine (hard filter + soft score + supplier trust) | ✅ |
| Match deck with 4+ ranked cards | ✅ |
| Pass / Save actions | ✅ |
| Compare saved view | ✅ |
| Seller mock upload (VLM extract → validate → save) | ✅ |
| `npm install` + `npm run build` on Windows | ✅ |

### P1 — Should ship (stretch)

| Feature | Status | Owner hint |
|---------|--------|------------|
| LLM demand parsing (OpenAI) | 🔲 Template parser only | Person C |
| LLM match narrative | 🔲 Template strings | Person C |
| Expanded card profile page | 🔲 Thin card only | Person B |
| Bundle/MOQ banner polish | 🔲 Partial on card | Person B |
| Supplier deep profile `/suppliers/:id` | 🔲 Not built | Person D |
| Vercel deploy + live URL | 🔲 See below | Person E |

### P2 — Cut for today

Swipe gestures, real-time refresh, offer modal, vector search, auth, payments.

See [HACKATHON_MASTER_PLAN.md §5.7](./HACKATHON_MASTER_PLAN.md) for full priority list.

---

## Role assignments

| Person | Focus | Key files |
|--------|-------|-----------|
| **A — Matching** | Engine, schemas, API | `src/lib/matching/*`, `src/lib/schema/*` |
| **B — Deck UX** | Pages, components | `src/app/demand/*`, `src/components/*` |
| **C — AI/LLM** | Parser, narrative, VLM | `src/lib/demand/`, `src/lib/narrative/`, `src/lib/vlm/` |
| **D — Data** | Seed JSON, supplier profiles | `src/data/*`, `src/lib/db/` |
| **E — Pitch/Deploy** | Demo, Vercel, README | This file, `HACKATHON_MASTER_PLAN.md` |

---

## Deploy on Vercel

1. Push `main` to GitHub (already wired: `analogue-tools/fleek4hack`)
2. Import repo at [vercel.com/new](https://vercel.com/new)
3. Framework preset: **Next.js** (auto-detected)
4. Optional env: `OPENAI_API_KEY` (only needed for real LLM — demo works without it)
5. Deploy → share URL with judges

Local production smoke test:

```bash
npm run build && npm run start
```

---

## API quick reference

| Method | Route | Purpose |
|--------|-------|---------|
| POST | `/api/demand/parse` | `{ query }` → Bid + enum mappings |
| GET | `/api/matches?bidId=` | Ranked MatchCards |
| POST | `/api/shortlist` | Save a card |
| POST | `/api/items/extract` | Mock VLM draft |
| POST | `/api/items` | Save item to inventory |
| POST | `/api/seed` | Reset seed data |

---

## Architecture

```
Buyer demand (freetext)
    → parseDemand (closed enums)
    → Bid
    → hardFilter + softScore + supplierMultiplier
    → MatchCard[] (template narrative)
    → Deck UI (Pass / Save / Offer)
```

Matching **notifies and recommends** — it does not auto-sell.

Full system diagram, schemas, and judge Q&A: **[HACKATHON_MASTER_PLAN.md](./HACKATHON_MASTER_PLAN.md)**
