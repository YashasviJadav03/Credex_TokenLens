import type { CatalogModel } from "@/data/catalog";
import type { ProviderPolicy } from "@/data/provider-policies";

export interface TokenRates {
  input: number;
  output: number;
  cachedInput?: number;
  cacheWrite?: number;
  batchInput?: number;
  batchOutput?: number;
}

/**
 * Resolves effective per-1M-token micro-dollar rates for a model.
 * Peak/off-peak providers (e.g. DeepSeek) price the CURRENT model at the
 * lower (off-peak) rate and a RECOMMENDED (different) model at the higher
 * (peak) rate so savings are never overstated.
 */
export function resolveRates(
  model: CatalogModel,
  policy: ProviderPolicy,
  isCurrentModel: boolean,
): TokenRates {
  if (policy.supportsPeakPricing && !isCurrentModel) {
    return {
      input: model.pricing.peakInput ?? model.pricing.input,
      output: model.pricing.peakOutput ?? model.pricing.output,
      cachedInput: model.pricing.peakCachedInput ?? model.pricing.cachedInput,
      cacheWrite: model.pricing.cacheWrite,
      batchInput: model.pricing.batchInput,
      batchOutput: model.pricing.batchOutput,
    };
  }
  return {
    input: model.pricing.input,
    output: model.pricing.output,
    cachedInput: model.pricing.cachedInput,
    cacheWrite: model.pricing.cacheWrite,
    batchInput: model.pricing.batchInput,
    batchOutput: model.pricing.batchOutput,
  };
}

/**
 * Computes exact cost in integer micro-dollars for a segment of requests,
 * rounding once per segment.
 */
export function computeStandardSegmentCost(
  requests: number,
  inputTokens: number,
  outputTokens: number,
  inputRatePerMillion: number,
  outputRatePerMillion: number,
): number {
  if (requests <= 0) return 0;
  const rawMicroDollars =
    (requests * (inputTokens * inputRatePerMillion + outputTokens * outputRatePerMillion)) /
    1_000_000;
  return Math.round(rawMicroDollars);
}

/**
 * Computes baseline monthly cost on the workload's current model in integer micro-dollars.
 */
export function computeBaselineCost(
  monthlyRequests: number,
  inputTokens: number,
  outputTokens: number,
  currentModel: CatalogModel,
  policy: ProviderPolicy,
): number {
  const rates = resolveRates(currentModel, policy, true);
  return computeStandardSegmentCost(
    monthlyRequests,
    inputTokens,
    outputTokens,
    rates.input,
    rates.output,
  );
}
