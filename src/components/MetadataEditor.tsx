"use client";

import { ItemMetadata } from "@/lib/schema/item";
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
  DEMO_CATEGORIES,
} from "@/lib/schema/enums";

interface MetadataEditorProps {
  item: ItemMetadata;
  onChange: (item: ItemMetadata) => void;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-zinc-400">{label}</span>
      {children}
    </label>
  );
}

const selectClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none";

export function MetadataEditor({ item, onChange }: MetadataEditorProps) {
  function update<K extends keyof ItemMetadata>(key: K, value: ItemMetadata[K]) {
    onChange({ ...item, [key]: value });
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Category">
        <select
          className={selectClass}
          value={item.category}
          onChange={(e) => update("category", e.target.value)}
        >
          {DEMO_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c.split(" > ").pop()}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Gender">
        <select
          className={selectClass}
          value={item.gender}
          onChange={(e) => update("gender", e.target.value as ItemMetadata["gender"])}
        >
          {GENDERS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Size">
        <select
          className={selectClass}
          value={item.size.label}
          onChange={(e) =>
            update("size", { ...item.size, label: e.target.value as (typeof SIZE_LABELS)[number] })
          }
        >
          {SIZE_LABELS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Condition">
        <select
          className={selectClass}
          value={item.condition.grade}
          onChange={(e) =>
            update("condition", {
              grade: e.target.value as (typeof CONDITION_GRADES)[number],
              scale: "A-D",
            })
          }
        >
          {CONDITION_GRADES.map((g) => (
            <option key={g} value={g}>
              Grade {g}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Price (£)">
        <input
          type="number"
          className={selectClass}
          value={item.price_gbp}
          onChange={(e) => update("price_gbp", Number(e.target.value))}
        />
      </Field>

      <Field label="Brand">
        <input
          className={selectClass}
          value={item.brand.name}
          onChange={(e) =>
            update("brand", { ...item.brand, name: e.target.value, source: "seller_override" })
          }
        />
      </Field>

      <Field label="Primary color">
        <select
          className={selectClass}
          value={item.colors.primary}
          onChange={(e) =>
            update("colors", {
              ...item.colors,
              primary: e.target.value as (typeof COLORS)[number],
            })
          }
        >
          {COLORS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Era">
        <select
          className={selectClass}
          value={item.era}
          onChange={(e) => update("era", e.target.value as (typeof ERAS)[number])}
        >
          {ERAS.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Fit">
        <select
          className={selectClass}
          value={item.fit}
          onChange={(e) => update("fit", e.target.value as (typeof FITS)[number])}
        >
          {FITS.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Pattern">
        <select
          className={selectClass}
          value={item.pattern}
          onChange={(e) => update("pattern", e.target.value as (typeof PATTERNS)[number])}
        >
          {PATTERNS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Style tags">
        <select
          multiple
          className={`${selectClass} h-24`}
          value={item.style_tags}
          onChange={(e) => {
            const selected = Array.from(e.target.selectedOptions).map(
              (o) => o.value as (typeof STYLE_TAGS)[number],
            );
            update("style_tags", selected);
          }}
        >
          {STYLE_TAGS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Materials">
        <select
          multiple
          className={`${selectClass} h-24`}
          value={item.material}
          onChange={(e) => {
            const selected = Array.from(e.target.selectedOptions).map(
              (o) => o.value as (typeof MATERIALS)[number],
            );
            update("material", selected);
          }}
        >
          {MATERIALS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Pit to pit (cm)">
        <input
          type="number"
          className={selectClass}
          value={item.measurements_cm.pit_to_pit ?? ""}
          onChange={(e) =>
            update("measurements_cm", {
              ...item.measurements_cm,
              pit_to_pit: Number(e.target.value) || undefined,
            })
          }
        />
      </Field>

      <Field label="Length (cm)">
        <input
          type="number"
          className={selectClass}
          value={item.measurements_cm.length ?? ""}
          onChange={(e) =>
            update("measurements_cm", {
              ...item.measurements_cm,
              length: Number(e.target.value) || undefined,
            })
          }
        />
      </Field>
    </div>
  );
}
