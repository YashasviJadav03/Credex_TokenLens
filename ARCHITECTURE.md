# ARCHITECTURE

TokenLens by Meterline is a modular monolith built with Next.js App Router, strict TypeScript, and a pure deterministic optimization engine isolated from UI, database, and network I/O.

## System Diagram

```mermaid
flowchart TD
  U["Visitor Browser (React + RHF + Zustand localStorage)"] -->|"Plain-English text"| INTAKE["POST /api/intake"]
  INTAKE -->|"Sliding window 5/10m per IP"| RL["Upstash Rate Limiter"]
  INTAKE -->|"Atomic Lua $5/day cap"| BG["Redis Budget Guard (budget:YYYY-MM-DD)"]
  INTAKE -->|"10s timeout, max 1500 tokens"| LLM["Gemini / Groq (Extraction Only)"]
  LLM -->|"Strict Zod + unknown model -> null"| UI["Review UI (Confirm inferred/missing)"]

  U -->|"Validated Workloads"| OPT["POST /api/optimize"]
  U -->|"Save & Share"| REP["POST /api/reports"]
  OPT --> ENG["src/features/optimizer (Pure TS, micro-dollars)"]
  REP --> ENG
  ENG --> CAT["src/data/model-catalog.json + provider-policies.ts"]
  REP -->|"Sanitized snapshot (nanoid 21)"| DB[("Supabase Postgres (RLS, service_role only)")]

  PUB["GET /report/[id] & opengraph-image.tsx"] -->|"Whitelisted DTO (no PII/names)"| DB
  U -->|"Email + Consent (after results)"| LEADS["POST /api/leads"]
  LEADS -->|"Save lead first"| DB
  LEADS -->|"Send report link (never 500 on fail)"| RES["Resend Transactional Email"]
```

## Data Flow: Plain-English Input to Shareable Report

1. **Intake (`POST /api/intake`):** Visitor enters a plain-English workload description (max 3,000 chars). The route checks per-IP rate limits (`5 / 10 min`) and reserves worst-case notional cost via an atomic Redis Lua script (`$5/day` UTC cap). The LLM extracts structured fields with per-field provenance (`explicit | inferred | missing`). Unknown or vague model names (e.g. `"GPT-4-class"`) are coerced to `null` in `src/features/intake/schema.ts`. If Redis is down, the LLM times out, or Zod validation fails, the API returns `{ success: false, error, originalText }` and the UI opens the manual form with the user's text preserved.
2. **Review & Local Persistence (`/analyze`):** Inferred and missing fields must be confirmed or filled before calculation enables. Form state persists in `localStorage` via Zustand (`tokenlens-workloads-v1`) with an SSR hydration guard.
3. **Deterministic Optimization (`src/features/optimizer/`):** All pricing math runs in pure TypeScript using integer micro-dollars (`1 USD = 1,000,000`), rounding once per cost segment.
   * **Lever order:**
     1. **Model change (mutually exclusive):** Either full downgrade to a cheaper eligible model (meeting quality floor, context window, and max output) OR routing (`routedShare` sent to a smaller eligible model, remainder kept on current model). Never stacked on the same traffic.
     2. **Prompt caching:** Evaluated on each segment's *own* model, respecting `minCacheTokens`, `ceil(43200 / cacheTtlMinutes)` write windows, and normal-input write fallback. Rejected automatically if write cost exceeds read savings.
     3. **Batch pricing:** Applied to `batchEligibleRatio`, stacking with caching only when `providerPolicy.batchAndCacheStack === true`.
   * **Meterline 20% discount:** Computed separately on the optimized list price, labelled illustrative, and never added to list-price savings.
4. **Save & Share (`POST /api/reports` -> `/report/[id]`):** The server recomputes the full report deterministically (ignoring any client-sent totals), strips user-typed line names (`Line 1 - chat`), stores `input_snapshot` and `result_snapshot` in Supabase `reports` under a 21-char `nanoid`, and renders `/report/[id]` + `opengraph-image.tsx` from the whitelisted `PublicReportDto`.
5. **Lead Capture (`POST /api/leads`):** After viewing results, visitors in the `< $50` band see price-drop alerts, `$50–$1,000` see email report capture, and `> $1,000` see a prominent Meterline CTA. Leads are saved to the RLS-protected `leads` table first, then emailed via Resend.

## Stack Justification

* **Next.js App Router + TypeScript strict:** Single deployment for SSR pages, route handlers, dynamic Open Graph images (`next/og`), and `next/font` Geist typography.
* **Zod + React Hook Form + Zustand:** Shared runtime schemas across client forms and server APIs, with `localStorage` persistence.
* **Upstash Redis + Supabase Postgres + Resend:** Serverless-friendly HTTP/REST clients compatible with Vercel, atomic Lua scripts for budget enforcement, and Postgres RLS isolating `leads` from `reports`.
* **Vitest + `fast-check` + Playwright:** Fast unit/property testing for mathematical invariants plus end-to-end browser verification.

## Bounding LLM Cost & Latency

* **Cost:** Hard `$5.00/day` (`5,000,000` micro-dollars) UTC cap enforced via atomic Redis Lua reservation before any LLM call, `3,000` char input cap, `1,500` max output tokens, at most 1 bounded retry (requiring its own reservation), `5 / 10 min` per-IP sliding window, and fail-closed behavior if Redis is unreachable.
* **Latency:** `10s` `AbortController` timeout on provider HTTP calls, `temperature: 0`, and complete decoupling from the deterministic cost engine so `/analyze` and `/report/[id]` work instantaneously even with `AI_INTAKE_ENABLED=false`.

## Scaling to 10,000 Reports / Day

1. **Report caching & CDN:** Cache immutable `/report/[id]` responses and `opengraph-image` outputs at the edge (`Cache-Control: public, max-age=31536000, immutable`) since `catalog_version` snapshots never mutate.
2. **Async email & analytics queue:** Offload Resend email delivery and `events` writes to a background queue (e.g. QStash/Inngest) so `POST /api/leads` responds in `< 50ms`.
3. **Database indexing & partitioning:** Partition `events` by month and move `result_snapshot` JSONB blobs to object storage if row sizes grow.
4. **LLM intake scaling:** Raise the daily budget cap or route intake to a dedicated low-latency tier while keeping per-IP rate limits and schema validation intact.
