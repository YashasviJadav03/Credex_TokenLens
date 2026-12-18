# LANDING_COPY

## Hero

- **Headline (6 words, limit 10):** Your AI bill could be smaller.
- **Subheadline (19 words, limit 25):** Analyze your LLM workloads, discover cheaper model alternatives, and uncover caching and batch savings without compromising quality.
- **Primary CTA:** Analyze my AI spend
- **Secondary CTA:** Explore a sample report
- **Trust Line:** Free analysis · No API keys · No signup required

## Copy Rationale

- The 6-word headline states the value proposition immediately without jargon.
- The subheadline names the exact mechanisms (model alternatives, caching, batch) while addressing the primary buyer objection ("without compromising quality").
- Deferring email capture until *after* the user sees their savings removes friction for cold visitors arriving from Hacker News, X, or newsletters.

## Social Proof Block (Mocked Example)

> **Mocked example** — *40k support chats + 200k ticket tags/mo*
>
> "We were sending every ticket-tagging job to a frontier model. TokenLens showed us how model tiering, caching, and 24-hour batch pricing cut our projected annual bill by over 70%."
>
> — Illustrative B2B SaaS engineering team (mocked placeholder for layout preview)

## Frequently Asked Questions (5)

1. **Is my data stored?**
   Form drafts stay in your browser `localStorage`. When you save or share a report, only structured model names, token volumes, and calculated savings are stored—never raw plain-English descriptions, emails, or company names on public links.
2. **How accurate is this?**
   Every price is sourced from official provider pricing pages (checked `2026-12-16`) and computed in deterministic integer micro-dollars. We assume identical token counts across models and label every assumption transparently.
3. **Do I need to connect an API key or create an account?**
   No. TokenLens requires zero API keys and no login. You only enter an email if you choose to receive a saved copy of your report or price-drop alerts.
4. **How do you avoid double-counting caching and batch discounts?**
   Levers apply sequentially on segmented traffic: model change (downgrade or routing, never both), then caching on each segment's own model, then batch pricing gated by each provider's stacking policy.
5. **What if my stack is already optimized?**
   We tell you honestly. If no cheaper eligible option beats your current spend, TokenLens reports `$0` savings and offers optional price-drop alerts instead of inventing savings.
