# UNIT_ECONOMICS

*Note: Meterline is a fictional company. All conversion rates, contract sizes, and CAC estimates below are explicit planning assumptions.*

## Key Definitions

Because Meterline operates as a committed-capacity and routing-gateway marketplace:
- **Gross Marketplace Volume (GMV):** Total annual LLM API spend routed or committed through Meterline on behalf of customers.
- **Recognized Revenue:** What Meterline keeps as its platform fee, spread, or committed-capacity margin.
- **Gross Profit:** Recognized revenue minus direct servicing, gateway infrastructure, and onboarding costs.

## Funnel & Revenue Model (Assumptions)

In this model, **$24,000 ACV** represents **recognized annual recurring revenue** per converted customer (for example, a customer with $160,000/yr GMV where Meterline captures a 15% spread/fee). This simplified model excludes logo churn, fixed engineering overhead, and account-management servicing costs.

| Metric (Assumed) | Value | Basis / Math |
| :--- | :---: | :--- |
| Monthly completed reports | 1,000 | Steady-state organic + community funnel |
| Report-to-call conversion (`> $1,000/mo` band) | 5% | 50 calls booked / month |
| Call-to-customer conversion | 20% | 10 new paying customers / month |
| Recognized ACV per customer | $24,000 | $2,000/mo recognized revenue |
| Gross margin on recognized revenue | 80% | Software routing + capacity spread (direct infra ~20%) |
| Annual gross profit per customer | $19,200 | `$24,000 * 80%` |
| New recognized ARR added / month | $240,000 | `10 * $24,000` |
| Customers needed for $1M ARR | 42 | `$1,000,000 / $24,000 = 41.67` |

*(If the $24,000 were treated as GMV at a 15% recognized take-rate instead, recognized revenue per customer would be `$3,600/yr`, requiring `278` customers for `$1M` recognized ARR.)*

## Customer Acquisition Cost (CAC) by Channel

Assuming zero paid ad spend in Phase 1, CAC reflects founder/engineering time valued at `$50/hr` plus minimal LLM intake cost (`<= $5/day` cap):
- **Direct founder outreach (35 users):** ~12 hrs/month (`$600`) for 35 visitors -> ~21 reports -> ~0.21 customers at 1% report-to-customer = **~$2,850 CAC** (still `< 2` months payback on `$19,200` gross profit).
- **Community / Show HN & teardowns (45 users):** ~8 hrs/month (`$400`) -> ~27 reports -> **~$1,480 CAC**.
- **Product Hunt launch (15 users):** ~6 hrs/month (`$300`) -> ~9 reports -> ~0.09 customers at 1% report-to-customer = **~$3,330 CAC**.
- **Shared-report referrals (5+ users):** Marginal cost `~$0` (`<= $0.01` per AI intake) -> **~$0–$50 CAC** as the viral loop compounds.

## Break-Even & Path to $1M ARR in 18 Months

- **Profitability threshold:** At `$19,200` annual gross profit per customer and `~$2,000` blended CAC, LTV:CAC is **9.6:1** (1-year horizon). Even if `report -> call` drops from `5%` to `2%` and `call -> customer` drops from `20%` to `10%` (`0.2%` overall), each 1,000 reports yields 2 customers (`$38,400` Year-1 gross profit) against `~$4,000` in content/outreach + `$150` max LLM intake cost.
- **What must be true for $1M ARR in 18 months:**
  1. Reach `~42` active customers (net of churn) generating `$24,000` recognized ACV each.
  2. Sustain `~350–500` completed audits/month across high-spend (`> $1,000/mo` savings) teams.
  3. Maintain at least `1%` end-to-end `report -> paying customer` conversion (`~5%` report-to-call × `~20%` call-to-close).

## Early Interview Reality Check

All three customer interviews conducted so far (`R. S.`, `A. M.`, and `K. P.` in `CUSTOMER_CONVERSATIONS.md`) were with teams spending under `$500/month` (`$80–$120`, `$350–$500`, and `$150–$250`), whereas Meterline's target ICP in `GTM.md` and the `$24,000` ACV model above assume teams spending `$1,000–$20,000/month` (landing in the `> $1,000/mo` savings band). That means our early conversations validated the *calculator UX and trust barriers*, not the `$24,000` ACV or `5%` report-to-call assumption—reaching `$1,000+/month` buyers via direct outreach and Meterline's pipeline remains unvalidated.
