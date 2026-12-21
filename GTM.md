# GTM

*Note: All funnel targets, spend ranges, and week-1 benchmarks below are planning assumptions, not observed live results.*

## Target User & Buying Moment

- **Exact target user:** CTO or Founding Engineer at a seed-stage B2B AI SaaS company (5–30 employees) spending roughly **$1,000–$20,000/month** on LLM APIs.
  *(Validation gap: all three customer conversations in `CUSTOMER_CONVERSATIONS.md` were with teams spending `$80–$500/month`, so the `$1,000–$20,000/month` buyer segment is still an unvalidated target.)*
- **Trigger moment:** Customer adoption jumps, monthly OpenAI or Anthropic invoices spike, and gross margin drops ahead of a board update or seed-extension raise. They need to cut inference spend without breaking production quality.
- **Search intent:** `"reduce OpenAI API costs"`, `"LLM model cost comparison"`, `"cheaper LLM for classification"`, `"prompt caching savings calculator"`.

## Where They Spend Time Online

- **Communities & Forums:** Hacker News (Show HN), r/LocalLLaMA, r/SaaS, Latent Space Discord, MLOps Community Slack, and YC / seed-founder WhatsApp and Slack groups.
- **Newsletters & Social:** Simon Willison's newsletter, Pragmatic Engineer, Ben's Bites, and X/Twitter engineering threads from founders sharing real LLM billing post-mortems.

## First 100 Users in 30 Days (Zero Paid Budget)

All targets below are 30-day goals:

1. **Direct founder outreach (target: 35 users):** Message 50 seed-stage CTOs/founding engineers who recently launched AI features on HN or Product Hunt, offering a 2-minute custom breakdown using TokenLens and linking their sanitized `/report/[id]` preview.
2. **Developer communities & Show HN (target: 25 users):** Publish a technical Show HN / community post explaining *"How we prevented caching and batch double-counting in an integer micro-dollar LLM cost engine"* with a live link to `/analyze` and `/report/sample`.
3. **LinkedIn & X engineering teardowns (target: 20 users):** Share 4 weekly teardown posts auditing common anti-patterns (e.g., running classification on frontier models, ignoring 64-token/1024-token cache thresholds) with screenshots of the waterfall chart and dynamic OG cards.
4. **Product Hunt launch (target: 15 users):** Launch TokenLens on Product Hunt once E2E and customer-interview polish are complete, using `/report/sample` so visitors see value in one click.
5. **Shared-report referrals (target: 5 users):** Every saved report generates a public `/report/[id]` URL with a dynamic Open Graph savings card designed to be pasted into Slack `#engineering` channels and X threads.

## Meterline-Only Distribution Channel

Meterline's unique advantage is its **committed-capacity and routing-gateway buyer pipeline**: Meterline can embed TokenLens directly into outbound renewal conversations and onboarding for teams already evaluating committed-use LLM contracts, turning an abstract "20% off" pitch into a line-by-line audit of their exact workloads.

## Good Week-1 Numbers & Channel Kill Criteria

- **Week-1 targets (assumptions):** 250 unique visitors, 100 started analyses (40%), 60 completed reports (60% completion), 15 saved reports/emails (25%), and 3 qualified `> $1,000/mo` Meterline call requests.
- **Drop criteria:** If a channel drives `< 5%` report completion or zero `> $50/mo` qualified leads after 50 visits, stop investing time in it and double down on direct teardowns.
