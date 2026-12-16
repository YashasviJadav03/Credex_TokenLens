import { z } from "zod";
import rawCatalog from "./model-catalog.json";
import { PROVIDER_POLICIES, ProviderIdSchema } from "./provider-policies";

export const TaskTypeSchema = z.enum([
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
]);

export type TaskType = z.infer<typeof TaskTypeSchema>;

export const QualityTierSchema = z.enum(["A", "B", "C"]);
export type QualityTier = z.infer<typeof QualityTierSchema>;

export const TaskTierEntrySchema = z
  .object({
    tier: QualityTierSchema,
    basis: z.enum(["benchmark", "judgment"]),
    evidenceUrl: z.string().url().optional(),
  })
  .strict();

export type TaskTierEntry = z.infer<typeof TaskTierEntrySchema>;

export const ModelPricingSchema = z
  .object({
    input: z.number().int().nonnegative(),
    output: z.number().int().nonnegative(),
    cachedInput: z.number().int().nonnegative().optional(),
    cacheWrite: z.number().int().nonnegative().optional(),
    batchInput: z.number().int().nonnegative().optional(),
    batchOutput: z.number().int().nonnegative().optional(),
    peakInput: z.number().int().nonnegative().optional(),
    peakCachedInput: z.number().int().nonnegative().optional(),
    peakOutput: z.number().int().nonnegative().optional(),
  })
  .strict();

export type ModelPricing = z.infer<typeof ModelPricingSchema>;

export const ModelSchema = z
  .object({
    id: z.string().min(1),
    provider: ProviderIdSchema,
    displayName: z.string().min(1),
    tierLabel: z.enum(["flagship", "upper-mid", "mid", "small-mid", "small", "smallest"]),
    deprecated: z.boolean().default(false),
    contextWindow: z.number().int().positive(),
    maxOutputTokens: z.number().int().positive().nullable(),
    minCacheTokensOverride: z.number().int().positive().optional(),
    pricing: ModelPricingSchema,
    taskTier: z.object({
      chat: TaskTierEntrySchema.nullable(),
      classification_extraction: TaskTierEntrySchema.nullable(),
      summarisation: TaskTierEntrySchema.nullable(),
      code_generation: TaskTierEntrySchema.nullable(),
      rag_qa: TaskTierEntrySchema.nullable(),
      agentic: TaskTierEntrySchema.nullable(),
    }),
    pricingSource: z.string().url(),
    checkedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .strict()
  .superRefine((model, ctx) => {
    const policy = PROVIDER_POLICIES[model.provider];
    if (!policy.supportsCaching && (model.pricing.cachedInput !== undefined || model.pricing.cacheWrite !== undefined)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Model ${model.id} has caching prices but provider ${model.provider} policy does not support caching.`,
      });
    }
    if (!policy.supportsBatch && (model.pricing.batchInput !== undefined || model.pricing.batchOutput !== undefined)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Model ${model.id} has batch prices but provider ${model.provider} policy does not support batch.`,
      });
    }
    if (
      !policy.supportsPeakPricing &&
      (model.pricing.peakInput !== undefined ||
        model.pricing.peakCachedInput !== undefined ||
        model.pricing.peakOutput !== undefined)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Model ${model.id} has peak prices but provider ${model.provider} policy does not support peak pricing.`,
      });
    }
  });

export type CatalogModel = z.infer<typeof ModelSchema>;

export const ModelCatalogSchema = z
  .object({
    catalogVersion: z.string().min(1),
    checkedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    models: z.array(ModelSchema).min(18),
  })
  .strict();

export type ModelCatalog = z.infer<typeof ModelCatalogSchema>;

export const MODEL_CATALOG: ModelCatalog = ModelCatalogSchema.parse(rawCatalog);

export function getModelById(modelId: string): CatalogModel | undefined {
  return MODEL_CATALOG.models.find((m) => m.id === modelId);
}
