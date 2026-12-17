import type {
  HypotheticalMeterlineSummary,
  LeverSavings,
  LineOptimizationResult,
  OptimizationReport,
} from "@/features/optimizer/types";

export interface PublicReportLineDto {
  lineLabel: string; // e.g. "Line 1 - chat" (never user-typed workload name)
  taskType: LineOptimizationResult["taskType"];
  currentModelId: string;
  currentProvider: LineOptimizationResult["currentProvider"];
  currentMonthlyMicroDollars: number;
  optimizedMonthlyMicroDollars: number;
  monthlySavingsMicroDollars: number;
  annualSavingsMicroDollars: number;
  recommendedStrategy: LineOptimizationResult["recommendedStrategy"];
  recommendedModelId: string;
  recommendedProvider: LineOptimizationResult["recommendedProvider"];
  reason: string;
  confidence: LineOptimizationResult["confidence"];
  leverSavings: LeverSavings;
  topOptions: LineOptimizationResult["topOptions"];
  topOptionsNote: string | null;
  assumptions: string[];
  isAlreadyEfficient: boolean;
}

export interface PublicReportDto {
  id: string;
  catalogVersion: string;
  checkedAt: string;
  createdAt: string;
  lines: PublicReportLineDto[];
  totalCurrentMonthlyMicroDollars: number;
  totalOptimizedMonthlyMicroDollars: number;
  totalMonthlySavingsMicroDollars: number;
  totalAnnualSavingsMicroDollars: number;
  totalLeverSavings: LeverSavings;
  hypotheticalMeterline: HypotheticalMeterlineSummary;
}

export interface StoredReportRow {
  id: string;
  result_snapshot: OptimizationReport;
  catalog_version: string;
  created_at: string;
  // Extra fields that might exist on a row are explicitly ignored by the whitelist
  [key: string]: unknown;
}

/**
 * Whitelisted public DTO mapper.
 * Explicitly strips email, company, role, raw text, and user-typed workload names.
 */
export function toPublicReportDto(row: StoredReportRow): PublicReportDto {
  const r = row.result_snapshot;

  const lines: PublicReportLineDto[] = r.lines.map((line, index) => ({
    lineLabel: `Line ${index + 1} - ${line.taskType.replace("_", " ")}`,
    taskType: line.taskType,
    currentModelId: line.currentModelId,
    currentProvider: line.currentProvider,
    currentMonthlyMicroDollars: line.currentMonthlyMicroDollars,
    optimizedMonthlyMicroDollars: line.optimizedMonthlyMicroDollars,
    monthlySavingsMicroDollars: line.monthlySavingsMicroDollars,
    annualSavingsMicroDollars: line.annualSavingsMicroDollars,
    recommendedStrategy: line.recommendedStrategy,
    recommendedModelId: line.recommendedModelId,
    recommendedProvider: line.recommendedProvider,
    reason: line.reason,
    confidence: line.confidence,
    leverSavings: {
      downgrade: line.leverSavings.downgrade,
      routing: line.leverSavings.routing,
      caching: line.leverSavings.caching,
      batch: line.leverSavings.batch,
    },
    topOptions: line.topOptions.map((opt) => ({
      modelId: opt.modelId,
      displayName: opt.displayName,
      provider: opt.provider,
      monthlyCostMicroDollars: opt.monthlyCostMicroDollars,
      qualityTier: opt.qualityTier,
      basis: opt.basis,
      tradeOff: opt.tradeOff,
    })),
    topOptionsNote: line.topOptionsNote,
    assumptions: [...line.assumptions],
    isAlreadyEfficient: line.isAlreadyEfficient,
  }));

  return {
    id: row.id,
    catalogVersion: row.catalog_version ?? r.catalogVersion,
    checkedAt: r.checkedAt,
    createdAt: row.created_at,
    lines,
    totalCurrentMonthlyMicroDollars: r.totalCurrentMonthlyMicroDollars,
    totalOptimizedMonthlyMicroDollars: r.totalOptimizedMonthlyMicroDollars,
    totalMonthlySavingsMicroDollars: r.totalMonthlySavingsMicroDollars,
    totalAnnualSavingsMicroDollars: r.totalAnnualSavingsMicroDollars,
    totalLeverSavings: {
      downgrade: r.totalLeverSavings.downgrade,
      routing: r.totalLeverSavings.routing,
      caching: r.totalLeverSavings.caching,
      batch: r.totalLeverSavings.batch,
    },
    hypotheticalMeterline: {
      discountRate: r.hypotheticalMeterline.discountRate,
      monthlyDiscountMicroDollars: r.hypotheticalMeterline.monthlyDiscountMicroDollars,
      monthlyCostAfterMeterlineMicroDollars:
        r.hypotheticalMeterline.monthlyCostAfterMeterlineMicroDollars,
      annualAdditionalSavingsMicroDollars:
        r.hypotheticalMeterline.annualAdditionalSavingsMicroDollars,
      isHypothetical: true,
      label: r.hypotheticalMeterline.label,
    },
  };
}
