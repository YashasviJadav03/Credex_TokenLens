import { z } from "zod";
import { MODEL_CATALOG, TaskTypeSchema } from "@/data/catalog";
import { ProviderIdSchema } from "@/data/provider-policies";
import type { QualityRequirement, Workload } from "./types";

const KNOWN_MODEL_IDS = new Set(MODEL_CATALOG.models.map((m) => m.id));

export const QualityRequirementSchema = z.enum([
  "frontier",
  "good_enough",
  "cheapest",
]);

export const WorkloadSchema = z
  .object({
    id: z.string().min(1),
    name: z
      .string()
      .trim()
      .min(1, "Give this workload line a short label")
      .max(80, "Label must be 80 characters or fewer"),
    providerId: ProviderIdSchema,
    modelId: z
      .string()
      .min(1, "Select a model")
      .refine((id) => KNOWN_MODEL_IDS.has(id), "Unknown model selected"),
    monthlyRequests: z
      .number({ error: "Enter a whole number" })
      .int("Must be a whole number")
      .min(0, "Cannot be negative")
      .max(1_000_000_000, "Maximum 1B requests/month"),
    inputTokens: z
      .number({ error: "Enter a whole number" })
      .int("Must be a whole number")
      .min(1, "At least 1 input token")
      .max(2_000_000, "Exceeds 2M token limit"),
    outputTokens: z
      .number({ error: "Enter a whole number" })
      .int("Must be a whole number")
      .min(0, "Cannot be negative")
      .max(1_000_000, "Exceeds 1M token limit"),
    taskType: TaskTypeSchema,
    qualityRequirement: QualityRequirementSchema,
    repeatedPrefixRatio: z
      .number()
      .min(0, "Between 0% and 100%")
      .max(1, "Between 0% and 100%"),
    batchEligibleRatio: z
      .number()
      .min(0, "Between 0% and 100%")
      .max(1, "Between 0% and 100%"),
    routedShare: z
      .number()
      .min(0, "Between 0% and 100%")
      .max(1, "Between 0% and 100%"),
  })
  .superRefine((w, ctx) => {
    const model = MODEL_CATALOG.models.find((m) => m.id === w.modelId);
    if (model && model.provider !== w.providerId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["modelId"],
        message: "Selected model does not belong to the chosen provider",
      });
    }
  });

export const WorkloadListSchema = z.object({
  workloads: z.array(WorkloadSchema).min(1, "Add at least one workload line").max(10),
});

export type WorkloadFormValues = z.infer<typeof WorkloadListSchema>;

/**
 * Default routing share: 20% for chat and RAG (unless qualityRequirement is frontier),
 * 0% for all other task types and frontier lines.
 */
export function getDefaultRoutedShare(
  taskType: Workload["taskType"],
  qualityRequirement: QualityRequirement,
): number {
  if (qualityRequirement === "frontier") return 0;
  if (taskType === "chat" || taskType === "rag_qa") return 0.2;
  return 0;
}
