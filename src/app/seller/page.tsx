"use client";

import { useState } from "react";
import { Check, Loader2, Upload } from "lucide-react";
import { MetadataEditor } from "@/components/MetadataEditor";
import { ItemMetadata } from "@/lib/schema/item";

type Step = "upload" | "extract" | "validate" | "done";

export default function SellerPage() {
  const [step, setStep] = useState<Step>("upload");
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState<ItemMetadata | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/items/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplier_id: "sup_001" }),
      });
      if (!res.ok) throw new Error("Extract failed");
      const data = await res.json();
      setDraft(data.draft);
      setStep("validate");
    } catch {
      setError("VLM extraction failed — use manual form.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!draft) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (!res.ok) throw new Error("Save failed");
      setStep("done");
    } catch {
      setError("Failed to save item.");
    } finally {
      setLoading(false);
    }
  }

  const steps: { id: Step; label: string }[] = [
    { id: "upload", label: "Upload" },
    { id: "extract", label: "Extract" },
    { id: "validate", label: "Validate" },
    { id: "done", label: "Save" },
  ];

  const stepIndex = steps.findIndex((s) => s.id === step);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Seller upload</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Photo → mock VLM extract → validate metadata → save to inventory
        </p>
      </div>

      <div className="flex gap-2">
        {steps.map((s, i) => (
          <div
            key={s.id}
            className={`flex-1 rounded-lg py-2 text-center text-xs font-medium ${
              i <= stepIndex
                ? "bg-[var(--accent)]/20 text-[var(--accent)]"
                : "bg-zinc-800 text-zinc-500"
            }`}
          >
            {s.label}
          </div>
        ))}
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {step === "upload" && (
        <div className="space-y-4">
          <div className="flex aspect-video flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-700 bg-zinc-900/50">
            <Upload className="mb-3 h-10 w-10 text-zinc-600" />
            <p className="text-sm text-zinc-400">Drop photo or use mock extract</p>
            <p className="mt-1 text-xs text-zinc-600">Demo uses pre-loaded jacket image</p>
          </div>
          <button
            onClick={() => {
              setStep("extract");
              handleUpload();
            }}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] py-3 text-sm font-semibold text-black disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Run mock VLM extract
          </button>
        </div>
      )}

      {step === "extract" && loading && (
        <div className="flex flex-col items-center gap-3 py-16 text-zinc-400">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-sm">Extracting traits from photo…</p>
        </div>
      )}

      {step === "validate" && draft && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-3 text-sm">
            <span className="font-medium text-[var(--accent)]">Mock VLM result</span>
            <span className="text-zinc-400">
              {" "}
              — review and override fields before saving
            </span>
          </div>
          <MetadataEditor item={draft} onChange={setDraft} />
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] py-3 text-sm font-semibold text-black disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            Save to inventory
          </button>
        </div>
      )}

      {step === "done" && (
        <div className="space-y-4 rounded-2xl border border-[var(--green)]/30 bg-[var(--green)]/5 p-8 text-center">
          <Check className="mx-auto h-10 w-10 text-[var(--green)]" />
          <p className="text-lg font-semibold">Item saved</p>
          <p className="text-sm text-zinc-400">
            New inventory will be matched against standing bids on next refresh.
          </p>
          <button
            onClick={() => {
              setStep("upload");
              setDraft(null);
            }}
            className="text-sm text-[var(--accent)] underline"
          >
            Upload another
          </button>
        </div>
      )}
    </div>
  );
}
