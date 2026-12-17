"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, RotateCcw } from "lucide-react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { optimizeReport } from "@/features/optimizer/engine";
import type { OptimizationReport } from "@/features/optimizer/types";
import {
  WorkloadListSchema,
  type WorkloadFormValues,
} from "@/features/optimizer/workload-schema";
import { createBlankWorkload, useWorkloadStore } from "@/stores/workload-store";
import { TempResultsPreview } from "./temp-results-preview";
import { WorkloadLineCard } from "./workload-line-card";

export function AnalyzeClient() {
  const { workloads, hasHydrated, setWorkloads, resetWorkloads } = useWorkloadStore();
  const [report, setReport] = useState<OptimizationReport | null>(null);
  const [calcError, setCalcError] = useState<string | null>(null);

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

  const onCalculate = handleSubmit((data) => {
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
    setReport(null);
    setCalcError(null);
  };

  if (!hasHydrated) {
    return (
      <div className="rounded-xl border border-[#dce5e1] bg-white p-6 text-sm text-[#64748B]">
        Loading saved workloads…
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={onCalculate} noValidate className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5e1] bg-white px-4 py-3">
          <div>
            <span className="text-xs uppercase tracking-wide text-[#64748B]">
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-xs font-medium text-[#64748B] hover:text-[#102820] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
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
          {fields.map((field, index) => (
            <WorkloadLineCard
              key={field.id}
              index={index}
              canRemove={fields.length > 1}
              onRemove={() => remove(index)}
              control={control}
              register={register}
              setValue={setValue}
              errors={errors.workloads?.[index]}
            />
          ))}
        </div>

        {calcError && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {calcError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-xs text-[#64748B]">
            Deterministic calculation using verified catalog prices. Your inputs persist locally in
            your browser.
          </p>
          <button
            type="submit"
            className="w-full sm:w-auto rounded-xl bg-[#126C5D] px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-[#0e574b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D] focus-visible:ring-offset-2"
          >
            Calculate savings
          </button>
        </div>
      </form>

      {report && <TempResultsPreview report={report} />}
    </div>
  );
}
