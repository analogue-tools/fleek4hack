"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Bot,
  Check,
  Hand,
  Loader2,
  RotateCcw,
  Star,
  ThumbsDown,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import { MatchCardComponent } from "@/components/MatchCard";
import { Bid } from "@/lib/schema/bid";
import { useDeckStore } from "@/store/deckStore";

type Step = "input" | "running" | "parsed" | "matches" | "saved";

type Mapping = { phrase: string; mapped_to: string[] };

const DEMO_QUERY =
  "Looking for 90s/y2k gorpcore jackets, boxy fit, earth tones, L-XL, grade B or better, under £45";

const AGENT_STEPS = [
  "Parsing demand text…",
  "Mapping phrases to closed enums…",
  "Building hard filters…",
  "Weighting soft traits…",
];

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function hardFilterChips(bid: Bid): string[] {
  const catLabel = bid.hard.category.split(">").pop()?.trim() ?? bid.hard.category;
  const chips = [catLabel];
  if (bid.hard.size_label.length) chips.push(`Size ${bid.hard.size_label.join("/")}`);
  chips.push(`Grade ≥ ${bid.hard.condition_min}`);
  chips.push(`≤ £${bid.hard.max_price_gbp}`);
  return chips;
}

function softTraitChips(bid: Bid, mappings: Mapping[]): string[] {
  const chips: string[] = [];
  const { soft } = bid;
  if (soft.era?.want.length) {
    chips.push(soft.era.want.map((w) => (w === "y2k" ? "Y2k" : w)).join("/"));
  }
  if (soft.fit?.want.length) {
    chips.push(`${capitalize(soft.fit.want[0])} fit`);
  }
  if (soft.style_tags?.want.length) {
    chips.push(soft.style_tags.want.map(capitalize).join(", "));
  }
  if (soft.colors?.want.length) {
    const match = mappings.find(
      (m) => JSON.stringify(m.mapped_to) === JSON.stringify(soft.colors!.want),
    );
    chips.push(
      match
        ? capitalize(match.phrase)
        : soft.colors.want.map((w) => capitalize(w.replace(/_/g, " "))).join(", "),
    );
  }
  return chips;
}

export default function DemandAgentPage() {
  const [step, setStep] = useState<Step>("input");
  const [query, setQuery] = useState("");
  const [stepIndex, setStepIndex] = useState(0);
  const [bid, setBidState] = useState<Bid | null>(null);
  const [mappings, setMappings] = useState<Mapping[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [matchesError, setMatchesError] = useState<string | null>(null);

  const { cards, currentIndex, savedCards, setBid, setCards, passCurrent, saveCurrent, resetDeck } =
    useDeckStore();

  useEffect(() => {
    if (step !== "running") return;
    setStepIndex(0);
    const interval = setInterval(() => {
      setStepIndex((i) => Math.min(i + 1, AGENT_STEPS.length - 1));
    }, 380);
    return () => clearInterval(interval);
  }, [step]);

  async function runAgent() {
    if (!query.trim()) return;
    setStep("running");
    setError(null);
    resetDeck();

    const minDelay = new Promise((resolve) => setTimeout(resolve, AGENT_STEPS.length * 380 + 200));
    const request = fetch("/api/demand/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    }).then((res) => res.json());

    try {
      const [, data] = await Promise.all([minDelay, request]);
      if (data.error) throw new Error(data.error);
      setBidState(data.bid);
      setMappings(data.mappings ?? []);
      setStep("parsed");
    } catch {
      setError("Failed to parse demand. Try again.");
      setStep("input");
    }
  }

  async function viewMatches() {
    if (!bid) return;
    setStep("matches");
    setMatchesLoading(true);
    setMatchesError(null);
    try {
      const res = await fetch(`/api/matches?bidId=${bid.bid_id}`);
      if (!res.ok) throw new Error("Failed to load matches");
      const data = await res.json();
      setBid(data.bid as Bid);
      setCards(data.cards);
    } catch {
      setMatchesError("Could not load matches.");
    } finally {
      setMatchesLoading(false);
    }
  }

  async function handleSave() {
    const card = cards[currentIndex];
    if (!card) return;
    saveCurrent();
    await fetch("/api/shortlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        match_id: card.match_id,
        bid_id: card.bid_id,
        card_snapshot: card,
      }),
    });
  }

  function startOver() {
    setStep("input");
    setQuery("");
    setBidState(null);
    setMappings([]);
    setError(null);
    resetDeck();
  }

  return (
    <div className="space-y-6">
      {(step === "input" || step === "running" || step === "parsed") && (
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Bot className="h-6 w-6 text-[var(--label)]" />
            Demand Agent
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Describe what you&apos;re sourcing, plain English.
          </p>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {step === "input" && (
        <div className="space-y-4">
          <textarea
            rows={4}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. 90s gorpcore jackets, boxy fit, earth tones, L-XL, grade B, under £45"
            className="w-full rounded-2xl border border-[var(--card-border)] bg-[var(--card)] px-4 py-3 text-sm shadow-sm placeholder:text-[var(--muted)] focus:border-[var(--accent-dim)] focus:outline-none"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setQuery(DEMO_QUERY)}
              className="rounded-full bg-[var(--pill-dark)] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Load demo bid
            </button>
          </div>
          <button
            onClick={runAgent}
            disabled={!query.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-3 text-sm font-bold text-[var(--pill-dark)] disabled:opacity-50"
          >
            <Bot className="h-4 w-4" />
            Run agent
          </button>
        </div>
      )}

      {step === "running" && (
        <div className="space-y-2 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4">
          {AGENT_STEPS.map((s, i) => (
            <div
              key={s}
              className={`flex items-center gap-2 text-sm transition-colors ${
                i <= stepIndex ? "text-[var(--foreground)]" : "text-[var(--muted)]"
              }`}
            >
              {i < stepIndex ? (
                <Check className="h-4 w-4 text-[var(--green)]" />
              ) : i === stepIndex ? (
                <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-dim)]" />
              ) : (
                <span className="h-4 w-4 rounded-full border border-[var(--card-border)]" />
              )}
              {s}
            </div>
          ))}
        </div>
      )}

      {step === "parsed" && bid && (
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--label)]">
              Hard filters
            </p>
            <div className="flex flex-wrap gap-2">
              {hardFilterChips(bid).map((c) => (
                <span
                  key={c}
                  className="rounded-full bg-[var(--pill-dark)] px-3 py-1.5 text-sm font-medium text-white"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--label)]">
              Soft traits
            </p>
            <div className="flex flex-wrap gap-2">
              {softTraitChips(bid, mappings).map((c) => (
                <span
                  key={c}
                  className="rounded-full bg-[var(--pill-soft)] px-3 py-1.5 text-sm font-medium text-[var(--pill-soft-text)]"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          {mappings.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--label)]">
                Enum mapping
              </p>
              <div className="space-y-2 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 shadow-sm">
                {mappings.map((m) => (
                  <div key={m.phrase} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <span className="italic text-[var(--muted)]">&quot;{m.phrase}&quot;</span>
                    <span className="font-bold text-[var(--foreground)]">
                      {m.mapped_to.join(", ")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={viewMatches}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-3 text-sm font-bold text-[var(--pill-dark)]"
          >
            See matches
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => setStep("input")}
            className="w-full text-center text-sm font-medium text-[var(--muted)] underline"
          >
            Edit demand
          </button>
        </div>
      )}

      {step === "matches" && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setStep("parsed")} className="text-[var(--muted)]">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-extrabold">Match deck</h1>
              <p className="text-sm text-[var(--muted)]">
                {matchesLoading
                  ? "Running matcher…"
                  : currentIndex >= cards.length
                    ? "Deck complete"
                    : `${cards.length - currentIndex} remaining · ${savedCards.length} saved`}
              </p>
            </div>
            {savedCards.length > 0 && (
              <button
                onClick={() => setStep("saved")}
                className="shrink-0 text-sm font-semibold text-[var(--label)]"
              >
                Saved ({savedCards.length})
              </button>
            )}
          </div>

          {matchesLoading && (
            <div className="flex flex-col items-center justify-center gap-3 py-20 text-[var(--muted)]">
              <Loader2 className="h-8 w-8 animate-spin" />
              <p>Running matcher…</p>
            </div>
          )}

          {matchesError && (
            <div className="space-y-4 py-10 text-center">
              <p className="text-red-600">{matchesError}</p>
              <button onClick={viewMatches} className="text-sm font-semibold text-[var(--label)] underline">
                Retry
              </button>
            </div>
          )}

          {!matchesLoading && !matchesError && cards.length === 0 && (
            <div className="space-y-4 py-10 text-center">
              <p className="text-[var(--muted)]">No matches cleared your threshold.</p>
              <button
                onClick={() => setStep("input")}
                className="text-sm font-semibold text-[var(--label)] underline"
              >
                Adjust demand
              </button>
            </div>
          )}

          {!matchesLoading && !matchesError && cards.length > 0 && currentIndex < cards.length && (
            <>
              <MatchCardComponent card={cards[currentIndex]} index={currentIndex} total={cards.length} />

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={passCurrent}
                  className="flex flex-col items-center gap-1 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] py-3 text-sm font-medium text-[var(--muted)]"
                >
                  <ThumbsDown className="h-5 w-5" />
                  Pass
                </button>
                <button
                  onClick={handleSave}
                  className="flex flex-col items-center gap-1 rounded-2xl border border-[var(--accent-dim)] bg-[var(--accent)]/25 py-3 text-sm font-semibold text-[var(--pill-dark)]"
                >
                  <Bookmark className="h-5 w-5" />
                  Save
                </button>
                <button
                  onClick={() => alert("Make Offer — mock submit for demo")}
                  className="flex flex-col items-center gap-1 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] py-3 text-sm font-medium"
                >
                  <Wallet className="h-5 w-5" />
                  Offer
                </button>
              </div>
              <button
                onClick={() => alert("Handpick — mock for bundle selection")}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--card-border)] py-2 text-xs text-[var(--muted)]"
              >
                <Hand className="h-4 w-4" />
                Handpick from bundle
              </button>
            </>
          )}

          {!matchesLoading && !matchesError && cards.length > 0 && currentIndex >= cards.length && (
            <div className="space-y-4 rounded-3xl border border-[var(--card-border)] bg-[var(--card)] p-8 text-center shadow-sm">
              <p className="text-lg font-bold">You&apos;ve reviewed all matches</p>
              <p className="text-sm text-[var(--muted)]">
                {savedCards.length} saved · {currentIndex - savedCards.length} passed
              </p>
              <div className="flex flex-col gap-2 pt-2">
                {savedCards.length > 0 && (
                  <button
                    onClick={() => setStep("saved")}
                    className="rounded-full bg-[var(--accent)] py-3 text-sm font-bold text-[var(--pill-dark)]"
                  >
                    Compare saved matches
                  </button>
                )}
                <button
                  onClick={startOver}
                  className="flex items-center justify-center gap-2 text-sm font-medium text-[var(--muted)] underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Post new demand
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {step === "saved" && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setStep("matches")} className="text-[var(--muted)]">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-xl font-extrabold">Compare saved</h1>
              <p className="text-sm text-[var(--muted)]">{savedCards.length} shortlisted matches</p>
            </div>
          </div>

          <div className="space-y-4">
            {savedCards.map((card) => (
              <div
                key={card.match_id}
                className="overflow-hidden rounded-3xl border border-[var(--card-border)] bg-[var(--card)] shadow-sm"
              >
                <div className="flex gap-4 p-4">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-black/5">
                    <Image
                      src={card.item.image_url}
                      alt={card.item.title}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-bold leading-snug">{card.item.title}</h2>
                      <span className="shrink-0 text-sm font-bold text-[var(--green)]">
                        {card.match_score}%
                      </span>
                    </div>
                    <p className="text-sm text-[var(--muted)]">
                      £{card.item.price_gbp} · Grade {card.item.condition.grade} · Size{" "}
                      {card.item.size.label}
                    </p>
                    <p className="line-clamp-2 text-xs text-[var(--muted)]">
                      {card.narrative.match_reason}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-px border-t border-[var(--card-border)] bg-[var(--card-border)] text-center text-xs">
                  <div className="bg-[var(--card)] p-3">
                    <p className="text-[var(--muted)]">Supplier</p>
                    <p className="mt-1 font-semibold">{card.supplier.name}</p>
                  </div>
                  <div className="bg-[var(--card)] p-3">
                    <p className="text-[var(--muted)]">Trust</p>
                    <p className="mt-1 flex items-center justify-center gap-1 font-semibold text-[var(--green)]">
                      <Star className="h-3 w-3 fill-current" />
                      {card.supplier.trust_score}
                    </p>
                  </div>
                  <div className="bg-[var(--card)] p-3">
                    <p className="text-[var(--muted)]">Fill rate</p>
                    <p className="mt-1 font-semibold">
                      {Math.round(card.supplier.category_fill_rate * 100)}%
                    </p>
                  </div>
                </div>

                <div className="border-t border-[var(--card-border)] px-4 py-3 text-xs text-[var(--muted)]">
                  {card.narrative.pricing_note}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
