import { MODEL_CATALOG, type CatalogModel } from "@/data/catalog";
import { PROVIDER_POLICIES } from "@/data/provider-policies";
import { computeBaselineCost } from "./baseline";
import { enumerateCandidatePlans, type EvaluatedPlan } from "./candidates";
import type {
  ConfidenceLevel,
  LineOptimizationResult,
  ModelOptionSummary,
  OptimizationReport,
  OptimizerDependencies,
  Workload,
} from "./types";

const DEFAULT_DEPS: OptimizerDependencies = {
  catalogVersion: MODEL_CATALOG.catalogVersion,
  checkedAt: MODEL_CATALOG.checkedAt,
  models: MODEL_CATALOG.models,
  policies: PROVIDER_POLICIES,
};

function formatDollars(microDollars: number): string {
  return `$${(microDollars / 1_000_000).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function buildReason(
  workload: Workload,
  currentModel: CatalogModel,
  bestPlan: EvaluatedPlan,
  monthlySavings: number,
): string {
  if (bestPlan.strategy === "already_efficient" || monthlySavings <= 0) {
    return `${currentModel.displayName} is already the lowest-cost eligible option for ${workload.taskType.replace("_", " ")} under your quality and token constraints.`;
  }
  if (bestPlan.strategy === "lever_only") {
    const levers: string[] = [];
    if (bestPlan.leverSavings.caching > 0) levers.push("prompt caching");
    if (bestPlan.leverSavings.batch > 0) levers.push("batch pricing");
    return `Keep ${currentModel.displayName} and enable ${levers.join(" and ")} to save ${formatDollars(monthlySavings)}/month without changing models.`;
  }
  if (bestPlan.strategy === "routing") {
    const pct = Math.round(workload.routedShare * 100);
    return `Route ${pct}% of routine requests to ${bestPlan.primaryModel.displayName} while keeping ${100 - pct}% on ${currentModel.displayName} to save ${formatDollars(monthlySavings)}/month.`;
  }
  return `Evaluate switching from ${currentModel.displayName} to ${bestPlan.primaryModel.displayName} (tier ${bestPlan.primaryModel.taskTier[workload.taskType]?.tier ?? "B"} for ${workload.taskType.replace("_", " ")}) to save ${formatDollars(monthlySavings)}/month.`;
}

function determineConfidence(
  currentModel: CatalogModel,
  bestPlan: EvaluatedPlan,
): ConfidenceLevel {
  if (bestPlan.strategy === "already_efficient" || bestPlan.strategy === "lever_only") {
    return "high";
  }
  if (bestPlan.strategy === "routing") {
    return "low";
  }
  return bestPlan.primaryModel.provider === currentModel.provider ? "high" : "medium";
}

function buildTradeOffNote(
  currentModel: CatalogModel,
  optionModel: CatalogModel,
  workload: Workload,
): string {
  const currentTier = currentModel.taskTier[workload.taskType]?.tier ?? "A";
  const optionTier = optionModel.taskTier[workload.taskType]?.tier ?? "B";
  const sameProvider = optionModel.provider === currentModel.provider;
  const providerNote = sameProvider
    ? "Same-provider switch (minimal API changes)"
    : `Cross-provider switch to ${optionModel.provider}`;
  const tierNote =
    optionTier === currentTier
      ? `matches tier ${optionTier}`
      : `tier ${optionTier} vs current tier ${currentTier}`;
  return `${providerNote}; ${tierNote} — candidate to evaluate, test before switching.`;
}

function buildAssumptions(
  workload: Workload,
  currentModel: CatalogModel,
  bestPlan: EvaluatedPlan,
  deps: OptimizerDependencies,
): string[] {
  const assumptions: string[] = [
    "Assumes identical input and output token counts across candidate models; reasoning tokens and long-context surcharges can change real bills.",
  ];

  if (workload.repeatedPrefixRatio > 0 && bestPlan.cachingApplied) {
    const policy = deps.policies[bestPlan.primaryModel.provider];
    const ttlNote = policy.cacheTtlMinutes
      ? `${policy.cacheTtlMinutes}-minute TTL (${bestPlan.windowsPerMonth.toLocaleString()} cache write windows/month)`
      : "system-managed cache TTL";
    assumptions.push(
      `Caching assumes ${Math.round(workload.repeatedPrefixRatio * 100)}% repeated prefix with 1 cache write per ${ttlNote}; remaining cached requests billed as reads.`,
    );
  }

  for (const skipReason of bestPlan.cacheSkipReasons) {
    assumptions.push(skipReason);
  }

  if (workload.batchEligibleRatio > 0 && bestPlan.batchApplied) {
    assumptions.push(
      `Batch savings apply to ${Math.round(workload.batchEligibleRatio * 100)}% of requests able to wait up to 24 hours.`,
    );
  }

  if (workload.routedShare > 0 && bestPlan.strategy === "routing") {
    assumptions.push(
      `Routing assumes ${Math.round(workload.routedShare * 100)}% of requests are simple enough for ${bestPlan.primaryModel.displayName} (user-selected share).`,
    );
  }

  if (
    deps.policies[currentModel.provider].supportsPeakPricing ||
    deps.policies[bestPlan.primaryModel.provider].supportsPeakPricing
  ) {
    assumptions.push(
      "Peak/off-peak provider pricing is modelled conservatively: current model at off-peak rate, recommended alternative at peak rate.",
    );
  }

  return assumptions;
}

export function optimizeWorkload(
  workload: Workload,
  deps: OptimizerDependencies = DEFAULT_DEPS,
): LineOptimizationResult {
  const currentModel = deps.models.find((m) => m.id === workload.modelId);
  if (!currentModel) {
    throw new Error(`Unknown modelId in workload: ${workload.modelId}`);
  }

  const currentPolicy = deps.policies[currentModel.provider];
  const baselineMicroDollars = computeBaselineCost(
    workload.monthlyRequests,
    workload.inputTokens,
    workload.outputTokens,
    currentModel,
    currentPolicy,
  );

  const { bestPlan, alternativeDowngradePlans } = enumerateCandidatePlans(
    workload,
    currentModel,
    deps.models,
    deps.policies,
    baselineMicroDollars,
  );

  const optimizedMicroDollars = bestPlan.afterBatchMicroDollars;
  const monthlySavingsMicroDollars = Math.max(
    0,
    baselineMicroDollars - optimizedMicroDollars,
  );
  const annualSavingsMicroDollars = monthlySavingsMicroDollars * 12;

  const topOptions: ModelOptionSummary[] = alternativeDowngradePlans
    .slice(0, 3)
    .map((plan) => {
      const entry = plan.primaryModel.taskTier[workload.taskType]!;
      return {
        modelId: plan.primaryModel.id,
        displayName: plan.primaryModel.displayName,
        provider: plan.primaryModel.provider,
        monthlyCostMicroDollars: plan.afterBatchMicroDollars,
        qualityTier: entry.tier,
        basis: entry.basis,
        tradeOff: buildTradeOffNote(currentModel, plan.primaryModel, workload),
      };
    });

  const topOptionsNote =
    topOptions.length === 0
      ? "No cheaper alternative models qualify under your quality tier and context/output limits."
      : topOptions.length < 3
        ? `Only ${topOptions.length} alternative model${topOptions.length === 1 ? "" : "s"} qualify under your quality tier and context/output limits.`
        : null;

  return {
    workloadId: workload.id,
    workloadName: workload.name,
    taskType: workload.taskType,
    currentModelId: currentModel.id,
    currentProvider: currentModel.provider,
    currentMonthlyMicroDollars: baselineMicroDollars,
    optimizedMonthlyMicroDollars: optimizedMicroDollars,
    monthlySavingsMicroDollars,
    annualSavingsMicroDollars,
    recommendedStrategy: bestPlan.strategy,
    recommendedModelId: bestPlan.primaryModel.id,
    recommendedProvider: bestPlan.primaryModel.provider,
    reason: buildReason(
      workload,
      currentModel,
      bestPlan,
      monthlySavingsMicroDollars,
    ),
    confidence: determineConfidence(currentModel, bestPlan),
    leverSavings: bestPlan.leverSavings,
    topOptions,
    topOptionsNote,
    assumptions: buildAssumptions(workload, currentModel, bestPlan, deps),
    isAlreadyEfficient:
      bestPlan.strategy === "already_efficient" || monthlySavingsMicroDollars === 0,
  };
}

export function optimizeReport(
  workloads: Workload[],
  deps: OptimizerDependencies = DEFAULT_DEPS,
): OptimizationReport {
  const lines = workloads.map((w) => optimizeWorkload(w, deps));

  let totalCurrentMonthlyMicroDollars = 0;
  let totalOptimizedMonthlyMicroDollars = 0;
  let totalMonthlySavingsMicroDollars = 0;
  const totalLeverSavings = {
    downgrade: 0,
    routing: 0,
    caching: 0,
    batch: 0,
  };

  for (const line of lines) {
    totalCurrentMonthlyMicroDollars += line.currentMonthlyMicroDollars;
    totalOptimizedMonthlyMicroDollars += line.optimizedMonthlyMicroDollars;
    totalMonthlySavingsMicroDollars += line.monthlySavingsMicroDollars;
    totalLeverSavings.downgrade += line.leverSavings.downgrade;
    totalLeverSavings.routing += line.leverSavings.routing;
    totalLeverSavings.caching += line.leverSavings.caching;
    totalLeverSavings.batch += line.leverSavings.batch;
  }

  const totalAnnualSavingsMicroDollars = totalMonthlySavingsMicroDollars * 12;
  const monthlyDiscountMicroDollars = Math.round(
    totalOptimizedMonthlyMicroDollars * 0.2,
  );

  return {
    catalogVersion: deps.catalogVersion,
    checkedAt: deps.checkedAt,
    lines,
    totalCurrentMonthlyMicroDollars,
    totalOptimizedMonthlyMicroDollars,
    totalMonthlySavingsMicroDollars,
    totalAnnualSavingsMicroDollars,
    totalLeverSavings,
    hypotheticalMeterline: {
      discountRate: 0.2,
      monthlyDiscountMicroDollars,
      monthlyCostAfterMeterlineMicroDollars:
        totalOptimizedMonthlyMicroDollars - monthlyDiscountMicroDollars,
      annualAdditionalSavingsMicroDollars: monthlyDiscountMicroDollars * 12,
      isHypothetical: true,
      label:
        "Hypothetical 20% Meterline committed-capacity discount on optimized list price (illustrative, never added to savings).",
    },
  };
}
