import { describe, expect, it } from "vitest";
import { parseUsageCsv } from "@/features/intake/csv-import";

describe("Usage CSV Import (Bonus)", () => {
  it("parses an OpenAI-style usage CSV and aggregates by model", () => {
    const csv = [
      "date,model,n_requests,prompt_tokens,completion_tokens",
      "2026-12-01,gpt-6.3-astra,1000,2000000,400000",
      "2026-12-02,gpt-6.3-astra,1000,2000000,400000",
      "2026-12-02,gpt-4o-mini,5000,2500000,500000",
    ].join("\n");

    const res = parseUsageCsv(csv);
    expect(res.workloads).toHaveLength(2);

    expect(res.workloads[0].providerId).toBe("openai");
    expect(res.workloads[0].modelId).toBe("gpt-6.3-astra");
    expect(res.workloads[0].monthlyRequests).toBe(2000);
    expect(res.workloads[0].inputTokens).toBe(2000);
    expect(res.workloads[0].outputTokens).toBe(400);

    expect(res.workloads[1].providerId).toBe("openai");
    expect(res.workloads[1].modelId).toBe("gpt-6-luna");
    expect(res.warnings.length).toBe(1);
  });

  it("parses an Anthropic-style usage CSV with cached input tokens", () => {
    const csv = [
      "date,model,requests,input_tokens,cache_read_input_tokens,output_tokens",
      "2026-12-10,claude-sonnet-5-5,1000,1000000,1000000,250000",
    ].join("\n");

    const res = parseUsageCsv(csv);
    expect(res.workloads).toHaveLength(1);
    expect(res.workloads[0].providerId).toBe("anthropic");
    expect(res.workloads[0].modelId).toBe("claude-sonnet-5-5");
    expect(res.workloads[0].inputTokens).toBe(2000);
    expect(res.workloads[0].outputTokens).toBe(250);
    expect(res.workloads[0].repeatedPrefixRatio).toBe(0.5);
  });

  it("throws a clear error when required columns are missing", () => {
    expect(() => parseUsageCsv("date,cost\n2026-12-01,12.50")).toThrow(
      /Could not find required columns/,
    );
  });
});
