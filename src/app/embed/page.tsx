"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MODEL_CATALOG } from "@/data/catalog";
import { optimizeWorkload } from "@/features/optimizer/engine";

const ACTIVE_MODELS = MODEL_CATALOG.models.filter((m) => !m.deprecated);

function fmt(microDollars: number): string {
  return `$${(microDollars / 1_000_000).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function EmbedWidgetPage() {
  const [modelId, setModelId] = useState("gpt-6.3-astra");
  const [monthlyRequests, setMonthlyRequests] = useState(40_000);

  const selected =
    ACTIVE_MODELS.find((m) => m.id === modelId) ?? ACTIVE_MODELS[0];

  const result = useMemo(() => {
    try {
      return optimizeWorkload({
        id: "embed-1",
        name: "Embedded estimate",
        providerId: selected.provider,
        modelId: selected.id,
        monthlyRequests,
        inputTokens: 2_000,
        outputTokens: 450,
        taskType: "chat",
        qualityRequirement: "good_enough",
        repeatedPrefixRatio: 0.4,
        batchEligibleRatio: 0,
        routedShare: 0.2,
      });
    } catch {
      return null;
    }
  }, [monthlyRequests, selected.id, selected.provider]);

  return (
    <div className="min-h-screen bg-[#102820] p-5 text-white flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <span className="text-sm font-semibold tracking-tight">
            tokenlens <span className="text-xs font-normal text-white/65">by Meterline</span>
          </span>
          <span className="text-[11px] font-mono text-[#BDF887]">22 verified models</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="embed-model" className="block text-[11px] text-white/75 mb-1">
              Current model
            </label>
            <select
              id="embed-model"
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-white/10 px-2.5 py-2 text-xs text-white"
            >
              {ACTIVE_MODELS.map((m) => (
                <option key={m.id} value={m.id} className="text-[#102820]">
                  {m.displayName} ({m.provider})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="embed-reqs" className="block text-[11px] text-white/75 mb-1">
              Requests / month
            </label>
            <input
              id="embed-reqs"
              type="number"
              min={100}
              max={10_000_000}
              value={monthlyRequests}
              onChange={(e) => setMonthlyRequests(Math.max(100, Number(e.target.value) || 100))}
              className="w-full rounded-lg border border-white/15 bg-white/10 px-2.5 py-2 font-mono text-xs text-white"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <span className="block text-[11px] text-white/70">Current / mo</span>
            <span className="font-mono text-lg font-bold">
              {result ? fmt(result.currentMonthlyMicroDollars) : "—"}
            </span>
          </div>
          <div className="rounded-xl border border-[#BDF887]/35 bg-[#126C5D]/40 p-3">
            <span className="block text-[11px] text-[#BDF887]">Potential savings / yr</span>
            <span className="font-mono text-lg font-bold text-[#BDF887]">
              {result ? fmt(result.annualSavingsMicroDollars) : "—"}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
        <span className="text-[11px] text-white/65">Assumes 2,000 in / 450 out tokens</span>
        <Link
          href="/analyze"
          target="_blank"
          className="inline-flex items-center gap-1 rounded-lg bg-[#126C5D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0e574b]"
        >
          Full audit
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
