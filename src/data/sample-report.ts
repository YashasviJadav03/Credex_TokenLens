import { optimizeReport } from "@/features/optimizer/engine";
import type { OptimizationReport, Workload } from "@/features/optimizer/types";

export const SAMPLE_WORKLOADS: Workload[] = [
  {
    id: "sample-1",
    name: "Support chat bot",
    providerId: "openai",
    modelId: "gpt-6.3-astra",
    monthlyRequests: 40_000,
    inputTokens: 2_500,
    outputTokens: 500,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixRatio: 0.5,
    batchEligibleRatio: 0,
    routedShare: 0.2,
  },
  {
    id: "sample-2",
    name: "Nightly ticket tagging",
    providerId: "anthropic",
    modelId: "claude-opus-5-5",
    monthlyRequests: 200_000,
    inputTokens: 1_200,
    outputTokens: 150,
    taskType: "classification_extraction",
    qualityRequirement: "cheapest",
    repeatedPrefixRatio: 0.4,
    batchEligibleRatio: 1.0,
    routedShare: 0,
  },
];

export function getSampleReport(): OptimizationReport {
  return optimizeReport(SAMPLE_WORKLOADS);
}
