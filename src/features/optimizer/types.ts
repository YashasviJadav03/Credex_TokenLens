import type { CatalogModel, QualityTier, TaskType } from "@/data/catalog";
import type { ProviderId, ProviderPolicy } from "@/data/provider-policies";

export type QualityRequirement = "frontier" | "good_enough" | "cheapest";

export type BillingMode = "standard" | "cached" | "batch" | "cached_batch";

export interface Workload {
  id: string;
  name: string;
  providerId: ProviderId;
  modelId: string;
  monthlyRequests: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixRatio: number; // 0..1
  batchEligibleRatio: number; // 0..1
  routedShare: number; // 0..1, default 0
}

export interface TrafficSegment {
  modelId: string;
  share: number; // 0..1
  billingMode: BillingMode;
  requests: number;
}

export interface LeverSavings {
  downgrade: number; // micro-dollars
  routing: number; // micro-dollars
  caching: number; // micro-dollars
  batch: number; // micro-dollars
}

export type ConfidenceLevel = "high" | "medium" | "low";

export type RecommendedStrategy =
  | "already_efficient"
  | "downgrade"
  | "routing"
  | "lever_only";

export interface ModelOptionSummary {
  modelId: string;
  displayName: string;
  provider: ProviderId;
  monthlyCostMicroDollars: number;
  qualityTier: QualityTier;
  basis: "benchmark" | "judgment";
  tradeOff: string;
}

export interface LineOptimizationResult {
  workloadId: string;
  workloadName: string;
  taskType: TaskType;
  currentModelId: string;
  currentProvider: ProviderId;
  currentMonthlyMicroDollars: number;
  optimizedMonthlyMicroDollars: number;
  monthlySavingsMicroDollars: number;
  annualSavingsMicroDollars: number;
  recommendedStrategy: RecommendedStrategy;
  recommendedModelId: string;
  recommendedProvider: ProviderId;
  reason: string;
  confidence: ConfidenceLevel;
  leverSavings: LeverSavings;
  topOptions: ModelOptionSummary[];
  topOptionsNote: string | null;
  assumptions: string[];
  isAlreadyEfficient: boolean;
}

export interface HypotheticalMeterlineSummary {
  discountRate: number;
  monthlyDiscountMicroDollars: number;
  monthlyCostAfterMeterlineMicroDollars: number;
  annualAdditionalSavingsMicroDollars: number;
  isHypothetical: true;
  label: string;
}

export interface OptimizationReport {
  catalogVersion: string;
  checkedAt: string;
  lines: LineOptimizationResult[];
  totalCurrentMonthlyMicroDollars: number;
  totalOptimizedMonthlyMicroDollars: number;
  totalMonthlySavingsMicroDollars: number;
  totalAnnualSavingsMicroDollars: number;
  totalLeverSavings: LeverSavings;
  hypotheticalMeterline: HypotheticalMeterlineSummary;
}

export interface OptimizerDependencies {
  catalogVersion: string;
  checkedAt: string;
  models: CatalogModel[];
  policies: Record<ProviderId, ProviderPolicy>;
}
