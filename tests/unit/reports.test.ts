import { describe, expect, it } from "vitest";
import { POST as optimizePost } from "@/app/api/optimize/route";
import { optimizeReport } from "@/features/optimizer/engine";
import type { Workload } from "@/features/optimizer/types";
import { toPublicReportDto, type StoredReportRow } from "@/features/reports/dto";
import {
  createAndPersistReport,
  getPublicReportById,
  type ReportStore,
} from "@/features/reports/service";

function createInMemoryReportStore(): ReportStore & { rows: Map<string, StoredReportRow> } {
  const rows = new Map<string, StoredReportRow>();
  return {
    rows,
    async insertReport(row) {
      rows.set(row.id, {
        id: row.id,
        input_snapshot: row.input_snapshot,
        result_snapshot: row.result_snapshot as StoredReportRow["result_snapshot"],
        catalog_version: row.catalog_version,
        created_at: new Date().toISOString(),
        // Simulate accidental PII columns that must NEVER leak through DTO
        email: "secret-founder@acme.io",
        company: "Acme Secret Corp",
        role: "CTO",
        rawText: "We run 40k secret support chats",
      });
      return { error: null };
    },
    async findReportById(id) {
      return rows.get(id) ?? null;
    },
  };
}

const SAMPLE_INPUT: Workload[] = [
  {
    id: "w-1",
    name: "Acme Secret Internal Chatbot",
    providerId: "openai",
    modelId: "gpt-6.3-astra",
    monthlyRequests: 40_000,
    inputTokens: 2_000,
    outputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixRatio: 0.5,
    batchEligibleRatio: 0,
    routedShare: 0.2,
  },
];

describe("Reports API & sanitized public DTO (Phase 7b)", () => {
  it("recomputes costs server-side on POST /api/optimize and ignores client spoofed fields", async () => {
    const req = new Request("http://localhost/api/optimize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workloads: SAMPLE_INPUT,
        // Attempt to spoof savings
        totalAnnualSavingsMicroDollars: 999_999_999_999,
      }),
    });

    const res = await optimizePost(req);
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      success: boolean;
      report: ReturnType<typeof optimizeReport>;
    };

    const expected = optimizeReport(SAMPLE_INPUT);
    expect(json.success).toBe(true);
    expect(json.report.totalAnnualSavingsMicroDollars).toBe(
      expected.totalAnnualSavingsMicroDollars,
    );
  });

  it("persists report with 21-char nanoid and strips email, company, role, rawText, and user-typed line names from public DTO", async () => {
    const store = createInMemoryReportStore();
    const created = await createAndPersistReport(SAMPLE_INPUT, store);

    expect(created.success).toBe(true);
    if (!created.success) return;

    expect(created.id).toHaveLength(21);

    const fetched = await getPublicReportById(created.id, store);
    expect(fetched).not.toBeNull();
    if (!fetched) return;

    const serialized = JSON.stringify(fetched);
    expect(serialized).not.toContain("secret-founder@acme.io");
    expect(serialized).not.toContain("Acme Secret Corp");
    expect(serialized).not.toContain("Acme Secret Internal Chatbot");
    expect(serialized).not.toContain("We run 40k secret support chats");
    expect(fetched.lines[0].lineLabel).toBe("Line 1 - chat");
    expect((fetched as unknown as Record<string, unknown>).email).toBeUndefined();
    expect((fetched as unknown as Record<string, unknown>).company).toBeUndefined();
    expect((fetched as unknown as Record<string, unknown>).role).toBeUndefined();
  });

  it("toPublicReportDto whitelists fields even if row contains extra PII", () => {
    const computed = optimizeReport(SAMPLE_INPUT);
    const dto = toPublicReportDto({
      id: "123456789012345678901",
      result_snapshot: computed,
      catalog_version: computed.catalogVersion,
      created_at: "2026-12-17T00:00:00.000Z",
      email: "founder@example.com",
      company: "Example Inc",
      role: "VP Eng",
      rawText: "secret prompt",
    });

    expect(dto.lines[0].lineLabel).toBe("Line 1 - chat");
    expect(JSON.stringify(dto)).not.toContain("founder@example.com");
    expect(JSON.stringify(dto)).not.toContain("Example Inc");
    expect(JSON.stringify(dto)).not.toContain("VP Eng");
    expect(JSON.stringify(dto)).not.toContain("secret prompt");
  });

  it("rejects malformed report ids before hitting the database", async () => {
    const store = createInMemoryReportStore();
    expect(await getPublicReportById("short-id", store)).toBeNull();
    expect(await getPublicReportById("../etc/passwd", store)).toBeNull();
  });
});
