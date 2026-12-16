import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { MODEL_CATALOG } from "@/data/catalog";
import { optimizeWorkload } from "@/features/optimizer/engine";
import type { QualityRequirement, Workload } from "@/features/optimizer/types";

const activeModels = MODEL_CATALOG.models.filter((m) => !m.deprecated);

const workloadArb: fc.Arbitrary<Workload> = fc
  .record({
    model: fc.constantFrom(...activeModels),
    monthlyRequests: fc.integer({ min: 0, max: 2_000_000 }),
    inputTokens: fc.integer({ min: 10, max: 50_000 }),
    outputTokens: fc.integer({ min: 10, max: 20_000 }),
    taskType: fc.constantFrom(
      "chat",
      "classification_extraction",
      "summarisation",
      "code_generation",
      "rag_qa",
      "agentic",
    ),
    qualityRequirement: fc.constantFrom<QualityRequirement>(
      "frontier",
      "good_enough",
      "cheapest",
    ),
    repeatedPrefixRatio: fc.double({ min: 0, max: 1, noNaN: true }),
    batchEligibleRatio: fc.double({ min: 0, max: 1, noNaN: true }),
    routedShare: fc.constantFrom(0, 0.2, 0.4),
  })
  .map((r) => ({
    id: "prop-1",
    name: "Property Workload",
    providerId: r.model.provider,
    modelId: r.model.id,
    monthlyRequests: r.monthlyRequests,
    inputTokens: r.inputTokens,
    outputTokens: r.outputTokens,
    taskType: r.taskType,
    qualityRequirement: r.qualityRequirement,
    repeatedPrefixRatio: r.repeatedPrefixRatio,
    batchEligibleRatio: r.batchEligibleRatio,
    routedShare: r.routedShare,
  }));

describe("Cost Engine Property Tests (fast-check)", () => {
  it("optimized <= baseline, every lever >= 0, and levers sum exactly to total savings", () => {
    fc.assert(
      fc.property(workloadArb, (workload) => {
        const res = optimizeWorkload(workload);
        expect(res.optimizedMonthlyMicroDollars).toBeLessThanOrEqual(
          res.currentMonthlyMicroDollars,
        );
        expect(res.leverSavings.downgrade).toBeGreaterThanOrEqual(0);
        expect(res.leverSavings.routing).toBeGreaterThanOrEqual(0);
        expect(res.leverSavings.caching).toBeGreaterThanOrEqual(0);
        expect(res.leverSavings.batch).toBeGreaterThanOrEqual(0);

        const leverSum =
          res.leverSavings.downgrade +
          res.leverSavings.routing +
          res.leverSavings.caching +
          res.leverSavings.batch;
        expect(leverSum).toBe(res.monthlySavingsMicroDollars);
        expect(res.leverSavings.downgrade > 0 && res.leverSavings.routing > 0).toBe(false);
      }),
      { numRuns: 100 },
    );
  });

  it("is monotonic in request count (more requests never cost less)", () => {
    fc.assert(
      fc.property(
        workloadArb,
        fc.integer({ min: 1, max: 500_000 }),
        (workload, extraRequests) => {
          const low = optimizeWorkload(workload);
          const high = optimizeWorkload({
            ...workload,
            monthlyRequests: workload.monthlyRequests + extraRequests,
          });
          expect(high.currentMonthlyMicroDollars).toBeGreaterThanOrEqual(
            low.currentMonthlyMicroDollars,
          );
          expect(high.optimizedMonthlyMicroDollars).toBeGreaterThanOrEqual(
            low.optimizedMonthlyMicroDollars,
          );
        },
      ),
      { numRuns: 75 },
    );
  });

  it("zero requests always yields zero baseline and zero optimized cost", () => {
    fc.assert(
      fc.property(workloadArb, (workload) => {
        const res = optimizeWorkload({ ...workload, monthlyRequests: 0 });
        expect(res.currentMonthlyMicroDollars).toBe(0);
        expect(res.optimizedMonthlyMicroDollars).toBe(0);
        expect(res.monthlySavingsMicroDollars).toBe(0);
      }),
      { numRuns: 50 },
    );
  });
});
