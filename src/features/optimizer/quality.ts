import type { CatalogModel, QualityTier, TaskType } from "@/data/catalog";
import type { QualityRequirement, Workload } from "./types";

const ALLOWED_TIERS: Record<QualityRequirement, readonly QualityTier[]> = {
  frontier: ["A"],
  good_enough: ["A", "B"],
  cheapest: ["A", "B", "C"],
};

export function meetsQualityFloor(
  model: CatalogModel,
  taskType: TaskType,
  requirement: QualityRequirement,
): boolean {
  const entry = model.taskTier[taskType];
  if (!entry) return false;
  return ALLOWED_TIERS[requirement].includes(entry.tier);
}

export function fitsContextAndOutput(
  model: CatalogModel,
  inputTokens: number,
  outputTokens: number,
): boolean {
  if (inputTokens + outputTokens > model.contextWindow) {
    return false;
  }
  if (model.maxOutputTokens !== null && outputTokens > model.maxOutputTokens) {
    return false;
  }
  return true;
}

export function isEligibleCandidate(
  model: CatalogModel,
  workload: Workload,
): boolean {
  if (model.deprecated) return false;
  if (!fitsContextAndOutput(model, workload.inputTokens, workload.outputTokens)) {
    return false;
  }
  return meetsQualityFloor(model, workload.taskType, workload.qualityRequirement);
}

/**
 * Finds eligible small/routing models (any non-null tier, preferring C or B)
 * that fit context/output limits. Used only when the user explicitly sets routedShare > 0.
 */
export function isEligibleRoutingTarget(
  model: CatalogModel,
  workload: Workload,
): boolean {
  if (model.deprecated) return false;
  if (!fitsContextAndOutput(model, workload.inputTokens, workload.outputTokens)) {
    return false;
  }
  return model.taskTier[workload.taskType] !== null;
}
