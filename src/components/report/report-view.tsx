import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { MODEL_CATALOG } from "@/data/catalog";
import { LeverChart } from "@/components/charts/lever-chart";
import type { PublicReportDto } from "@/features/reports/dto";
import { getSavingsBand } from "@/features/reports/savings-bands";
import { BeforeSwitchingChecklist } from "./before-switching-checklist";
import { CopyLinkButton } from "./copy-link-button";
import { LeadCaptureCard } from "./lead-capture-card";

function formatUsd(microDollars: number): string {
  return `$${(microDollars / 1_000_000).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function ReportView({
  report,
  isSample = false,
}: {
  report: PublicReportDto;
  isSample?: boolean;
}) {
  const isAllEfficient =
    report.totalMonthlySavingsMicroDollars === 0 ||
    report.lines.every((l) => l.isAlreadyEfficient);
  const band = getSavingsBand(
    report.totalMonthlySavingsMicroDollars,
    isAllEfficient,
  );

  const usedModelIds = new Set<string>();
  for (const line of report.lines) {
    usedModelIds.add(line.currentModelId);
    usedModelIds.add(line.recommendedModelId);
    for (const opt of line.topOptions) usedModelIds.add(opt.modelId);
  }
  const sourceModels = MODEL_CATALOG.models.filter((m) => usedModelIds.has(m.id));
  const allAssumptions = Array.from(
    new Set(report.lines.flatMap((l) => l.assumptions)),
  );

  const shareUrl = isSample ? "/report/sample" : `/report/${report.id}`;

  return (
    <div className="min-h-screen bg-[#f8faf9] text-[#102820]">
      <header className="border-b border-[#dce5e1] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link href="/" className="font-semibold tracking-tight text-[#102820]">
            tokenlens <span className="text-xs font-normal text-[#475569]">by Meterline</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <CopyLinkButton url={shareUrl} />
            <Link
              href="/analyze"
              className="rounded-xl bg-[#126C5D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e574b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
            >
              Run your own audit
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        {isSample && (
          <div className="mb-5 rounded-xl border border-[#b7e2ce] bg-[#ddf4e8] px-4 py-3 text-xs font-medium text-[#0d4f43]">
            Sample Report — Illustrative 2-line SaaS workload computed deterministically from
            verified {report.checkedAt} provider pricing.
          </div>
        )}

        {/* Privacy notice for public links */}
        <div className="mb-6 flex items-start gap-2 rounded-xl border border-[#dce5e1] bg-white px-4 py-3 text-xs text-[#475569]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#126C5D] mt-0.5" aria-hidden="true" />
          <span>
            <strong>Public report privacy:</strong> Anyone with this link can see the models,
            request volumes, and estimated savings below. Email addresses, company names, roles,
            custom line names, and raw plain-English descriptions are never included.
          </span>
        </div>

        {/* Headline KPIs */}
        <section className="rounded-2xl border border-[#dce5e1] bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#eef3f1] pb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#126C5D]">
                LLM Cost Audit Report
              </span>
              <h1 className="mt-1 text-2xl font-bold text-[#102820] sm:text-4xl">
                {isAllEfficient
                  ? "Your current stack is already efficient"
                  : `You could save ${formatUsd(report.totalAnnualSavingsMicroDollars)} a year`}
              </h1>
            </div>
            <span className="font-mono text-xs text-[#475569]">
              Catalog {report.catalogVersion} · checked {report.checkedAt}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#eef3f1] bg-[#f8faf9] p-4">
              <span className="text-xs text-[#475569]">Current monthly spend</span>
              <p className="mt-1 font-mono text-2xl font-bold text-[#102820] sm:text-3xl">
                {formatUsd(report.totalCurrentMonthlyMicroDollars)}
              </p>
            </div>
            <div className="rounded-xl border border-[#eef3f1] bg-[#f8faf9] p-4">
              <span className="text-xs text-[#475569]">Optimized monthly spend</span>
              <p className="mt-1 font-mono text-2xl font-bold text-[#126C5D] sm:text-3xl">
                {formatUsd(report.totalOptimizedMonthlyMicroDollars)}
              </p>
            </div>
            <div className="rounded-xl border border-[#b7e2ce] bg-[#ddf4e8] p-4">
              <span className="text-xs font-medium text-[#0d4f43]">
                Estimated monthly savings
              </span>
              <p className="mt-1 font-mono text-2xl font-bold text-[#0d4f43] sm:text-3xl">
                {formatUsd(report.totalMonthlySavingsMicroDollars)}
                <span className="ml-1.5 text-sm font-medium">/mo</span>
              </p>
            </div>
          </div>

          {/* Lever chart + order explanation */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="text-base font-semibold text-[#102820] mb-3">
                Savings by optimization lever
              </h2>
              <LeverChart leverSavings={report.totalLeverSavings} />
            </div>
            <div className="rounded-xl border border-[#eef3f1] bg-[#f8faf9] p-4 text-xs text-[#475569] space-y-2.5">
              <h3 className="text-sm font-semibold text-[#102820]">
                How levers apply (no double-counting)
              </h3>
              <p>
                <strong>1. Model change (downgrade OR routing):</strong> Either switch 100% of
                traffic to a cheaper eligible model, or route only the simple share to a smaller
                model—never both.
              </p>
              <p>
                <strong>2. Prompt caching:</strong> Applied to each segment&apos;s <em>own</em>{" "}
                selected model using its real cache write/read rates and minimum token threshold.
              </p>
              <p>
                <strong>3. Batch pricing:</strong> Applied to 24h-deferrable traffic, stacking with
                caching only where the provider policy permits.
              </p>
            </div>
          </div>

          {/* Separate Hypothetical Meterline Discount */}
          <div className="mt-6 rounded-xl border border-dashed border-[#126C5D]/45 bg-[#f8faf9] p-4 text-xs text-[#102820]">
            <span className="font-semibold">
              Meterline Committed Capacity (Hypothetical, Illustrative Only):{" "}
            </span>
            A flat 20% discount off your optimized list price would save an additional{" "}
            <span className="font-mono font-semibold text-[#126C5D]">
              {formatUsd(report.hypotheticalMeterline.monthlyDiscountMicroDollars)}/mo
            </span>{" "}
            ({formatUsd(report.hypotheticalMeterline.annualAdditionalSavingsMicroDollars)}/yr),
            bringing total monthly spend to{" "}
            <span className="font-mono font-semibold">
              {formatUsd(report.hypotheticalMeterline.monthlyCostAfterMeterlineMicroDollars)}
            </span>
            . Never merged into list-price savings above.
          </div>
        </section>

        {/* Per-line breakdown */}
        <section aria-labelledby="per-line-heading" className="mt-8 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="per-line-heading" className="text-xl font-bold text-[#102820]">
              Per-workload recommendations
            </h2>
            <span className="text-xs text-[#475569]">
              Recommendations are candidates to evaluate—always test quality before switching.
            </span>
          </div>

          {report.lines.map((line) => (
            <article
              key={line.lineLabel}
              className="rounded-2xl border border-[#dce5e1] bg-white p-5 sm:p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef3f1] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-[#102820]">{line.lineLabel}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      line.confidence === "high"
                        ? "bg-[#ddf4e8] text-[#0d4f43]"
                        : line.confidence === "medium"
                          ? "bg-amber-100 text-amber-900"
                          : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    {line.confidence} confidence
                  </span>
                </div>
                <span className="font-mono text-sm font-semibold text-[#126C5D]">
                  {formatUsd(line.currentMonthlyMicroDollars)} →{" "}
                  {formatUsd(line.optimizedMonthlyMicroDollars)}/mo (save{" "}
                  {formatUsd(line.monthlySavingsMicroDollars)})
                </span>
              </div>

              <p className="mt-3 text-sm text-[#102820]">{line.reason}</p>

              {/* Top 3 model options */}
              <div className="mt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-[#475569] mb-2">
                  Top model options (candidates to evaluate, test before switching)
                </h4>
                {line.topOptions.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {line.topOptions.map((opt) => (
                      <div
                        key={opt.modelId}
                        className="rounded-xl border border-[#eef3f1] bg-[#f8faf9] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#102820]">{opt.displayName}</span>
                          <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#126C5D] border border-[#dce5e1]">
                            Tier {opt.qualityTier}
                          </span>
                        </div>
                        <p className="mt-1 font-mono font-semibold text-[#102820]">
                          {formatUsd(opt.monthlyCostMicroDollars)}/mo
                        </p>
                        <p className="mt-1 text-[#475569]">{opt.tradeOff}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#475569]">{line.topOptionsNote}</p>
                )}
                {line.topOptions.length > 0 && line.topOptionsNote && (
                  <p className="mt-2 text-xs text-[#475569]">{line.topOptionsNote}</p>
                )}
              </div>
            </article>
          ))}
        </section>

        {/* Before switching models checklist */}
        <BeforeSwitchingChecklist />

        {/* Conditional Lead Capture / Conversion Flow (shown AFTER results) */}
        <LeadCaptureCard
          reportId={report.id}
          band={band}
          isSample={isSample}
          monthlySavingsFormatted={formatUsd(report.totalMonthlySavingsMicroDollars)}
          hypotheticalMeterlineMonthlyFormatted={formatUsd(
            report.hypotheticalMeterline.monthlyDiscountMicroDollars,
          )}
        />

        {/* Assumptions & Official Pricing Sources */}
        <section
          aria-labelledby="assumptions-heading"
          className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          <div className="rounded-2xl border border-[#dce5e1] bg-white p-5">
            <h2 id="assumptions-heading" className="text-sm font-semibold text-[#102820]">
              Assumptions & Limits
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs text-[#475569] list-disc list-inside">
              {allAssumptions.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#dce5e1] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#102820]">
              Official Pricing Sources
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs text-[#475569]">
              {sourceModels.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[#102820]">{m.id}</span>
                  <a
                    href={m.pricingSource}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#126C5D] hover:underline"
                  >
                    Verified {m.checkedAt}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            {(usedModelIds.has("gemini-3.8-flash") ||
              usedModelIds.has("gemini-4-carbon") ||
              usedModelIds.has("gemini-4-neon") ||
              usedModelIds.has("gemini-4-hydrogen")) && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950 space-y-1">
                <p className="font-semibold">Time-limited provider promotions</p>
                {usedModelIds.has("gemini-3.8-flash") && (
                  <p>
                    • <span className="font-mono">gemini-3.8-flash</span> promotional pricing ends{" "}
                    <strong>Dec 31, 2026</strong>.
                  </p>
                )}
                {(usedModelIds.has("gemini-4-carbon") ||
                  usedModelIds.has("gemini-4-neon") ||
                  usedModelIds.has("gemini-4-hydrogen")) && (
                  <p>
                    • Gemini 4 implicit caching <span className="font-mono">$0</span> write fee
                    ends <strong>Jan 11, 2027</strong> (paid cache write fee starts{" "}
                    <strong>Jan 12, 2027</strong>).
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
