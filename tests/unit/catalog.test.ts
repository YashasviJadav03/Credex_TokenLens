import { describe, expect, it } from "vitest";
import { MODEL_CATALOG, ModelCatalogSchema, getModelById } from "@/data/catalog";
import { PROVIDER_POLICIES, ProviderIdSchema } from "@/data/provider-policies";

describe("Verified Model Catalog & Provider Policies", () => {
  it("validates the catalog against ModelCatalogSchema and has >= 18 models", () => {
    const parsed = ModelCatalogSchema.parse(MODEL_CATALOG);
    expect(parsed.catalogVersion).toBe("2026-12-16.1");
    expect(parsed.models.length).toBeGreaterThanOrEqual(18);
  });

  it("includes all six required providers", () => {
    const expectedProviders = ProviderIdSchema.options;
    const catalogProviders = new Set(MODEL_CATALOG.models.map((m) => m.provider));
    for (const provider of expectedProviders) {
      expect(catalogProviders.has(provider)).toBe(true);
      expect(PROVIDER_POLICIES[provider]).toBeDefined();
    }
  });

  it("requires pricingSource URL, checkedAt date, and integer micro-dollar prices on every model", () => {
    for (const model of MODEL_CATALOG.models) {
      expect(model.pricingSource).toMatch(/^https?:\/\//);
      expect(model.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isInteger(model.pricing.input)).toBe(true);
      expect(Number.isInteger(model.pricing.output)).toBe(true);
    }
  });

  it("gates optional price fields by provider policy", () => {
    for (const model of MODEL_CATALOG.models) {
      const policy = PROVIDER_POLICIES[model.provider];
      if (!policy.supportsCaching) {
        expect(model.pricing.cachedInput).toBeUndefined();
        expect(model.pricing.cacheWrite).toBeUndefined();
      }
      if (!policy.supportsBatch) {
        expect(model.pricing.batchInput).toBeUndefined();
        expect(model.pricing.batchOutput).toBeUndefined();
      }
      if (!policy.supportsPeakPricing) {
        expect(model.pricing.peakInput).toBeUndefined();
        expect(model.pricing.peakCachedInput).toBeUndefined();
        expect(model.pricing.peakOutput).toBeUndefined();
      }
    }
  });

  it("documents DeepSeek tierGaps without inventing a third model", () => {
    const deepseekModels = MODEL_CATALOG.models.filter((m) => m.provider === "deepseek");
    expect(deepseekModels).toHaveLength(2);
    expect(PROVIDER_POLICIES.deepseek.tierGaps).toBeTruthy();
  });

  it("looks up models by id via getModelById", () => {
    expect(getModelById("claude-sonnet-5-5")?.pricing.input).toBe(2_000_000);
    expect(getModelById("non-existent-model")).toBeUndefined();
  });
});
