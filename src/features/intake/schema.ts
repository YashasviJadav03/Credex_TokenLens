import { z } from "zod";
import { MODEL_CATALOG, TaskTypeSchema } from "@/data/catalog";
import { ProviderIdSchema } from "@/data/provider-policies";
import { QualityRequirementSchema } from "@/features/optimizer/workload-schema";

const KNOWN_MODEL_MAP = new Map(MODEL_CATALOG.models.map((m) => [m.id, m]));

export const MAX_INTAKE_CHARS = 3_000;
export const MAX_INTAKE_OUTPUT_TOKENS = 1_500;
export const MAX_INTAKE_WORKLOADS = 10;

export const IntakeRequestSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(10, "Please describe your workload in at least 10 characters.")
      .max(MAX_INTAKE_CHARS, `Description must be ${MAX_INTAKE_CHARS} characters or fewer.`),
  })
  .strict();

export const ProvenanceSchema = z.enum(["explicit", "inferred", "missing"]);
export type FieldProvenance = z.infer<typeof ProvenanceSchema>;

export const ExtractedWorkloadSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    providerId: ProviderIdSchema.nullable(),
    modelId: z.string().nullable(),
    monthlyRequests: z.number().int().min(0).max(1_000_000_000).nullable(),
    inputTokens: z.number().int().min(1).max(2_000_000).nullable(),
    outputTokens: z.number().int().min(0).max(1_000_000).nullable(),
    taskType: TaskTypeSchema.nullable(),
    qualityRequirement: QualityRequirementSchema.nullable(),
    repeatedPrefixRatio: z.number().min(0).max(1).nullable(),
    batchEligibleRatio: z.number().min(0).max(1).nullable(),
    provenance: z
      .object({
        providerId: ProvenanceSchema,
        modelId: ProvenanceSchema,
        monthlyRequests: ProvenanceSchema,
        inputTokens: ProvenanceSchema,
        outputTokens: ProvenanceSchema,
        taskType: ProvenanceSchema,
        qualityRequirement: ProvenanceSchema,
        repeatedPrefixRatio: ProvenanceSchema,
        batchEligibleRatio: ProvenanceSchema,
      })
      .strict(),
    notes: z.array(z.string().max(240)).max(6).default([]),
  })
  .strict()
  .transform((w) => {
    const notes = [...w.notes];
    let modelId = w.modelId;
    let providerId = w.providerId;
    const provenance = { ...w.provenance };

    if (modelId !== null) {
      const known = KNOWN_MODEL_MAP.get(modelId);
      if (!known) {
        notes.push(
          `Model "${modelId}" is not in our verified catalog; please select an exact model.`,
        );
        modelId = null;
        provenance.modelId = "missing";
      } else if (providerId === null) {
        providerId = known.provider;
        provenance.providerId = "inferred";
      }
    }

    if (modelId === null && provenance.modelId !== "missing") {
      provenance.modelId = "missing";
    }

    return {
      ...w,
      providerId,
      modelId,
      provenance,
      notes,
    };
  });

export type ExtractedWorkload = z.infer<typeof ExtractedWorkloadSchema>;

export const IntakeOutputSchema = z
  .object({
    workloads: z.array(ExtractedWorkloadSchema).min(1).max(MAX_INTAKE_WORKLOADS),
  })
  .strict();

export type IntakeOutput = z.infer<typeof IntakeOutputSchema>;
