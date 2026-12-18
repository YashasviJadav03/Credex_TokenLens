export const SAVINGS_BAND_THRESHOLDS = {
  /** Strictly below $50.00/mo -> low/already-efficient band */
  LOW_MAX_EXCLUSIVE_MICRO_DOLLARS: 50_000_000,
  /** Above $1,000.00/mo -> high-savings Meterline band ($50..$1,000 inclusive is medium) */
  HIGH_MIN_EXCLUSIVE_MICRO_DOLLARS: 1_000_000_000,
} as const;

export type SavingsBand = "low" | "medium" | "high";

export function getSavingsBand(
  monthlySavingsMicroDollars: number,
  isAlreadyEfficient: boolean = false,
): SavingsBand {
  if (
    isAlreadyEfficient ||
    monthlySavingsMicroDollars < SAVINGS_BAND_THRESHOLDS.LOW_MAX_EXCLUSIVE_MICRO_DOLLARS
  ) {
    return "low";
  }
  if (
    monthlySavingsMicroDollars <= SAVINGS_BAND_THRESHOLDS.HIGH_MIN_EXCLUSIVE_MICRO_DOLLARS
  ) {
    return "medium";
  }
  return "high";
}
