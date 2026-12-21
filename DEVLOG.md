# DEVLOG

Technical decisions, debugging notes, and AI-mistakes log for TokenLens by Meterline.

## Key Technical Decisions
- **Pure deterministic optimizer (`src/features/optimizer/`):** Kept completely free of UI, DB, and network imports so it runs identically in browser previews, server API routes, and 3 `fast-check` property tests (`225` total generated runs).
- **Integer micro-dollars (`1 USD = 1,000,000`):** Prevents floating-point drift when summing sub-cent per-token costs across segments (`downgrade + routing + caching + batch === totalSavings` to the exact micro-dollar).
- **Together AI for hosted open-weight models:** Selected over Groq after verifying Groq's August 2026 deprecation of free/developer `llama-3.1-8b-instant` and `llama-3.3-70b-versatile` accounts.
- **Fail-closed Redis Lua budget guard (`src/lib/budget-guard.ts`):** Atomic reservation against `budget:YYYY-MM-DD` (UTC, 48h TTL, `$5/day` cap) ensures concurrency cannot breach the cap, and if Redis is unreachable, intake fails closed to the manual form.
- **Whitelisted public report DTO (`src/features/reports/dto.ts`):** Public `/api/reports/[id]` never returns raw DB rows or user-typed workload names (relabelled `Line 1 - chat`, etc.) and keeps `leads` in a separate RLS-protected table.

## Debugging Notes & AI Mistakes Log
1. **`@testing-library/jest-dom@8.0.0` vs `vitest@3.2.7` in CI (`2026-12-16`):**
   - *What happened:* Initial `npm ci` in GitHub Actions failed with `ERESOLVE` because `jest-dom@8` required `vitest >= 5 < 6`, while we pinned `vitest@^3.2.7` to avoid a Windows `@rolldown/binding-wasm32-wasi` native-binding error.
   - *Fix:* Downgraded `@testing-library/jest-dom` to `^6.6.3` (`c2f92ed`) and verified `npm ls --depth=0` + CI green.
2. **1-micro-dollar rounding discrepancy caught by `fast-check` (`2026-12-16` & `2026-12-17`):**
   - *What happened:* `fast-check` found inputs where `afterCaching` summed two separately rounded segments (`nonBatch + batch`) when caching was *not* applied, differing by `1` micro-dollar from the single-segment `afterModelChange` cost.
   - *Fix:* Gated `afterCaching` and `afterBatch` on `cachingApplied` / `batchApplied` in `src/features/optimizer/candidates.ts` (`evaluateSingleModelPlan` and `evaluateRoutingPlan`) so unapplied levers produce exact `0` micro-dollar deltas.
3. **Zod v4 `z.coerce.number()` input typing with React Hook Form (`2026-12-16`):**
   - *What happened:* `tsc --noEmit` failed because `z.coerce.number()` in Zod v4 types `z.input` as `unknown`, breaking `zodResolver(WorkloadListSchema)`.
   - *Fix:* Switched to `z.number()` paired with `{ valueAsNumber: true }` in `register(...)`, aligning `z.input` and `z.output`.
4. **Next.js 16 `crypto.randomUUID()` prerender error on `/analyze` (`2026-12-16`):**
   - *What happened:* `next build` with Cache Components enabled rejected `useFieldArray` / client state during static prerender of `/analyze`.
   - *Fix:* Wrapped `<AnalyzeClient />` in a `<Suspense>` boundary in `src/app/analyze/page.tsx`.
5. **Uncommitted `package.json` / `package-lock.json` on Vercel (`2026-12-17`):**
   - *What happened:* After installing `@upstash/redis`, `@upstash/ratelimit`, `@supabase/supabase-js`, `nanoid`, and `resend`, we committed `src/` files without committing `package.json` and `package-lock.json`, causing Vercel `next build` to fail on missing modules.
   - *Fix:* Committed and pushed `package.json` and `package-lock.json` (`12ff476`).
6. **Together AI deprecated serverless models (`2026-12-16`):**
   - *What happened:* Initial draft included `openai/gpt-oss-120b` and `Llama-3.2-3B-Instruct-Turbo`, which live verification showed were moved to Dedicated Endpoints / removed from Serverless.
   - *Fix:* Replaced with active serverless models `Qwen/Qwen3.8-Flash` and `Qwen/Qwen3.5-9B` with verified pricing and context windows.
