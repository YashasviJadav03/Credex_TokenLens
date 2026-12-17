import { getRedisClient } from "./redis";

export const DAILY_BUDGET_CAP_MICRO_DOLLARS = 5_000_000; // $5.00/day UTC
export const BUDGET_TTL_SECONDS = 48 * 60 * 60; // 48 hours

export const RESERVE_BUDGET_LUA = `
local key = KEYS[1]
local reserve = tonumber(ARGV[1])
local cap = tonumber(ARGV[2])
local ttl = tonumber(ARGV[3])
local spent = tonumber(redis.call('GET', key) or '0')
if spent + reserve > cap then
  return 0
end
redis.call('INCRBY', key, reserve)
redis.call('EXPIRE', key, ttl)
return 1
`.trim();

export interface RedisBudgetAdapter {
  eval(script: string, keys: string[], args: (string | number)[]): Promise<unknown>;
  decrby(key: string, decrement: number): Promise<number>;
}

export function getUtcBudgetKey(date: Date = new Date()): string {
  const yyyyMmDd = date.toISOString().slice(0, 10);
  return `budget:${yyyyMmDd}`;
}

/**
 * Computes conservative worst-case cost in integer micro-dollars for a single LLM call.
 * Defaults to a conservative notional rate ($2.00/1M in, $10.00/1M out) if no custom rates passed,
 * counting notional cost even on free-tier keys.
 */
export function computeWorstCaseIntakeMicroDollars(
  systemPromptChars: number,
  maxInputChars: number,
  maxOutputTokens: number,
  notionalInputRatePer1M: number = 2_000_000,
  notionalOutputRatePer1M: number = 10_000_000,
): number {
  // Conservative ~1 token per 3 chars for worst-case token count
  const worstCaseInputTokens = Math.ceil((systemPromptChars + maxInputChars) / 3);
  const raw =
    (worstCaseInputTokens * notionalInputRatePer1M +
      maxOutputTokens * notionalOutputRatePer1M) /
    1_000_000;
  return Math.max(1, Math.ceil(raw));
}

export type BudgetReservationResult =
  | { ok: true; key: string; reservedMicroDollars: number }
  | { ok: false; reason: "BUDGET_EXHAUSTED" | "REDIS_UNAVAILABLE" };

export async function reserveDailyBudget(
  reserveMicroDollars: number,
  adapter: RedisBudgetAdapter | null = getRedisClient(),
  date: Date = new Date(),
  capMicroDollars: number = DAILY_BUDGET_CAP_MICRO_DOLLARS,
): Promise<BudgetReservationResult> {
  if (!adapter) {
    return { ok: false, reason: "REDIS_UNAVAILABLE" };
  }

  const key = getUtcBudgetKey(date);
  try {
    const result = await adapter.eval(
      RESERVE_BUDGET_LUA,
      [key],
      [reserveMicroDollars, capMicroDollars, BUDGET_TTL_SECONDS],
    );
    if (Number(result) === 1) {
      return { ok: true, key, reservedMicroDollars: reserveMicroDollars };
    }
    return { ok: false, reason: "BUDGET_EXHAUSTED" };
  } catch {
    return { ok: false, reason: "REDIS_UNAVAILABLE" };
  }
}

export async function reconcileDailyBudget(
  key: string,
  reservedMicroDollars: number,
  actualMicroDollars: number,
  adapter: RedisBudgetAdapter | null = getRedisClient(),
): Promise<void> {
  if (!adapter) return;
  const refund = Math.max(0, reservedMicroDollars - Math.max(0, actualMicroDollars));
  if (refund <= 0) return;
  try {
    await adapter.decrby(key, refund);
  } catch {
    // Keep conservative reservation if reconcile fails
  }
}
