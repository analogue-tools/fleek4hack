# Fleek Ã— a16z Hackathon â€” Master Plan
## Demand Intelligence: Otta-Style Matching for Wholesale Vintage

**Team:** 4â€“5 people  
**Date:** Saturday 11 July 2026, ~13:00â€“21:00 London  
**Repo:** https://github.com/analogue-tools/fitcheck  
**Status:** Empty repo, greenfield build  
**Demo target:** Demand in â†’ 3â€“5 LLM-enriched match cards â†’ Pass / Save / Offer â†’ Compare saved

---

## Executive Summary

Fleek's Demand Hub lets buyers post what they want and receive a flat list of suppliers and items. That UX fails because wholesale buying is **evaluative, not browsable** â€” buyers need to judge item fit, supplier trust, pricing history, and bundle economics before committing. We replace the list with an **Otta-style sequential match deck**: a curated batch of 5â€“10 deep match cards, each bundling item metadata + supplier performance + LLM narrative, with explicit actions (Pass, Save, Make Offer, Handpick).

The technical spine is a **unified metadata pipeline**: seller-side VLM extraction â†’ closed-enum `ItemMetadata` â†’ supplier profile aggregation â†’ buyer demand parsing â†’ hard-filter + soft-score matching â†’ ranked `MatchCard` generation. Matching **notifies and recommends**; it does not auto-sell.

**One-liner:** *"Standing demand meets structured supply â€” evaluate matches like hiring decisions, not scroll a marketplace."*

---

# PART 1: Strategic Analysis

## 1.1 Problem Landscape

### Fleek buyer pain
Wholesale vintage buyers on Fleek operate with:
- **High search cost** â€” thousands of SKUs, inconsistent grading, vague descriptions
- **Supplier risk** â€” same category, wildly different fill rates, grade accuracy, response times
- **Forward demand** â€” buyers know what they want next season but have no structured way to express it
- **Bundle friction** â€” MOQ and mixed-grade bundles make item-level browsing misleading

### Demand Hub failure mode
Current Demand Hub flow:
1. Buyer posts free-text demand
2. Platform returns a **flat list** of suppliers and/or items
3. Buyer manually evaluates each â€” no ranking narrative, no sequential focus, no trust context per category

**Why lists fail:**
| List UX problem | Wholesale reality |
|-----------------|-------------------|
| Equal visual weight on all results | Top 3 matches matter; rest is noise |
| No evaluation ritual | Buyers need pass/save/act workflow |
| Item-only display | Supplier track record in *this category* is decisive |
| No match reasoning | "Why this?" reduces cognitive load |
| No bundle/MOQ context | Unit price â‰  deal price |
| Static snapshot | Demand is continuous; matches should feel live |

### Otta insight (transposed)
Otta (Welcome to the Jungle) solved job-search fatigue: curated small batches, deep single-card profiles, sequential evaluation, ML match reasoning. Wholesale B2B has the same fatigue â€” but with **money, MOQ, and supplier trust** on the line.

## 1.2 Solution Thesis

**Unified system = metadata pipe + trait demand + Otta evaluation UI**

```
Seller photo â†’ VLM â†’ ItemMetadata (closed enums)
                         â†“
              SupplierProfile aggregates
                         â†“
Buyer demand â†’ Demand/Bid â†’ Matching agent â†’ Ranked MatchCards
                         â†“
              Otta deck: Pass | Save | Offer | Handpick
```

Three layers:
1. **Structure** â€” ERC-721-style `trait_type â†’ value + confidence` per field; Google taxonomy + Shopping spec + Fashionpedia + Fleek resale extensions
2. **Matching** â€” Hard filters (category, size, condition, price) â†’ soft weighted overlap (era, colors, fit, style) â†’ supplier trust multiplier â†’ composite rank
3. **Presentation** â€” LLM generates brief narrative from **structured JSON only**; no hallucinated stats

**Critical rule:** Match clears bid â†’ **notify + recommend action**. Never auto-sale. Buyer always confirms.

## 1.3 Competitive Positioning

| Feature | What it does | Our differentiation |
|---------|--------------|---------------------|
| **Fleek browse/search** | Pull model, buyer hunts | Push model: demand waits, matches come to you |
| **Demand Hub** | Flat supplier/item list | Curated ranked deck with reasoning |
| **Make an Offer** | Reactive, per-listing | Proactive standing bids on trait *sets* |
| **Fleeky (AI)** | General assistant | Domain-specific match cards with supplier trust |
| **Other hackathon teams** | Likely chat UI or auto-pricing | Two-sided matching (item + supplier), Otta UX, schema rigor |

**Pitch collision answers (ready):**
- *"Isn't this Fleeky?"* â€” Fleeky answers questions. We **structure demand into bids** and **rank supply** with supplier trust â€” a matching engine, not a chatbot.
- *"Isn't this Demand Hub?"* â€” Demand Hub is a list. We are an **evaluation workflow** with match scores and category-specific supplier stats.
- *"Isn't this Make an Offer?"* â€” MAO is one item, one offer. We are **standing trait bids** cleared by an agent across inventory.

## 1.4 Why Otta Fits Wholesale B2B (and Where It Doesn't)

### Fits
- **Small curated batch** â€” 5â€“10 matches per demand refresh, not 200 rows
- **Deep single-card** â€” item + supplier + pricing + trust in one view
- **Sequential evaluation** â€” Pass/Save/Offer maps to wholesale buyer mental model
- **Match reasoning** â€” reduces "why should I trust this?"
- **Saved/compare** â€” buyers shortlist before negotiating bundles

### Doesn't fit (adapt)
| Otta pattern | Wholesale adaptation |
|--------------|---------------------|
| Daily digest email | **Real-time** match refresh on new inventory |
| Single job/application | **Bundle/MOQ** â€” card shows lot size, price breaks |
| Individual candidate | **Supplier** is half the card â€” category stats, not global rating |
| Apply button | **Make Offer / Handpick** â€” starts negotiation, not purchase |
| Salary on card | **Historical pricing** for category + condition band |

## 1.5 Business Impact Narrative (for Judges)

1. **Forward demand capture** â€” Buyers post structured bids before sellers list â†’ Fleek learns what the market wants *before* inventory lands
2. **Liquidity acceleration** â€” "Sell it before it's listed" â€” standing bids clear when VLM-tagged inventory matches
3. **Less dead stock** â€” Demand signals flow to suppliers; better allocation across the network
4. **Trust compression** â€” Supplier category stats reduce bad-fit transactions and returns
5. **DPP-ready infrastructure** â€” Schema aligns with EU Digital Product Passport trajectory (textiles priority) â€” regulatory tailwind for circular fashion

**Circular economy hook:** Structured metadata makes reuse efficient â€” every garment tagged once, matched many times, less landfill from unsold wholesale lots.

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
| `Demand` / `Bid` | Buyer's standing want â€” hard + soft traits |
| `MatchResult` | Raw scores from matching engine |
| `MatchCard` | Presentation layer â€” item + supplier + narrative + actions |

### Seller product vs buyer-facing intelligence

Two products, one data pipe:

| Surface | Audience | Purpose |
|---------|----------|---------|
| **Seller upload** (`/seller`) | Suppliers | Photo â†’ VLM â†’ validate â†’ save `ItemMetadata` to inventory |
| **Match card supplier block** | Buyers | **Surfaces aggregated seller intelligence** â€” not a listing form |

Seller upload creates inventory. The matching engine **joins** each matched item to its supplier's `SupplierProfile` and projects buyer-relevant stats onto the card: category orders sold, brand history, item-type experience, historical price bands, rating, and trust breakdown. Buyers never see seller tooling â€” they see **trust context for this specific match**.

## 2.3 Detailed Schemas (TypeScript)

### Closed Enums (single source of truth)

```typescript
// enums.ts â€” paste into VLM prompt; never freestyle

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

// Google taxonomy â€” use full path strings; subset for demo:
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
  confidence: number; // 0â€“1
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

  // TIER 1 â€” hard filters
  category: string; // Google taxonomy path
  gender: typeof GENDERS[number];
  size: Size;
  condition: Condition;
  price_gbp: number; // unit or lot price depending on listing_type

  // TIER 2 â€” soft traits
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

  // TIER 3 â€” provenance & ops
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
  fill_rate: number;        // 0â€“1
  avg_grade_accuracy: number; // 0â€“1, buyer-reported vs listed
  avg_response_hours: number;
  dispute_rate: number;     // 0â€“1
  repeat_buyer_rate: number;
}

export interface BrandStats {
  brand_name: string;
  category: string;
  items_sold: number;
  avg_price_gbp: number;
  avg_grade_accuracy: number; // buyer-reported vs listed, for this brand in category
  period: '30d' | '90d' | '1y';
}

export interface ItemTypeExperience {
  category: string;
  style_tags: typeof STYLE_TAGS[number][]; // e.g. ['gorpcore'] + Jackets
  items_sold: number;
  fill_rate: number;
  avg_price_gbp: number;
  avg_price_band: { min_gbp: number; max_gbp: number };
  period: '30d' | '90d' | '1y';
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

export interface SupplierRating {
  average: number;           // 1â€“5, buyer-rated across platform
  count: number;
  category_average?: number; // rating in matched category only
}

export interface TrustScoreBreakdown {
  fill_rate_component: number;      // 0â€“40
  grade_accuracy_component: number; // 0â€“30
  dispute_component: number;        // 0â€“20
  response_component: number;       // 0â€“10
  overall: number;                  // 0â€“100 sum
}

export interface SupplierProfile {
  supplier_id: string;
  name: string;
  location: string; // e.g. "London, UK"
  avatar_url: string;
  member_since: string;
  specialization: typeof STYLE_TAGS[number][]; // top tags by volume
  category_stats: CategoryStats[];
  brand_stats: BrandStats[];              // per-brand sales in category
  item_type_experience: ItemTypeExperience[]; // category + style_tag combos
  pricing_history: PricingHistory[];
  rating: SupplierRating;
  trust_breakdown: TrustScoreBreakdown;
  overall_trust_score: number; // 0â€“100, derived (= trust_breakdown.overall)
  badges: ('fast_responder' | 'grade_accurate' | 'volume_seller' | 'repeat_favorite' | 'experienced_in_category')[];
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

  soft_score: number;      // 0â€“1 weighted overlap
  supplier_multiplier: number; // 0.8â€“1.2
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
  match_label: 'Strong' | 'Good' | 'Fair'; // â‰¥0.85, â‰¥0.75, else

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

  // Supplier summary â€” buyer-facing intelligence (projected from SupplierProfile)
  supplier: {
    supplier_id: string;
    name: string;
    avatar_url: string;
    trust_score: number;
    category_fill_rate: number;
    category_grade_accuracy: number;
    avg_response_hours: number;
    specialization_match: boolean;

    // Optional â€” populated when SupplierProfile has extended stats (see Â§3.5)
    rating?: { average: number; count: number; category_average?: number };
    trust_breakdown?: TrustScoreBreakdown;
    category_experience?: {
      items_sold: number;
      fill_rate: number;
      avg_price_band: { min_gbp: number; max_gbp: number; avg_gbp: number };
      period: '30d' | '90d' | '1y';
      experienced_badge: boolean;
    };
    brand_experience?: {
      has_sold_brand: boolean;
      brand_name: string;
      items_sold: number;
      avg_price_gbp: number;
      grade_accuracy: number;
      period: '30d' | '90d' | '1y';
    };
    item_type_experience?: {
      label: string;           // e.g. "gorpcore jackets"
      items_sold: number;
      period: '30d' | '90d' | '1y';
      avg_price_gbp: number;
      experienced_at_price: boolean; // sold this type near current list price
    };
    price_vs_history?: {
      listed_price_gbp: number;
      historical_avg_gbp: number;
      historical_min_gbp: number;
      historical_max_gbp: number;
      delta_pct: number;       // negative = below avg (good for buyer)
      period: '30d' | '90d' | '1y';
      condition_grade: typeof CONDITION_GRADES[number];
    };
    badges?: SupplierProfile['badges'];
    experienced_in_category?: boolean;
  };

  // LLM narrative (from structured facts only)
  narrative: {
    match_reason: string;    // 1â€“2 sentences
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
    âˆ€ hard field f: item.confidence[f] >= bid.min_confidence (default 0.8)
```

**Condition ordering:** `A=0, B=1, C=2, D=3` â€” item grade index â‰¤ min required index.

### Step 2: Soft score (weighted Jaccard overlap)

For each soft trait `t` with weight `w_t` and want set `W_t`, item value set `I_t`:

```
overlap_t = |W_t âˆ© I_t| / |W_t âˆª I_t|   (Jaccard)
           â€” for scalar traits (era, fit): 1 if match else 0
           â€” for colors: match primary OR any secondary

soft_score = Î£ (w_t Ã— overlap_t) / Î£ w_t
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
composite_score = soft_score Ã— supplier_multiplier
SORT by composite_score DESC
TAKE top 5â€“10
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
- Narrative LLM gets a `facts` block â€” no other context
- Temperature 0.2
- Validate output against allowed `recommended_action` enum
- If LLM fails â†’ deterministic template: *"82% match on era, fit, and style. Supplier fill rate 94% in Jackets."*

## 2.6 UI Surfaces

| Surface | Route | Purpose |
|---------|-------|---------|
| **Seller wizard** | `/seller/upload` | Photo â†’ VLM â†’ validate â†’ save |
| **Demand intake** | `/demand/new` | Freetext + filter chips â†’ preview parsed bid |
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
| Match badge | `match_score` | "92% Strong Match" â€” green â‰¥85%, amber â‰¥75% |
| Title | generated from traits | "90s Patagonia Boxy Jacket Â· L" |
| Price | `item.price_gbp` | "Â£38/unit" or "Â£380 lot (10 pcs)" |
| Match reason | `narrative.match_reason` | 1 line, muted text |
| Supplier chip | `supplier.name` + avatar | + trust score pill + rating (â˜… 4.6) |
| Category experience | `supplier.category_experience` | "111 sold Â· 93% fill Â· Â£28â€“Â£65 band (90d)" |
| Brand experience | `supplier.brand_experience` | "Sold Patagonia Ã— 23 Â· 91% grade accuracy" or "First time listing this brand" |
| Item-type experience | `supplier.item_type_experience` | "47 gorpcore jackets sold (90d) Â· avg Â£41" |
| Price vs history | `supplier.price_vs_history` | "Â£38 â€” 10% below 90d avg (Â£42) for Grade B" |
| Experienced badge | `supplier.experienced_in_category` | Pill: "Experienced in Jackets" when badge logic passes |
| Era + tags | `item.era`, `item.style_tags` | Chips: `90s` `gorpcore` |
| Condition | `item.condition.grade` | Badge with grade legend tooltip |
| Bundle banner | `item.bundle` | "MOQ 10 Â· Â£38/pc" if bundle |

**Actions (bottom bar):**
| Button | Behavior |
|--------|----------|
| **Pass** | Remove from deck, no save |
| **Save** | Add to shortlist, next card |
| **Make Offer** | Open offer modal (price, qty, message) â€” mock submit |
| **Handpick** | Flag for manual selection from bundle â€” mock |

## 3.2 Expanded Profile (tap card)

### Item section
| Field | Source | Display |
|-------|--------|---------|
| Image gallery | mock single image | Swipeable if multiple |
| Full metadata | `ItemMetadata` | Structured fact grid |
| Measurements | `measurements_cm` | "P2P 62cm Â· Length 70cm" |
| Defects | `defects[]` | List with severity icons |
| Extraction confidence | `confidence` | Per-field bars |
| Price context | `pricing_note` | "Â£38 is below 90d avg (Â£42) for Grade B jackets from this supplier" |

### Supplier section
| Field | Source | Display |
|-------|--------|---------|
| Name + location | `SupplierProfile` | Header |
| Trust score | computed | 0â€“100 ring chart + breakdown tooltip (fill / grade / dispute / response) |
| Rating | `supplier.rating` | â˜… 4.6 (128 reviews) Â· category avg if available |
| Category stats | `category_stats[category]` | Orders sold, fill rate, grade accuracy, response time, price band |
| Brand history | `brand_stats` filtered to item brand | Sold count, avg price, grade accuracy for this brand in category |
| Item-type history | `item_type_experience` | Style-tag + category combo: sold count, avg price, fill rate |
| Price vs listing | `price_vs_history` | Listed Â£38 vs 90d avg Â£42 â€” delta bar |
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
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  ðŸ“¦ Bundle Â· 10 pieces              â”‚
â”‚  MOQ: 10  â”‚  Grade mix: Bâ€“C        â”‚
â”‚  Â£38/pc   â”‚  Total: Â£380           â”‚
â”‚  âš  "Handpick available"            â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

- Show **per-unit** and **total** always
- Grade mix badge if applicable
- "Handpick" = buyer selects specific pieces from lot (wholesale norm)

## 3.4 Confidence & Trust Visualization

| Signal | Visual | Threshold |
|--------|--------|-----------|
| Item extraction | Progress bar per field | Green â‰¥0.8, amber 0.6â€“0.8 |
| Match certainty | `soft_score` ring | Filled arc |
| Supplier trust | 0â€“100 score | Green â‰¥80, amber 60â€“80 |
| Grade accuracy | % in category | Star if â‰¥85% |
| Risk flags | Amber banner | Any flag â†’ show |

## 3.5 Seller Intelligence on Match Cards

> **Scope:** This section defines buyer-facing trust data **surfaced on match cards**. The seller upload wizard (`/seller`) is a separate product â€” it feeds inventory; match cards **aggregate and display** seller performance for evaluation.

When a buyer evaluates a match, half the decision is the item; half is **"can I trust this seller for this specific thing at this price?"** The card projects pre-aggregated intelligence from `SupplierProfile` onto the matched item's category, brand, style tags, condition band, and list price.

### Intelligence dimensions

| Dimension | Source | Buyer question answered |
|-----------|--------|-------------------------|
| **Category experience** | `category_stats[matched category]` | Has this seller successfully sold in this category? At what volume and fill rate? |
| **Brand experience** | `brand_stats` filtered to `item.brand.name` | Has this seller sold this brand before? How accurately graded? What avg price? |
| **Item-type experience** | `item_type_experience` matching category + style_tags | e.g. "Sold 47 gorpcore jackets in 90d" â€” niche specialization signal |
| **Historical listing price** | `pricing_history` for category + condition | Is Â£38 below/above this seller's 90d avg for Grade B jackets? |
| **Seller rating** | `rating.average`, `rating.count` | Platform-wide and category-specific buyer rating |
| **Trust score breakdown** | `trust_breakdown` | Why 92/100? Fill 37 + grade 27 + dispute 18 + response 10 |

### Category experience (card display)

Project from `category_stats` for the bid's matched category:

```
category_experience = {
  items_sold: category_stats.items_sold,
  fill_rate: category_stats.fill_rate,
  avg_price_band: {
    min_gbp: pricing_history.min_price_gbp,
    max_gbp: pricing_history.max_price_gbp,
    avg_gbp: pricing_history.avg_price_gbp
  },
  period: '90d',
  experienced_badge: experiencedInCategory(category_stats)
}
```

**Thin card row:** `111 sold in Jackets Â· 93% fill Â· Â£28â€“Â£65 (90d)`

### Brand experience (card display)

Lookup `brand_stats` where `brand_name == item.brand.name` AND `category == item.category`:

```
brand_experience = {
  has_sold_brand: brandStat != null && brandStat.items_sold > 0,
  brand_name: item.brand.name,
  items_sold: brandStat?.items_sold ?? 0,
  avg_price_gbp: brandStat?.avg_price_gbp ?? null,
  grade_accuracy: brandStat?.avg_grade_accuracy ?? null,
  period: '90d'
}
```

**Thin card row:** `Sold Patagonia Ã— 23 Â· avg Â£44 Â· 91% grade accuracy`  
**If no history:** `First Patagonia listing from this seller` (amber, not a hard block)

### Item-type experience (card display)

Match `item_type_experience` where category matches AND style_tags overlap (â‰¥1 tag in common):

```
item_type_experience = {
  label: "${style_tag} ${category_short}",  // "gorpcore jackets"
  items_sold: exp.items_sold,
  period: exp.period,
  avg_price_gbp: exp.avg_price_gbp,
  experienced_at_price: abs(item.price_gbp - exp.avg_price_gbp) / exp.avg_price_gbp <= 0.15
}
```

**Thin card row:** `47 gorpcore jackets sold (90d) Â· avg Â£41`  
**Price band flag:** If `experienced_at_price`, show âœ“ "Regular price band for this seller"

### Historical listing price vs current match price

Compare `item.price_gbp` to `pricing_history` for matched category + condition:

```
price_vs_history = {
  listed_price_gbp: item.price_gbp,
  historical_avg_gbp: pricing.avg_price_gbp,
  historical_min_gbp: pricing.min_price_gbp,
  historical_max_gbp: pricing.max_price_gbp,
  delta_pct: (item.price_gbp - pricing.avg_price_gbp) / pricing.avg_price_gbp,
  period: pricing.period,
  condition_grade: item.condition.grade
}
```

**Thin card row:** `Â£38 â€” 10% below 90d avg (Â£42) for Grade B jackets`  
**Narrative input:** `pricing_note` must cite these numbers â€” LLM does not invent them.

### Seller rating / trust score breakdown

```
rating: { average: 4.6, count: 128, category_average: 4.8 }

trust_breakdown: {
  fill_rate_component: 37,      // 40 Ã— fill_rate
  grade_accuracy_component: 27, // 30 Ã— grade_accuracy
  dispute_component: 18,        // 20 Ã— (1 - dispute_rate)
  response_component: 10,       // 10 Ã— response_score
  overall: 92
}
```

**Thin card:** Trust pill `92` + rating `â˜… 4.6 (128)`  
**Expanded card:** Stacked bar or tooltip showing breakdown components.

### "Experienced in this category" badge logic

Award badge `experienced_in_category` (and pill on thin card) when **all** pass for the matched category:

```
experiencedInCategory(stats) =
  stats.items_sold >= 20
  AND stats.fill_rate >= 0.85
  AND stats.avg_grade_accuracy >= 0.80
```

Also add to `SupplierProfile.badges[]` if not already present. Demo: `sup_001` and `sup_003` qualify for Jackets; `sup_002` does not (fill 70%, accuracy 74%).

### Narrative templates (facts-only)

LLM / template receives structured facts block including new fields:

| Field | Example template fragment |
|-------|---------------------------|
| `category_experience` | "111 jacket orders, 93% fill rate" |
| `brand_experience` | "23 prior Patagonia sales at avg Â£44" |
| `item_type_experience` | "47 gorpcore jackets in 90d" |
| `price_vs_history` | "Â£38 is 10% below their 90d Grade B avg" |
| `rating` | "4.6â˜… from 128 buyers" |
| `experienced_in_category` | "Experienced jacket specialist" |

**Deterministic fallback (no LLM):**
> "92% match. RetroWorks: 111 jackets sold, 93% fill. Sold Patagonia Ã— 23. 47 gorpcore jackets in 90d. Â£38 is below 90d avg (Â£42). â˜… 4.7 Â· Experienced in Jackets."

### Card projection flow

```
ItemMetadata (from seller upload)
       +
SupplierProfile (aggregated history)
       â†“
matchCardProjector(bid, item, supplier) â†’ MatchCard.supplier.*
       â†“
Thin card rows + narrative facts block
```

Seller upload **does not** render this UI â€” it only adds to inventory and eventually updates aggregates on transaction mock.

---

# PART 4: Supplier Profile Model

## 4.1 Aggregation Logic (from listings)

Even with mock data, define how real aggregation would work:

```
ON item save:
  supplier.category_stats[category].items_listed += 1
  update specialization tags (top N style_tags by count)
  append pricing_history sample
  IF brand known: upsert brand_stats[brand+category].items_listed += 1
  IF style_tags present: upsert item_type_experience[category+tags]

ON transaction complete (mock):
  items_sold += 1 (category, brand, item_type buckets)
  fill_rate = items_sold / items_listed
  grade_accuracy = rolling avg(buyer_grade == listed_grade)
  response_time = avg(offer_response_hours)
  pricing_history = rolling avg/min/max by category + condition_grade
  rating = rolling avg(buyer_rating), count += 1
  recompute trust_breakdown + badges (incl. experienced_in_category)
```

## 4.2 Profile Fields

| Field | Meaning | Demo source |
|-------|---------|-------------|
| `category_stats.items_sold` | Historical orders in category | Mock fixed â€” shown on card |
| `category_stats.fill_rate` | % of listed items in category that sold | Mock fixed |
| `category_stats.avg_grade_accuracy` | How often grade matches reality | Mock fixed |
| `category_stats.avg_response_hours` | Speed to respond to offers | Mock fixed |
| `category_stats.dispute_rate` | % transactions disputed | Mock fixed |
| `brand_stats` | Per-brand sales, avg price, grade accuracy in category | Mock fixed â€” projected to `MatchCard.supplier.brand_experience` |
| `item_type_experience` | Category + style_tag combo history (e.g. gorpcore jackets) | Mock fixed â€” projected to card |
| `pricing_history` | Price band by category + grade + period | Mock + derive from items â€” drives `price_vs_history` |
| `rating` | Buyer rating average + count (+ category avg) | Mock fixed |
| `trust_breakdown` | Component scores summing to overall trust | Computed from category_stats |
| `specialization` | Top style_tags by listed volume | Derive from seed items |
| `overall_trust_score` | Weighted composite 0â€“100 (= `trust_breakdown.overall`) | Computed |
| `badges` | Threshold-based awards incl. `experienced_in_category` | Computed â€” see Â§3.5 badge logic |

**Trust score formula (demo):**
```
trust = 40 Ã— fill_rate + 30 Ã— grade_accuracy + 20 Ã— (1 - dispute_rate) + 10 Ã— response_score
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

Each supplier: 3â€“5 `ItemMetadata` items across 2 categories, with `category_stats`, `pricing_history`, `brand_stats`, `item_type_experience`, `rating`, and `trust_breakdown` JSON.

### Seed supplier JSON â€” extended fields (example: `sup_001`)

Add to each supplier in `src/data/seed-suppliers.json`:

```json
{
  "brand_stats": [
    {
      "brand_name": "Patagonia",
      "category": "Apparel & Accessories > Clothing > Outerwear > Jackets",
      "items_sold": 23,
      "avg_price_gbp": 44,
      "avg_grade_accuracy": 0.91,
      "period": "90d"
    },
    {
      "brand_name": "Carhartt",
      "category": "Apparel & Accessories > Clothing > Outerwear > Jackets",
      "items_sold": 18,
      "avg_price_gbp": 38,
      "avg_grade_accuracy": 0.89,
      "period": "90d"
    }
  ],
  "item_type_experience": [
    {
      "category": "Apparel & Accessories > Clothing > Outerwear > Jackets",
      "style_tags": ["gorpcore", "workwear"],
      "items_sold": 47,
      "fill_rate": 0.93,
      "avg_price_gbp": 41,
      "avg_price_band": { "min_gbp": 28, "max_gbp": 65 },
      "period": "90d"
    }
  ],
  "rating": { "average": 4.7, "count": 128, "category_average": 4.8 },
  "trust_breakdown": {
    "fill_rate_component": 37,
    "grade_accuracy_component": 27,
    "dispute_component": 19,
    "response_component": 9,
    "overall": 92
  }
}
```

**Demo narrative targets per supplier (jacket matches):**

| Supplier | Category line | Brand line | Item-type line | Price line |
|----------|---------------|------------|----------------|------------|
| `sup_001` | 111 sold Â· 93% fill | Patagonia Ã— 23 | 47 gorpcore jackets (90d) | Below 90d avg | 
| `sup_002` | 63 sold Â· 70% fill | First-time brand risk | 12 y2k jackets (90d) | Near avg |
| `sup_003` | 95 sold Â· 88% fill | The North Face Ã— 31 | 52 gorpcore jackets (90d) | Bundle pricing |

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
  "raw_query": "Looking for 90s/y2k gorpcore jackets, boxy fit, earth tones, L-XL, grade B or better, under Â£45"
}
```

**Stage note:** Freetext says "earth tones" but parsed bid maps to closed enum colors `forest_green`, `brown`, `tan` â€” show this parsing live to demonstrate rigor.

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
fitcheck/
â”œâ”€â”€ HACKATHON_MASTER_PLAN.md
â”œâ”€â”€ README.md
â”œâ”€â”€ package.json
â”œâ”€â”€ tsconfig.json
â”œâ”€â”€ drizzle.config.ts
â”œâ”€â”€ .env.local                    # OPENAI_API_KEY
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ layout.tsx
â”‚   â”‚   â”œâ”€â”€ page.tsx              # Landing â†’ redirect demand
â”‚   â”‚   â”œâ”€â”€ seller/upload/page.tsx
â”‚   â”‚   â”œâ”€â”€ demand/
â”‚   â”‚   â”‚   â”œâ”€â”€ new/page.tsx
â”‚   â”‚   â”‚   â””â”€â”€ [bidId]/
â”‚   â”‚   â”‚       â”œâ”€â”€ matches/page.tsx
â”‚   â”‚   â”‚       â””â”€â”€ saved/page.tsx
â”‚   â”‚   â”œâ”€â”€ matches/[matchId]/page.tsx
â”‚   â”‚   â”œâ”€â”€ suppliers/[id]/page.tsx
â”‚   â”‚   â””â”€â”€ api/
â”‚   â”‚       â”œâ”€â”€ items/route.ts
â”‚   â”‚       â”œâ”€â”€ items/extract/route.ts    # VLM
â”‚   â”‚       â”œâ”€â”€ bids/route.ts
â”‚   â”‚       â”œâ”€â”€ bids/parse/route.ts       # demand LLM
â”‚   â”‚       â”œâ”€â”€ match/[bidId]/route.ts
â”‚   â”‚       â”œâ”€â”€ match/[bidId]/narrate/route.ts
â”‚   â”‚       â””â”€â”€ seed/route.ts
â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”œâ”€â”€ deck/MatchCard.tsx
â”‚   â”‚   â”œâ”€â”€ deck/MatchDeck.tsx
â”‚   â”‚   â”œâ”€â”€ deck/ActionBar.tsx
â”‚   â”‚   â”œâ”€â”€ demand/DemandForm.tsx
â”‚   â”‚   â”œâ”€â”€ demand/BidPreview.tsx
â”‚   â”‚   â”œâ”€â”€ seller/UploadWizard.tsx
â”‚   â”‚   â”œâ”€â”€ supplier/SupplierPanel.tsx
â”‚   â”‚   â”œâ”€â”€ compare/CompareTable.tsx
â”‚   â”‚   â””â”€â”€ ui/                     # shadcn
â”‚   â”œâ”€â”€ lib/
â”‚   â”‚   â”œâ”€â”€ enums.ts
â”‚   â”‚   â”œâ”€â”€ schemas.ts              # Zod validators
â”‚   â”‚   â”œâ”€â”€ db/
â”‚   â”‚   â”‚   â”œâ”€â”€ index.ts
â”‚   â”‚   â”‚   â””â”€â”€ schema.ts
â”‚   â”‚   â”œâ”€â”€ matching/
â”‚   â”‚   â”‚   â”œâ”€â”€ hardFilter.ts
â”‚   â”‚   â”‚   â”œâ”€â”€ softScore.ts
â”‚   â”‚   â”‚   â”œâ”€â”€ supplierMultiplier.ts
â”‚   â”‚   â”‚   â””â”€â”€ rank.ts
â”‚   â”‚   â”œâ”€â”€ llm/
â”‚   â”‚   â”‚   â”œâ”€â”€ extractItem.ts
â”‚   â”‚   â”‚   â”œâ”€â”€ parseDemand.ts
â”‚   â”‚   â”‚   â””â”€â”€ narrateMatch.ts
â”‚   â”‚   â””â”€â”€ seed/
â”‚   â”‚       â”œâ”€â”€ suppliers.json
â”‚   â”‚       â”œâ”€â”€ items.json
â”‚   â”‚       â””â”€â”€ bids.json
â”‚   â””â”€â”€ store/deckStore.ts
â””â”€â”€ public/images/seed/             # Placeholder garment images
```

## 5.3 API Routes

| Method | Route | Body | Response |
|--------|-------|------|----------|
| POST | `/api/seed` | â€” | Load all mock data |
| GET | `/api/items` | â€” | All items |
| POST | `/api/items` | `ItemMetadata` | Created item |
| POST | `/api/items/extract` | `{ image_base64 }` | `ItemMetadata` draft |
| POST | `/api/bids` | `Bid` | Created bid |
| POST | `/api/bids/parse` | `{ query: string }` | `Bid` draft |
| GET | `/api/match/[bidId]` | â€” | `MatchResult[]` |
| POST | `/api/match/[bidId]/narrate` | `{ match_ids[] }` | `MatchCard[]` |
| PATCH | `/api/bids/[bidId]/actions` | `{ match_id, action }` | Updated state |

## 5.4 Critical Path (13:00 â†’ 21:00)

| Time | Milestone | Owner | Hours |
|------|-----------|-------|-------|
| **13:00â€“13:30** | Team sync, read this doc, assign roles, scaffold Next.js + git push | All | 0.5 |
| **13:30â€“14:30** | Enums, Zod schemas, SQLite schema, seed JSON (5 suppliers, 20 items) | Backend | 1.0 |
| **13:30â€“14:30** | UI shell: layout, routing, Tailwind theme, shadcn init | Frontend | 1.0 |
| **14:30â€“16:00** | Matching engine: hard + soft + rank â€” unit tested | Backend | 1.5 |
| **14:30â€“16:00** | Demand form + bid preview UI (static parsed bid first) | Frontend | 1.5 |
| **16:00â€“17:00** | Match deck + thin card + action bar (mock data) | Frontend | 1.0 |
| **16:00â€“17:00** | LLM: demand parser + narrative (with fallback templates) | AI/Full | 1.0 |
| **17:00â€“18:00** | Wire API â†’ deck; expanded card + supplier panel | Full-stack | 1.0 |
| **17:00â€“18:00** | Seller upload wizard (VLM or manual fallback) | AI/Full | 1.0 |
| **18:00â€“19:00** | Compare saved view + bundle/MOQ display | Frontend | 1.0 |
| **18:00â€“19:00** | Integration testing, bug fixes | All | 1.0 |
| **19:00â€“19:45** | Deploy Vercel, seed production, smoke test | DevOps | 0.75 |
| **19:45â€“20:15** | Pitch rehearsal + demo script dry run | All | 0.5 |
| **20:15â€“21:00** | Buffer, polish, Q&A prep | All | 0.75 |

**Total:** 8 hours with intentional 45-min buffer.

## 5.5 Role Assignments (5-person team)

### Person A â€” Tech Lead / Matching Engine
- [ ] Scaffold repo, CI, env setup
- [ ] `enums.ts`, `schemas.ts`, Zod validation
- [ ] `hardFilter.ts`, `softScore.ts`, `supplierMultiplier.ts`, `rank.ts`
- [ ] `/api/match/[bidId]` route
- [ ] Unit tests for matching (3 cases: pass, fail hard, borderline soft)
- [ ] Code review + merge gate

### Person B â€” Frontend / Deck UX
- [ ] Next.js app, Tailwind, shadcn
- [ ] `MatchDeck`, `MatchCard`, `ActionBar` â€” Otta-style animations (slide left on pass)
- [ ] `DemandForm`, `BidPreview`
- [ ] `CompareTable` for saved
- [ ] Mobile-responsive layout (judges may view on phone)

### Person C â€” AI / LLM Pipeline
- [ ] VLM extraction prompt with full enum injection
- [ ] Demand parser: freetext â†’ `Bid` JSON
- [ ] Narrative generator with facts-only prompt
- [ ] Fallback templates when API fails
- [ ] Seller upload wizard integration

### Person D â€” Data / Supplier Profiles
- [ ] Seed JSON: 5 suppliers, 20 items, 1 demo bid
- [ ] SQLite schema + Drizzle migrations
- [ ] `/api/seed` route
- [ ] Supplier profile page + trust score computation
- [ ] Placeholder images in `/public/images/seed/`

### Person E â€” Pitch / Integration / QA
- [ ] End-to-end demo flow testing
- [ ] Vercel deploy + env vars
- [ ] Pitch deck (5 slides max) + speaker notes
- [ ] Q&A cheat sheet
- [ ] README with architecture diagram

**4-person variant:** Merge D into A, E into B+C.

## 5.6 Integration Contracts

### Contract 1: Backend â†’ Frontend (Match API)
```typescript
// GET /api/match/:bidId?narrate=true
type MatchResponse = {
  bid: Bid;
  cards: MatchCard[];  // max 10, sorted by rank
};
```

### Contract 2: AI â†’ Backend (Extraction)
```typescript
// POST /api/items/extract
// Response must pass Zod ItemMetadataSchema
// On failure: { error, fallback: 'manual' }
```

### Contract 3: Frontend â†’ Backend (Deck actions)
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
- Each supplier should include `brand_stats` and `item_type_experience` for demo jacket matches
- `trust_breakdown.overall` must equal `overall_trust_score`

### Contract 5: Doc-only code alignment (P1 stretch)

Current implementation has base supplier fields only. To fully match this spec:

| File | Gap | Stretch action |
|------|-----|----------------|
| `src/lib/schema/supplier.ts` | Missing `BrandStats`, `ItemTypeExperience`, `SupplierRating`, `TrustScoreBreakdown`, `experienced_in_category` badge | Add Zod schemas; extend `SupplierProfileSchema` |
| `src/lib/schema/match.ts` | `MatchCard.supplier` has 7 fields; spec adds optional intelligence fields | Add optional Zod fields from Â§2.3 |
| `src/data/seed-suppliers.json` | No `brand_stats`, `item_type_experience`, `rating`, `trust_breakdown` | Extend seed JSON per Â§4.3 example |
| `src/lib/matching/matcher.ts` | `toMatchCard()` projects basic stats only | Add `projectSupplierIntelligence(item, supplier, bid)` |
| `src/lib/narrative/templates.ts` | Uses fill rate + pricing only | Include brand/item-type/category lines in facts block |
| `src/components/MatchCard.tsx` | Shows trust + fill + grade accuracy | Add rows for brand history, item-type, price vs avg, experienced badge |

**P0 demo still works** with existing thin card (trust score + fill rate + `pricing_note`). Extended intelligence is P1 â€” docs define the target contract.

**Git workflow:**
- `main` â€” always deployable
- Feature branches: `feat/matching`, `feat/deck`, `feat/llm`
- Merge to `main` by 19:00 freeze

## 5.7 MVP Cuts

### P0 â€” Must ship (demo breaks without these)
- [ ] Seed data load
- [ ] Demand form with pre-baked demo bid (1-click load)
- [ ] Matching engine returning ranked results
- [ ] Match deck with 3+ cards
- [ ] Pass / Save actions
- [ ] Match score + reason on card
- [ ] Supplier trust score on card
- [ ] Deployed URL

### P1 â€” Should ship (strong demo)
- [ ] LLM demand parsing from freetext
- [ ] LLM match narrative
- [ ] Expanded card profile
- [ ] Compare saved view
- [ ] Bundle/MOQ display
- [ ] Seller upload (VLM or manual)

### P2 â€” Nice to have (cut if behind)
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

**[0:00â€“0:20] Hook**
> "Wholesale buyers don't browse â€” they evaluate. Fleek's Demand Hub gives them a list. Lists fail. We built the Otta of wholesale vintage: curated match cards with supplier trust, not another scroll."

**[0:20â€“0:50] Problem**
> "A buyer wants 90s gorpcore jackets, boxy fit, grade B, under Â£45. Today they post demand and get a flat list of 40 suppliers. No ranking. No trust signal per category. No bundle economics. They give up or spend hours in DMs."

**[0:50â€“1:30] Solution**
> "Three layers. First, structured metadata â€” Google taxonomy, Fashionpedia attributes, closed enums. A VLM extracts traits from a photo; sellers validate. DPP-ready.
>
> Second, standing trait bids. Hard filters â€” category, size, condition, price. Soft weights â€” era, colors, fit, style. Threshold 0.75. Agent clears matches and notifies. No auto-sale.
>
> Third, Otta-style evaluation. Five match cards, not fifty rows. Each card bundles item, supplier track record in this category, pricing history, and a one-line match reason. Pass. Save. Make offer."

**[1:30â€“2:00] Live schema example**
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
> "Freetext says 'earth tones' â€” we map to closed enums. No freestyle. That's why matching works."

**[2:00â€“2:30] Business impact**
> "Forward demand before inventory lands â€” sell it before it's listed. Suppliers see what clears. Less dead stock. Structured metadata is DPP-aligned â€” EU regulatory tailwind for circular fashion."

**[2:30â€“3:00] Close**
> "We're not Fleeky â€” we're the matching engine. We're not Demand Hub â€” we're the evaluation workflow. Standing demand meets structured supply. Evaluate matches like hiring decisions, not scroll a marketplace."

## 6.2 Ninety-Second Live Demo Beats

| Sec | Action | Say |
|-----|--------|-----|
| 0â€“15 | Open `/demand/new`, type: *"90s gorpcore jackets, boxy, earth tones, L-XL, grade B, under Â£45"* | "Buyer posts demand in plain English." |
| 15â€“30 | Show parsed bid JSON â€” highlight enum mapping | "LLM maps to closed enums. Earth tones â†’ forest_green, brown, tan." |
| 30â€“45 | Submit â†’ land on match deck, card 1 of 5 | "Five curated matches, not a list of forty." |
| 45â€“60 | Point to match score, supplier block â€” trust 92, 111 sold, Patagonia Ã— 23, Â£38 vs 90d avg | "92% match. 111 jacket orders. Sold Patagonia before â€” Â£38 is below their 90d average." |
| 60â€“70 | Highlight item-type line + "Experienced in Jackets" badge | "47 gorpcore jackets in 90d â€” experienced at this price band." |
| 70â€“80 | Press **Save**, then **Pass** on next card | "Pass or save â€” sequential evaluation." |
| 80â€“90 | Open Compare Saved â€” 2 cards side by side | "Shortlist before you negotiate. Make offer when ready." |

**Demo fallback:** If LLM slow, click **"Load demo bid"** button (pre-seeded `bid_demo_001`).

## 6.3 Judge Q&A Prep

| Question | Answer |
|----------|--------|
| **"How is this different from Fleeky?"** | Fleeky is conversational search. We structure demand into trait bids and rank supply with supplier trust scores. Complementary â€” Fleeky could feed our demand parser. |
| **"Why not just improve Demand Hub?"** | Demand Hub is a list UI problem. We change the evaluation metaphor â€” curated deck, sequential decisions, match reasoning. Backend can reuse Demand Hub demand data. |
| **"Do you auto-sell when a match clears?"** | No. Match â†’ notify â†’ buyer chooses Pass/Save/Offer. Standing bid is intent, not contract. |
| **"How do you handle bundles/MOQ?"** | Card shows lot size, per-unit price, total, grade mix. Handpick action for selective bundle purchase. |
| **"Can I trust the grading?"** | Supplier grade accuracy is per-category and per-brand, buyer-reported, displayed on card. Brand history and item-type experience show specialization. Risk flags surface low accuracy. |
| **"What if the LLM hallucinates?"** | Narrative LLM receives structured facts only. Numbers on card come from DB, not LLM. Template fallback if API fails. |
| **"How does this scale?"** | Hard filters are O(n) â€” cheap. Soft score on filtered set. Pre-compute on item ingest. Embedding similarity is P2. |
| **"Real Fleek API integration?"** | Post-hack: ingest listings via API, buyer demand from Demand Hub, notify via existing channels. We built the matching + evaluation layer. |
| **"DPP / regulatory?"** | Schema uses Google taxonomy + structured traits â€” aligned with EU Digital Product Passport direction for textiles. |

## 6.4 One-Liner, Close Line, Circular Economy Hook

- **One-liner:** "Standing demand meets structured supply â€” evaluate wholesale matches like hiring decisions, not scroll a marketplace."
- **Close line:** "Sell it before it's listed. We're building the demand layer Fleek's circular economy needs."
- **Circular economy hook:** "Every garment tagged once, matched many times â€” less dead stock, less landfill, more reuse. Structured metadata is infrastructure for circular fashion."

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
| Structure | ERC-721 / OpenSea metadata shape | `trait_type â†’ value + confidence` |
| Category | Google Product Taxonomy | Category paths |
| Core attributes | Google Shopping apparel spec | color, size, gender, brand, condition |
| Fine-grained | Fashionpedia ontology | neckline, closure, sleeve, fit |
| Resale extensions | Fleek-defined | era, style_tags, grade Aâ€“D, defects, measurements |

## Appendix C: Quick Start Commands

```bash
cd C:\Users\jeann\Projects\fitcheck
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir
npm install drizzle-orm better-sqlite3 zod openai zustand
npx shadcn@latest init
# Copy enums.ts and seed data from this plan
npm run dev
# Hit POST /api/seed, then open /demand/new
```

---

*Document version: 1.1 â€” 11 July 2026, 15:30 London*  
*Changelog: v1.1 â€” seller intelligence on match cards (Â§3.5), extended SupplierProfile/MatchCard schemas, seed spec, code alignment notes*  
*Next action: Team sync â†’ scaffold â†’ seed data â†’ matching engine â†’ deck UI*


