import type { CatalogModel } from "@/data/catalog";
import type { ProviderPolicy } from "@/data/provider-policies";
import { computeStandardSegmentCost, type TokenRates } from "./baseline";
import { evaluateSegmentCaching } from "./caching";

export interface SegmentLeverResult {
  afterCachingMicroDollars: number;
  afterBatchMicroDollars: number;
  cachingApplied: boolean;
  batchApplied: boolean;
  windowsPerMonth: number;
  cacheSkipReason?: string;
}

/**
 * Evaluates Step 2 (Caching) followed by Step 3 (Batch) on a single model segment.
 * - If policy.batchAndCacheStack is false:
 *   Batch-eligible traffic uses batch pricing (uncached), while non-batch traffic
 *   uses caching (if beneficial) or standard pricing.
 * - If policy.batchAndCacheStack is true:
 *   Caching applies across all traffic, and batch-eligible traffic additionally
 *   receives the model's batch discount ratio.
 */
export function evaluateSegmentLevers(
  requests: number,
  inputTokens: number,
  outputTokens: number,
  repeatedPrefixRatio: number,
  batchEligibleRatio: number,
  model: CatalogModel,
  policy: ProviderPolicy,
  rates: TokenRates,
): SegmentLeverResult {
  if (requests <= 0) {
    return {
      afterCachingMicroDollars: 0,
      afterBatchMicroDollars: 0,
      cachingApplied: false,
      batchApplied: false,
      windowsPerMonth: 0,
    };
  }

  const batchCapable =
    batchEligibleRatio > 0 &&
    policy.supportsBatch &&
    rates.batchInput !== undefined &&
    rates.batchOutput !== undefined;

  if (!batchCapable) {
    const cacheOnly = evaluateSegmentCaching(
      requests,
      inputTokens,
      outputTokens,
      repeatedPrefixRatio,
      model,
      policy,
      rates,
    );
    return {
      afterCachingMicroDollars: cacheOnly.costMicroDollars,
      afterBatchMicroDollars: cacheOnly.costMicroDollars,
      cachingApplied: cacheOnly.applied,
      batchApplied: false,
      windowsPerMonth: cacheOnly.windowsPerMonth,
      cacheSkipReason: cacheOnly.reasonIfSkipped,
    };
  }

  const batchRequests = Math.round(requests * batchEligibleRatio);
  const nonBatchRequests = requests - batchRequests;

  if (!policy.batchAndCacheStack) {
    // Compare: (A) caching on all requests, no batch vs (B) caching on non-batch + batch on batchRequests
    const allCached = evaluateSegmentCaching(
      requests,
      inputTokens,
      outputTokens,
      repeatedPrefixRatio,
      model,
      policy,
      rates,
    );

    const nonBatchCached = evaluateSegmentCaching(
      nonBatchRequests,
      inputTokens,
      outputTokens,
      repeatedPrefixRatio,
      model,
      policy,
      rates,
    );
    const batchUncachedCost = computeStandardSegmentCost(
      batchRequests,
      inputTokens,
      outputTokens,
      rates.batchInput!,
      rates.batchOutput!,
    );
    const batchStdCost = computeStandardSegmentCost(
      batchRequests,
      inputTokens,
      outputTokens,
      rates.input,
      rates.output,
    );
    const stackedAlternativeCost = nonBatchCached.costMicroDollars + batchUncachedCost;

    if (stackedAlternativeCost < allCached.costMicroDollars) {
      return {
        afterCachingMicroDollars: nonBatchCached.costMicroDollars + batchStdCost,
        afterBatchMicroDollars: stackedAlternativeCost,
        cachingApplied: nonBatchCached.applied,
        batchApplied: true,
        windowsPerMonth: nonBatchCached.windowsPerMonth || allCached.windowsPerMonth,
        cacheSkipReason: nonBatchCached.reasonIfSkipped ?? allCached.reasonIfSkipped,
      };
    }

    return {
      afterCachingMicroDollars: allCached.costMicroDollars,
      afterBatchMicroDollars: allCached.costMicroDollars,
      cachingApplied: allCached.applied,
      batchApplied: false,
      windowsPerMonth: allCached.windowsPerMonth,
      cacheSkipReason: allCached.reasonIfSkipped,
    };
  }

  // Policy allows batch + cache stacking (e.g. Anthropic, Google Gemini 4)
  const allCached = evaluateSegmentCaching(
    requests,
    inputTokens,
    outputTokens,
    repeatedPrefixRatio,
    model,
    policy,
    rates,
  );

  const batchRates: TokenRates = {
    input: rates.batchInput!,
    output: rates.batchOutput!,
    cachedInput:
      rates.cachedInput !== undefined && rates.input > 0
        ? Math.round((rates.cachedInput * rates.batchInput!) / rates.input)
        : undefined,
    cacheWrite:
      rates.cacheWrite !== undefined && rates.input > 0
        ? Math.round((rates.cacheWrite * rates.batchInput!) / rates.input)
        : undefined,
  };

  const nonBatchEval = evaluateSegmentCaching(
    nonBatchRequests,
    inputTokens,
    outputTokens,
    repeatedPrefixRatio,
    model,
    policy,
    rates,
  );
  const batchEval = evaluateSegmentCaching(
    batchRequests,
    inputTokens,
    outputTokens,
    repeatedPrefixRatio,
    model,
    policy,
    batchRates,
  );
  const stackedTotal = nonBatchEval.costMicroDollars + batchEval.costMicroDollars;

  if (stackedTotal < allCached.costMicroDollars) {
    return {
      afterCachingMicroDollars: allCached.costMicroDollars,
      afterBatchMicroDollars: stackedTotal,
      cachingApplied: nonBatchEval.applied || batchEval.applied,
      batchApplied: true,
      windowsPerMonth: Math.max(nonBatchEval.windowsPerMonth, batchEval.windowsPerMonth),
      cacheSkipReason: allCached.reasonIfSkipped,
    };
  }

  return {
    afterCachingMicroDollars: allCached.costMicroDollars,
    afterBatchMicroDollars: allCached.costMicroDollars,
    cachingApplied: allCached.applied,
    batchApplied: false,
    windowsPerMonth: allCached.windowsPerMonth,
    cacheSkipReason: allCached.reasonIfSkipped,
  };
}
