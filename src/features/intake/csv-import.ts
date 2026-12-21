import { MODEL_CATALOG } from "@/data/catalog";
import type { ProviderId } from "@/data/provider-policies";
import type { Workload } from "@/features/optimizer/types";
import { getDefaultRoutedShare } from "@/features/optimizer/workload-schema";

export interface CsvImportResult {
  workloads: Workload[];
  warnings: string[];
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function inferProviderAndModel(rawModel: string): {
  providerId: ProviderId;
  modelId: string;
  matchedExact: boolean;
} {
  const normalized = rawModel.trim().toLowerCase();
  const exact = MODEL_CATALOG.models.find(
    (m) => m.id.toLowerCase() === normalized || m.displayName.toLowerCase() === normalized,
  );
  if (exact) {
    return { providerId: exact.provider, modelId: exact.id, matchedExact: true };
  }

  if (normalized.includes("claude") || normalized.includes("haiku") || normalized.includes("sonnet") || normalized.includes("opus") || normalized.includes("fable")) {
    const fallback = normalized.includes("haiku")
      ? "claude-haiku-5-5"
      : normalized.includes("sonnet")
        ? "claude-sonnet-5-5"
        : normalized.includes("fable")
          ? "claude-fable-5-2"
          : "claude-opus-5-5";
    return { providerId: "anthropic", modelId: fallback, matchedExact: false };
  }

  if (normalized.includes("gemini")) {
    const fallback = normalized.includes("lite")
      ? "gemini-3.5-flash-lite"
      : normalized.includes("flash")
        ? "gemini-3.8-flash"
        : "gemini-4-carbon";
    return { providerId: "google", modelId: fallback, matchedExact: false };
  }

  if (normalized.includes("mistral") || normalized.includes("ministral")) {
    const fallback = normalized.includes("ministral")
      ? "ministral-3-3b-2512"
      : normalized.includes("small")
        ? "mistral-small-2603"
        : "mistral-large-4-0";
    return { providerId: "mistral", modelId: fallback, matchedExact: false };
  }

  if (normalized.includes("deepseek")) {
    const fallback = normalized.includes("flash") ? "deepseek-flash" : "deepseek-v4-pro";
    return { providerId: "deepseek", modelId: fallback, matchedExact: false };
  }

  if (normalized.includes("qwen") || normalized.includes("hy4") || normalized.includes("together")) {
    const fallback = normalized.includes("3.5")
      ? "Qwen/Qwen3.5-9B"
      : normalized.includes("3.8")
        ? "Qwen/Qwen3.8-Flash"
        : "Qwen/Qwen4-Max";
    return { providerId: "together", modelId: fallback, matchedExact: false };
  }

  // Default OpenAI family mapping (e.g. gpt-4o, gpt-6.3-astra, etc.)
  const fallback =
    normalized.includes("mini") || normalized.includes("nano") || normalized.includes("luna")
      ? "gpt-6-luna"
      : "gpt-6.3-astra";
  return { providerId: "openai", modelId: fallback, matchedExact: false };
}

/**
 * Parses an OpenAI or Anthropic console usage CSV export into structured TokenLens workloads.
 * Groups rows by model, sums requests, and averages input/output tokens per request.
 */
export function parseUsageCsv(csvText: string): CsvImportResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    throw new Error("CSV must include a header row and at least one usage row.");
  }

  const headers = parseCsvLine(lines[0]).map((h) =>
    h.toLowerCase().replace(/[^a-z0-9_]/g, "_"),
  );

  const findCol = (candidates: string[]) =>
    headers.findIndex((h) => candidates.some((c) => h === c || h.includes(c)));

  const modelIdx = findCol(["model", "model_id", "model_name"]);
  const reqIdx = findCol(["num_requests", "n_requests", "requests", "request_count"]);
  const inIdx = findCol([
    "prompt_tokens",
    "input_tokens",
    "context_tokens",
    "uncached_input_tokens",
  ]);
  const cachedInIdx = findCol(["cache_read_input_tokens", "cached_tokens", "cached_input_tokens"]);
  const outIdx = findCol(["completion_tokens", "output_tokens", "generated_tokens"]);

  if (modelIdx === -1 || inIdx === -1 || outIdx === -1) {
    throw new Error(
      "Could not find required columns. Expected model, input/prompt tokens, and output/completion tokens.",
    );
  }

  const grouped = new Map<
    string,
    { requests: number; inputTokens: number; cachedTokens: number; outputTokens: number }
  >();

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const rawModel = cols[modelIdx]?.trim();
    if (!rawModel) continue;

    const reqs = reqIdx !== -1 ? Math.max(1, Number(cols[reqIdx]) || 1) : 1;
    const inp = Math.max(0, Number(cols[inIdx]) || 0);
    const cached = cachedInIdx !== -1 ? Math.max(0, Number(cols[cachedInIdx]) || 0) : 0;
    const out = Math.max(0, Number(cols[outIdx]) || 0);

    const prev = grouped.get(rawModel) ?? {
      requests: 0,
      inputTokens: 0,
      cachedTokens: 0,
      outputTokens: 0,
    };
    grouped.set(rawModel, {
      requests: prev.requests + reqs,
      inputTokens: prev.inputTokens + inp + cached,
      cachedTokens: prev.cachedTokens + cached,
      outputTokens: prev.outputTokens + out,
    });
  }

  if (grouped.size === 0) {
    throw new Error("No valid usage rows found in CSV.");
  }

  const warnings: string[] = [];
  const workloads: Workload[] = [];
  let idx = 1;

  for (const [rawModel, stats] of grouped.entries()) {
    if (workloads.length >= 10) {
      warnings.push("Imported the first 10 models (TokenLens maximum per audit).");
      break;
    }

    const mapped = inferProviderAndModel(rawModel);
    if (!mapped.matchedExact) {
      warnings.push(
        `Mapped "${rawModel}" to closest catalog model "${mapped.modelId}" — verify before calculating.`,
      );
    }

    const avgIn = Math.max(1, Math.round(stats.inputTokens / stats.requests));
    const avgOut = Math.max(0, Math.round(stats.outputTokens / stats.requests));
    const prefixRatio =
      stats.inputTokens > 0
        ? Math.min(1, Math.round((stats.cachedTokens / stats.inputTokens) * 20) / 20)
        : 0;

    workloads.push({
      id: `csv-${Date.now()}-${idx}`,
      name: `${rawModel} (CSV import)`,
      providerId: mapped.providerId,
      modelId: mapped.modelId,
      monthlyRequests: Math.min(1_000_000_000, Math.round(stats.requests)),
      inputTokens: Math.min(2_000_000, avgIn),
      outputTokens: Math.min(1_000_000, avgOut),
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixRatio: prefixRatio,
      batchEligibleRatio: 0,
      routedShare: getDefaultRoutedShare("chat", "good_enough"),
    });
    idx++;
  }

  return { workloads, warnings };
}
