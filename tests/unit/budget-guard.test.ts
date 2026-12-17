import { describe, expect, it } from "vitest";
import {
  computeWorstCaseIntakeMicroDollars,
  DAILY_BUDGET_CAP_MICRO_DOLLARS,
  getUtcBudgetKey,
  reconcileDailyBudget,
  reserveDailyBudget,
  type RedisBudgetAdapter,
} from "@/lib/budget-guard";
import { checkIntakeRateLimit, getClientIp } from "@/lib/rate-limit";

function createInMemoryRedis(): RedisBudgetAdapter & { store: Map<string, number> } {
  const store = new Map<string, number>();
  return {
    store,
    async eval(_script, keys, args) {
      const key = keys[0];
      const reserve = Number(args[0]);
      const cap = Number(args[1]);
      const current = store.get(key) ?? 0;
      if (current + reserve > cap) {
        return 0;
      }
      store.set(key, current + reserve);
      return 1;
    },
    async decrby(key, decrement) {
      const next = (store.get(key) ?? 0) - decrement;
      store.set(key, next);
      return next;
    },
  };
}

describe("Rate limit and atomic daily LLM budget guard (Phase 6a)", () => {
  it("enforces $5/day cap under concurrent reservations", async () => {
    const redis = createInMemoryRedis();
    const date = new Date("2026-12-17T12:00:00.000Z");
    const eachReserve = 1_000_000; // $1.00

    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        reserveDailyBudget(eachReserve, redis, date, DAILY_BUDGET_CAP_MICRO_DOLLARS),
      ),
    );

    const granted = results.filter((r) => r.ok);
    const rejected = results.filter((r) => !r.ok);

    expect(granted).toHaveLength(5);
    expect(rejected).toHaveLength(5);
    expect(redis.store.get(getUtcBudgetKey(date))).toBe(5_000_000);
  });

  it("reconciles reservation down to actual cost on success and keeps reservation on failure", async () => {
    const redis = createInMemoryRedis();
    const date = new Date("2026-12-17T12:00:00.000Z");
    const key = getUtcBudgetKey(date);

    const res1 = await reserveDailyBudget(1_000_000, redis, date);
    expect(res1.ok).toBe(true);
    await reconcileDailyBudget(key, 1_000_000, 120_000, redis);
    expect(redis.store.get(key)).toBe(120_000);

    // Ambiguous failure: do not call reconcile -> reservation stays
    const res2 = await reserveDailyBudget(500_000, redis, date);
    expect(res2.ok).toBe(true);
    expect(redis.store.get(key)).toBe(620_000);
  });

  it("fails closed when Redis is null or throws", async () => {
    const nullRes = await reserveDailyBudget(100_000, null);
    expect(nullRes).toEqual({ ok: false, reason: "REDIS_UNAVAILABLE" });

    const brokenRedis: RedisBudgetAdapter = {
      async eval() {
        throw new Error("ECONNREFUSED");
      },
      async decrby() {
        throw new Error("ECONNREFUSED");
      },
    };
    const errRes = await reserveDailyBudget(100_000, brokenRedis);
    expect(errRes).toEqual({ ok: false, reason: "REDIS_UNAVAILABLE" });

    const rl = await checkIntakeRateLimit("1.2.3.4", null);
    expect(rl.allowed).toBe(false);
    expect(rl.unavailable).toBe(true);
  });

  it("extracts client IP from Vercel x-forwarded-for header and computes worst-case micro-dollars", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.10, 70.41.3.18" });
    expect(getClientIp(headers)).toBe("203.0.113.10");

    const worstCase = computeWorstCaseIntakeMicroDollars(1200, 3000, 1500);
    expect(Number.isInteger(worstCase)).toBe(true);
    expect(worstCase).toBeGreaterThan(0);
  });
});
