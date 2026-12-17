import Link from "next/link";
import { getSampleReport } from "@/data/sample-report";

export const metadata = {
  title: "Sample Cost Audit Report | TokenLens by Meterline",
  description:
    "Explore a sample LLM cost optimization report showing model downgrades, routing, prompt caching, and batch savings.",
};

function formatUsd(microDollars: number): string {
  return `$${(microDollars / 1_000_000).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function SampleReportPage() {
  const report = getSampleReport();

  return (
    <div className="min-h-screen bg-[#f8faf9] text-[#102820]">
      <header className="border-b border-[#dce5e1] bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="font-semibold tracking-tight text-[#102820]">
            tokenlens <span className="text-xs font-normal text-[#475569]">by Meterline</span>
          </Link>
          <Link
            href="/analyze"
            className="rounded-lg bg-[#126C5D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e574b]"
          >
            Analyze my AI spend
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <div className="mb-6 rounded-xl border border-[#b7e2ce] bg-[#ddf4e8] px-4 py-3 text-xs font-medium text-[#0d4f43]">
          Sample Report — Illustrative 2-line SaaS workload computed deterministically from verified{" "}
          {report.checkedAt} provider pricing.
        </div>

        <section className="rounded-2xl border border-[#dce5e1] bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#eef3f1] pb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#126C5D]">
                Sample Audit Summary
              </span>
              <h1 className="mt-1 text-2xl font-bold text-[#102820] sm:text-3xl">
                You could save {formatUsd(report.totalAnnualSavingsMicroDollars)} a year
              </h1>
            </div>
            <span className="font-mono text-xs text-[#475569]">
              Catalog {report.catalogVersion}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#eef3f1] bg-[#f8faf9] p-4">
              <span className="text-xs text-[#475569]">Current monthly spend</span>
              <p className="mt-1 font-mono text-2xl font-bold text-[#102820]">
                {formatUsd(report.totalCurrentMonthlyMicroDollars)}
              </p>
            </div>
            <div className="rounded-xl border border-[#eef3f1] bg-[#f8faf9] p-4">
              <span className="text-xs text-[#475569]">Optimized monthly spend</span>
              <p className="mt-1 font-mono text-2xl font-bold text-[#126C5D]">
                {formatUsd(report.totalOptimizedMonthlyMicroDollars)}
              </p>
            </div>
            <div className="rounded-xl border border-[#b7e2ce] bg-[#ddf4e8] p-4">
              <span className="text-xs font-medium text-[#0d4f43]">Monthly savings</span>
              <p className="mt-1 font-mono text-2xl font-bold text-[#0d4f43]">
                {formatUsd(report.totalMonthlySavingsMicroDollars)}/mo
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <h2 className="text-sm font-semibold text-[#102820]">Workload breakdown</h2>
            {report.lines.map((line, i) => (
              <div key={line.workloadId} className="rounded-xl border border-[#eef3f1] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#102820]">
                    Line {i + 1} — {line.taskType.replace("_", " ")} ({line.currentModelId})
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#126C5D]">
                    {formatUsd(line.currentMonthlyMicroDollars)} →{" "}
                    {formatUsd(line.optimizedMonthlyMicroDollars)}/mo
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#475569]">{line.reason}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-dashed border-[#126C5D]/40 bg-[#f8faf9] p-4 text-xs text-[#102820]">
            <span className="font-semibold">
              Meterline Committed Capacity (Hypothetical, Illustrative Only):{" "}
            </span>
            A flat 20% discount off optimized list price would save an additional{" "}
            <span className="font-mono font-semibold text-[#126C5D]">
              {formatUsd(report.hypotheticalMeterline.monthlyDiscountMicroDollars)}/mo
            </span>{" "}
            (shown separately, never added to list-price savings).
          </div>
        </section>
      </main>
    </div>
  );
}
