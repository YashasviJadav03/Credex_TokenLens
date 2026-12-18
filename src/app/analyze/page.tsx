import { Suspense } from "react";
import Link from "next/link";
import { AnalyzeClient } from "@/components/workload/analyze-client";

export const metadata = {
  title: "Analyze Your LLM Spend | TokenLens by Meterline",
  description:
    "Enter your LLM workloads to get a deterministic cost audit across model downgrades, routing, prompt caching, and batch pricing.",
};

export default function AnalyzePage() {
  const aiIntakeEnabled = process.env.AI_INTAKE_ENABLED !== "false";
  return (
    <div className="min-h-screen bg-[#f8faf9] text-[#102820]">
      <header className="border-b border-[#dce5e1] bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="font-semibold tracking-tight text-[#102820]">
            tokenlens <span className="text-xs font-normal text-[#64748B]">by Meterline</span>
          </Link>
          <span className="text-xs text-[#64748B]">Free · No API keys · No signup</span>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#102820] sm:text-3xl">
            Analyze your LLM workloads
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Add each production workload below. All savings are computed deterministically from
            verified provider pricing.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="rounded-xl border border-[#dce5e1] bg-white p-6 text-sm text-[#64748B]">
              Loading workload editor…
            </div>
          }
        >
          <AnalyzeClient aiIntakeEnabled={aiIntakeEnabled} />
        </Suspense>
      </main>
    </div>
  );
}
