/**
 * Manual evaluation script for testing the real LLM intake endpoint against tests/evals/intake-cases.json.
 * Usage (with GEMINI_API_KEY/GROQ_API_KEY + INTAKE_PROVIDER + INTAKE_MODEL_ID + UPSTASH_* set):
 *   npx tsx tests/evals/run-intake-eval.ts
 */
import fs from "node:fs";
import path from "node:path";

interface EvalCase {
  id: string;
  input: string;
  expectedLines: number;
  notes: string;
}

async function main() {
  const baseUrl = process.env.EVAL_BASE_URL ?? "http://localhost:3000";
  const casesPath = path.resolve(process.cwd(), "tests/evals/intake-cases.json");
  const cases = JSON.parse(fs.readFileSync(casesPath, "utf-8")) as EvalCase[];

  console.log(`Running ${cases.length} intake eval cases against ${baseUrl}/api/intake...`);
  for (const c of cases) {
    const res = await fetch(`${baseUrl}/api/intake`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description: c.input }),
    });
    const body = (await res.json()) as {
      success: boolean;
      data?: { workloads: unknown[] };
      error?: { code: string; message: string };
    };
    const count = body.data?.workloads?.length ?? 0;
    const ok = body.success && count === c.expectedLines;
    console.log(
      `[${ok ? "PASS" : "CHECK"}] ${c.id} -> status=${res.status} lines=${count} (expected ${c.expectedLines})`,
    );
    if (!body.success) {
      console.log(`   error: ${body.error?.code} - ${body.error?.message}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
