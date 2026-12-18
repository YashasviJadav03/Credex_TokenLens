"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Plus, RotateCcw } from "lucide-react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import type { ExtractedWorkload } from "@/features/intake/schema";
import { optimizeReport } from "@/features/optimizer/engine";
import type { OptimizationReport } from "@/features/optimizer/types";
import {
  WorkloadListSchema,
  type WorkloadFormValues,
} from "@/features/optimizer/workload-schema";
import { createBlankWorkload, useWorkloadStore } from "@/stores/workload-store";
import { IntakePanel, type PendingReviewLine } from "./intake-panel";
import { TempResultsPreview } from "./temp-results-preview";
import { WorkloadLineCard } from "./workload-line-card";

interface AnalyzeClientProps {
  aiIntakeEnabled?: boolean;
}

export function AnalyzeClient({ aiIntakeEnabled = true }: AnalyzeClientProps) {
  const { workloads, hasHydrated, setWorkloads, resetWorkloads } = useWorkloadStore();
  const [report, setReport] = useState<OptimizationReport | null>(null);
  const [calcError, setCalcError] = useState<string | null>(null);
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

  const onCalculate = handleSubmit((data) => {
    if (unconfirmedCount > 0) {
      setCalcError("Please confirm all AI-inferred and missing fields before calculating.");
      return;
    }
    setCalcError(null);
    try {
      setWorkloads(data.workloads);
      const result = optimizeReport(data.workloads);
      setReport(result);
    } catch (err) {
      setCalcError(
        err instanceof Error ? err.message : "Could not calculate optimization report.",
      );
    }
  });

  const handleReset = () => {
    resetWorkloads();
    const fresh = useWorkloadStore.getState().workloads;
    reset({ workloads: fresh });
    setReviewMeta({});
    setReport(null);
    setCalcError(null);
  };

  if (!hasHydrated) {
    return (
      <div className="rounded-xl border border-[#dce5e1] bg-white p-6 text-sm text-[#475569]">
        Loading saved workloads…
      </div>
    );
  }

  return (
    <div>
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
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950"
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

      <div ref={manualSectionRef}>
        <form onSubmit={onCalculate} noValidate className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5e1] bg-white px-4 py-3">
            <div>
              <span className="text-xs uppercase tracking-wide text-[#475569]">
                Total monthly token volume ({fields.length} line{fields.length === 1 ? "" : "s"})
              </span>
              <p className="font-mono text-base font-semibold text-[#102820]">
                {totalMonthlyTokens.toLocaleString("en-US")} tokens / month
              </p>
            </div>
            <div className="flex items-center gap-2">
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

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-xs text-[#475569]">
              {unconfirmedCount > 0
                ? "Confirm inferred and missing fields above to enable Calculate."
                : "Deterministic calculation using verified catalog prices. Your inputs persist locally in your browser."}
            </p>
            <button
              type="submit"
              disabled={unconfirmedCount > 0}
              className="w-full sm:w-auto rounded-xl bg-[#126C5D] px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-[#0e574b] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D] focus-visible:ring-offset-2"
            >
              Calculate savings
            </button>
          </div>
        </form>
      </div>

      {report && <TempResultsPreview report={report} workloads={workloads} />}
    </div>
  );
}
