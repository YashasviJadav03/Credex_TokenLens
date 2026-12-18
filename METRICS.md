# METRICS

*Note: TokenLens is an audit and lead-generation tool that engineering teams run a few times a year. Daily Active Users (DAU) is the wrong metric because repeat daily usage would mean users aren't fixing their stack.*

## North Star Metric

**Weekly Qualified Optimization Reports Completed** — the number of reports per week generated from validated workloads (non-zero requests, real models) that produce a clear, trustworthy outcome (including honest *"already efficient"* results).

**Why:** It measures genuine product value delivered to buyers *and* directly feeds Meterline's lead funnel without rewarding empty pageviews or spam.

## Three Input Metrics That Drive It

1. **Intake-to-Calculation Rate:** Share of `/analyze` visitors who successfully complete either AI extraction + review or manual entry and click *Calculate* (target assumption: `>= 60%`). Measures UX friction and fallback reliability.
2. **Report Save & Share Rate:** Share of completed calculations persisted to a public `/report/[id]` link or emailed via `/api/leads` (target assumption: `>= 25%`). Measures trust in the numbers and viral loop strength.
3. **High-Savings Qualification Rate:** Share of saved reports showing `> $1,000/month` in savings that click the Meterline CTA (target assumption: `>= 15%` of high-savings reports). Measures lead quality for Meterline.

## What to Instrument First

Instrument anonymized funnel events in `public.events` (strictly zero emails, raw prompts, or company names):
- `analysis_started` (mode: `ai` | `manual`)
- `intake_failed` (error code: `TIMEOUT` | `BUDGET_EXHAUSTED` | `INVALID_OUTPUT`)
- `workload_reviewed` (inferred fields confirmed)
- `report_generated` (savings band: `low` | `medium` | `high`)
- `report_shared` (copy link clicked)
- `lead_submitted` (kind: `report` | `price_alert`)
- `call_cta_clicked` (band: `high`)

## What Number Would Make Us Change Direction

If **Intake-to-Calculation Rate drops below `30%`** or **Report Save Rate stays below `5%`** across the first 200 visitors, it signals users either don't trust the token estimates or find the form too tedious—triggering a pivot toward direct OpenAI/Anthropic usage CSV import as the primary intake instead of manual/plain-English entry.
