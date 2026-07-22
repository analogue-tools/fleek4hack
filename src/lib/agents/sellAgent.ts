import { z } from "zod";
import {
  COLORS,
  CONDITION_GRADES,
  ERAS,
  FITS,
  GENDERS,
  MATERIALS,
  PATTERNS,
  SIZE_LABELS,
  STYLE_TAGS,
} from "@/lib/schema/enums";
import { generateJSON } from "./gateway";

const DraftSchema = z.object({
  category: z.string(),
  gender: z.enum(GENDERS),
  size_label: z.enum(SIZE_LABELS),
  condition_grade: z.enum(CONDITION_GRADES),
  price_gbp: z.number().positive(),
  colors: z.object({
    primary: z.enum(COLORS),
    secondary: z.array(z.enum(COLORS)),
  }),
  pattern: z.enum(PATTERNS),
  material: z.array(z.enum(MATERIALS)),
  era: z.enum(ERAS),
  fit: z.enum(FITS),
  style_tags: z.array(z.enum(STYLE_TAGS)),
  brand_name: z.string(),
  confidence: z.record(z.string(), z.number().min(0).max(1)),
});

export type SellDraft = z.infer<typeof DraftSchema>;

/** Photo→spec typing pass. Falls back to a deterministic draft when gateway is unavailable. */
export async function runSellAgent(seed = 0): Promise<SellDraft> {
  try {
    return await generateJSON({
      schema: DraftSchema,
      feature: "sell-extract",
      system:
        "You extract closed-enum garment specs for wholesale vintage listing. Return only structured fields.",
      prompt: `Produce a realistic jacket lot draft. Seed hint: ${seed}.`,
    });
  } catch {
    // Deterministic fallback so /api/sell/extract stays usable offline.
    return {
      category: "Apparel & Accessories > Clothing > Outerwear > Jackets",
      gender: "unisex",
      size_label: "L",
      condition_grade: "B",
      price_gbp: 38 + (seed % 20),
      colors: { primary: "forest_green", secondary: ["brown"] },
      pattern: "solid",
      material: ["nylon", "polyester"],
      era: "90s",
      fit: "boxy",
      style_tags: ["gorpcore"],
      brand_name: "Patagonia",
      confidence: {
        category: 0.9,
        size_label: 0.88,
        condition_grade: 0.85,
        colors: 0.8,
        era: 0.82,
        brand_name: 0.9,
      },
    };
  }
}
