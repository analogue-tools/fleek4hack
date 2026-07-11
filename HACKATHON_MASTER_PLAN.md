# Fleek × a16z Hackathon — Master Plan
## Demand Intelligence: Otta-Style Matching for Wholesale Vintage

**Team:** 4–5 people  
**Date:** Saturday 11 July 2026, ~13:00–21:00 London  
**Repo:** https://github.com/analogue-tools/fleek4hack  
**Status:** Empty repo, greenfield build  
**Demo target:** Demand in → 3–5 LLM-enriched match cards → Pass / Save / Offer → Compare saved

---

## Executive Summary

Fleek's Demand Hub lets buyers post what they want and receive a flat list of suppliers and items. That UX fails because wholesale buying is **evaluative, not browsable** — buyers need to judge item fit, supplier trust, pricing history, and bundle economics before committing. We replace the list with an **Otta-style sequential match deck**: a curated batch of 5–10 deep match cards, each bundling item metadata + supplier performance + LLM narrative, with explicit actions (Pass, Save, Make Offer, Handpick).

The technical spine is a **unified metadata pipeline**: seller-side VLM extraction → closed-enum `ItemMetadata` → supplier profile aggregation → buyer demand parsing → hard-filter + soft-score matching → ranked `MatchCard` generation. Matching **notifies and recommends**; it does not auto-sell.

**One-liner:** *"Standing demand meets structured supply — evaluate matches like hiring decisions, not scroll a marketplace."*

---

# PART 1: Strategic Analysis

## 1.1 Problem Landscape

### Fleek buyer pain
Wholesale vintage buyers on Fleek operate with:
- **High search cost** — thousands of SKUs, inconsistent grading, vague descriptions
- **Supplier risk** — same category, wildly different fill rates, grade accuracy, response times
- **Forward demand** — buyers know what they want next season but have no structured way to express it
- **Bundle friction** — MOQ and mixed-grade bundles make item-level browsing misleading

### Demand Hub failure mode
Current Demand Hub flow:
1. Buyer posts free-text demand
2. Platform returns a **flat list** of suppliers and/or items
3. Buyer manually evaluates each — no ranking narrative, no sequential focus, no trust context per category

**Why lists fail:**
| List UX problem | Wholesale reality |
|-----------------|-------------------|
| Equal visual weight on all results | Top 3 matches matter; rest is noise |
| No evaluation ritual | Buyers need pass/save/act workflow |
| Item-only display | Supplier track record in *this category* is decisive |
| No match reasoning | "Why this?" reduces cognitive load |
| No bundle/MOQ context | Unit price ≠ deal price |
| Static snapshot | Demand is continuous; matches should feel live |

### Otta insight (transposed)
Otta (Welcome to the Jungle) solved job-search fatigue: curated small batches, deep single-card profiles, sequential evaluation, ML match reasoning. Wholesale B2B has the same fatigue — but with **money, MOQ, and supplier trust** on the line.

## 1.2 Solution Thesis

**Unified system = metadata pipe + trait demand + Otta evaluation UI**

```
Seller photo → VLM → ItemMetadata (closed enums)
                         ↓
              SupplierProfile aggregates
                         ↓
Buyer demand → Demand/Bid → Matching agent → Ranked MatchCards
                         ↓
              Otta deck: Pass | Save | Offer | Handpick
```

Three layers:
1. **Structure** — ERC-721-style `trait_type → value + confidence` per field; Google taxonomy + Shopping spec + Fashionpedia + Fleek resale extensions
2. **Matching** — Hard filters (category, size, condition, price) → soft weighted overlap (era, colors, fit, style) → supplier trust multiplier → composite rank
3. **Presentation** — LLM generates brief narrative from **structured JSON only**; no hallucinated stats

**Critical rule:** Match clears bid → **notify + recommend action**. Never auto-sale. Buyer always confirms.

## 1.3 Competitive Positioning

| Feature | What it does | Our differentiation |
|---------|--------------|---------------------|
| **Fleek browse/search** | Pull model, buyer hunts | Push model: demand waits, matches come to you |
| **Demand Hub** | Flat supplier/item list | Curated ranked deck with reasoning |
| **Make an Offer** | Reactive, per-listing | Proactive standing bids on trait *sets* |
| **Fleeky (AI)** | General assistant | Domain-specific match cards with supplier trust |
| **Other hackathon teams** | Likely chat UI or auto-pricing | Two-sided matching (item + supplier), Otta UX, schema rigor |

**Pitch collision answers (ready):**
- *"Isn't this Fleeky?"* — Fleeky answers questions. We **structure demand into bids** and **rank supply** with supplier trust — a matching engine, not a chatbot.
- *"Isn't this Demand Hub?"* — Demand Hub is a list. We are an **evaluation workflow** with match scores and category-specific supplier stats.
- *"Isn't this Make an Offer?"* — MAO is one item, one offer. We are **standing trait bids** cleared by an agent across inventory.

## 1.4 Why Otta Fits Wholesale B2B (and Where It Doesn't)

### Fits
- **Small curated batch** — 5–10 matches per demand refresh, not 200 rows
- **Deep single-card** — item + supplier + pricing + trust in one view
- **Sequential evaluation** — Pass/Save/Offer maps to wholesale buyer mental model
- **Match reasoning** — reduces "why should I trust this?"
- **Saved/compare** — buyers shortlist before negotiating bundles

### Doesn't fit (adapt)
| Otta pattern | Wholesale adaptation |
|--------------|---------------------|
| Daily digest email | **Real-time** match refresh on new inventory |
| Single job/application | **Bundle/MOQ** — card shows lot size, price breaks |
| Individual candidate | **Supplier** is half the card — category stats, not global rating |
| Apply button | **Make Offer / Handpick** — starts negotiation, not purchase |
| Salary on card | **Historical pricing** for category + condition band |

## 1.5 Business Impact Narrative (for Judges)

1. **Forward demand capture** — Buyers post structured bids before sellers list → Fleek learns what the market wants *before* inventory lands
2. **Liquidity acceleration** — "Sell it before it's listed" — standing bids clear when VLM-tagged inventory matches
3. **Less dead stock** — Demand signals flow to suppliers; better allocation across the network
4. **Trust compression** — Supplier category stats reduce bad-fit transactions and returns
5. **DPP-ready infrastructure** — Schema aligns with EU Digital Product Passport trajectory (textiles priority) — regulatory tailwind for circular fashion

**Circular economy hook:** Structured metadata makes reuse efficient — every garment tagged once, matched many times, less landfill from unsold wholesale lots.

---

# PART 2: Product Architecture

## 2.1 End-to-End System Diagram

```mermaid
flowchart TB
    subgraph Seller["Seller Side"]
        PHOTO[Upload Photo]
        VLM[VLM Extraction]
        VAL[Seller Validation]
        SAVE[Save ItemMetadata]
        PHOTO --> VLM --> VAL --> SAVE
    end

    subgraph Data["Data Layer"]
        IM[(ItemMetadata DB)]
        SP[(SupplierProfile DB)]
        BD[(Demand/Bid DB)]
        MC[(MatchCard Cache)]
        SAVE --> IM
        IM --> SP
    end

    subgraph Buyer["Buyer Side"]
        DEM[Demand Intake<br/>freetext + filters]
        PARSE[LLM Demand Parser]
        DECK[Match Card Deck]
        ACT[Pass / Save / Offer / Handpick]
        CMP[Compare Saved]
        DEM --> PARSE --> BD
    end

    subgraph Engine["Matching Engine"]
        HF[Hard Filter]
        SS[Soft Score]
        ST[Supplier Trust Multiplier]
        RK[Composite Rank]
        LLM[Match Card Narrative LLM]
        BD --> HF
        IM --> HF
        HF --> SS --> ST --> RK
        SP --> ST
        RK --> LLM --> MC
        MC --> DECK --> ACT --> CMP
    end

    subgraph Notify["Notification"]
        NTF[Match Notify<br/>not auto-sale]
        RK --> NTF
    end
```

## 2.2 Core Entities

| Entity | Purpose |
|--------|---------|
| `ItemMetadata` | Structured garment traits from VLM + seller validation |
| `SupplierProfile` | Aggregated performance, pricing, specialization per category |
| `Demand` / `Bid` | Buyer's standing want — hard + soft traits |
| `MatchResult` | Raw scores from matching engine |
| `MatchCard` | Presentation layer — item + supplier + narrative + actions |

## 2.3 Detailed Schemas (TypeScript)

### Closed Enums (single source of truth)

```typescript
// enums.ts — paste into VLM prompt; never freestyle

export const GENDERS = ['mens', 'womens', 'unisex', 'kids'] as const;

export const CONDITION_GRADES = ['A', 'B', 'C', 'D'] as const;
// A = like new, B = good vintage, C = visible wear, D = major flaws

export const SIZE_SYSTEMS = ['UK', 'US', 'EU', 'INT'] as const;
export const SIZE_LABELS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'ONE_SIZE'] as const;

export const COLORS = [
  'black', 'white', 'cream', 'grey', 'navy', 'brown', 'tan',
  'forest_green', 'olive', 'burgundy', 'red', 'orange', 'yellow',
  'pink', 'purple', 'blue', 'multicolor', 'beige', 'khaki', 'coral'
] as const;

export const PATTERNS = [
  'solid', 'striped', 'plaid', 'floral', 'graphic', 'colorblock',
  'camo', 'animal_print', 'tie_dye', 'abstract', 'checked'
] as const;

export const ERAS = ['70s', '80s', '90s', 'y2k', '2010s', 'modern', 'unknown'] as const;

export const FITS = ['slim', 'regular', 'boxy', 'oversized', 'cropped', 'relaxed'] as const;

export const STYLE_TAGS = [
  'gorpcore', 'workwear', 'streetwear', 'y2k', 'grunge', 'prep',
  'minimalist', 'bohemian', 'athleisure', 'vintage_sportswear',
  'heritage', 'utility', 'punk', 'cottagecore'
] as const;

export const MATERIALS = [
  'cotton', 'wool', 'leather', 'denim', 'nylon', 'polyester',
  'silk', 'linen', 'fleece', 'cashmere', 'suede', 'canvas', 'mixed'
] as const;

export const DEFECT_TYPES = [
  'stain', 'hole', 'tear', 'pilling', 'fading', 'missing_button',
  'broken_zip', 'odour', 'stretching', 'hem_damage'
] as const;

export const DEFECT_SEVERITY = ['minor', 'moderate', 'major'] as const;

// Google taxonomy — use full path strings; subset for demo:
export const DEMO_CATEGORIES = [
  'Apparel & Accessories > Clothing > Outerwear > Jackets',
  'Apparel & Accessories > Clothing > Outerwear > Coats',
  'Apparel & Accessories > Clothing > Tops > T-Shirts',
  'Apparel & Accessories > Clothing > Tops > Sweaters',
  'Apparel & Accessories > Clothing > Pants > Jeans',
  'Apparel & Accessories > Clothing > Dresses',
  'Apparel & Accessories > Clothing > Activewear',
  'Apparel & Accessories > Clothing > Suits & Blazers > Blazers',
] as const;
```

### Trait with confidence (ERC-721 shape)

```typescript
export interface TraitValue<T> {
  value: T;
  confidence: number; // 0–1
  source?: 'vlm' | 'seller_override' | 'label_ocr' | 'manual';
}

export interface Size {
  label: typeof SIZE_LABELS[number];
  system: typeof SIZE_SYSTEMS[number];
}

export interface Condition {
  grade: typeof CONDITION_GRADES[number];
  scale: 'A-D';
}

export interface Brand {
  name: string;
  confidence: number;
  source: 'label_ocr' | 'seller_override' | 'vlm';
}

export interface Defect {
  type: typeof DEFECT_TYPES[number];
  location: string;
  severity: typeof DEFECT_SEVERITY[number];
}

export interface MeasurementsCm {
  pit_to_pit?: number;
  length?: number;
  waist?: number;
  inseam?: number;
}
```

### ItemMetadata

```typescript
export interface ItemMetadata {
  item_id: string;
  supplier_id: string;
  image_url: string;
  listed_at: string; // ISO date

  // TIER 1 — hard filters
  category: string; // Google taxonomy path
  gender: typeof GENDERS[number];
  size: Size;
  condition: Condition;
  price_gbp: number; // unit or lot price depending on listing_type

  // TIER 2 — soft traits
  colors: { primary: typeof COLORS[number]; secondary: typeof COLORS[number][] };
  pattern: typeof PATTERNS[number];
  material: typeof MATERIALS[number][];
  era: typeof ERAS[number];
  fit: typeof FITS[number];
  style_tags: typeof STYLE_TAGS[number][];
  brand: Brand;
  attributes: {
    neckline?: string;
    closure?: string;
    sleeve?: string;
  };

  // TIER 3 — provenance & ops
  measurements_cm: MeasurementsCm;
  defects: Defect[];
  confidence: Record<string, number>; // per-field, e.g. { category: 0.98, era: 0.71 }
  embedding_ref?: string; // future: vector similarity

  // Listing context
  listing_type: 'single' | 'bundle';
  bundle?: {
    qty: number;
    moq: number;
    price_per_unit_gbp: number;
    total_price_gbp: number;
    grade_mix?: typeof CONDITION_GRADES[number][];
  };
}
```

### Demand / Bid

```typescript
export interface SoftTraitWeight {
  want: string[]; // enum values only
  w: number; // weight, all soft weights sum to 1.0
}

export interface Bid {
  bid_id: string;
  buyer_id: string;
  created_at: string;
  expires: string;

  // Parsed from freetext + UI filters
  hard: {
    category: string;
    size_label: typeof SIZE_LABELS[number][];
    condition_min: typeof CONDITION_GRADES[number]; // A best, D worst
    max_price_gbp: number;
    gender?: typeof GENDERS[number];
  };

  soft: {
    era?: SoftTraitWeight;
    colors?: SoftTraitWeight;
    fit?: SoftTraitWeight;
    style_tags?: SoftTraitWeight;
    brand?: SoftTraitWeight;
    material?: SoftTraitWeight;
  };

  match_threshold: number; // default 0.75
  min_confidence: number;  // default 0.8 for hard traits
  raw_query?: string; // original freetext for display
}
```

### SupplierProfile

```typescript
export interface CategoryStats {
  category: string;
  items_listed: number;
  items_sold: number;
  fill_rate: number;        // 0–1
  avg_grade_accuracy: number; // 0–1, buyer-reported vs listed
  avg_response_hours: number;
  dispute_rate: number;     // 0–1
  repeat_buyer_rate: number;
}

export interface PricingHistory {
  category: string;
  condition_grade: typeof CONDITION_GRADES[number];
  avg_price_gbp: number;
  min_price_gbp: number;
  max_price_gbp: number;
  sample_size: number;
  period: '30d' | '90d' | '1y';
}

export interface SupplierProfile {
  supplier_id: string;
  name: string;
  location: string; // e.g. "London, UK"
  avatar_url: string;
  member_since: string;
  specialization: typeof STYLE_TAGS[number][]; // top tags by volume
  category_stats: CategoryStats[];
  pricing_history: PricingHistory[];
  overall_trust_score: number; // 0–100, derived
  badges: ('fast_responder' | 'grade_accurate' | 'volume_seller' | 'repeat_favorite')[];
}
```

### MatchResult (engine output)

```typescript
export interface MatchResult {
  match_id: string;
  bid_id: string;
  item_id: string;
  supplier_id: string;

  hard_pass: boolean;
  hard_details: {
    category_match: boolean;
    size_match: boolean;
    condition_match: boolean;
    price_match: boolean;
    min_confidence_met: boolean;
  };

  soft_score: number;      // 0–1 weighted overlap
  supplier_multiplier: number; // 0.8–1.2
  composite_score: number; // soft_score * supplier_multiplier

  rank: number;
  matched_at: string;
}
```

### MatchCard (presentation)

```typescript
export interface MatchCard {
  match_id: string;
  bid_id: string;
  rank: number;

  // Scores
  match_score: number;       // composite_score as %
  match_label: 'Strong' | 'Good' | 'Fair'; // ≥0.85, ≥0.75, else

  // Item summary (thin card)
  item: {
    item_id: string;
    image_url: string;
    title: string;           // generated: "90s Patagonia Boxy Jacket L"
    category: string;
    size: Size;
    condition: Condition;
    price_gbp: number;
    era: typeof ERAS[number];
    style_tags: typeof STYLE_TAGS[number][];
    listing_type: 'single' | 'bundle';
    bundle?: ItemMetadata['bundle'];
  };

  // Supplier summary
  supplier: {
    supplier_id: string;
    name: string;
    avatar_url: string;
    trust_score: number;
    category_fill_rate: number;
    category_grade_accuracy: number;
    avg_response_hours: number;
    specialization_match: boolean;
  };

  // LLM narrative (from structured facts only)
  narrative: {
    match_reason: string;    // 1–2 sentences
    supplier_note: string;   // 1 sentence on trust
    pricing_note: string;    // vs historical band
    recommended_action: 'make_offer' | 'handpick' | 'save_for_later' | 'pass';
    risk_flags: string[];    // e.g. "Grade accuracy below avg for jackets"
  };

  // Trust visualization
  confidence: {
    item_extraction: number;
    match_certainty: number;
  };

  created_at: string;
}
```

## 2.4 Matching Algorithm Spec

### Step 1: Hard filter (must all pass)

```
FOR each item in inventory:
  PASS if:
    item.category == bid.hard.category (exact path match)
    item.size.label IN bid.hard.size_label[]
    item.condition.grade <= bid.hard.condition_min (A < B < C < D)
    item.price_gbp <= bid.hard.max_price_gbp
    ∀ hard field f: item.confidence[f] >= bid.min_confidence (default 0.8)
```

**Condition ordering:** `A=0, B=1, C=2, D=3` — item grade index ≤ min required index.

### Step 2: Soft score (weighted Jaccard overlap)

For each soft trait `t` with weight `w_t` and want set `W_t`, item value set `I_t`:

```
overlap_t = |W_t ∩ I_t| / |W_t ∪ I_t|   (Jaccard)
           — for scalar traits (era, fit): 1 if match else 0
           — for colors: match primary OR any secondary

soft_score = Σ (w_t × overlap_t) / Σ w_t
```

**Match if:** `soft_score >= bid.match_threshold` (default 0.75)

### Step 3: Supplier trust multiplier

```
base = 1.0
IF category_fill_rate >= 0.9:     base += 0.05
IF category_grade_accuracy >= 0.85: base += 0.05
IF avg_response_hours <= 12:       base += 0.05
IF dispute_rate > 0.1:             base -= 0.10
IF specialization includes bid.style_tags: base += 0.05

supplier_multiplier = clamp(base, 0.8, 1.2)
```

### Step 4: Composite rank

```
composite_score = soft_score × supplier_multiplier
SORT by composite_score DESC
TAKE top 5–10
```

### Step 5: Match card generation

LLM receives **only** structured JSON (item, supplier stats, scores). Prompt:

> "Write match_reason (max 40 words), supplier_note (max 20 words), pricing_note (max 20 words). Use ONLY the numbers provided. Do not invent statistics. Flag risks listed in risk_flags input."

## 2.5 LLM Roles

| Role | Input | Output | Model | Fallback |
|------|-------|--------|-------|----------|
| **VLM extraction** | Photo + enum list | `ItemMetadata` JSON | GPT-4o / Claude vision | Manual form |
| **Demand parsing** | Freetext + optional sliders | `Bid` JSON | GPT-4o-mini | Structured form only |
| **Match narrative** | MatchResult + Item + Supplier stats | `narrative` object | GPT-4o-mini | Template strings |

**Anti-hallucination rules:**
- Narrative LLM gets a `facts` block — no other context
- Temperature 0.2
- Validate output against allowed `recommended_action` enum
- If LLM fails → deterministic template: *"82% match on era, fit, and style. Supplier fill rate 94% in Jackets."*

## 2.6 UI Surfaces

| Surface | Route | Purpose |
|---------|-------|---------|
| **Seller wizard** | `/seller/upload` | Photo → VLM → validate → save |
| **Demand intake** | `/demand/new` | Freetext + filter chips → preview parsed bid |
| **Match deck** | `/demand/:bidId/matches` | Otta-style card stack |
| **Expanded profile** | `/matches/:matchId` | Full item + supplier detail |
| **Supplier deep profile** | `/suppliers/:id` | Category stats, pricing history |
| **Compare saved** | `/demand/:bidId/saved` | Side-by-side saved cards |
| **Admin/seed** | `/dev/seed` | Load mock data (dev only) |

---

# PART 3: Match Card Deep Spec

## 3.1 Thin Card (deck view)

| Field | Source | Display |
|-------|--------|---------|
| Hero image | `item.image_url` | 4:5 crop, top of card |
| Match badge | `match_score` | "92% Strong Match" — green ≥85%, amber ≥75% |
| Title | generated from traits | "90s Patagonia Boxy Jacket · L" |
| Price | `item.price_gbp` | "£38/unit" or "£380 lot (10 pcs)" |
| Match reason | `narrative.match_reason` | 1 line, muted text |
| Supplier chip | `supplier.name` + avatar | + trust score pill |
| Era + tags | `item.era`, `item.style_tags` | Chips: `90s` `gorpcore` |
| Condition | `item.condition.grade` | Badge with grade legend tooltip |
| Bundle banner | `item.bundle` | "MOQ 10 · £38/pc" if bundle |

**Actions (bottom bar):**
| Button | Behavior |
|--------|----------|
| **Pass** | Remove from deck, no save |
| **Save** | Add to shortlist, next card |
| **Make Offer** | Open offer modal (price, qty, message) — mock submit |
| **Handpick** | Flag for manual selection from bundle — mock |

## 3.2 Expanded Profile (tap card)

### Item section
| Field | Source | Display |
|-------|--------|---------|
| Image gallery | mock single image | Swipeable if multiple |
| Full metadata | `ItemMetadata` | Structured fact grid |
| Measurements | `measurements_cm` | "P2P 62cm · Length 70cm" |
| Defects | `defects[]` | List with severity icons |
| Extraction confidence | `confidence` | Per-field bars |
| Price context | `pricing_note` | "£38 is below 90d avg (£42) for Grade B jackets from this supplier" |

### Supplier section
| Field | Source | Display |
|-------|--------|---------|
| Name + location | `SupplierProfile` | Header |
| Trust score | computed | 0–100 ring chart |
| Category stats | `category_stats[category]` | Fill rate, grade accuracy, response time |
| Specialization | `specialization` | Tag chips |
| Pricing history | `pricing_history` | Mini bar: min/avg/max for category+grade |
| Supplier note | `narrative.supplier_note` | Italic callout |
| Risk flags | `narrative.risk_flags` | Amber warnings if any |

### Match section
| Field | Source | Display |
|-------|--------|---------|
| Score breakdown | `MatchResult` | Soft score + multiplier explanation |
| Trait overlap | computed | Checkmarks per soft trait |
| Recommended action | `narrative.recommended_action` | Highlighted CTA suggestion |

## 3.3 Bundle / MOQ Presentation

When `listing_type === 'bundle'`:
```
┌─────────────────────────────────────┐
│  📦 Bundle · 10 pieces              │
│  MOQ: 10  │  Grade mix: B–C        │
│  £38/pc   │  Total: £380           │
│  ⚠ "Handpick available"            │
└─────────────────────────────────────┘
```

- Show **per-unit** and **total** always
- Grade mix badge if applicable
- "Handpick" = buyer selects specific pieces from lot (wholesale norm)

## 3.4 Confidence & Trust Visualization

| Signal | Visual | Threshold |
|--------|--------|-----------|
| Item extraction | Progress bar per field | Green ≥0.8, amber 0.6–0.8 |
| Match certainty | `soft_score` ring | Filled arc |
| Supplier trust | 0–100 score | Green ≥80, amber 60–80 |
| Grade accuracy | % in category | Star if ≥85% |
| Risk flags | Amber banner | Any flag → show |

---

# PART 4: Supplier Profile Model

## 4.1 Aggregation Logic (from listings)

Even with mock data, define how real aggregation would work:

```
ON item save:
  supplier.category_stats[category].items_listed += 1
  update specialization tags (top N style_tags by count)
  append pricing_history sample

ON transaction complete (mock):
  items_sold += 1
  fill_rate = items_sold / items_listed
  grade_accuracy = rolling avg(buyer_grade == listed_grade)
  response_time = avg(offer_response_hours)
```

## 4.2 Profile Fields

| Field | Meaning | Demo source |
|-------|---------|-------------|
| `category_stats.fill_rate` | % of listed items in category that sold | Mock fixed |
| `category_stats.avg_grade_accuracy` | How often grade matches reality | Mock fixed |
| `category_stats.avg_response_hours` | Speed to respond to offers | Mock fixed |
| `category_stats.dispute_rate` | % transactions disputed | Mock fixed |
| `pricing_history` | Price band by category + grade | Mock + derive from items |
| `specialization` | Top style_tags by listed volume | Derive from seed items |
| `overall_trust_score` | Weighted composite 0–100 | Computed |
| `badges` | Threshold-based awards | Computed |

**Trust score formula (demo):**
```
trust = 40 × fill_rate + 30 × grade_accuracy + 20 × (1 - dispute_rate) + 10 × response_score
where response_score = clamp(1 - avg_response_hours/48, 0, 1)
```

## 4.3 Seed Data: 5 Demo Suppliers

| ID | Name | Location | Specialization | Trust | Best for demo |
|----|------|----------|----------------|-------|---------------|
| `sup_001` | RetroWorks London | London | workwear, heritage | 92 | Grade-accurate jackets |
| `sup_002` | Milano Vintage Co | Milan | minimalist, y2k | 78 | Fast fashion era, lower trust |
| `sup_003` | Brooklyn Bales | New York | streetwear, gorpcore | 88 | High volume bundles |
| `sup_004` | Paris Archive | Paris | bohemian, grunge | 85 | Dresses, niche |
| `sup_005` | Tokyo Select | Tokyo | vintage_sportswear, athleisure | 90 | Accurate grading, premium |

Each supplier: 3–5 `ItemMetadata` items across 2 categories, with `category_stats` and `pricing_history` JSON.

## 4.4 Seed Data: Demo Bid (schema-correct)

```json
{
  "bid_id": "bid_demo_001",
  "buyer_id": "buyer_001",
  "created_at": "2026-07-11T13:00:00Z",
  "expires": "2026-08-11T00:00:00Z",
  "hard": {
    "category": "Apparel & Accessories > Clothing > Outerwear > Jackets",
    "size_label": ["L", "XL"],
    "condition_min": "B",
    "max_price_gbp": 45,
    "gender": "unisex"
  },
  "soft": {
    "era":        { "want": ["90s", "y2k"], "w": 0.30 },
    "colors":     { "want": ["forest_green", "brown", "tan"], "w": 0.25 },
    "fit":        { "want": ["boxy", "oversized"], "w": 0.20 },
    "style_tags": { "want": ["gorpcore"], "w": 0.25 }
  },
  "match_threshold": 0.75,
  "min_confidence": 0.8,
  "raw_query": "Looking for 90s/y2k gorpcore jackets, boxy fit, earth tones, L-XL, grade B or better, under £45"
}
```

**Stage note:** Freetext says "earth tones" but parsed bid maps to closed enum colors `forest_green`, `brown`, `tan` — show this parsing live to demonstrate rigor.

---

# PART 5: Engineering Plan

## 5.1 Tech Stack Recommendation

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Framework | **Next.js 15** (App Router) | Full-stack, fast SSR, API routes, team familiarity |
| Language | **TypeScript** | Schema safety for enums |
| Styling | **Tailwind CSS** | Speed; use Fleek-adjacent dark/commerce palette |
| UI components | **shadcn/ui** | Cards, badges, dialogs out of box |
| Database | **SQLite + Drizzle ORM** | Zero infra; file-based for demo |
| AI | **OpenAI GPT-4o** (vision) + **GPT-4o-mini** (parse/narrate) | Single SDK |
| State | **Zustand** | Deck state, saved cards |
| Deploy | **Vercel** | One-click, live URL for judges |

**Avoid today:** Postgres provisioning, microservices, auth, real Fleek API, vector DB, WebSockets.

## 5.2 File / Folder Structure

```
fleek4hack/
├── HACKATHON_MASTER_PLAN.md
├── README.md
├── package.json
├── tsconfig.json
├── drizzle.config.ts
├── .env.local                    # OPENAI_API_KEY
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx              # Landing → redirect demand
│   │   ├── seller/upload/page.tsx
│   │   ├── demand/
│   │   │   ├── new/page.tsx
│   │   │   └── [bidId]/
│   │   │       ├── matches/page.tsx
│   │   │       └── saved/page.tsx
│   │   ├── matches/[matchId]/page.tsx
│   │   ├── suppliers/[id]/page.tsx
│   │   └── api/
│   │       ├── items/route.ts
│   │       ├── items/extract/route.ts    # VLM
│   │       ├── bids/route.ts
│   │       ├── bids/parse/route.ts       # demand LLM
│   │       ├── match/[bidId]/route.ts
│   │       ├── match/[bidId]/narrate/route.ts
│   │       └── seed/route.ts
│   ├── components/
│   │   ├── deck/MatchCard.tsx
│   │   ├── deck/MatchDeck.tsx
│   │   ├── deck/ActionBar.tsx
│   │   ├── demand/DemandForm.tsx
│   │   ├── demand/BidPreview.tsx
│   │   ├── seller/UploadWizard.tsx
│   │   ├── supplier/SupplierPanel.tsx
│   │   ├── compare/CompareTable.tsx
│   │   └── ui/                     # shadcn
│   ├── lib/
│   │   ├── enums.ts
│   │   ├── schemas.ts              # Zod validators
│   │   ├── db/
│   │   │   ├── index.ts
│   │   │   └── schema.ts
│   │   ├── matching/
│   │   │   ├── hardFilter.ts
│   │   │   ├── softScore.ts
│   │   │   ├── supplierMultiplier.ts
│   │   │   └── rank.ts
│   │   ├── llm/
│   │   │   ├── extractItem.ts
│   │   │   ├── parseDemand.ts
│   │   │   └── narrateMatch.ts
│   │   └── seed/
│   │       ├── suppliers.json
│   │       ├── items.json
│   │       └── bids.json
│   └── store/deckStore.ts
└── public/images/seed/             # Placeholder garment images
```

## 5.3 API Routes

| Method | Route | Body | Response |
|--------|-------|------|----------|
| POST | `/api/seed` | — | Load all mock data |
| GET | `/api/items` | — | All items |
| POST | `/api/items` | `ItemMetadata` | Created item |
| POST | `/api/items/extract` | `{ image_base64 }` | `ItemMetadata` draft |
| POST | `/api/bids` | `Bid` | Created bid |
| POST | `/api/bids/parse` | `{ query: string }` | `Bid` draft |
| GET | `/api/match/[bidId]` | — | `MatchResult[]` |
| POST | `/api/match/[bidId]/narrate` | `{ match_ids[] }` | `MatchCard[]` |
| PATCH | `/api/bids/[bidId]/actions` | `{ match_id, action }` | Updated state |

## 5.4 Critical Path (13:00 → 21:00)

| Time | Milestone | Owner | Hours |
|------|-----------|-------|-------|
| **13:00–13:30** | Team sync, read this doc, assign roles, scaffold Next.js + git push | All | 0.5 |
| **13:30–14:30** | Enums, Zod schemas, SQLite schema, seed JSON (5 suppliers, 20 items) | Backend | 1.0 |
| **13:30–14:30** | UI shell: layout, routing, Tailwind theme, shadcn init | Frontend | 1.0 |
| **14:30–16:00** | Matching engine: hard + soft + rank — unit tested | Backend | 1.5 |
| **14:30–16:00** | Demand form + bid preview UI (static parsed bid first) | Frontend | 1.5 |
| **16:00–17:00** | Match deck + thin card + action bar (mock data) | Frontend | 1.0 |
| **16:00–17:00** | LLM: demand parser + narrative (with fallback templates) | AI/Full | 1.0 |
| **17:00–18:00** | Wire API → deck; expanded card + supplier panel | Full-stack | 1.0 |
| **17:00–18:00** | Seller upload wizard (VLM or manual fallback) | AI/Full | 1.0 |
| **18:00–19:00** | Compare saved view + bundle/MOQ display | Frontend | 1.0 |
| **18:00–19:00** | Integration testing, bug fixes | All | 1.0 |
| **19:00–19:45** | Deploy Vercel, seed production, smoke test | DevOps | 0.75 |
| **19:45–20:15** | Pitch rehearsal + demo script dry run | All | 0.5 |
| **20:15–21:00** | Buffer, polish, Q&A prep | All | 0.75 |

**Total:** 8 hours with intentional 45-min buffer.

## 5.5 Role Assignments (5-person team)

### Person A — Tech Lead / Matching Engine
- [ ] Scaffold repo, CI, env setup
- [ ] `enums.ts`, `schemas.ts`, Zod validation
- [ ] `hardFilter.ts`, `softScore.ts`, `supplierMultiplier.ts`, `rank.ts`
- [ ] `/api/match/[bidId]` route
- [ ] Unit tests for matching (3 cases: pass, fail hard, borderline soft)
- [ ] Code review + merge gate

### Person B — Frontend / Deck UX
- [ ] Next.js app, Tailwind, shadcn
- [ ] `MatchDeck`, `MatchCard`, `ActionBar` — Otta-style animations (slide left on pass)
- [ ] `DemandForm`, `BidPreview`
- [ ] `CompareTable` for saved
- [ ] Mobile-responsive layout (judges may view on phone)

### Person C — AI / LLM Pipeline
- [ ] VLM extraction prompt with full enum injection
- [ ] Demand parser: freetext → `Bid` JSON
- [ ] Narrative generator with facts-only prompt
- [ ] Fallback templates when API fails
- [ ] Seller upload wizard integration

### Person D — Data / Supplier Profiles
- [ ] Seed JSON: 5 suppliers, 20 items, 1 demo bid
- [ ] SQLite schema + Drizzle migrations
- [ ] `/api/seed` route
- [ ] Supplier profile page + trust score computation
- [ ] Placeholder images in `/public/images/seed/`

### Person E — Pitch / Integration / QA
- [ ] End-to-end demo flow testing
- [ ] Vercel deploy + env vars
- [ ] Pitch deck (5 slides max) + speaker notes
- [ ] Q&A cheat sheet
- [ ] README with architecture diagram

**4-person variant:** Merge D into A, E into B+C.

## 5.6 Integration Contracts

### Contract 1: Backend → Frontend (Match API)
```typescript
// GET /api/match/:bidId?narrate=true
type MatchResponse = {
  bid: Bid;
  cards: MatchCard[];  // max 10, sorted by rank
};
```

### Contract 2: AI → Backend (Extraction)
```typescript
// POST /api/items/extract
// Response must pass Zod ItemMetadataSchema
// On failure: { error, fallback: 'manual' }
```

### Contract 3: Frontend → Backend (Deck actions)
```typescript
type DeckAction = {
  match_id: string;
  action: 'pass' | 'save' | 'offer' | 'handpick';
  offer_details?: { price_gbp: number; qty: number; message: string };
};
```

### Contract 4: Seed data shape
- All seed items must reference valid `supplier_id`
- At least 4 items must match `bid_demo_001` hard filters
- At least 3 must clear soft threshold 0.75
- Supplier stats must be internally consistent (fill_rate = sold/listed)

**Git workflow:**
- `main` — always deployable
- Feature branches: `feat/matching`, `feat/deck`, `feat/llm`
- Merge to `main` by 19:00 freeze

## 5.7 MVP Cuts

### P0 — Must ship (demo breaks without these)
- [ ] Seed data load
- [ ] Demand form with pre-baked demo bid (1-click load)
- [ ] Matching engine returning ranked results
- [ ] Match deck with 3+ cards
- [ ] Pass / Save actions
- [ ] Match score + reason on card
- [ ] Supplier trust score on card
- [ ] Deployed URL

### P1 — Should ship (strong demo)
- [ ] LLM demand parsing from freetext
- [ ] LLM match narrative
- [ ] Expanded card profile
- [ ] Compare saved view
- [ ] Bundle/MOQ display
- [ ] Seller upload (VLM or manual)

### P2 — Nice to have (cut if behind)
- [ ] Swipe gestures (use buttons instead)
- [ ] Real-time refresh on new item
- [ ] Offer modal with mock confirmation
- [ ] Supplier deep profile page
- [ ] Card animations / transitions
- [ ] Embedding similarity boost

## 5.8 Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| VLM returns non-enum values | High | High | Zod reject + retry prompt; manual override form |
| LLM hallucinates stats | Medium | High | Facts-only prompt; template fallback; show source numbers on card |
| Matching returns 0 results | Medium | Critical | Tune seed data; demo bid button; lower threshold toggle for demo |
| API rate limit / key missing | Medium | High | Pre-cache narrated cards; offline fallback templates |
| Team member blocked on merge | Medium | Medium | Freeze `main` at 19:00; P0 only after 18:00 |
| Slow Vercel deploy | Low | Medium | Deploy at 18:00 first pass; keep local backup |
| Scope creep (auth, payments) | High | High | This doc Part 7; Tech Lead enforces |
| UI not Otta-like enough | Medium | Medium | Focus on one-card-at-a-time, not grid |

---

# PART 6: Demo & Pitch

## 6.1 Three-Minute Pitch Script

**[0:00–0:20] Hook**
> "Wholesale buyers don't browse — they evaluate. Fleek's Demand Hub gives them a list. Lists fail. We built the Otta of wholesale vintage: curated match cards with supplier trust, not another scroll."

**[0:20–0:50] Problem**
> "A buyer wants 90s gorpcore jackets, boxy fit, grade B, under £45. Today they post demand and get a flat list of 40 suppliers. No ranking. No trust signal per category. No bundle economics. They give up or spend hours in DMs."

**[0:50–1:30] Solution**
> "Three layers. First, structured metadata — Google taxonomy, Fashionpedia attributes, closed enums. A VLM extracts traits from a photo; sellers validate. DPP-ready.
>
> Second, standing trait bids. Hard filters — category, size, condition, price. Soft weights — era, colors, fit, style. Threshold 0.75. Agent clears matches and notifies. No auto-sale.
>
> Third, Otta-style evaluation. Five match cards, not fifty rows. Each card bundles item, supplier track record in this category, pricing history, and a one-line match reason. Pass. Save. Make offer."

**[1:30–2:00] Live schema example**
> "Here's a real bid shape:"
>
> ```json
> { "hard": { "category": "...Jackets", "size_label": ["L","XL"],
>   "condition_min": "B", "max_price_gbp": 45 },
>   "soft": { "era": { "want": ["90s","y2k"], "w": 0.30 },
>   "colors": { "want": ["forest_green","brown","tan"], "w": 0.25 },
>   "fit": { "want": ["boxy","oversized"], "w": 0.20 },
>   "style_tags": { "want": ["gorpcore"], "w": 0.25 } },
>   "match_threshold": 0.75 }
> ```
>
> "Freetext says 'earth tones' — we map to closed enums. No freestyle. That's why matching works."

**[2:00–2:30] Business impact**
> "Forward demand before inventory lands — sell it before it's listed. Suppliers see what clears. Less dead stock. Structured metadata is DPP-aligned — EU regulatory tailwind for circular fashion."

**[2:30–3:00] Close**
> "We're not Fleeky — we're the matching engine. We're not Demand Hub — we're the evaluation workflow. Standing demand meets structured supply. Evaluate matches like hiring decisions, not scroll a marketplace."

## 6.2 Ninety-Second Live Demo Beats

| Sec | Action | Say |
|-----|--------|-----|
| 0–15 | Open `/demand/new`, type: *"90s gorpcore jackets, boxy, earth tones, L-XL, grade B, under £45"* | "Buyer posts demand in plain English." |
| 15–30 | Show parsed bid JSON — highlight enum mapping | "LLM maps to closed enums. Earth tones → forest_green, brown, tan." |
| 30–45 | Submit → land on match deck, card 1 of 5 | "Five curated matches, not a list of forty." |
| 45–60 | Point to match score, reason, supplier trust 92%, fill rate | "92% match. This supplier is 94% fill rate in jackets." |
| 60–70 | Tap expand — show measurements, pricing note | "Below 90-day average. Grade B confirmed." |
| 70–80 | Press **Save**, then **Pass** on next card | "Pass or save — sequential evaluation." |
| 80–90 | Open Compare Saved — 2 cards side by side | "Shortlist before you negotiate. Make offer when ready." |

**Demo fallback:** If LLM slow, click **"Load demo bid"** button (pre-seeded `bid_demo_001`).

## 6.3 Judge Q&A Prep

| Question | Answer |
|----------|--------|
| **"How is this different from Fleeky?"** | Fleeky is conversational search. We structure demand into trait bids and rank supply with supplier trust scores. Complementary — Fleeky could feed our demand parser. |
| **"Why not just improve Demand Hub?"** | Demand Hub is a list UI problem. We change the evaluation metaphor — curated deck, sequential decisions, match reasoning. Backend can reuse Demand Hub demand data. |
| **"Do you auto-sell when a match clears?"** | No. Match → notify → buyer chooses Pass/Save/Offer. Standing bid is intent, not contract. |
| **"How do you handle bundles/MOQ?"** | Card shows lot size, per-unit price, total, grade mix. Handpick action for selective bundle purchase. |
| **"Can I trust the grading?"** | Supplier grade accuracy is per-category, buyer-reported, displayed on card. Risk flags surface low accuracy. |
| **"What if the LLM hallucinates?"** | Narrative LLM receives structured facts only. Numbers on card come from DB, not LLM. Template fallback if API fails. |
| **"How does this scale?"** | Hard filters are O(n) — cheap. Soft score on filtered set. Pre-compute on item ingest. Embedding similarity is P2. |
| **"Real Fleek API integration?"** | Post-hack: ingest listings via API, buyer demand from Demand Hub, notify via existing channels. We built the matching + evaluation layer. |
| **"DPP / regulatory?"** | Schema uses Google taxonomy + structured traits — aligned with EU Digital Product Passport direction for textiles. |

## 6.4 One-Liner, Close Line, Circular Economy Hook

- **One-liner:** "Standing demand meets structured supply — evaluate wholesale matches like hiring decisions, not scroll a marketplace."
- **Close line:** "Sell it before it's listed. We're building the demand layer Fleek's circular economy needs."
- **Circular economy hook:** "Every garment tagged once, matched many times — less dead stock, less landfill, more reuse. Structured metadata is infrastructure for circular fashion."

---

# PART 7: What NOT to Build

| Do NOT build | Why |
|--------------|-----|
| User authentication / accounts | Mock buyer_id; demo friction |
| Real Fleek API integration | No access; mock supplier history |
| Payment / escrow / checkout | Out of scope; Make Offer is mock |
| Real-time WebSocket notifications | Polling or static is fine for demo |
| Vector database / embedding search | P2; soft score is enough today |
| Mobile native app | Responsive web only |
| Seller dashboard analytics | Focus buyer evaluation flow |
| Multi-language support | English only |
| Email / SMS notifications | Show in-app "match cleared" badge |
| Auto-pricing / dynamic pricing engine | Different product |
| Chat / messaging between buyer-seller | Handpick/Offer opens mock modal only |
| Inventory management system | Seed data only |
| Image hosting infra | Local `/public` or base64 |
| Comprehensive Google taxonomy browser | 8 demo categories only |
| CI/CD beyond Vercel | Manual deploy is fine |
| Comprehensive test suite | 3 matching unit tests only |
| Admin panel | `/api/seed` endpoint only |

**Scope mantra:** *If it doesn't appear in the 90-second demo, it's P2 or cut.*

---

# Appendix A: Condition Grade Reference

| Grade | Meaning | Wholesale convention |
|-------|---------|---------------------|
| A | Like new, minimal signs of wear | Premium pricing |
| B | Good vintage condition, minor wear | Standard |
| C | Visible wear, still wearable | Discount |
| D | Major flaws, defects noted | Heavy discount / craft |

## Appendix B: Standards Attribution (for judges)

| Layer | Standard | Use |
|-------|----------|-----|
| Structure | ERC-721 / OpenSea metadata shape | `trait_type → value + confidence` |
| Category | Google Product Taxonomy | Category paths |
| Core attributes | Google Shopping apparel spec | color, size, gender, brand, condition |
| Fine-grained | Fashionpedia ontology | neckline, closure, sleeve, fit |
| Resale extensions | Fleek-defined | era, style_tags, grade A–D, defects, measurements |

## Appendix C: Quick Start Commands

```bash
cd C:\Users\jeann\Projects\fleek4hack
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir
npm install drizzle-orm better-sqlite3 zod openai zustand
npx shadcn@latest init
# Copy enums.ts and seed data from this plan
npm run dev
# Hit POST /api/seed, then open /demand/new
```

---

*Document version: 1.0 — 11 July 2026, 13:00 London*  
*Next action: Team sync → scaffold → seed data → matching engine → deck UI*
