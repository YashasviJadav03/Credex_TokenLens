# TokenLens copy-paste prompts (v2, checked against the assignment brief, 16 Dec 2026)

Run one prompt at a time, in order. After every code phase run the REVIEW prompt, read the diff, then commit yourself.

## Day 1 | P0 - AGENTS.md (save in repo root)

```
Project: TokenLens by Meterline (fictional company), a free LLM cost audit web app.
Stack: Next.js App Router, React, TypeScript strict, Tailwind, shadcn/ui, Zod, React Hook Form,
Zustand, Supabase Postgres, Upstash Redis, Resend, Recharts, Vitest, fast-check, Playwright,
GitHub Actions, Vercel.
Rules:
- Modular monolith. src/features/optimizer is pure and deterministic: no UI, db or network imports.
- Money is integer micro-dollars. Round once per cost segment. Format only for display.
- The LLM ONLY extracts workloads from text. It never prices or recommends.
- Strict Zod validation on every external input and LLM output.
- NEVER invent prices, benchmarks, model names, quotes, test results or logs. Leave TODO(VERIFY).
- Never touch git history. Never write BUILD_LOG, RETRO or CUSTOMER_CONVERSATIONS.
- Do only the phase asked. First state plan, files, acceptance criteria and wait for my OK.
- After coding run lint, typecheck, test, build and report real results, including failures.
- End with: summary, files changed, tests run, risks, one conventional commit message.
- WCAG AA, mobile-first, no secrets in the client bundle.
```

## Day 1 | P1 - Repository, CI, first deploy

```
PHASE 1: Initialize Next.js (App Router, TypeScript strict, Tailwind, ESLint). Add shadcn/ui, Zod,
React Hook Form, Zustand, Recharts, Vitest, fast-check, Playwright, Geist via next/font. Folders:
src/{app,components,features/{optimizer,intake,reports,leads},data,lib,stores}, tests/{unit,
integration,e2e}, supabase/migrations. Add .env.example, .gitignore, scripts lint/typecheck/test/build,
and .github/workflows/ci.yml running npm ci, lint, typecheck, test, build on every push to main.
The build must succeed without real secrets. Add one smoke test so CI is meaningful.
Then list the exact Vercel setup steps for me.
```
Done when: CI is green and a public Vercel URL opens in incognito.
Commit: `chore: initialize nextjs app and ci pipeline`

## Day 1 | P2 - Model catalog (only after YOU filled PRICING_SOURCES.md)

```
PHASE 2: From the PRICING_SOURCES.md pasted below create src/data/model-catalog.json and
src/data/provider-policies.ts with Zod schemas validated on load. Do not change any number.
Store prices as integer micro-dollars per 1M tokens. Per model: provider, displayName, contextWindow,
maxOutputTokens, pricing (input, output, cachedInput?, cacheWrite?, batchInput?, batchOutput?,
peakInput?, peakCachedInput?, peakOutput?), taskTier per task (A|B|C|null with basis and evidenceUrl),
pricingSource, checkedAt. Per provider: minCacheTokens, cacheTtlMinutes, batchAndCacheStack, tierGaps.
Add catalogVersion. Tests: all six providers present, every model has source URL and date, optional
price fields only where the policy supports them. If a provider lacks three tiers, record a tierGaps
note; never add a model to fill a gap.
[paste table]
```
Commit: `feat: add verified model catalog and provider policies`

## Day 1 | P3 - Cost engine

```
PHASE 3: Implement src/features/optimizer (pure TypeScript). Explain the design before coding.
Workload: providerId, modelId, monthlyRequests, inputTokens, outputTokens, taskType (chat,
classification_extraction, summarisation, code_generation, rag_qa, agentic), qualityRequirement
(frontier, good_enough, cheapest), repeatedPrefixRatio, batchEligibleRatio, routedShare (0..1).
Quality floor per task: frontier = tier A; good_enough = A or B; cheapest = any non-null tier.
Traffic is segments {modelId, share, billingMode}.
Lever order: 1) model change, 2) caching, 3) batch. Model change is EITHER a full downgrade to an
eligible model OR routing (routedShare goes to a small eligible model, the rest stays on the current
model). Never count both for the same traffic. Routing with a frontier requirement applies only when
the user set routedShare themselves.
Caching uses each segment's own model. prefix = inputTokens x repeatedPrefixRatio; skip if below
minCacheTokens. windows = ceil(43200 / cacheTtlMinutes); writes = min(cachedRequests, windows);
reads = the rest. If a provider has no write fee, writes cost the normal input price. State this
traffic assumption in the report. Batch does not stack with cache unless the policy says so.
Peak/off-peak providers: price the CURRENT model at the lower rate and a RECOMMENDED model at the
higher rate, so savings are never overstated.
Enforce context window and max output. The current plan is always a candidate; pick the cheapest.
Return: per-line current cost, recommended plan, one-sentence reason (template, not LLM), confidence,
top 3 model options with price, tier and trade-off (say so if fewer than 3 qualify), assumptions[],
lever savings {downgrade, routing, caching, batch} summing exactly to total, monthly and annual totals,
catalogVersion. Separately: Meterline committed capacity = 20% off the optimized list price,
labelled hypothetical and never added to savings.
```
Commit: `feat: deterministic cost engine`

## Day 1 | P3b - Engine tests

```
PHASE 3b: Vitest tests: baseline, zero requests, multi-line, caching priced on the new model, cache
unsupported, prefix below minimum, low volume where write cost makes caching worse (rejected),
batch+cache no-stack, more expensive candidate rejected, frontier blocks lower tiers, context window
and max output exceeded, already efficient gives zero, routing and downgrade not double-counted,
levers sum to total, peak pricing is conservative, top-3 behaviour.
fast-check: optimized <= baseline; every lever >= 0; levers sum to total; cost monotonic in requests.
Fixture with invented prices: 100,000 requests, 1,000 in, 500 out; $5/$15 to $1/$3; 40% prefix at 90%
off reads with no write fee; 30% batch at 50% off, not cached. Expect 1250.00 -> 250.00 -> 224.80 ->
187.30 (savings 1000.00 + 25.20 + 37.50 = 1062.70). Show real test output.
```
Commit: `test: prove engine invariants and no double counting`

## Day 2 | P4 - Manual workload editor and results preview

```
PHASE 4: /analyze editor with React Hook Form + Zod, multiple lines, all Workload fields, Zustand
persisted to localStorage without hydration errors, live monthly token volume, inline errors, help
text for "repeated prefix" and "can wait 24 hours". Routing control "Share of easy requests sent to a
small model: 0 / 20 / 40%". Default 20% for chat and RAG, 0% otherwise and for frontier lines. Label
it "our assumption, not measured" with a one-line reason. Temporary client-side results view.
```
Commit: `feat: persisted multi-line workload editor`

## Day 2 | P5 - Landing page and sample report data

```
PHASE 5: Landing page (/), server components. Colors: canvas #F8FAF9, ink #102820, primary #126C5D,
savings #DDF4E8, muted #64748B (check contrast). Headline "Your AI bill could be smaller." (max 10
words), subheadline max 25 words, CTA "Analyze my AI spend" to /analyze, secondary link to
/report/sample, 3-step section, provider strip, social proof block visibly labelled "Mocked example",
FAQ with 5 questions including "Is my data stored?" and "How accurate is this?". Also add one sample
workload fixture for /report/sample, labelled as a sample.
```
Commit: `feat: add landing page with faq and sample entry point`

## Day 2 | P6a - Rate limit and budget guard

```
PHASE 6a: src/lib/{redis,rate-limit,budget-guard}.ts. Upstash sliding window: intake 5 per 10 min per
IP, using the IP header Vercel sets. Budget guard: Redis Lua atomically reserves worst-case cost
(system prompt + 3000 chars input + 1500 output, in micro-dollars) against key budget:YYYY-MM-DD (UTC,
TTL 48h), cap $5. Reconcile to actual cost after success; keep the reservation on ambiguous failure.
A retry needs its own reservation. If Redis is unreachable, FAIL CLOSED: no LLM call, show the manual
form. Count notional cost on free tiers. Test concurrent reservations over the cap.
```
Commit: `feat: add rate limit and atomic daily llm budget guard`

## Day 2 | P6b - Intake service and API

```
PHASE 6b: features/intake/{prompt,schema,service}.ts and POST /api/intake. Model id and provider from
env vars (I will verify the model is still served). 3000 chars, 1500 max output tokens, max 10 lines,
10 s timeout, at most one retry. Strict Zod output; each field marked explicit, inferred or missing.
User text is untrusted data; no tools. Unknown model names become null. Vague models such as
"GPT-4-class" become null with a note for the user to choose. Errors use
{success:false,error:{code,message}}. Write prompt and schema to PROMPTS.md.
```
Commit: `feat: structured llm workload extraction`

## Day 3 | P6c - Review UI and fallback

```
PHASE 6c: Intake UI on /analyze: textarea with character count, example chips (include: "We run a
support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that
tags 200k tickets."), loading state, review step with provenance badges. Inferred and missing fields
must be confirmed or filled before Calculate. On timeout, invalid data, rate limit or exhausted budget:
clear message, keep the text, open the manual form. Add env flag AI_INTAKE_ENABLED=false that hides AI.
```
Commit: `feat: review ai-extracted fields with manual fallback`

## Day 3 | P6d - Intake tests and eval set

```
PHASE 6d: Mocked-provider tests: invalid JSON, schema mismatch, timeout, unknown model, too many lines,
injection text, budget exhausted, rate limited, Redis down. Add tests/evals/intake-cases.json with 8
realistic inputs and expected fields, plus a script I run manually against the real model. Do not
report eval results you did not run.
```
Commit: `test: cover intake validation and failure paths`

## Day 3 | P7a - Database

```
PHASE 7a: Migrations: reports (unguessable nanoid 21, input_snapshot, result_snapshot, catalog_version,
created_at); leads (id, email, company?, role?, spend_band?, kind 'report'|'price_alert', consent,
report_id, created_at); events (name, props without PII). Enable RLS with no anon policies; service
role on server only. Never store the plain-English text.
```
Commit: `feat: add reports leads and events schema`

## Day 3 | P7b - Reports API

```
PHASE 7b: POST /api/optimize and POST /api/reports (recompute server-side, never trust client figures,
rate limited), GET /api/reports/[id] returning a whitelisted DTO. The DTO has no email, company, role,
raw text or user-typed line names; label lines "Line 1 - chat". Test each exclusion.
```
Commit: `feat: persist reports and expose sanitized public dto`

## Day 4 | P7c - Results page

```
PHASE 7c: /report/[id] and /report/sample. Big current monthly, optimized monthly and annual savings.
Per line: current model and cost, recommendation, savings, one-sentence reason, confidence, top 3
options. Chart of the four levers (Recharts, dynamic import, reserved height, text table alternative).
Lever order explained. Meterline 20% shown separately as hypothetical. Assumptions panel, price source
links with check dates, "candidates to evaluate, test before switching". Monthly savings > $1000:
prominent "Talk to Meterline". < $50 or already efficient: honest message and price-drop signup.
$50-$1000 inclusive: "Email me this report" with a subtle Meterline mention. Thresholds in one config
constant; test 49.99, 50, 1000, 1000.01. Email is asked only after results are visible. Save and share
with a notice saying what becomes public.
```
Commit: `feat: add shareable results page with savings bands`

## Day 4 | P7d - Leads and email

```
PHASE 7d: POST /api/leads: Zod (email, optional company, role, spend band), consent, honeypot, limit
per IP and per recipient address. Save the lead FIRST, then send the Resend email with the report link.
If sending fails, log without PII, return success with the link and say on screen that the email could
not be sent. Never 500 for an email failure. From address comes from env. Mock Resend in tests,
including a 403. Calendar/call CTA uses a clearly fictional placeholder.
```
Commit: `feat: capture leads and send report email`

## Day 4 | P8a - Link preview and privacy

```
PHASE 8a: report/[id]/opengraph-image.tsx showing the savings figure (honest variant when zero),
metadataBase, Open Graph and twitter summary_large_image tags, copy-link button, /privacy page,
sitemap, robots. Public metadata uses only the sanitized DTO.
```
Commit: `feat: dynamic social preview images and privacy page`

## Day 5 | P8b - Accessibility and performance

```
PHASE 8b: Keyboard navigation, focus states, labels, chart text alternative, AA contrast, reduced
motion, 375px layout. Then I will paste Lighthouse mobile reports for /, /analyze and /report/sample;
fix findings until performance >= 85, accessibility >= 90, best practices >= 90. List every fix.
```
Commit: `fix: improve accessibility and mobile performance`

## Day 5 | P9 - End-to-end tests

```
PHASE 9: Playwright with mocked intake and services: landing -> analyze -> review -> results -> save ->
public link; AI failure fallback; high and low savings; mobile viewport. Keep Vitest as the required CI
check; add Playwright to CI only if it passes 3 runs in a row.
```
Commit: `test: add end to end journeys`

## Day 5 | DOC1 - Factual documents from the real code

```
Read the repo and draft ARCHITECTURE.md (Mermaid diagram, data flow from plain English to report, stack
justification, LLM cost and latency bounds, changes needed for 10,000 reports a day, lever order) and
TESTS.md (every test file, what it covers, how to run). Also list any mismatch between PRICING_SOURCES.md,
MODEL_TIERS.md and the catalog. Describe only what exists.
```
Commit: `docs: document architecture and tests`

## Day 5 | DOC2 - Critique my business writing (do not let it write)

```
Act as a sceptical seed investor. Critique my GTM.md, UNIT_ECONOMICS.md, METRICS.md and
LANDING_COPY.md below against the assignment requirements pasted with them. List weak assumptions,
arithmetic errors, missing required items and word-limit breaks. Do not rewrite and do not add facts.
[paste requirements and drafts]
```

## Day 6 | FINAL - Submission audit

```
Audit the repo against this list; report pass/fail with evidence, change nothing: 13 required .md files
with exact names at root plus .github/workflows/ci.yml; README has summary, 3+ screenshots, video link,
quick start, env vars, 5 trade-off decisions, live URL; TESTS.md matches real files; >= 8 tests with
>= 5 engine and >= 2 LLM validation; every catalog price appears in PRICING_SOURCES.md; no secrets in
tracked files, git history or client bundle; public DTO has no PII; word limits met; no stray files.
```

## After every code phase | REVIEW

```
Review the phase just completed as a sceptical senior engineer. List with file names: (1) any price or
fact I did not give you, (2) floats used for money, (3) untested paths, (4) possible secret or personal
data leaks, (5) anything claimed to work but not actually run, (6) any conflict with AGENTS.md.
```

## Bonus, only if everything is green | CSV import

```
Add in-browser CSV import on /analyze (model, input_tokens, output_tokens). Cap size and rows, validate
with Zod, aggregate by model, flag assumptions, never upload the file. Test empty, malformed, huge and
unknown-model files. Real console exports differ: ask me for a sample before mapping columns.
```
