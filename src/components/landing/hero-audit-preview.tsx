"use client";

import { useState } from "react";
import { ArrowDownRight, Layers, Sparkles } from "lucide-react";

type StrategyKey = "model" | "caching" | "batch" | "routing";

const STRATEGIES: Array<{
  key: StrategyKey;
  label: string;
  monthlyDollars: number;
  explanation: string;
}> = [
  {
    key: "model",
    label: "Model selection",
    monthlyDollars: 65.64,
    explanation:
      "Switching routine support chats to an eligible mid-tier or small model cuts token rates immediately without changing prompt structure.",
  },
  {
    key: "caching",
    label: "Prompt caching",
    monthlyDollars: 5.4,
    explanation:
      "Reusing a repeated system prompt prefix across requests bills cached input tokens at a fraction of standard input rates.",
  },
  {
    key: "batch",
    label: "Batch processing",
    monthlyDollars: 0,
    explanation:
      "Real-time support chats need instant replies, so 24-hour batch savings are $0.00 here (unlike nightly tagging or bulk jobs).",
  },
  {
    key: "routing",
    label: "Smart routing",
    monthlyDollars: 0,
    explanation:
      "Routing is an alternative to full downgrade—we never stack both on the same traffic, preventing double-counted savings.",
  },
];

const MONTHLY_CURRENT = 88.44;
const MONTHLY_OPTIMIZED = 17.4;

export function HeroAuditPreview() {
  const [period, setPeriod] = useState<"monthly" | "annual">("monthly");
  const [selectedStrategy, setSelectedStrategy] = useState<StrategyKey>("model");

  const mult = period === "annual" ? 12 : 1;
  const suffix = period === "annual" ? "/yr" : "/mo";
  const current = MONTHLY_CURRENT * mult;
  const optimized = MONTHLY_OPTIMIZED * mult;
  const savings = current - optimized;
  const activeStrategy =
    STRATEGIES.find((s) => s.key === selectedStrategy) ?? STRATEGIES[0];

  const fmt = (val: number) =>
    `$${val.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div
      className="rounded-2xl border border-[#1d4235] bg-[#102820] p-5 sm:p-6 text-white shadow-sm"
      aria-label="Interactive example cost audit"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#BDF887]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Interactive Example · Support Chatbot
          </span>
        </div>

        <div
          className="inline-flex rounded-lg border border-white/15 bg-white/5 p-0.5 text-xs"
          role="group"
          aria-label="Billing period toggle"
        >
          <button
            type="button"
            onClick={() => setPeriod("monthly")}
            aria-pressed={period === "monthly"}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              period === "monthly"
                ? "bg-[#126C5D] text-white"
                : "text-white/75 hover:text-white"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setPeriod("annual")}
            aria-pressed={period === "annual"}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              period === "annual"
                ? "bg-[#126C5D] text-white"
                : "text-white/75 hover:text-white"
            }`}
          >
            Annually
          </button>
        </div>
      </div>

      {/* KPI comparison */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <span className="block text-[11px] text-white/70">Current spend</span>
          <span className="mt-0.5 block font-mono text-lg font-semibold text-white sm:text-xl">
            {fmt(current)}
            <span className="text-xs font-normal text-white/60">{suffix}</span>
          </span>
        </div>
        <div className="rounded-xl border border-[#BDF887]/35 bg-[#126C5D]/40 p-3">
          <span className="block text-[11px] text-[#BDF887]">Optimized spend</span>
          <span className="mt-0.5 block font-mono text-lg font-semibold text-[#BDF887] sm:text-xl">
            {fmt(optimized)}
            <span className="text-xs font-normal text-[#BDF887]/80">{suffix}</span>
          </span>
        </div>
      </div>

      {/* Visual bars */}
      <div className="mt-4 space-y-2 text-xs">
        <div>
          <div className="flex justify-between text-white/75 mb-1">
            <span>Current</span>
            <span className="font-mono">{fmt(current)}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/10">
            <div className="h-2 w-full rounded-full bg-white/40" />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-[#BDF887] mb-1">
            <span>Optimized</span>
            <span className="font-mono">{fmt(optimized)}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/10">
            <div
              className="h-2 rounded-full bg-[#BDF887] transition-all duration-300"
              style={{ width: `${Math.round((optimized / current) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5 border border-white/10">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/85">
          <ArrowDownRight className="h-4 w-4 text-[#BDF887]" aria-hidden="true" />
          Potential savings · 80.3%
        </span>
        <span className="font-mono text-base font-bold text-[#BDF887]">
          {fmt(savings)}
          <span className="text-xs font-normal text-[#BDF887]/80">{suffix}</span>
        </span>
      </div>

      {/* Interactive strategy breakdown */}
      <div className="mt-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-white/65 mb-2 flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          Select a strategy to inspect
        </p>
        <div className="grid grid-cols-2 gap-2">
          {STRATEGIES.map((s) => {
            const active = s.key === selectedStrategy;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setSelectedStrategy(s.key)}
                aria-pressed={active}
                className={`rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDF887] ${
                  active
                    ? "border-[#BDF887] bg-white/10"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
              >
                <span className="block text-[11px] text-white/75">{s.label}</span>
                <span className="mt-0.5 block font-mono text-xs font-semibold text-white">
                  {fmt(s.monthlyDollars * mult)}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-white/80">
          {activeStrategy.explanation}
        </p>
      </div>
    </div>
  );
}
