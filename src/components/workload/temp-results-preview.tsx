"use client";

import type { OptimizationReport } from "@/features/optimizer/types";

function formatUsd(microDollars: number): string {
  return `$${(microDollars / 1_000_000).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function TempResultsPreview({ report }: { report: OptimizationReport }) {
  const isZero = report.totalMonthlySavingsMicroDollars === 0;

  return (
    <section
      aria-label="Optimization preview"
      className="mt-8 rounded-2xl border border-[#dce5e1] bg-white p-5 sm:p-7 shadow-xs"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#eef3f1] pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#126C5D]">
            Instant Cost Audit Preview
          </span>
          <h2 className="mt-1 text-xl font-semibold text-[#102820]">
            {isZero
              ? "Your current setup is already efficient"
              : `You could save ${formatUsd(report.totalAnnualSavingsMicroDollars)} a year`}
          </h2>
        </div>
        <span className="font-mono text-xs text-[#64748B]">
          Catalog {report.catalogVersion} · checked {report.checkedAt}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#eef3f1] bg-[#f8faf9] p-4">
          <span className="text-xs text-[#64748B]">Current monthly spend</span>
          <p className="mt-1 font-mono text-2xl font-bold text-[#102820]">
            {formatUsd(report.totalCurrentMonthlyMicroDollars)}
          </p>
        </div>
        <div className="rounded-xl border border-[#eef3f1] bg-[#f8faf9] p-4">
          <span className="text-xs text-[#64748B]">Optimized monthly spend</span>
          <p className="mt-1 font-mono text-2xl font-bold text-[#126C5D]">
            {formatUsd(report.totalOptimizedMonthlyMicroDollars)}
          </p>
        </div>
        <div className="rounded-xl border border-[#b7e2ce] bg-[#ddf4e8] p-4">
          <span className="text-xs font-medium text-[#0d4f43]">Monthly / Annual savings</span>
          <p className="mt-1 font-mono text-2xl font-bold text-[#0d4f43]">
            {formatUsd(report.totalMonthlySavingsMicroDollars)}
            <span className="ml-1.5 text-sm font-medium">
              ({formatUsd(report.totalAnnualSavingsMicroDollars)}/yr)
            </span>
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Model downgrade", val: report.totalLeverSavings.downgrade },
          { label: "Routing", val: report.totalLeverSavings.routing },
          { label: "Prompt caching", val: report.totalLeverSavings.caching },
          { label: "Batch pricing", val: report.totalLeverSavings.batch },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-[#eef3f1] bg-[#f8faf9] px-3 py-2.5"
          >
            <span className="block text-xs text-[#64748B]">{item.label}</span>
            <span className="font-mono text-sm font-semibold text-[#102820]">
              {formatUsd(item.val)}/mo
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        <h3 className="text-sm font-semibold text-[#102820]">Per-line breakdown</h3>
        {report.lines.map((line) => (
          <div
            key={line.workloadId}
            className="rounded-xl border border-[#eef3f1] p-4 text-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#102820]">{line.workloadName}</span>
              <span className="font-mono text-xs text-[#126C5D] font-semibold">
                {formatUsd(line.currentMonthlyMicroDollars)} →{" "}
                {formatUsd(line.optimizedMonthlyMicroDollars)}/mo (save{" "}
                {formatUsd(line.monthlySavingsMicroDollars)})
              </span>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">{line.reason}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-xl border border-dashed border-[#126C5D]/40 bg-[#f8faf9] p-4 text-xs text-[#102820]">
        <span className="font-semibold">
          Meterline Committed Capacity (Hypothetical, Illustrative Only):{" "}
        </span>
        An additional 20% off your optimized list price would save{" "}
        <span className="font-mono font-semibold text-[#126C5D]">
          {formatUsd(report.hypotheticalMeterline.monthlyDiscountMicroDollars)}/mo
        </span>{" "}
        (never merged into the list-price savings above).
      </div>
    </section>
  );
}
