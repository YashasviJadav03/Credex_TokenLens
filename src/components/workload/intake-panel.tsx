"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { MODEL_CATALOG } from "@/data/catalog";
import type { ExtractedWorkload } from "@/features/intake/schema";
import { MAX_INTAKE_CHARS } from "@/features/intake/schema";
import type { Workload } from "@/features/optimizer/types";
import { getDefaultRoutedShare } from "@/features/optimizer/workload-schema";

const EXAMPLE_CHIPS = [
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.",
  "Code review assistant on claude-opus-5-5 handling 15,000 PRs/month (~4,000 input tokens, 800 output tokens) with shared repo rules in the system prompt.",
  "Internal RAG Q&A bot on gemini-4-carbon answering 120k queries/month, ~3k context tokens and 300 output tokens, plus a weekly batch report of 10k summaries.",
];

export interface PendingReviewLine {
  workload: Workload;
  provenance: ExtractedWorkload["provenance"];
  notes: string[];
  inferredConfirmed: boolean;
}

interface IntakePanelProps {
  onApplyExtracted: (lines: PendingReviewLine[]) => void;
  onFallbackToManual: () => void;
}

export function IntakePanel({
  onApplyExtracted,
  onFallbackToManual,
}: IntakePanelProps) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleExtract = async () => {
    setErrorMsg(null);
    if (description.trim().length < 10) {
      setErrorMsg("Please enter at least 10 characters describing your LLM workloads.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      const data = (await res.json()) as
        | { success: true; data: { workloads: ExtractedWorkload[] } }
        | { success: false; error?: { code?: string; message?: string }; originalText?: string };

      if (!res.ok || !data.success) {
        if ("originalText" in data && data.originalText) {
          setDescription(data.originalText);
        }
        setErrorMsg(
          ("error" in data && data.error?.message) ||
            "Could not extract workloads automatically. Your text is preserved—use the manual form below.",
        );
        onFallbackToManual();
        return;
      }

      const mapped: PendingReviewLine[] = data.data.workloads.map((item, idx) => {
        const providerId = item.providerId ?? "openai";
        const providerFirstModel =
          MODEL_CATALOG.models.find((m) => m.provider === providerId && !m.deprecated)?.id ??
          "gpt-6.3-astra";
        const taskType = item.taskType ?? "chat";
        const qualityRequirement = item.qualityRequirement ?? "good_enough";

        const hasInferred = Object.values(item.provenance).some((p) => p === "inferred");

        return {
          workload: {
            id: `ai-${Date.now()}-${idx + 1}`,
            name: item.name,
            providerId,
            modelId: item.modelId ?? providerFirstModel,
            monthlyRequests: item.monthlyRequests ?? 10_000,
            inputTokens: item.inputTokens ?? 1_000,
            outputTokens: item.outputTokens ?? 300,
            taskType,
            qualityRequirement,
            repeatedPrefixRatio: item.repeatedPrefixRatio ?? 0,
            batchEligibleRatio: item.batchEligibleRatio ?? 0,
            routedShare: getDefaultRoutedShare(taskType, qualityRequirement),
          },
          provenance: item.provenance,
          notes: item.notes,
          inferredConfirmed: !hasInferred,
        };
      });

      onApplyExtracted(mapped);
    } catch {
      setErrorMsg(
        "Network error reaching AI intake. Your text is preserved—please fill in the manual form below.",
      );
      onFallbackToManual();
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      aria-label="Plain-English AI workload intake"
      className="mb-6 rounded-2xl border border-[#b7e2ce] bg-white p-5 sm:p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex rounded-lg bg-[#ddf4e8] p-1.5 text-[#126C5D]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold text-[#102820]">
            Describe your workload in plain English
          </h2>
        </div>
        <span className="font-mono text-xs text-[#475569]">
          {description.length} / {MAX_INTAKE_CHARS}
        </span>
      </div>

      <p className="mt-1.5 text-xs text-[#475569]">
        Paste a quick summary and we&apos;ll extract structured lines for you to review and confirm
        before calculating.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {EXAMPLE_CHIPS.map((chip, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setDescription(chip);
              setErrorMsg(null);
            }}
            className="rounded-full border border-[#dce5e1] bg-[#f8faf9] px-3 py-1 text-left text-xs text-[#102820] hover:border-[#126C5D] hover:bg-[#ddf4e8]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
          >
            Example {idx + 1}: {chip.slice(0, 56)}…
          </button>
        ))}
      </div>

      <div className="mt-3">
        <label htmlFor="plain-english-intake" className="sr-only">
          Plain-English workload description
        </label>
        <textarea
          id="plain-english-intake"
          rows={4}
          maxLength={MAX_INTAKE_CHARS}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder='e.g. "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."'
          className="w-full rounded-xl border border-[#dce5e1] bg-[#f8faf9] p-3 text-sm text-[#102820] placeholder:text-[#64748B] focus:border-[#126C5D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
        />
        <p className="mt-2 flex items-start gap-1.5 text-xs text-[#475569]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#126C5D] mt-0.5" aria-hidden="true" />
          <span>
            You only need to share approximate usage details. Please do not include API keys,
            customer conversations, confidential system prompts or other sensitive information.
          </span>
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs text-[#475569]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#126C5D]" aria-hidden="true" />
          AI only extracts fields — all pricing math is deterministic.
        </span>
        <button
          type="button"
          disabled={loading}
          onClick={handleExtract}
          className="inline-flex items-center gap-2 rounded-xl bg-[#126C5D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0e574b] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D] focus-visible:ring-offset-2"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Extracting workloads…
            </>
          ) : (
            "Extract workloads with AI"
          )}
        </button>
      </div>
    </section>
  );
}
