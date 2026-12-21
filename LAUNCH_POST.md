# TokenLens Launch Post (Bonus)

## Show HN / Blog Launch Post

**Title:** Show HN: TokenLens – Deterministic LLM cost audit across 22 models and 6 providers

Most teams pick a frontier LLM at launch and send every request—including simple ticket tagging and extraction—to it. They skip prompt caching and 24-hour batch discounts because comparing provider rules takes too long.

We built **TokenLens** ([credex-token-lens.vercel.app](https://credex-token-lens.vercel.app/)), a free, no-login cost audit tool:

1. **Describe in plain English or import a console CSV:** Type your workload (or upload an OpenAI/Anthropic usage CSV). If you use the plain-English box, an LLM extracts structured fields with `explicit / inferred / missing` badges for you to confirm—and never touches the pricing math.
2. **Deterministic micro-dollar engine (no double-counting):** Levers run in strict order: model downgrade *or* request routing (never both), then prompt caching on each segment's own model, then batch pricing gated by each provider's stacking policy.
3. **Interactive waterfall & What-If Simulator:** See how your bill shrinks step by step, inspect the top 3 model alternatives with quality trade-offs, and simulate traffic growth.
4. **Honest outputs:** If your stack is already efficient (`$0` savings), TokenLens says so instead of inventing numbers.

### Embeddable Widget for Bloggers

```html
<script src="https://credex-token-lens.vercel.app/embed.js"></script>
```

---

## X / Twitter Launch Thread (5 Posts)

1/ Most AI teams overspend 50–80% on LLM APIs because every task—even nightly ticket tagging—goes to a frontier model without prompt caching or batch pricing. We built **TokenLens** to audit your stack in 60 seconds (no API keys, no login): https://credex-token-lens.vercel.app/

2/ Hardest part of cost calculators? Knowing your token counts. Paste plain English (*"40k support chats + 200k nightly ticket tags"*) or import an OpenAI/Anthropic usage CSV. AI only extracts fields for your review—deterministic TypeScript does 100% of the pricing math.

3/ Why most LLM calculators lie: they stack caching savings on top of a model you're replacing, or stack batch + caching where providers don't allow it. TokenLens applies levers sequentially in integer micro-dollars and shows the exact waterfall.

4/ Every recommendation cites official vendor pricing (22 models across OpenAI, Anthropic, Gemini, Mistral, DeepSeek, and Together AI) and marks quality trade-offs (`Tier A/B/C`) so you test before switching.

5/ Try a live sample report or run your own audit + What-If traffic simulator here: https://credex-token-lens.vercel.app/report/sample
