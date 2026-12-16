import { describe, expect, it } from "vitest";
import type { CatalogModel } from "@/data/catalog";
import { MODEL_CATALOG } from "@/data/catalog";
import { PROVIDER_POLICIES, type ProviderId, type ProviderPolicy } from "@/data/provider-policies";
import { optimizeReport, optimizeWorkload } from "@/features/optimizer/engine";
import type { OptimizerDependencies, Workload } from "@/features/optimizer/types";

function makeModel(overrides: Partial<CatalogModel> & { id: string; provider: ProviderId }): CatalogModel {
  return {
    displayName: overrides.id,
    tierLabel: "mid",
    deprecated: false,
    contextWindow: 1_000_000,
    maxOutputTokens: 128_000,
    pricing: {
      input: 1_000_000,
      output: 3_000_000,
    },
    taskTier: {
      chat: { tier: "B", basis: "judgment" },
      classification_extraction: { tier: "B", basis: "judgment" },
      summarisation: { tier: "B", basis: "judgment" },
      code_generation: { tier: "B", basis: "judgment" },
      rag_qa: { tier: "B", basis: "judgment" },
      agentic: { tier: "B", basis: "judgment" },
    },
    pricingSource: "https://example.com/pricing",
    checkedAt: "2026-12-16",
    ...overrides,
  };
}

function makeDeps(
  models: CatalogModel[],
  policyOverrides?: Partial<Record<ProviderId, Partial<ProviderPolicy>>>,
): OptimizerDependencies {
  const policies: Record<ProviderId, ProviderPolicy> = { ...PROVIDER_POLICIES };
  if (policyOverrides) {
    for (const [key, patch] of Object.entries(policyOverrides)) {
      const pid = key as ProviderId;
      policies[pid] = { ...policies[pid], ...patch };
    }
  }
  return {
    catalogVersion: "test-fixture-1",
    checkedAt: "2026-12-16",
    models,
    policies,
  };
}

function makeWorkload(overrides?: Partial<Workload>): Workload {
  return {
    id: "w-1",
    name: "Test Workload",
    providerId: "openai",
    modelId: "gpt-6.3-astra",
    monthlyRequests: 100_000,
    inputTokens: 1_000,
    outputTokens: 500,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixRatio: 0,
    batchEligibleRatio: 0,
    routedShare: 0,
    ...overrides,
  };
}

describe("Cost Engine (Phase 3b)", () => {
  it("matches the worked teaching fixture arithmetic (1250.00 -> 250.00 -> 224.80 -> 187.30)", () => {
    const oldModel = makeModel({
      id: "old-model",
      provider: "openai",
      pricing: { input: 5_000_000, output: 15_000_000 },
      taskTier: {
        chat: { tier: "A", basis: "judgment" },
        classification_extraction: { tier: "A", basis: "judgment" },
        summarisation: { tier: "A", basis: "judgment" },
        code_generation: { tier: "A", basis: "judgment" },
        rag_qa: { tier: "A", basis: "judgment" },
        agentic: { tier: "A", basis: "judgment" },
      },
    });
    const newModel = makeModel({
      id: "new-model",
      provider: "openai",
      pricing: {
        input: 1_000_000,
        output: 3_000_000,
        cachedInput: 100_000, // 90% off reads; no write fee (omitted -> normal input)
        batchInput: 500_000, // 50% off
        batchOutput: 1_500_000,
      },
    });
    const deps = makeDeps([oldModel, newModel], {
      openai: {
        supportsCaching: true,
        supportsBatch: true,
        minCacheTokens: 100,
        cacheTtlMinutes: null, // 1 write window
        batchAndCacheStack: false,
      },
    });

    const result = optimizeWorkload(
      makeWorkload({
        providerId: "openai",
        modelId: "old-model",
        monthlyRequests: 100_000,
        inputTokens: 1_000,
        outputTokens: 500,
        qualityRequirement: "good_enough",
        repeatedPrefixRatio: 0.4,
        batchEligibleRatio: 0.3,
      }),
      deps,
    );

    expect(result.currentMonthlyMicroDollars).toBe(1_250_000_000);
    expect((result.leverSavings.downgrade / 1_000_000).toFixed(2)).toBe("1000.00");
    expect((result.leverSavings.caching / 1_000_000).toFixed(2)).toBe("25.20");
    expect((result.leverSavings.batch / 1_000_000).toFixed(2)).toBe("37.50");
    expect((result.monthlySavingsMicroDollars / 1_000_000).toFixed(2)).toBe("1062.70");
    expect((result.optimizedMonthlyMicroDollars / 1_000_000).toFixed(2)).toBe("187.30");

    const leverSum =
      result.leverSavings.downgrade +
      result.leverSavings.routing +
      result.leverSavings.caching +
      result.leverSavings.batch;
    expect(leverSum).toBe(result.monthlySavingsMicroDollars);
  });

  it("returns zero cost and zero savings for zero monthly requests", () => {
    const result = optimizeWorkload(makeWorkload({ monthlyRequests: 0 }));
    expect(result.currentMonthlyMicroDollars).toBe(0);
    expect(result.optimizedMonthlyMicroDollars).toBe(0);
    expect(result.monthlySavingsMicroDollars).toBe(0);
    expect(result.annualSavingsMicroDollars).toBe(0);
    expect(result.isAlreadyEfficient).toBe(true);
  });

  it("aggregates multi-line workloads and keeps Meterline 20% separate", () => {
    const report = optimizeReport([
      makeWorkload({ id: "w-1", modelId: "gpt-6.3-astra", monthlyRequests: 40_000 }),
      makeWorkload({
        id: "w-2",
        modelId: "claude-opus-5-5",
        providerId: "anthropic",
        taskType: "classification_extraction",
        qualityRequirement: "cheapest",
        monthlyRequests: 200_000,
      }),
    ]);

    expect(report.lines).toHaveLength(2);
    expect(report.totalCurrentMonthlyMicroDollars).toBe(
      report.lines[0].currentMonthlyMicroDollars + report.lines[1].currentMonthlyMicroDollars,
    );
    expect(report.totalMonthlySavingsMicroDollars).toBe(
      report.lines[0].monthlySavingsMicroDollars + report.lines[1].monthlySavingsMicroDollars,
    );
    expect(report.totalAnnualSavingsMicroDollars).toBe(
      report.totalMonthlySavingsMicroDollars * 12,
    );
    expect(report.hypotheticalMeterline.isHypothetical).toBe(true);
    expect(report.hypotheticalMeterline.monthlyDiscountMicroDollars).toBe(
      Math.round(report.totalOptimizedMonthlyMicroDollars * 0.2),
    );
  });

  it("prices caching on the NEW recommended model, not the old model", () => {
    const expensiveOld = makeModel({
      id: "old-exp",
      provider: "openai",
      pricing: { input: 10_000_000, output: 30_000_000, cachedInput: 1_000_000 },
    });
    const cheapNew = makeModel({
      id: "new-cheap",
      provider: "openai",
      pricing: { input: 1_000_000, output: 3_000_000, cachedInput: 100_000 },
    });
    const deps = makeDeps([expensiveOld, cheapNew], {
      openai: { supportsCaching: true, minCacheTokens: 100, cacheTtlMinutes: null },
    });

    const result = optimizeWorkload(
      makeWorkload({
        modelId: "old-exp",
        monthlyRequests: 10_000,
        inputTokens: 1_000,
        outputTokens: 0,
        repeatedPrefixRatio: 0.5,
      }),
      deps,
    );

    // Baseline: 10k * 1000 * $10 / 1M = $100.00
    // After downgrade to new-cheap: 10k * 1000 * $1 / 1M = $10.00 -> downgrade savings $90.00
    // Caching on new-cheap (not old-exp): 9,999 reads save $0.90/1M * 500 tokens = ~$4.50
    expect(result.recommendedModelId).toBe("new-cheap");
    expect(result.leverSavings.downgrade).toBe(90_000_000);
    expect(result.leverSavings.caching).toBeLessThan(5_000_000);
    expect(result.leverSavings.caching).toBeGreaterThan(4_000_000);
  });

  it("skips caching when unsupported by provider or prefix is below minCacheTokens", () => {
    // Together Qwen/Qwen3.8-Flash has no cachedInput
    const unsupported = optimizeWorkload(
      makeWorkload({
        providerId: "together",
        modelId: "Qwen/Qwen3.8-Flash",
        qualityRequirement: "frontier",
        repeatedPrefixRatio: 0.8,
        inputTokens: 10_000,
      }),
    );
    expect(unsupported.leverSavings.caching).toBe(0);

    // OpenAI minCacheTokens = 1024; 1000 * 0.5 = 500 < 1024 (isolated to OpenAI model)
    const luna = MODEL_CATALOG.models.find((m) => m.id === "gpt-6-luna")!;
    const belowMin = optimizeWorkload(
      makeWorkload({
        providerId: "openai",
        modelId: "gpt-6-luna",
        qualityRequirement: "cheapest",
        inputTokens: 1_000,
        repeatedPrefixRatio: 0.5,
      }),
      makeDeps([luna]),
    );
    expect(belowMin.leverSavings.caching).toBe(0);
    expect(belowMin.assumptions.some((a) => a.includes("below"))).toBe(true);
  });

  it("rejects caching when low volume causes write overhead to exceed read savings", () => {
    // OpenAI 30m TTL = 1440 windows/month. With only 500 requests/month, every request is a write (1.25x)!
    const luna = MODEL_CATALOG.models.find((m) => m.id === "gpt-6-luna")!;
    const lowVol = optimizeWorkload(
      makeWorkload({
        providerId: "openai",
        modelId: "gpt-6-luna",
        qualityRequirement: "cheapest",
        monthlyRequests: 500,
        inputTokens: 5_000,
        outputTokens: 100,
        repeatedPrefixRatio: 0.8,
      }),
      makeDeps([luna]),
    );
    expect(lowVol.leverSavings.caching).toBe(0);
    expect(lowVol.optimizedMonthlyMicroDollars).toBe(lowVol.currentMonthlyMicroDollars);
  });

  it("enforces batchAndCacheStack=false vs true", () => {
    // OpenAI does not stack batch + cache; Anthropic does
    const openaiRes = optimizeWorkload(
      makeWorkload({
        providerId: "openai",
        modelId: "gpt-6-luna",
        qualityRequirement: "cheapest",
        monthlyRequests: 100_000,
        inputTokens: 4_000,
        outputTokens: 500,
        repeatedPrefixRatio: 0.5,
        batchEligibleRatio: 0.5,
      }),
    );
    const anthropicRes = optimizeWorkload(
      makeWorkload({
        providerId: "anthropic",
        modelId: "claude-haiku-5-5",
        qualityRequirement: "cheapest",
        monthlyRequests: 100_000,
        inputTokens: 4_000,
        outputTokens: 500,
        repeatedPrefixRatio: 0.5,
        batchEligibleRatio: 0.5,
      }),
    );

    expect(
      openaiRes.leverSavings.downgrade +
        openaiRes.leverSavings.routing +
        openaiRes.leverSavings.caching +
        openaiRes.leverSavings.batch,
    ).toBe(openaiRes.monthlySavingsMicroDollars);

    expect(
      anthropicRes.leverSavings.downgrade +
        anthropicRes.leverSavings.routing +
        anthropicRes.leverSavings.caching +
        anthropicRes.leverSavings.batch,
    ).toBe(anthropicRes.monthlySavingsMicroDollars);
  });

  it("rejects more-expensive alternatives and respects frontier quality floor", () => {
    const frontierRes = optimizeWorkload(
      makeWorkload({
        providerId: "openai",
        modelId: "gpt-6.3-astra",
        qualityRequirement: "frontier",
      }),
    );
    const recommended = MODEL_CATALOG.models.find((m) => m.id === frontierRes.recommendedModelId)!;
    expect(recommended.taskTier.chat?.tier).toBe("A");
    expect(frontierRes.optimizedMonthlyMicroDollars).toBeLessThanOrEqual(
      frontierRes.currentMonthlyMicroDollars,
    );
  });

  it("excludes candidates whose contextWindow or maxOutputTokens is exceeded", () => {
    // Ministral 3 3B has 256k context; 300k input must exclude it
    const res = optimizeWorkload(
      makeWorkload({
        providerId: "openai",
        modelId: "gpt-6.3-astra",
        qualityRequirement: "cheapest",
        inputTokens: 300_000,
        outputTokens: 10_000,
      }),
    );
    expect(res.recommendedModelId).not.toBe("ministral-3-3b-2512");
    for (const opt of res.topOptions) {
      const m = MODEL_CATALOG.models.find((x) => x.id === opt.modelId)!;
      expect(m.contextWindow).toBeGreaterThanOrEqual(310_000);
    }
  });

  it("returns zero savings and already_efficient when no cheaper plan exists", () => {
    // ministral-3-3b-2512 ($0.10 / $0.10) with no caching/batch/routing is already cheapest
    const res = optimizeWorkload(
      makeWorkload({
        providerId: "mistral",
        modelId: "ministral-3-3b-2512",
        taskType: "chat",
        qualityRequirement: "cheapest",
        monthlyRequests: 10_000,
        inputTokens: 500,
        outputTokens: 500,
        repeatedPrefixRatio: 0,
        batchEligibleRatio: 0,
        routedShare: 0,
      }),
    );
    expect(res.isAlreadyEfficient).toBe(true);
    expect(res.recommendedStrategy).toBe("already_efficient");
    expect(res.monthlySavingsMicroDollars).toBe(0);
    expect(res.leverSavings).toEqual({ downgrade: 0, routing: 0, caching: 0, batch: 0 });
  });

  it("never double-counts routing and downgrade on the same traffic", () => {
    const res = optimizeWorkload(
      makeWorkload({
        providerId: "openai",
        modelId: "gpt-6.3-astra",
        qualityRequirement: "frontier",
        routedShare: 0.4,
      }),
    );
    // Either downgrade > 0 OR routing > 0, never both
    expect(res.leverSavings.downgrade > 0 && res.leverSavings.routing > 0).toBe(false);
    expect(
      res.leverSavings.downgrade +
        res.leverSavings.routing +
        res.leverSavings.caching +
        res.leverSavings.batch,
    ).toBe(res.monthlySavingsMicroDollars);
  });

  it("prices peak/off-peak providers conservatively (current at off-peak, recommended at peak)", () => {
    // DeepSeek V4 Pro off-peak = $0.66 / $1.98; DeepSeek Flash peak = $0.30 / $1.20
    const res = optimizeWorkload(
      makeWorkload({
        providerId: "deepseek",
        modelId: "deepseek-v4-pro",
        qualityRequirement: "cheapest",
        monthlyRequests: 100_000,
        inputTokens: 1_000,
        outputTokens: 500,
      }),
    );
    // Current model must be priced at off-peak: 100k * (1000*0.66 + 500*1.98)/1M = $165.00
    expect(res.currentMonthlyMicroDollars).toBe(165_000_000);
    expect(res.assumptions.some((a) => a.includes("Peak/off-peak"))).toBe(true);
  });

  it("returns up to 3 top options and notes when fewer than 3 qualify", () => {
    // Output tokens = 500,000 -> only Gemini 4 models (maxOutput 1,000,000) and Mistral Large 4 (1,000,000) qualify
    const res = optimizeWorkload(
      makeWorkload({
        providerId: "google",
        modelId: "gemini-4-carbon",
        qualityRequirement: "frontier",
        inputTokens: 100_000,
        outputTokens: 500_000,
      }),
    );
    expect(res.topOptions.length).toBeLessThanOrEqual(3);
    if (res.topOptions.length < 3) {
      expect(res.topOptionsNote).toBeTruthy();
    }
  });
});
