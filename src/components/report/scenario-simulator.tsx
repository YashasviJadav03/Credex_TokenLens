"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Sliders } from "lucide-react";
import { MODEL_CATALOG } from "@/data/catalog";
import { optimizeWorkload } from "@/features/optimizer/engine";
import type { QualityRequirement, Workload } from "@/features/optimizer/types";
import type { PublicReportLineDto } from "@/features/reports/dto";

const ACTIVE_MODELS = MODEL_CATALOG.models.filter((m) => !m.deprecated);

function formatUsd(microDollars: number): string {
  return `$${(microDollars / 1_000_000).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function ScenarioSimulator({ lines }: { lines: PublicReportLineDto[] }) {
  const firstLine = lines[0];
  const initialModel =
    ACTIVE_MODELS.find((m) => m.id === firstLine?.currentModelId) ?? ACTIVE_MODELS[0];

  const [modelId, setModelId] = useState<string>(initialModel.id);
  const [monthlyRequests, setMonthlyRequests] = useState<number>(40_000);
  const [inputTokens, setInputTokens] = useState<number>(2_000);
  const [outputTokens, setOutputTokens] = useState<number>(450);
  const [repeatedPrefixPct, setRepeatedPrefixPct] = useState<number>(40);
  const [batchPct, setBatchPct] = useState<number>(0);
  const [qualityRequirement, setQualityRequirement] =
    useState<QualityRequirement>("good_enough");

  const selectedModel =
    ACTIVE_MODELS.find((m) => m.id === modelId) ?? ACTIVE_MODELS[0];

  const simResult = useMemo(() => {
    const workload: Workload = {
      id: "what-if",
      name: "Simulated workload",
      providerId: selectedModel.provider,
      modelId: selectedModel.id,
      monthlyRequests,
      inputTokens,
      outputTokens,
      taskType: firstLine?.taskType ?? "chat",
      qualityRequirement,
      repeatedPrefixRatio: repeatedPrefixPct / 100,
      batchEligibleRatio: batchPct / 100,
      routedShare:
        qualityRequirement === "frontier"
          ? 0
          : firstLine?.taskType === "chat" || firstLine?.taskType === "rag_qa"
            ? 0.2
            : 0,
    };
    try {
      return optimizeWorkload(workload);
    } catch {
      return null;
    }
  }, [
    batchPct,
    firstLine?.taskType,
    inputTokens,
    monthlyRequests,
    outputTokens,
    qualityRequirement,
    repeatedPrefixPct,
    selectedModel.id,
    selectedModel.provider,
  ]);

  const handleReset = () => {
    setModelId(initialModel.id);
    setMonthlyRequests(40_000);
    setInputTokens(2_000);
    setOutputTokens(450);
    setRepeatedPrefixPct(40);
    setBatchPct(0);
    setQualityRequirement("good_enough");
  };

  const optWidth =
    simResult && simResult.currentMonthlyMicroDollars > 0
      ? Math.max(
          4,
          Math.round(
            (simResult.optimizedMonthlyMicroDollars /
              simResult.currentMonthlyMicroDollars) *
              100,
          ),
        )
      : 100;

  return (
    <section
      aria-labelledby="simulator-heading"
      className="mt-8 rounded-2xl border border-[#dce5e1] bg-white p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef3f1] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#126C5D]">
            <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
            What-If Scenario Simulator
          </span>
          <h2 id="simulator-heading" className="mt-0.5 text-lg font-bold text-[#102820]">
            Explore what happens as your traffic scales
          </h2>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce5e1] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#f7f8f3] hover:text-[#102820]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset scenario
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sim-model" className="block text-xs font-medium text-[#102820] mb-1">
              Current model
            </label>
            <select
              id="sim-model"
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
              className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-xs text-[#102820]"
            >
              {ACTIVE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.displayName} ({m.provider})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sim-quality" className="block text-xs font-medium text-[#102820] mb-1">
              Quality requirement
            </label>
            <select
              id="sim-quality"
              value={qualityRequirement}
              onChange={(e) => setQualityRequirement(e.target.value as QualityRequirement)}
              className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-xs text-[#102820]"
            >
              <option value="frontier">Must stay frontier</option>
              <option value="good_enough">Good enough is fine</option>
              <option value="cheapest">Cheapest that works</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between text-xs mb-1">
              <label htmlFor="sim-requests" className="font-medium text-[#102820]">
                Monthly requests
              </label>
              <span className="font-mono font-semibold text-[#126C5D]">
                {monthlyRequests.toLocaleString("en-US")} / mo
              </span>
            </div>
            <input
              id="sim-requests"
              type="range"
              min={1_000}
              max={1_000_000}
              step={5_000}
              value={monthlyRequests}
              onChange={(e) => setMonthlyRequests(Number(e.target.value))}
              className="w-full accent-[#126C5D]"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {[10_000, 40_000, 100_000, 500_000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setMonthlyRequests(preset)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] border ${
                    monthlyRequests === preset
                      ? "border-[#126C5D] bg-[#ddf4e8] text-[#0d4f43] font-semibold"
                      : "border-[#dce5e1] text-[#475569] hover:bg-[#f7f8f3]"
                  }`}
                >
                  {(preset / 1000).toFixed(0)}K
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="sim-in" className="block text-xs font-medium text-[#102820] mb-1">
              Avg input tokens
            </label>
            <input
              id="sim-in"
              type="number"
              min={10}
              max={200_000}
              value={inputTokens}
              onChange={(e) => setInputTokens(Math.max(10, Number(e.target.value) || 10))}
              className="w-full rounded-lg border border-[#dce5e1] px-3 py-1.5 font-mono text-xs text-[#102820]"
            />
          </div>

          <div>
            <label htmlFor="sim-out" className="block text-xs font-medium text-[#102820] mb-1">
              Avg output tokens
            </label>
            <input
              id="sim-out"
              type="number"
              min={10}
              max={64_000}
              value={outputTokens}
              onChange={(e) => setOutputTokens(Math.max(10, Number(e.target.value) || 10))}
              className="w-full rounded-lg border border-[#dce5e1] px-3 py-1.5 font-mono text-xs text-[#102820]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="sim-cache" className="font-medium text-[#102820]">
                Prompt caching
              </label>
              <span className="font-mono text-[#126C5D]">{repeatedPrefixPct}%</span>
            </div>
            <input
              id="sim-cache"
              type="range"
              min={0}
              max={100}
              step={5}
              value={repeatedPrefixPct}
              onChange={(e) => setRepeatedPrefixPct(Number(e.target.value))}
              className="w-full accent-[#126C5D]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="sim-batch" className="font-medium text-[#102820]">
                24h Batch eligible
              </label>
              <span className="font-mono text-[#126C5D]">{batchPct}%</span>
            </div>
            <input
              id="sim-batch"
              type="range"
              min={0}
              max={100}
              step={5}
              value={batchPct}
              onChange={(e) => setBatchPct(Number(e.target.value))}
              className="w-full accent-[#126C5D]"
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#1d4235] bg-[#102820] p-5 text-white flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#BDF887]">
              Live Simulation Output
            </span>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <span className="block text-[11px] text-white/70">Current / mo</span>
                <span className="font-mono text-lg font-bold text-white">
                  {simResult ? formatUsd(simResult.currentMonthlyMicroDollars) : "—"}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[#BDF887]">Optimized / mo</span>
                <span className="font-mono text-lg font-bold text-[#BDF887]">
                  {simResult ? formatUsd(simResult.optimizedMonthlyMicroDollars) : "—"}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div>
                <div className="flex justify-between text-white/75 mb-1">
                  <span>Current</span>
                  <span className="font-mono">
                    {simResult ? formatUsd(simResult.currentMonthlyMicroDollars) : "—"}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10">
                  <div className="h-2.5 w-full rounded-full bg-white/40" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[#BDF887] mb-1">
                  <span>Optimized</span>
                  <span className="font-mono">
                    {simResult ? formatUsd(simResult.optimizedMonthlyMicroDollars) : "—"}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10">
                  <div
                    className="h-2.5 rounded-full bg-[#BDF887] transition-all"
                    style={{ width: `${optWidth}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-white/10 pt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-white/75">Projected annual savings</span>
              <span className="font-mono text-xl font-bold text-[#BDF887]">
                {simResult ? `${formatUsd(simResult.annualSavingsMicroDollars)}/yr` : "—"}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-white/65">
              Illustrative simulation using the deterministic engine without modifying the saved
              report.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
