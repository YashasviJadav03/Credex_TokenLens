import type { CatalogModel } from "@/data/catalog";
import type { ProviderId, ProviderPolicy } from "@/data/provider-policies";
import { computeStandardSegmentCost, resolveRates } from "./baseline";
import { evaluateSegmentLevers } from "./batch";
import { isEligibleCandidate, isEligibleRoutingTarget } from "./quality";
import type { LeverSavings, RecommendedStrategy, Workload } from "./types";

export interface EvaluatedPlan {
  strategy: RecommendedStrategy;
  primaryModel: CatalogModel;
  routedModel?: CatalogModel;
  afterModelChangeMicroDollars: number;
  afterCachingMicroDollars: number;
  afterBatchMicroDollars: number;
  leverSavings: LeverSavings;
  cachingApplied: boolean;
  batchApplied: boolean;
  windowsPerMonth: number;
  cacheSkipReasons: string[];
}

function evaluateSingleModelPlan(
  workload: Workload,
  model: CatalogModel,
  policy: ProviderPolicy,
  isCurrentModel: boolean,
  baselineMicroDollars: number,
): EvaluatedPlan {
  const rates = resolveRates(model, policy, isCurrentModel);
  const afterModelChange = computeStandardSegmentCost(
    workload.monthlyRequests,
    workload.inputTokens,
    workload.outputTokens,
    rates.input,
    rates.output,
  );

  const levers = evaluateSegmentLevers(
    workload.monthlyRequests,
    workload.inputTokens,
    workload.outputTokens,
    workload.repeatedPrefixRatio,
    workload.batchEligibleRatio,
    model,
    policy,
    rates,
  );

  const afterCaching = levers.cachingApplied
    ? levers.afterCachingMicroDollars
    : afterModelChange;
  const afterBatch = levers.batchApplied ? levers.afterBatchMicroDollars : afterCaching;

  const downgradeSavings = isCurrentModel
    ? 0
    : Math.max(0, baselineMicroDollars - afterModelChange);
  const cachingSavings = Math.max(0, afterModelChange - afterCaching);
  const batchSavings = Math.max(0, afterCaching - afterBatch);

  const totalSavings = baselineMicroDollars - afterBatch;
  const strategy: RecommendedStrategy =
    totalSavings <= 0
      ? "already_efficient"
      : isCurrentModel
        ? "lever_only"
        : "downgrade";

  return {
    strategy,
    primaryModel: model,
    afterModelChangeMicroDollars: afterModelChange,
    afterCachingMicroDollars: afterCaching,
    afterBatchMicroDollars: afterBatch,
    leverSavings:
      totalSavings <= 0
        ? { downgrade: 0, routing: 0, caching: 0, batch: 0 }
        : {
            downgrade: downgradeSavings,
            routing: 0,
            caching: cachingSavings,
            batch: batchSavings,
          },
    cachingApplied: levers.cachingApplied,
    batchApplied: levers.batchApplied,
    windowsPerMonth: levers.windowsPerMonth,
    cacheSkipReasons: levers.cacheSkipReason ? [levers.cacheSkipReason] : [],
  };
}

function evaluateRoutingPlan(
  workload: Workload,
  currentModel: CatalogModel,
  currentPolicy: ProviderPolicy,
  smallModel: CatalogModel,
  smallPolicy: ProviderPolicy,
  baselineMicroDollars: number,
): EvaluatedPlan {
  const routedRequests = Math.round(workload.monthlyRequests * workload.routedShare);
  const stayRequests = workload.monthlyRequests - routedRequests;

  const stayRates = resolveRates(currentModel, currentPolicy, true);
  const routedRates = resolveRates(smallModel, smallPolicy, false);

  const stayStd = computeStandardSegmentCost(
    stayRequests,
    workload.inputTokens,
    workload.outputTokens,
    stayRates.input,
    stayRates.output,
  );
  const routedStd = computeStandardSegmentCost(
    routedRequests,
    workload.inputTokens,
    workload.outputTokens,
    routedRates.input,
    routedRates.output,
  );
  const afterModelChange = stayStd + routedStd;

  const stayLevers = evaluateSegmentLevers(
    stayRequests,
    workload.inputTokens,
    workload.outputTokens,
    workload.repeatedPrefixRatio,
    workload.batchEligibleRatio,
    currentModel,
    currentPolicy,
    stayRates,
  );
  const routedLevers = evaluateSegmentLevers(
    routedRequests,
    workload.inputTokens,
    workload.outputTokens,
    workload.repeatedPrefixRatio,
    workload.batchEligibleRatio,
    smallModel,
    smallPolicy,
    routedRates,
  );

  const stayAfterCaching = stayLevers.cachingApplied
    ? stayLevers.afterCachingMicroDollars
    : stayStd;
  const stayAfterBatch = stayLevers.batchApplied
    ? stayLevers.afterBatchMicroDollars
    : stayAfterCaching;

  const routedAfterCaching = routedLevers.cachingApplied
    ? routedLevers.afterCachingMicroDollars
    : routedStd;
  const routedAfterBatch = routedLevers.batchApplied
    ? routedLevers.afterBatchMicroDollars
    : routedAfterCaching;

  const afterCaching = stayAfterCaching + routedAfterCaching;
  const afterBatch = stayAfterBatch + routedAfterBatch;

  const routingSavings = Math.max(0, baselineMicroDollars - afterModelChange);
  const cachingSavings = Math.max(0, afterModelChange - afterCaching);
  const batchSavings = Math.max(0, afterCaching - afterBatch);
  const totalSavings = baselineMicroDollars - afterBatch;

  const skipReasons: string[] = [];
  if (stayLevers.cacheSkipReason) skipReasons.push(stayLevers.cacheSkipReason);
  if (routedLevers.cacheSkipReason) skipReasons.push(routedLevers.cacheSkipReason);

  return {
    strategy: totalSavings <= 0 ? "already_efficient" : "routing",
    primaryModel: smallModel,
    routedModel: smallModel,
    afterModelChangeMicroDollars: afterModelChange,
    afterCachingMicroDollars: afterCaching,
    afterBatchMicroDollars: afterBatch,
    leverSavings:
      totalSavings <= 0
        ? { downgrade: 0, routing: 0, caching: 0, batch: 0 }
        : {
            downgrade: 0,
            routing: routingSavings,
            caching: cachingSavings,
            batch: batchSavings,
          },
    cachingApplied: stayLevers.cachingApplied || routedLevers.cachingApplied,
    batchApplied: stayLevers.batchApplied || routedLevers.batchApplied,
    windowsPerMonth: Math.max(stayLevers.windowsPerMonth, routedLevers.windowsPerMonth),
    cacheSkipReasons: skipReasons,
  };
}

export function enumerateCandidatePlans(
  workload: Workload,
  currentModel: CatalogModel,
  models: CatalogModel[],
  policies: Record<ProviderId, ProviderPolicy>,
  baselineMicroDollars: number,
): {
  bestPlan: EvaluatedPlan;
  alternativeDowngradePlans: EvaluatedPlan[];
} {
  const currentPolicy = policies[currentModel.provider];
  const keepCurrentPlan = evaluateSingleModelPlan(
    workload,
    currentModel,
    currentPolicy,
    true,
    baselineMicroDollars,
  );

  const downgradePlans: EvaluatedPlan[] = [];
  for (const candidate of models) {
    if (candidate.id === currentModel.id) continue;
    if (!isEligibleCandidate(candidate, workload)) continue;
    const plan = evaluateSingleModelPlan(
      workload,
      candidate,
      policies[candidate.provider],
      false,
      baselineMicroDollars,
    );
    // Reject plans where the model switch itself is more expensive than baseline
    // unless levers make the total strictly cheaper than keeping current
    if (plan.afterModelChangeMicroDollars <= baselineMicroDollars) {
      downgradePlans.push(plan);
    }
  }

  const routingPlans: EvaluatedPlan[] = [];
  if (workload.routedShare > 0 && workload.routedShare < 1) {
    for (const smallCandidate of models) {
      if (smallCandidate.id === currentModel.id) continue;
      if (!isEligibleRoutingTarget(smallCandidate, workload)) continue;
      const plan = evaluateRoutingPlan(
        workload,
        currentModel,
        currentPolicy,
        smallCandidate,
        policies[smallCandidate.provider],
        baselineMicroDollars,
      );
      if (plan.afterModelChangeMicroDollars < baselineMicroDollars) {
        routingPlans.push(plan);
      }
    }
  }

  const allPlans = [keepCurrentPlan, ...downgradePlans, ...routingPlans];
  let bestPlan = keepCurrentPlan;

  for (const plan of allPlans) {
    if (plan.afterBatchMicroDollars < bestPlan.afterBatchMicroDollars) {
      bestPlan = plan;
    }
  }

  // If bestPlan does not beat baseline, fall back to already_efficient on currentModel
  if (bestPlan.afterBatchMicroDollars >= baselineMicroDollars) {
    bestPlan = {
      ...keepCurrentPlan,
      strategy: "already_efficient",
      afterModelChangeMicroDollars: baselineMicroDollars,
      afterCachingMicroDollars: baselineMicroDollars,
      afterBatchMicroDollars: baselineMicroDollars,
      leverSavings: { downgrade: 0, routing: 0, caching: 0, batch: 0 },
    };
  }

  const sortedAlternatives = [...downgradePlans].sort(
    (a, b) => a.afterBatchMicroDollars - b.afterBatchMicroDollars,
  );

  return {
    bestPlan,
    alternativeDowngradePlans: sortedAlternatives,
  };
}
