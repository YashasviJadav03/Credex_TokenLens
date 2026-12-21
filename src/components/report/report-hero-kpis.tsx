"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import type { PublicReportDto } from "@/features/reports/dto";

function formatUsd(microDollars: number): string {
  return `$${(microDollars / 1_000_000).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function ReportHeroKpis({
  report,
  isAllEfficient,
}: {
  report: PublicReportDto;
  isAllEfficient: boolean;
}) {
  const [period, setPeriod] = useState<"monthly" | "annual">("monthly");
  const mult = period === "annual" ? 12 : 1;
  const suffix = period === "annual" ? "/yr" : "/mo";

  const pctSaved =
    report.totalCurrentMonthlyMicroDollars > 0
      ? Math.round(
          (report.totalMonthlySavingsMicroDollars /
            report.totalCurrentMonthlyMicroDollars) *
            1000,
        ) / 10
      : 0;

  const handleDownloadSummary = () => {
    const lines = [
      `TokenLens LLM Cost Audit Report (${report.id})`,
      `Catalog: ${report.catalogVersion} | Checked: ${report.checkedAt}`,
      `Current Monthly: ${formatUsd(report.totalCurrentMonthlyMicroDollars)}`,
      `Optimized Monthly: ${formatUsd(report.totalOptimizedMonthlyMicroDollars)}`,
      `Monthly Savings: ${formatUsd(report.totalMonthlySavingsMicroDollars)} (${pctSaved}%)`,
      `Annual Savings: ${formatUsd(report.totalAnnualSavingsMicroDollars)}`,
      "",
      "Per-line breakdown:",
      ...report.lines.map(
        (l) =>
          `- ${l.lineLabel}: ${l.currentModelId} -> ${l.recommendedModelId} | ${formatUsd(
            l.currentMonthlyMicroDollars,
          )} -> ${formatUsd(l.optimizedMonthlyMicroDollars)}/mo (${l.reason})`,
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tokenlens-report-${report.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl border border-[#1d4235] bg-[#102820] p-6 sm:p-8 text-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-5">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#BDF887]">
            LLM Cost Audit Report
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-4xl">
            {isAllEfficient
              ? "Your current stack is already efficient"
              : `You could save ${formatUsd(report.totalAnnualSavingsMicroDollars)} a year`}
          </h1>
          {!isAllEfficient && (
            <p className="mt-1.5 text-xs text-[#BDF887] font-mono">
              {pctSaved}% lower estimated spend across {report.lines.length} workload
              {report.lines.length === 1 ? "" : "s"}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-lg border border-white/15 bg-white/5 p-0.5 text-xs"
            role="group"
            aria-label="Report period toggle"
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
              Annual
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadSummary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDF887]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download summary
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <span className="text-xs text-white/70">
            Current {period === "annual" ? "annual" : "monthly"} spend
          </span>
          <p className="mt-1 font-mono text-2xl font-bold text-white sm:text-3xl">
            {formatUsd(report.totalCurrentMonthlyMicroDollars * mult)}
            <span className="ml-1 text-xs font-normal text-white/60">{suffix}</span>
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <span className="text-xs text-white/70">
            Optimized {period === "annual" ? "annual" : "monthly"} spend
          </span>
          <p className="mt-1 font-mono text-2xl font-bold text-white sm:text-3xl">
            {formatUsd(report.totalOptimizedMonthlyMicroDollars * mult)}
            <span className="ml-1 text-xs font-normal text-white/60">{suffix}</span>
          </p>
        </div>
        <div className="rounded-xl border border-[#BDF887]/40 bg-[#126C5D]/45 p-4">
          <span className="text-xs font-medium text-[#BDF887]">
            Estimated {period === "annual" ? "annual" : "monthly"} savings
          </span>
          <p className="mt-1 font-mono text-2xl font-bold text-[#BDF887] sm:text-3xl">
            {formatUsd(report.totalMonthlySavingsMicroDollars * mult)}
            <span className="ml-1 text-xs font-normal text-[#BDF887]/85">{suffix}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
