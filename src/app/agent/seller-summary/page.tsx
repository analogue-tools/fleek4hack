"use client";

import { useEffect, useState } from "react";
import { Bot, Check, Loader2, RotateCcw } from "lucide-react";
import { SellerSummaryCard } from "@/components/SellerSummaryCard";
import { SellerSummaryCard as SellerSummaryCardType } from "@/lib/schema/sellerSummary";

type SellerOption = {
  supplier_id: string;
  name: string;
  location: string;
  avatar_url: string;
};

type Status = "idle" | "running" | "done";

const AGENT_STEPS = [
  "Pulling historical sales…",
  "Aggregating brands & categories…",
  "Computing price bands…",
  "Mapping shipping countries…",
  "Scoring trust & rating…",
];

export default function SellerSummaryAgentPage() {
  const [sellers, setSellers] = useState<SellerOption[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [stepIndex, setStepIndex] = useState(0);
  const [card, setCard] = useState<SellerSummaryCardType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/agent/seller-summary")
      .then((res) => res.json())
      .then((data) => setSellers(data.sellers ?? []))
      .catch(() => setError("Failed to load sellers."));
  }, []);

  useEffect(() => {
    if (status !== "running") return;
    setStepIndex(0);
    const interval = setInterval(() => {
      setStepIndex((i) => Math.min(i + 1, AGENT_STEPS.length - 1));
    }, 380);
    return () => clearInterval(interval);
  }, [status]);

  async function runAgent() {
    if (!selectedId) return;
    setStatus("running");
    setError(null);
    setCard(null);

    const minDelay = new Promise((resolve) => setTimeout(resolve, AGENT_STEPS.length * 380 + 200));
    const request = fetch("/api/agent/seller-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seller_id: selectedId }),
    }).then((res) => res.json());

    try {
      const [, data] = await Promise.all([minDelay, request]);
      if (data.error) throw new Error(data.error);
      setCard(data.card);
      setStatus("done");
    } catch {
      setError("Agent run failed.");
      setStatus("idle");
    }
  }

  function reset() {
    setStatus("idle");
    setCard(null);
    setError(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <Bot className="h-6 w-6 text-[var(--label)]" />
          Seller Agent
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Reads a seller&apos;s historical sales and generates a specialty card — brands,
          price bands, ratings, and where they ship.
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {status !== "done" && (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--label)]">
            Choose a seller
          </p>
          <div className="space-y-2">
            {sellers.map((s) => (
              <button
                key={s.supplier_id}
                onClick={() => setSelectedId(s.supplier_id)}
                disabled={status === "running"}
                className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition disabled:opacity-60 ${
                  selectedId === s.supplier_id
                    ? "border-[var(--accent-dim)] bg-[var(--accent)]/20"
                    : "border-[var(--card-border)] bg-[var(--card)]"
                }`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--pill-dark)] text-xs font-bold text-white">
                  {s.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{s.name}</p>
                  <p className="text-xs text-[var(--muted)]">{s.location}</p>
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={runAgent}
            disabled={!selectedId || status === "running"}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-3 text-sm font-bold text-[var(--pill-dark)] disabled:opacity-50"
          >
            {status === "running" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Bot className="h-4 w-4" />
            )}
            {status === "running" ? "Running agent…" : "Run agent"}
          </button>

          {status === "running" && (
            <div className="space-y-2 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-3">
              {AGENT_STEPS.map((step, i) => (
                <div
                  key={step}
                  className={`flex items-center gap-2 text-xs transition-colors ${
                    i <= stepIndex ? "text-[var(--foreground)]" : "text-[var(--muted)]"
                  }`}
                >
                  {i < stepIndex ? (
                    <Check className="h-3.5 w-3.5 text-[var(--green)]" />
                  ) : i === stepIndex ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-dim)]" />
                  ) : (
                    <span className="h-3.5 w-3.5 rounded-full border border-[var(--card-border)]" />
                  )}
                  {step}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {status === "done" && card && (
        <div className="space-y-4">
          <SellerSummaryCard card={card} />
          <button
            onClick={reset}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--card-border)] bg-[var(--card)] py-3 text-sm font-semibold"
          >
            <RotateCcw className="h-4 w-4" />
            Run for another seller
          </button>
        </div>
      )}
    </div>
  );
}
