import { ItemMetadata } from "../schema/item";
import { JACKETS_CATEGORY } from "../schema/enums";

const IMG = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=600&h=750&fit=crop`;

export function mockExtractItem(): Partial<ItemMetadata> {
  return {
    category: JACKETS_CATEGORY,
    gender: "unisex",
    size: { label: "L", system: "UK" },
    condition: { grade: "B", scale: "A-D" },
    price_gbp: 38,
    colors: { primary: "forest_green", secondary: ["brown"] },
    pattern: "solid",
    material: ["nylon", "polyester"],
    era: "90s",
    fit: "boxy",
    style_tags: ["gorpcore", "utility"],
    brand: { name: "Patagonia", confidence: 0.92, source: "vlm" },
    attributes: { closure: "zip", sleeve: "long" },
    measurements_cm: { pit_to_pit: 62, length: 70 },
    defects: [{ type: "fading", location: "collar", severity: "minor" }],
    confidence: {
      category: 0.98,
      era: 0.88,
      colors: 0.91,
      fit: 0.85,
      brand: 0.92,
      size: 0.95,
      condition: 0.9,
      price_gbp: 1,
    },
    listing_type: "single",
    image_url: IMG("1544022613-e87ca75a784f"),
  };
}

export function mockExtractDraft(supplierId: string): ItemMetadata {
  const partial = mockExtractItem();
  return {
    item_id: `item_draft_${Date.now()}`,
    supplier_id: supplierId,
    image_url: partial.image_url!,
    listed_at: new Date().toISOString(),
    category: partial.category!,
    gender: partial.gender!,
    size: partial.size!,
    condition: partial.condition!,
    price_gbp: partial.price_gbp!,
    colors: partial.colors!,
    pattern: partial.pattern!,
    material: partial.material!,
    era: partial.era!,
    fit: partial.fit!,
    style_tags: partial.style_tags!,
    brand: partial.brand!,
    attributes: partial.attributes ?? {},
    measurements_cm: partial.measurements_cm ?? {},
    defects: partial.defects ?? [],
    confidence: partial.confidence!,
    listing_type: partial.listing_type ?? "single",
  };
}
