"use client";

import { useState } from "react";
import {
  Bot,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  FileText,
  HelpCircle,
  MessageSquare,
  Search,
  SlidersHorizontal,
  Tag,
  Trash2,
} from "lucide-react";
import type { Control, FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { useWatch } from "react-hook-form";
import { MODEL_CATALOG } from "@/data/catalog";
import { PROVIDER_POLICIES, type ProviderId } from "@/data/provider-policies";
import {
  getDefaultRoutedShare,
  type WorkloadFormValues,
} from "@/features/optimizer/workload-schema";

interface WorkloadLineCardProps {
  index: number;
  canRemove: boolean;
  onRemove: () => void;
  onDuplicate?: () => void;
  control: Control<WorkloadFormValues>;
  register: UseFormRegister<WorkloadFormValues>;
  setValue: UseFormSetValue<WorkloadFormValues>;
  errors?: FieldErrors<WorkloadFormValues["workloads"][number]>;
}

const PROVIDERS = Object.values(PROVIDER_POLICIES);

const TASK_OPTIONS = [
  { value: "chat", label: "Chat / Support" },
  { value: "classification_extraction", label: "Classification / Extraction" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code_generation", label: "Code Generation" },
  { value: "rag_qa", label: "RAG / Q&A" },
  { value: "agentic", label: "Agentic / Multi-step" },
] as const;

const QUALITY_OPTIONS = [
  { value: "frontier", label: "Must stay frontier" },
  { value: "good_enough", label: "Good enough is fine" },
  { value: "cheapest", label: "Cheapest that works" },
] as const;

const ROUTING_PRESETS = [
  { value: 0, label: "0%" },
  { value: 0.2, label: "20%" },
  { value: 0.4, label: "40%" },
] as const;

function TaskIcon({ taskType }: { taskType?: string }) {
  switch (taskType) {
    case "classification_extraction":
      return <Tag className="h-4 w-4 text-[#126C5D]" aria-hidden="true" />;
    case "summarisation":
      return <FileText className="h-4 w-4 text-[#126C5D]" aria-hidden="true" />;
    case "code_generation":
      return <Code2 className="h-4 w-4 text-[#126C5D]" aria-hidden="true" />;
    case "rag_qa":
      return <Search className="h-4 w-4 text-[#126C5D]" aria-hidden="true" />;
    case "agentic":
      return <Bot className="h-4 w-4 text-[#126C5D]" aria-hidden="true" />;
    default:
      return <MessageSquare className="h-4 w-4 text-[#126C5D]" aria-hidden="true" />;
  }
}

export function WorkloadLineCard({
  index,
  canRemove,
  onRemove,
  onDuplicate,
  control,
  register,
  setValue,
  errors,
}: WorkloadLineCardProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(true);
  const line = useWatch({ control, name: `workloads.${index}` });
  const providerModels = MODEL_CATALOG.models.filter(
    (m) => m.provider === (line?.providerId ?? "openai"),
  );

  const monthlyRequests = Number(line?.monthlyRequests) || 0;
  const inputTokens = Number(line?.inputTokens) || 0;
  const outputTokens = Number(line?.outputTokens) || 0;
  const repeatedRatio = Math.min(1, Math.max(0, Number(line?.repeatedPrefixRatio) || 0));
  const totalReqTokens = Math.max(1, inputTokens + outputTokens);
  const cachedInputPct = Math.round(((inputTokens * repeatedRatio) / totalReqTokens) * 100);
  const freshInputPct = Math.max(
    0,
    Math.round(((inputTokens * (1 - repeatedRatio)) / totalReqTokens) * 100),
  );
  const outputPct = Math.max(0, 100 - cachedInputPct - freshInputPct);
  const liveMonthlyTokens = monthlyRequests * (inputTokens + outputTokens);

  const handleProviderChange = (nextProvider: ProviderId) => {
    setValue(`workloads.${index}.providerId`, nextProvider, { shouldValidate: true });
    const firstActive =
      MODEL_CATALOG.models.find((m) => m.provider === nextProvider && !m.deprecated) ??
      MODEL_CATALOG.models.find((m) => m.provider === nextProvider);
    if (firstActive) {
      setValue(`workloads.${index}.modelId`, firstActive.id, { shouldValidate: true });
    }
  };

  const handleTaskOrQualityChange = (
    nextTask: WorkloadFormValues["workloads"][number]["taskType"],
    nextQuality: WorkloadFormValues["workloads"][number]["qualityRequirement"],
  ) => {
    const nextDefault = getDefaultRoutedShare(nextTask, nextQuality);
    setValue(`workloads.${index}.routedShare`, nextDefault, { shouldValidate: true });
  };

  return (
    <section
      aria-label={`Workload line ${index + 1}`}
      className="rounded-2xl border border-[#dce5e1] bg-white p-4 sm:p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef3f1] pb-3">
        <div className="flex items-start gap-2.5 flex-1 min-w-[200px]">
          <div className="mt-6 rounded-lg bg-[#ddf4e8] p-2 shrink-0">
            <TaskIcon taskType={line?.taskType} />
          </div>
          <div className="flex-1">
            <label
              htmlFor={`workloads.${index}.name`}
              className="block text-xs font-medium uppercase tracking-wide text-[#475569] mb-1"
            >
              Workload #{index + 1} Label
            </label>
            <input
              id={`workloads.${index}.name`}
              type="text"
              {...register(`workloads.${index}.name`)}
              aria-invalid={Boolean(errors?.name)}
              className="w-full rounded-lg border border-[#dce5e1] bg-[#f7f8f3] px-3 py-2 text-sm font-medium text-[#102820] focus:border-[#126C5D] focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
              placeholder="e.g. Support chat bot"
            />
            {errors?.name && (
              <p role="alert" className="mt-1 text-xs text-red-700">
                {errors.name.message}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="text-right mr-1">
            <span className="block text-[11px] uppercase tracking-wide text-[#475569]">
              Est. monthly volume
            </span>
            <span className="font-mono text-sm font-semibold text-[#102820]">
              {liveMonthlyTokens.toLocaleString("en-US")} tokens
            </span>
          </div>
          {onDuplicate && (
            <button
              type="button"
              onClick={onDuplicate}
              aria-label={`Duplicate workload ${index + 1}`}
              className="inline-flex items-center gap-1 rounded-lg border border-[#dce5e1] px-2.5 py-2 text-xs font-medium text-[#475569] hover:bg-[#eef3f1] hover:text-[#102820] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Duplicate</span>
            </button>
          )}
          {canRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove workload ${index + 1}`}
              className="inline-flex items-center gap-1 rounded-lg border border-[#dce5e1] px-2.5 py-2 text-xs font-medium text-[#64748B] hover:border-red-300 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Remove</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? `Expand workload ${index + 1}` : `Collapse workload ${index + 1}`}
            className="inline-flex items-center rounded-lg border border-[#dce5e1] p-2 text-[#475569] hover:bg-[#eef3f1] hover:text-[#102820] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
          >
            {collapsed ? (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {collapsed && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
          <span>
            <strong className="text-[#102820]">{line?.modelId}</strong> ·{" "}
            {monthlyRequests.toLocaleString("en-US")} req/mo · {inputTokens} in / {outputTokens}{" "}
            out
          </span>
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="font-medium text-[#126C5D] hover:underline"
          >
            Edit fields
          </button>
        </div>
      )}

      <div className={collapsed ? "hidden" : "mt-4"}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor={`workloads.${index}.providerId`}
            className="block text-xs font-medium text-[#102820] mb-1"
          >
            Current Provider
          </label>
          <select
            id={`workloads.${index}.providerId`}
            {...register(`workloads.${index}.providerId`, {
              onChange: (e) => handleProviderChange(e.target.value as ProviderId),
            })}
            className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-sm text-[#102820] focus:border-[#126C5D] focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
          >
            {PROVIDERS.map((p) => (
              <option key={p.providerId} value={p.providerId}>
                {p.displayName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`workloads.${index}.modelId`}
            className="block text-xs font-medium text-[#102820] mb-1"
          >
            Current Model
          </label>
          <select
            id={`workloads.${index}.modelId`}
            {...register(`workloads.${index}.modelId`)}
            aria-invalid={Boolean(errors?.modelId)}
            className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-sm text-[#102820] focus:border-[#126C5D] focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
          >
            {providerModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.displayName}
              </option>
            ))}
          </select>
          {errors?.modelId && (
            <p role="alert" className="mt-1 text-xs text-red-700">
              {errors.modelId.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`workloads.${index}.taskType`}
            className="block text-xs font-medium text-[#102820] mb-1"
          >
            Task Type
          </label>
          <select
            id={`workloads.${index}.taskType`}
            {...register(`workloads.${index}.taskType`, {
              onChange: (e) =>
                handleTaskOrQualityChange(
                  e.target.value as WorkloadFormValues["workloads"][number]["taskType"],
                  line?.qualityRequirement ?? "good_enough",
                ),
            })}
            className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-sm text-[#102820] focus:border-[#126C5D] focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
          >
            {TASK_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`workloads.${index}.qualityRequirement`}
            className="block text-xs font-medium text-[#102820] mb-1"
          >
            Quality Requirement
          </label>
          <select
            id={`workloads.${index}.qualityRequirement`}
            {...register(`workloads.${index}.qualityRequirement`, {
              onChange: (e) =>
                handleTaskOrQualityChange(
                  line?.taskType ?? "chat",
                  e.target.value as WorkloadFormValues["workloads"][number]["qualityRequirement"],
                ),
            })}
            className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-sm text-[#102820] focus:border-[#126C5D] focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
          >
            {QUALITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor={`workloads.${index}.monthlyRequests`}
            className="block text-xs font-medium text-[#102820] mb-1"
          >
            Requests / Month
          </label>
          <input
            id={`workloads.${index}.monthlyRequests`}
            type="number"
            min={0}
            step={100}
            {...register(`workloads.${index}.monthlyRequests`, { valueAsNumber: true })}
            aria-invalid={Boolean(errors?.monthlyRequests)}
            className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 font-mono text-sm text-[#102820] focus:border-[#126C5D] focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
          />
          {errors?.monthlyRequests && (
            <p role="alert" className="mt-1 text-xs text-red-700">
              {errors.monthlyRequests.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`workloads.${index}.inputTokens`}
            className="block text-xs font-medium text-[#102820] mb-1"
          >
            Avg Input Tokens / Request
          </label>
          <input
            id={`workloads.${index}.inputTokens`}
            type="number"
            min={1}
            step={50}
            {...register(`workloads.${index}.inputTokens`, { valueAsNumber: true })}
            aria-invalid={Boolean(errors?.inputTokens)}
            className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 font-mono text-sm text-[#102820] focus:border-[#126C5D] focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
          />
          {errors?.inputTokens && (
            <p role="alert" className="mt-1 text-xs text-red-700">
              {errors.inputTokens.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`workloads.${index}.outputTokens`}
            className="block text-xs font-medium text-[#102820] mb-1"
          >
            Avg Output Tokens / Request
          </label>
          <input
            id={`workloads.${index}.outputTokens`}
            type="number"
            min={0}
            step={50}
            {...register(`workloads.${index}.outputTokens`, { valueAsNumber: true })}
            aria-invalid={Boolean(errors?.outputTokens)}
            className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 font-mono text-sm text-[#102820] focus:border-[#126C5D] focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
          />
          {errors?.outputTokens && (
            <p role="alert" className="mt-1 text-xs text-red-700">
              {errors.outputTokens.message}
            </p>
          )}
        </div>
      </div>

      <details className="mt-3 rounded-lg border border-[#eef3f1] bg-[#f8faf9] px-3.5 py-2.5 text-xs text-[#475569]">
        <summary className="cursor-pointer font-medium text-[#102820] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D] rounded">
          Where do I find these numbers?
        </summary>
        <ul className="mt-2 space-y-1.5 list-disc list-inside">
          <li>
            <strong>Input vs. output tokens:</strong> Input tokens are everything you send in a
            request (system prompt, conversation history, retrieved docs, user message). Output
            tokens are the model&apos;s generated reply.
          </li>
          <li>
            <strong>Where to look:</strong> Check your provider&apos;s usage dashboard (OpenAI Usage,
            Anthropic Console, Google AI Studio) or the <code className="font-mono">usage</code>{" "}
            object returned in API responses (<code className="font-mono">prompt_tokens</code> /{" "}
            <code className="font-mono">completion_tokens</code>).
          </li>
          <li>
            <strong>How to estimate:</strong> Divide total monthly input (or output) tokens by your
            monthly request count, or use ~1 token per 4 English characters. Approximate values are
            fine for an initial cost audit.
          </li>
        </ul>
      </details>

      {/* Automatic token distribution bar */}
      <div className="mt-4 rounded-xl border border-[#eef3f1] bg-[#f7f8f3] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569] mb-1.5">
          <span className="font-medium text-[#102820]">Per-request token distribution</span>
          <span className="font-mono">
            Fresh input {freshInputPct}% · Repeated prefix {cachedInputPct}% · Output {outputPct}%
          </span>
        </div>
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#dce5e1]">
          <div
            className="bg-[#102820] transition-all"
            style={{ width: `${freshInputPct}%` }}
            title={`Fresh input ${freshInputPct}%`}
          />
          <div
            className="bg-[#126C5D] transition-all"
            style={{ width: `${cachedInputPct}%` }}
            title={`Repeated prefix ${cachedInputPct}%`}
          />
          <div
            className="bg-[#68BFA9] transition-all"
            style={{ width: `${outputPct}%` }}
            title={`Output ${outputPct}%`}
          />
        </div>
      </div>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          aria-expanded={showAdvanced}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#126C5D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D] rounded"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          {showAdvanced
            ? "Hide caching, batch & routing settings"
            : "Show caching, batch & routing settings"}
        </button>
      </div>

      <div className={showAdvanced ? "mt-3 space-y-4" : "hidden"}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[#eef3f1] bg-[#f8faf9] p-3">
          <div className="flex items-center justify-between gap-2 mb-1">
            <label
              htmlFor={`workloads.${index}.repeatedPrefixRatio`}
              className="text-xs font-medium text-[#102820]"
            >
              Repeated prefix ratio (0 to 1)
            </label>
            <span className="font-mono text-xs font-semibold text-[#126C5D]">
              {Math.round((Number(line?.repeatedPrefixRatio) || 0) * 100)}%
            </span>
          </div>
          <input
            id={`workloads.${index}.repeatedPrefixRatio`}
            type="range"
            min={0}
            max={1}
            step={0.05}
            aria-valuetext={`${Math.round((Number(line?.repeatedPrefixRatio) || 0) * 100)}%`}
            {...register(`workloads.${index}.repeatedPrefixRatio`, { valueAsNumber: true })}
            className="w-full accent-[#126C5D]"
          />
          <p className="mt-1 flex items-start gap-1.5 text-xs text-[#475569]">
            <HelpCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Share of input tokens that stay identical across requests (system prompt, few-shot
              examples, shared docs) — used for prompt caching math.
            </span>
          </p>
        </div>

        <div className="rounded-lg border border-[#eef3f1] bg-[#f8faf9] p-3">
          <div className="flex items-center justify-between gap-2 mb-1">
            <label
              htmlFor={`workloads.${index}.batchEligibleRatio`}
              className="text-xs font-medium text-[#102820]"
            >
              Can wait 24 hours ratio (0 to 1)
            </label>
            <span className="font-mono text-xs font-semibold text-[#126C5D]">
              {Math.round((Number(line?.batchEligibleRatio) || 0) * 100)}%
            </span>
          </div>
          <input
            id={`workloads.${index}.batchEligibleRatio`}
            type="range"
            min={0}
            max={1}
            step={0.05}
            aria-valuetext={`${Math.round((Number(line?.batchEligibleRatio) || 0) * 100)}%`}
            {...register(`workloads.${index}.batchEligibleRatio`, { valueAsNumber: true })}
            className="w-full accent-[#126C5D]"
          />
          <p className="mt-1 flex items-start gap-1.5 text-xs text-[#475569]">
            <HelpCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Share of requests that are non-real-time (nightly tagging, bulk summaries, evals)
              and can wait up to 24 hours for batch pricing.
            </span>
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-[#eef3f1] bg-[#f8faf9] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-medium text-[#102820]">
              Share of easy requests sent to a small model
            </span>
            <span className="ml-2 inline-block rounded-full bg-[#ddf4e8] px-2 py-0.5 text-[11px] font-medium text-[#0d4f43]">
              our assumption, not measured
            </span>
          </div>
          <div className="flex items-center gap-1.5" role="group" aria-label="Routing share presets">
            {ROUTING_PRESETS.map((preset) => {
              const active = Math.abs((Number(line?.routedShare) || 0) - preset.value) < 0.001;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() =>
                    setValue(`workloads.${index}.routedShare`, preset.value, {
                      shouldValidate: true,
                    })
                  }
                  aria-pressed={active}
                  className={`rounded-md px-3 py-1 font-mono text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D] ${
                    active
                      ? "bg-[#126C5D] text-white"
                      : "border border-[#dce5e1] bg-white text-[#102820] hover:bg-[#eef3f1]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
        <p className="mt-1.5 text-xs text-[#475569]">
          Defaults to 20% for chat and RAG (0% otherwise and for frontier lines). Simple prompts
          route to a smaller eligible model while complex ones stay on your current model.
        </p>
      </div>
      </div>
      </div>
    </section>
  );
}
