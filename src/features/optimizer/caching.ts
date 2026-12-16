import type { CatalogModel } from "@/data/catalog";
import type { ProviderPolicy } from "@/data/provider-policies";
import { computeStandardSegmentCost, type TokenRates } from "./baseline";

const MINUTES_PER_MONTH = 43_200;

export interface CachingEvaluation {
  applied: boolean;
  costMicroDollars: number;
  windowsPerMonth: number;
  writes: number;
  reads: number;
  reasonIfSkipped?: string;
}

/**
 * Evaluates prompt caching for a given number of requests on a specific model.
 * Uses that model's own cachedInput and cacheWrite rates and respects minCacheTokens.
 * Never returns a cost higher than standard uncached cost.
 */
export function evaluateSegmentCaching(
  requests: number,
  inputTokens: number,
  outputTokens: number,
  repeatedPrefixRatio: number,
  model: CatalogModel,
  policy: ProviderPolicy,
  rates: TokenRates,
): CachingEvaluation {
  const uncachedCost = computeStandardSegmentCost(
    requests,
    inputTokens,
    outputTokens,
    rates.input,
    rates.output,
  );

  if (requests <= 0 || repeatedPrefixRatio <= 0) {
    return {
      applied: false,
      costMicroDollars: uncachedCost,
      windowsPerMonth: 0,
      writes: 0,
      reads: 0,
    };
  }

  if (!policy.supportsCaching || rates.cachedInput === undefined) {
    return {
      applied: false,
      costMicroDollars: uncachedCost,
      windowsPerMonth: 0,
      writes: 0,
      reads: 0,
      reasonIfSkipped: `${policy.displayName} caching not supported for ${model.displayName}`,
    };
  }

  const prefixTokens = Math.floor(inputTokens * repeatedPrefixRatio);
  const minTokens = model.minCacheTokensOverride ?? policy.minCacheTokens ?? 0;
  if (prefixTokens <= 0 || prefixTokens < minTokens) {
    return {
      applied: false,
      costMicroDollars: uncachedCost,
      windowsPerMonth: 0,
      writes: 0,
      reads: 0,
      reasonIfSkipped: `Repeated prefix (${prefixTokens.toLocaleString()} tokens) is below ${policy.displayName} minimum (${minTokens.toLocaleString()} tokens)`,
    };
  }

  const windowsPerMonth = policy.cacheTtlMinutes
    ? Math.ceil(MINUTES_PER_MONTH / policy.cacheTtlMinutes)
    : 1;
  const writes = Math.min(requests, windowsPerMonth);
  const reads = requests - writes;
  const writeRate = rates.cacheWrite ?? rates.input;
  const uncachedPrefixTokens = inputTokens - prefixTokens;

  const writeCostRaw =
    writes *
    (uncachedPrefixTokens * rates.input +
      prefixTokens * writeRate +
      outputTokens * rates.output);
  const readCostRaw =
    reads *
    (uncachedPrefixTokens * rates.input +
      prefixTokens * rates.cachedInput +
      outputTokens * rates.output);

  const cachedCost = Math.round((writeCostRaw + readCostRaw) / 1_000_000);

  if (cachedCost >= uncachedCost) {
    return {
      applied: false,
      costMicroDollars: uncachedCost,
      windowsPerMonth,
      writes,
      reads,
      reasonIfSkipped: "Cache write overhead exceeds cache read savings at this request volume",
    };
  }

  return {
    applied: true,
    costMicroDollars: cachedCost,
    windowsPerMonth,
    writes,
    reads,
  };
}
