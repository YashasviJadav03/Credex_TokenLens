# TokenLens by Meterline

TokenLens is a free LLM cost audit and optimization web app built for engineering leads and founding engineers at AI-powered startups. Describe your workloads in plain English or via the multi-line editor, and TokenLens deterministically calculates model downgrade, routing, prompt caching, and batch savings across 22 verified models and 6 providers—without requiring API keys or signup.

- **Live Deployed URL:** [https://credex-token-lens.vercel.app/](https://credex-token-lens.vercel.app/)
- **Demo Video (~2 min):** [https://drive.google.com/file/d/1JCM6WqFFXGnUUyeKWr7waRXwrklgs8fg/view?usp=sharing](https://drive.google.com/file/d/1JCM6WqFFXGnUUyeKWr7waRXwrklgs8fg/view?usp=sharing)

## Screenshots

1. **Landing Page (`/`):**
   ![Landing Page](public/screenshots/01-landing.png)
2. **AI Plain-English Intake (`/analyze`):**
   ![AI Intake](public/screenshots/02-analyze-ai-intake.png)
3. **Workload Review, Provenance Badges & Sticky Cost Overview (`/analyze`):**
   ![Workload Review](public/screenshots/03-analyze-review-workload.png)
4. **Instant Cost Audit Preview (`/analyze`):**
   ![Instant Cost Audit Preview](public/screenshots/04-analyze-preview.png)
5. **Shareable Report — KPI Hero & Cost Waterfall (`/report/[id]`):**
   ![Report Waterfall](public/screenshots/05-report-waterfall.png)
6. **Top-3 Model Options & Switching Checklist (`/report/[id]`):**
   ![Model Recommendations](public/screenshots/06-report-recommendations.png)
7. **What-If Scenario Simulator & Lead Capture (`/report/[id]`):**
   ![Scenario Simulator & Lead Capture](public/screenshots/07-report-simulator-leads.png)

## Quick Start

### 1. Install & Run Locally

```bash
npm ci
cp .env.example .env.local
# Fill in your env vars in .env.local (optional for manual-only mode; set AI_INTAKE_ENABLED=false to run without LLM keys)
npm run dev
```

### 2. Run Checks & Tests

```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript strict check
npm run test        # 52 Vitest unit, integration & fast-check property tests
npm run build       # Production build
npm run test:e2e    # Playwright E2E journeys (after: npx playwright install chromium)
```

### 3. Deploy to Vercel & Supabase

1. Run `supabase/migrations/0001_init.sql` in your Supabase SQL Editor.
2. Connect this public GitHub repository to Vercel (`Next.js` preset).
3. Add the environment variables below in Vercel Project Settings and deploy.

### Environment Variables (`.env.example`)

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_APP_URL` | Yes | Base URL for metadata, OG images, and emailed report links |
| `AI_INTAKE_ENABLED` | Optional | Set `"false"` to hide AI intake and run pure manual mode |
| `INTAKE_PROVIDER` / `INTAKE_MODEL_ID` | For AI intake | `"gemini"` + active Gemini model ID |
| `GEMINI_API_KEY` | For AI intake | Server-only Gemini API key |
| `UPSTASH_REDIS_REST_URL` / `TOKEN` | For AI intake & RL | Sliding-window rate limit + atomic `$5/day` Lua budget guard |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | For save & leads | Server-only Postgres client (RLS enabled, no anon policies) |
| `RESEND_API_KEY` / `RESEND_FROM_EMAIL` | For lead emails | Transactional email delivery (`POST /api/leads`) |

## Decisions (5 Key Trade-Offs)

1. **Strict separation of AI intake from the deterministic cost engine:** The LLM only extracts structured workload fields into a strict Zod schema; `src/features/optimizer/` has zero UI, DB, or network imports. *Why:* Eliminates hallucinated pricing math, enables `fast-check` property testing, and keeps the app 100% usable when AI is off or rate-limited.
2. **Integer micro-dollars (`1 USD = 1,000,000`) with single rounding per segment:** *Why:* Prevents floating-point drift on sub-cent per-token rates so `downgrade + routing + caching + batch === totalSavings` to the exact micro-dollar.
3. **Fail-closed atomic Redis Lua budget guard (`$5/day` UTC):** *Why:* Per-IP rate limits alone cannot stop distributed concurrency from overspending an LLM key; failing closed to the manual form guarantees the `$5/day` hard cap.
4. **Together AI over Groq for the open-weight provider:** *Why:* Verified Groq deprecated free/dev `llama-3.1-8b-instant` and `llama-3.3-70b-versatile` in August 2026; Together AI publishes transparent serverless pricing for active Qwen open-weight models.
5. **Whitelisted public report DTO (`PublicReportDto`) separate from `leads`:** *Why:* Public `/report/[id]` URLs drive the growth loop, so user-typed workload names (`Line 1 - chat`), emails, companies, and raw plain-English descriptions are stripped or stored in separate RLS-protected tables.
