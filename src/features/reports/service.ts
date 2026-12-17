import { nanoid } from "nanoid";
import type { SupabaseClient } from "@supabase/supabase-js";
import { optimizeReport } from "@/features/optimizer/engine";
import type { Workload } from "@/features/optimizer/types";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { toPublicReportDto, type PublicReportDto, type StoredReportRow } from "./dto";

export interface ReportStore {
  insertReport(row: {
    id: string;
    input_snapshot: unknown;
    result_snapshot: unknown;
    catalog_version: string;
  }): Promise<{ error: string | null }>;
  findReportById(id: string): Promise<StoredReportRow | null>;
}

export function createSupabaseReportStore(
  client: SupabaseClient | null = getSupabaseServerClient(),
): ReportStore | null {
  if (!client) return null;
  return {
    async insertReport(row) {
      const { error } = await client.from("reports").insert(row);
      return { error: error ? error.message : null };
    },
    async findReportById(id) {
      const { data, error } = await client
        .from("reports")
        .select("id, result_snapshot, catalog_version, created_at")
        .eq("id", id)
        .maybeSingle();
      if (error || !data) return null;
      return data as StoredReportRow;
    },
  };
}

export async function createAndPersistReport(
  workloads: Workload[],
  store: ReportStore | null = createSupabaseReportStore(),
): Promise<
  | { success: true; id: string; report: PublicReportDto }
  | { success: false; code: "DB_UNAVAILABLE" | "DB_ERROR"; message: string }
> {
  if (!store) {
    return {
      success: false,
      code: "DB_UNAVAILABLE",
      message: "Database is not configured.",
    };
  }

  // Always recompute deterministically on the server
  const computed = optimizeReport(workloads);
  const id = nanoid(21);
  const createdAt = new Date().toISOString();

  // Strip user-typed names from stored input snapshot as well
  const sanitizedInput = workloads.map((w, idx) => ({
    ...w,
    name: `Line ${idx + 1} - ${w.taskType.replace("_", " ")}`,
  }));

  const { error } = await store.insertReport({
    id,
    input_snapshot: sanitizedInput,
    result_snapshot: computed,
    catalog_version: computed.catalogVersion,
  });

  if (error) {
    return {
      success: false,
      code: "DB_ERROR",
      message: "Failed to save report.",
    };
  }

  return {
    success: true,
    id,
    report: toPublicReportDto({
      id,
      result_snapshot: computed,
      catalog_version: computed.catalogVersion,
      created_at: createdAt,
    }),
  };
}

export async function getPublicReportById(
  id: string,
  store: ReportStore | null = createSupabaseReportStore(),
): Promise<PublicReportDto | null> {
  if (!/^[A-Za-z0-9_-]{21}$/.test(id)) {
    return null;
  }
  if (!store) return null;

  const row = await store.findReportById(id);
  if (!row) return null;

  return toPublicReportDto(row);
}
