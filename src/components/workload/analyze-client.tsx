"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Plus, RotateCcw, Sparkles, Upload } from "lucide-react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { SAMPLE_WORKLOADS } from "@/data/sample-report";
import { parseUsageCsv } from "@/features/intake/csv-import";
import type { ExtractedWorkload } from "@/features/intake/schema";
import { optimizeReport } from "@/features/optimizer/engine";
import type { OptimizationReport, Workload } from "@/features/optimizer/types";
import {
  WorkloadListSchema,
  type WorkloadFormValues,
} from "@/features/optimizer/workload-schema";
import { createBlankWorkload, useWorkloadStore } from "@/stores/workload-store";
import { IntakePanel, type PendingReviewLine } from "./intake-panel";
import { WorkloadLineCard } from "./workload-line-card";

const TempResultsPreview = dynamic(
  () => import("./temp-results-preview").then((m) => m.TempResultsPreview),
  {
    loading: () => (
      <div className="mt-8 rounded-2xl border border-[#dce5e1] bg-white p-6 text-xs text-[#475569]">
        Loading optimization preview…
      </div>
    ),
  },
);

interface AnalyzeClientProps {
  aiIntakeEnabled?: boolean;
}

export function AnalyzeClient({ aiIntakeEnabled = true }: AnalyzeClientProps) {
  const { workloads, hasHydrated, setWorkloads, resetWorkloads } = useWorkloadStore();
  const [report, setReport] = useState<OptimizationReport | null>(null);
  const [submittedWorkloads, setSubmittedWorkloads] = useState<Workload[] | null>(null);
  const [calcError, setCalcError] = useState<string | null>(null);
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const [csvLineCount, setCsvLineCount] = useState<number>(0);
  const [csvWarnings, setCsvWarnings] = useState<string[]>([]);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [reviewMeta, setReviewMeta] = useState<
    Record<
      string,
      {
        provenance: ExtractedWorkload["provenance"];
        notes: string[];
        confirmed: boolean;
      }
    >
  >({});

  const manualSectionRef = useRef<HTMLDivElement>(null);

  const {
    control,
    register,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<WorkloadFormValues>({
    resolver: zodResolver(WorkloadListSchema),
    defaultValues: { workloads },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "workloads",
  });

  const didSyncHydration = useRef(false);

  // Sync hydrated localStorage workloads into RHF once after mount (prevents SSR mismatch)
  useEffect(() => {
    if (hasHydrated && !didSyncHydration.current) {
      didSyncHydration.current = true;
      reset({ workloads });
    }
  }, [hasHydrated, reset, workloads]);

  const watchedWorkloads = useWatch({ control, name: "workloads" });

  // Persist valid edits back to Zustand/localStorage
  useEffect(() => {
    if (!hasHydrated || !watchedWorkloads) return;
    const parsed = WorkloadListSchema.safeParse({ workloads: watchedWorkloads });
    if (parsed.success) {
      setWorkloads(parsed.data.workloads);
    }
  }, [hasHydrated, setWorkloads, watchedWorkloads]);

  const totalMonthlyTokens = useMemo(() => {
    if (!watchedWorkloads) return 0;
    return watchedWorkloads.reduce((acc, w) => {
      const reqs = Number(w?.monthlyRequests) || 0;
      const inp = Number(w?.inputTokens) || 0;
      const out = Number(w?.outputTokens) || 0;
      return acc + reqs * (inp + out);
    }, 0);
  }, [watchedWorkloads]);

  const unconfirmedCount = useMemo(
    () => Object.values(reviewMeta).filter((m) => !m.confirmed).length,
    [reviewMeta],
  );

  const livePreviewReport = useMemo(() => {
    if (!watchedWorkloads || watchedWorkloads.length === 0) return null;
    const parsed = WorkloadListSchema.safeParse({ workloads: watchedWorkloads });
    if (!parsed.success) return null;
    try {
      return optimizeReport(parsed.data.workloads);
    } catch {
      return null;
    }
  }, [watchedWorkloads]);

  const fmtUsd = (microDollars: number) =>
    `$${(microDollars / 1_000_000).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const handleApplyExtracted = (lines: PendingReviewLine[]) => {
    const nextWorkloads = lines.map((l) => l.workload);
    const nextMeta: typeof reviewMeta = {};
    for (const l of lines) {
      const hasUnresolved = Object.values(l.provenance).some(
        (p) => p === "inferred" || p === "missing",
      );
      nextMeta[l.workload.id] = {
        provenance: l.provenance,
        notes: l.notes,
        confirmed: !hasUnresolved,
      };
    }
    setReviewMeta(nextMeta);
    setWorkloads(nextWorkloads);
    reset({ workloads: nextWorkloads });
    setReport(null);
    manualSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleConfirmAll = () => {
    setReviewMeta((prev) => {
      const next: typeof reviewMeta = {};
      for (const [id, meta] of Object.entries(prev)) {
        next[id] = { ...meta, confirmed: true };
      }
      return next;
    });
  };

  const onCalculate = handleSubmit(
    (data) => {
      if (unconfirmedCount > 0) {
        setCalcError("Please confirm all AI-inferred and missing fields before calculating.");
        return;
      }
      setCalcError(null);
      try {
        setWorkloads(data.workloads);
        setSubmittedWorkloads(data.workloads);
        const result = optimizeReport(data.workloads);
        setReport(result);
        setTimeout(() => {
          document
            .getElementById("optimization-preview-section")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
      } catch (err) {
        setCalcError(
          err instanceof Error ? err.message : "Could not calculate optimization report.",
        );
      }
    },
    (fieldErrors) => {
      const firstLineErr = fieldErrors.workloads?.find?.(Boolean);
      const firstErr = firstLineErr
        ? Object.values(firstLineErr).find(
            (e): e is { message?: string } =>
              Boolean(e && typeof e === "object" && "message" in e),
          )
        : undefined;
      const firstMsg =
        firstErr?.message ||
        fieldErrors.workloads?.message ||
        "Please fix the highlighted workload fields above before calculating.";
      setCalcError(String(firstMsg));
    },
  );

  const handleReset = () => {
    resetWorkloads();
    const fresh = useWorkloadStore.getState().workloads;
    reset({ workloads: fresh });
    setReviewMeta({});
    setReport(null);
    setCalcError(null);
    setCsvFileName(null);
    setCsvLineCount(0);
    setCsvWarnings([]);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCalcError(null);
    setCsvFileName(null);
    setCsvLineCount(0);
    setCsvWarnings([]);
    try {
      const text = await file.text();
      const parsed = parseUsageCsv(text);
      setWorkloads(parsed.workloads);
      reset({ workloads: parsed.workloads });
      setReviewMeta({});
      setReport(null);
      setCsvFileName(file.name);
      setCsvLineCount(parsed.workloads.length);
      setCsvWarnings(parsed.warnings);
    } catch (err) {
      setCalcError(
        err instanceof Error ? err.message : "Could not parse usage CSV file.",
      );
    } finally {
      e.target.value = "";
    }
  };

  if (!hasHydrated) {
    return (
      <div className="rounded-xl border border-[#dce5e1] bg-white p-6 text-sm text-[#475569]">
        Loading saved workloads…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Workspace stepper & local draft badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5e1] bg-white px-4 py-2.5 text-xs">
        <ol className="flex items-center gap-2 font-medium text-[#475569]">
          <li className="text-[#126C5D] font-semibold">1. Describe</li>
          <li aria-hidden="true">/</li>
          <li className="text-[#102820] font-semibold">2. Configure</li>
          <li aria-hidden="true">/</li>
          <li className={report ? "text-[#126C5D] font-semibold" : ""}>3. Results</li>
        </ol>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ddf4e8] px-2.5 py-0.5 text-[11px] font-medium text-[#0d4f43]">
          Draft saved locally
        </span>
      </div>

      <form onSubmit={onCalculate} noValidate className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8 space-y-5">
      {aiIntakeEnabled && (
        <IntakePanel
          onApplyExtracted={handleApplyExtracted}
          onFallbackToManual={() =>
            manualSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
        />
      )}

      {unconfirmedCount > 0 && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950"
        >
          <span>
            <strong>Review required:</strong> {unconfirmedCount} AI-extracted workload line
            {unconfirmedCount === 1 ? " has" : "s have"} inferred or missing fields. Review the
            values below and confirm before calculating.
          </span>
          <button
            type="button"
            onClick={handleConfirmAll}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#126C5D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0e574b]"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Confirm all reviewed fields
          </button>
        </div>
      )}

      <div ref={manualSectionRef} className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5e1] bg-white px-4 py-3">
            <div>
              <span className="text-xs uppercase tracking-wide text-[#475569]">
                Total monthly token volume ({fields.length} line{fields.length === 1 ? "" : "s"})
              </span>
              <p className="font-mono text-base font-semibold text-[#102820]">
                {totalMonthlyTokens.toLocaleString("en-US")} tokens / month
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={csvInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvUpload}
                className="hidden"
                aria-label="Import OpenAI or Anthropic usage CSV"
              />
              <button
                type="button"
                onClick={() => csvInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-xs font-medium text-[#102820] hover:bg-[#eef3f1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
              >
                <Upload className="h-3.5 w-3.5 text-[#126C5D]" aria-hidden="true" />
                Import CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkloads(SAMPLE_WORKLOADS);
                  reset({ workloads: SAMPLE_WORKLOADS });
                  setReviewMeta({});
                  setReport(null);
                  setCsvFileName(null);
                  setCsvLineCount(0);
                  setCsvWarnings([]);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-xs font-medium text-[#102820] hover:bg-[#eef3f1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#126C5D]" aria-hidden="true" />
                Load sample
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-xs font-medium text-[#475569] hover:text-[#102820] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
              <button
                type="button"
                disabled={fields.length >= 10}
                onClick={() => append(createBlankWorkload(fields.length + 1))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#126C5D] bg-white px-3 py-2 text-xs font-medium text-[#126C5D] hover:bg-[#ddf4e8] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add workload line
              </button>
            </div>
          </div>

          {csvFileName && (
            <div
              role="status"
              className="rounded-xl border border-[#b7e2ce] bg-[#ddf4e8] px-4 py-2.5 text-xs font-medium text-[#0d4f43]"
            >
              Imported <span className="font-mono font-semibold">{csvFileName}</span> (
              {csvLineCount} workload line{csvLineCount === 1 ? "" : "s"}).
            </div>
          )}

          {csvWarnings.length > 0 && (
            <ul className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-950 list-disc list-inside space-y-1">
              {csvWarnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          )}

          <div className="space-y-4">
            {fields.map((field, index) => {
              const meta = reviewMeta[field.id] ?? reviewMeta[watchedWorkloads?.[index]?.id ?? ""];
              return (
                <div key={field.id} className="space-y-2">
                  {meta && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#dce5e1] bg-white px-3.5 py-2 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-[#102820]">AI extraction provenance:</span>
                        {(
                          Object.entries(meta.provenance) as Array<[string, string]>
                        ).map(([k, v]) => (
                          <span
                            key={k}
                            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                              v === "explicit"
                                ? "bg-[#ddf4e8] text-[#0d4f43]"
                                : v === "inferred"
                                  ? "bg-amber-100 text-amber-900"
                                  : "bg-red-100 text-red-900"
                            }`}
                          >
                            {k}: {v}
                          </span>
                        ))}
                      </div>
                      {!meta.confirmed && (
                        <button
                          type="button"
                          onClick={() =>
                            setReviewMeta((prev) => ({
                              ...prev,
                              [watchedWorkloads?.[index]?.id ?? field.id]: {
                                ...meta,
                                confirmed: true,
                              },
                            }))
                          }
                          className="rounded-md bg-[#126C5D] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0e574b]"
                        >
                          Confirm line
                        </button>
                      )}
                    </div>
                  )}
                  {meta && meta.notes.length > 0 && (
                    <ul className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs text-amber-900 list-disc list-inside">
                      {meta.notes.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  )}
                  <WorkloadLineCard
                    index={index}
                    canRemove={fields.length > 1}
                    onRemove={() => remove(index)}
                    onDuplicate={
                      fields.length < 10 && watchedWorkloads?.[index]
                        ? () =>
                            append({
                              ...watchedWorkloads[index],
                              id: `w-${Date.now()}-${fields.length + 1}`,
                              name: `${watchedWorkloads[index].name} (copy)`,
                            })
                        : undefined
                    }
                    control={control}
                    register={register}
                    setValue={setValue}
                    errors={errors.workloads?.[index]}
                  />
                </div>
              );
            })}
          </div>

          {calcError && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              {calcError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 lg:hidden">
            <p className="text-xs text-[#475569]">
              {unconfirmedCount > 0
                ? "Confirm inferred and missing fields above to enable Calculate."
                : "Deterministic calculation using verified catalog prices."}
            </p>
            <button
              type="submit"
              disabled={unconfirmedCount > 0}
              className="w-full sm:w-auto rounded-xl bg-[#126C5D] px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-[#0e574b] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D] focus-visible:ring-offset-2"
            >
              Calculate savings
            </button>
          </div>
        </div>
      </div>

        {/* Sticky Cost Overview (35% desktop) */}
        <aside
          aria-label="Live cost overview"
          className="lg:col-span-4 lg:sticky lg:top-6 rounded-2xl border border-[#1d4235] bg-[#102820] p-5 text-white shadow-sm space-y-4"
        >
          <div className="border-b border-white/10 pb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#BDF887]">
              Cost Overview
            </span>
            <p className="mt-0.5 text-xs text-white/75">
              Updates live from your configured workloads
            </p>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <span className="block text-[11px] text-white/70">Monthly tokens</span>
              <span className="mt-0.5 block font-mono text-lg font-semibold text-white">
                {totalMonthlyTokens.toLocaleString("en-US")}
              </span>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <span className="block text-[11px] text-white/70">Current monthly spend</span>
              <span className="mt-0.5 block font-mono text-lg font-semibold text-white">
                {livePreviewReport
                  ? fmtUsd(livePreviewReport.totalCurrentMonthlyMicroDollars)
                  : "—"}
              </span>
            </div>

            <div className="rounded-xl border border-[#BDF887]/35 bg-[#126C5D]/40 p-3">
              <span className="block text-[11px] text-[#BDF887]">
                Estimated monthly savings
              </span>
              <span className="mt-0.5 block font-mono text-2xl font-bold text-[#BDF887]">
                {livePreviewReport
                  ? fmtUsd(livePreviewReport.totalMonthlySavingsMicroDollars)
                  : "—"}
              </span>
              {livePreviewReport && (
                <span className="block text-[11px] text-[#BDF887]/80 font-mono">
                  {fmtUsd(livePreviewReport.totalAnnualSavingsMicroDollars)} / year
                </span>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={unconfirmedCount > 0}
            className="hidden lg:inline-flex w-full items-center justify-center rounded-xl bg-[#126C5D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0e574b] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDF887]"
          >
            Calculate savings
          </button>

          <p className="text-[11px] text-white/65">
            {unconfirmedCount > 0
              ? "Confirm all AI-extracted fields to generate the full audit."
              : "Deterministic micro-dollar calculation. Your draft persists in localStorage."}
          </p>
        </aside>
      </form>

      {report && (
        <div id="optimization-preview-section">
          <TempResultsPreview
            report={report}
            workloads={submittedWorkloads ?? workloads}
          />
        </div>
      )}
    </div>
  );
}
