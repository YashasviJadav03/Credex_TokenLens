import { z } from "zod";

export const ProviderIdSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "together",
]);

export type ProviderId = z.infer<typeof ProviderIdSchema>;

export const ProviderPolicySchema = z.object({
  providerId: ProviderIdSchema,
  displayName: z.string().min(1),
  supportsCaching: z.boolean(),
  supportsBatch: z.boolean(),
  supportsPeakPricing: z.boolean(),
  minCacheTokens: z.number().int().positive().nullable(),
  cacheTtlMinutes: z.number().int().positive().nullable(),
  cacheWriteMultiplier: z.number().nonnegative().nullable(),
  batchDiscount: z.number().min(0).max(1).nullable(),
  batchAndCacheStack: z.boolean(),
  tierGaps: z.string().nullable(),
  policyNotes: z.string().min(1),
});

export type ProviderPolicy = z.infer<typeof ProviderPolicySchema>;

export const PROVIDER_POLICIES: Record<ProviderId, ProviderPolicy> = {
  openai: ProviderPolicySchema.parse({
    providerId: "openai",
    displayName: "OpenAI",
    supportsCaching: true,
    supportsBatch: true,
    supportsPeakPricing: false,
    minCacheTokens: 1024,
    cacheTtlMinutes: 30,
    cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5,
    batchAndCacheStack: false,
    tierGaps: null,
    policyNotes:
      "Min 1,024 cacheable tokens; 30m (1.25x write) or 12h (2.5x write) TTL; 50% Batch discount; batch+cache stacking conservatively disabled.",
  }),
  anthropic: ProviderPolicySchema.parse({
    providerId: "anthropic",
    displayName: "Anthropic",
    supportsCaching: true,
    supportsBatch: true,
    supportsPeakPricing: false,
    minCacheTokens: 4096,
    cacheTtlMinutes: 5,
    cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5,
    batchAndCacheStack: true,
    tierGaps: null,
    policyNotes:
      "Min 4,096 cacheable tokens (512 for claude-haiku-5-5); 5m (1.25x) or 60m (2.0x) TTL; prompt caching stacks with 50% Batch API discount.",
  }),
  google: ProviderPolicySchema.parse({
    providerId: "google",
    displayName: "Google Gemini",
    supportsCaching: true,
    supportsBatch: true,
    supportsPeakPricing: false,
    minCacheTokens: 4096,
    cacheTtlMinutes: null,
    cacheWriteMultiplier: 0,
    batchDiscount: 0.5,
    batchAndCacheStack: true,
    tierGaps: null,
    policyNotes:
      "Implicit caching on Gemini 4 has $0 write fee through 2027-01-11; min 4,096 tokens; Gemini 4 Batch context caching stacks at 0.05x of Batch input.",
  }),
  mistral: ProviderPolicySchema.parse({
    providerId: "mistral",
    displayName: "Mistral",
    supportsCaching: true,
    supportsBatch: true,
    supportsPeakPricing: false,
    minCacheTokens: 64,
    cacheTtlMinutes: null,
    cacheWriteMultiplier: 0,
    batchDiscount: 0.5,
    batchAndCacheStack: false,
    tierGaps:
      "Mistral's active official catalog has flagship (mistral-large-4-0), small (mistral-small-2603), and smallest (ministral-3-3b-2512) models; deprecated tracker-only mid-tier models (mistral-medium-3-5, mistral-large-2512) were excluded.",
    policyNotes:
      "64-token cache blocks billed at 10% of standard input with no documented write surcharge; cache TTL unpublished; 50% Batch discount; batch+cache stacking disabled.",
  }),
  deepseek: ProviderPolicySchema.parse({
    providerId: "deepseek",
    displayName: "DeepSeek",
    supportsCaching: true,
    supportsBatch: false,
    supportsPeakPricing: true,
    minCacheTokens: 64,
    cacheTtlMinutes: null,
    cacheWriteMultiplier: 0,
    batchDiscount: 0.5,
    batchAndCacheStack: true,
    tierGaps:
      "DeepSeek officially offers only 2 active model tiers (deepseek-v4-pro flagship and deepseek-flash small/fast) with no distinct mid-tier model.",
    policyNotes:
      "64-token disk auto-cache ($0 write, system-managed TTL); no 24h Batch API—uses Peak/Off-Peak UTC schedule (50% Off-Peak) which stacks with Cache Hit.",
  }),
  together: ProviderPolicySchema.parse({
    providerId: "together",
    displayName: "Together AI",
    supportsCaching: true,
    supportsBatch: false,
    supportsPeakPricing: false,
    minCacheTokens: null,
    cacheTtlMinutes: null,
    cacheWriteMultiplier: 0,
    batchDiscount: null,
    batchAndCacheStack: false,
    tierGaps: null,
    policyNotes:
      "Open-weight serverless models; Qwen4-Max and Hy4 support shared best-effort caching; batch eligibility and stacking conservatively disabled where unconfirmed per-model.",
  }),
};
