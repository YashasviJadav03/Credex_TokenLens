# TESTS

All automated unit, integration, and property tests run via Vitest (`npm run test`), and browser journeys run via Playwright (`npm run test:e2e`). External services (LLM providers, Redis, Supabase, Resend) are mocked in automated tests.

## How to Run

```bash
npm run test        # Vitest unit, integration, and fast-check property tests (CI required)
npm run test:e2e    # Playwright end-to-end journeys (requires browser binaries)
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm run build       # Next.js production build
```

## Automated Test Inventory (52 Vitest Tests + 3 Playwright E2E Journeys)

| File | Count | What It Covers |
| :--- | :---: | :--- |
| `tests/unit/smoke.test.ts` | 1 | Sanity check for `cn()` Tailwind class merging |
| `tests/unit/catalog.test.ts` | 6 | `ModelCatalogSchema` validation, `>= 18` models, all 6 providers present, `pricingSource` URL + `checkedAt` on every model, policy-gated optional fields, DeepSeek `tierGaps` |
| `tests/unit/optimizer.test.ts` | 13 | Worked teaching fixture (`1250.00 -> 250.00 -> 224.80 -> 187.30`), zero requests, multi-line aggregation, caching priced on new model, unsupported/below-min caching, low-volume write rejection, `batchAndCacheStack` false vs true, `frontier` floor, context/output limits, `already_efficient` `$0` state, routing vs downgrade mutual exclusion, conservative Peak/Off-Peak pricing, top-3 options |
| `tests/unit/optimizer.properties.test.ts` | 3 | `fast-check` property tests: `optimized <= baseline`, all levers `>= 0`, levers sum **exact** to total savings, routing/downgrade never both positive, monotonicity in requests, zero requests -> zero cost |
| `tests/unit/budget-guard.test.ts` | 4 | Concurrent `$1.00` reservations against `$5.00/day` cap (`Promise.all`), reconciliation on success vs conservative keep on failure, fail-closed when Redis is null/unreachable, Vercel `x-forwarded-for` IP extraction |
| `tests/unit/intake.test.ts` | 8 | Valid structured extraction, vague/unknown model IDs coerced to `null` with `missing` provenance, invalid JSON bounded retry + `originalText` preservation, schema mismatch & `> 10` lines rejection, timeout handling, prompt-injection tag neutralization, budget exhausted / Redis down fail-closed, `429 RATE_LIMITED` route response |
| `tests/unit/reports.test.ts` | 4 | Server-side recomputation ignoring spoofed client savings, 21-char `nanoid` persistence, `toPublicReportDto` stripping `email`, `company`, `role`, `rawText`, and user-typed line names (`Line 1 - chat`), malformed report ID rejection |
| `tests/unit/savings-bands.test.ts` | 4 | Savings band config boundary checks at `$0`, `$49.99` (`low`), `$50.00` (`medium`), `$1,000.00` (`medium`), `$1,000.01` (`high`), and `isAlreadyEfficient=true` |
| `tests/unit/leads.test.ts` | 4 | Lead saved before Resend call, Resend `403` sandbox error handled gracefully without 500, honeypot silent drop, per-IP and per-recipient rate limiting on `POST /api/leads` |
| `tests/unit/ux-guidance.test.ts` | 2 | Renders token usage guidance and model evaluation checklist cleanly |
| `tests/unit/csv-import.test.ts` | 3 | Parses OpenAI/Anthropic usage CSV exports, aggregates tokens, and validates required columns |
| `tests/e2e/tokenlens.spec.ts` | 3 | Playwright E2E (mocked `/api/intake`): landing -> analyze -> review -> confirm -> calculate; AI failure fallback preserving text; mobile `375px` viewport overflow check on `/report/sample` |

## Deliberately Excluded from Automated CI

* **`tests/evals/run-intake-eval.ts` & `tests/evals/intake-cases.json`:** 8 realistic plain-English prompts meant to be run manually against a live LLM key (`npx tsx tests/evals/run-intake-eval.ts`) so CI never spends real API quota or depends on external provider uptime.
* **Playwright in CI:** Kept out of `.github/workflows/ci.yml` unless stabilized across 3 consecutive runs; Vitest (`52` tests) is the required CI gate.

## Catalog & Documentation Consistency Check

* `PRICING_SOURCES.md`, `MODEL_TIERS.md`, and `src/data/model-catalog.json` all align on the same 22 models across 6 providers (`catalogVersion: "2026-12-16.1"`), including explicit `tierGaps` notes for DeepSeek and Mistral.
