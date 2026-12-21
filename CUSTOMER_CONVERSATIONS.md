# Customer Conversations

## Interviewee 1 — R. S.

- **Role:** Full-Stack Developer
- **Company Stage:** Early-stage SaaS startup (5–10 employees)
- **Date:** December 16, 2026
- **Channel:** WhatsApp
- **Permission to Quote:** Yes 
- **Approximate Monthly LLM Spend:** $80–$120

### Conversation Summary

The discussion focused on how developers manage LLM API
costs while building and maintaining SaaS applications.
We mainly explored model selection, increasing token usage
and the difficulty of estimating monthly expenses.

One interesting point was how sending the complete
conversation history with every API request could increase
costs without developers immediately noticing. Smaller
models could help reduce expenses for simpler tasks, as
long as the quality of responses remained acceptable.

Another concern was that developers might not always know
their average input and output token counts, making it
difficult to generate an accurate cost estimate.

### Direct Quotes

- "I didn't realize how quickly the input tokens were increasing."
- "What if I don't know my average input and output tokens?"
- "Saving money doesn't help if my users start getting worse responses."

### Most Surprising Thing

What surprised me most was that developers might regularly
use LLM APIs without knowing the exact usage information
required by a cost optimization tool. This made me realize
that the input process is just as important as the accuracy
of the final report.

### What Changed in TokenLens

Add a "Where do I find these numbers?" guide to the workload
editor, explaining how users can find their request counts
and average token usage from provider dashboards or
application logs.

- **Affected Page:** `/analyze`
- **File:** `src/components/workload/workload-line-card.tsx`
- **Commit:** `6d3310f` (`feat: add token usage guidance to workload editor`)

---

## Interviewee 2 — A. M.

- **Role:** AI/ML Engineer
- **Company Stage:** Seed-funded AI startup (15–25 employees)
- **Date:** December 17, 2026
- **Channel:** Google Meet
- **Permission to Quote:** Yes
- **Approximate Monthly LLM Spend:** $350–$500

### Conversation Summary

The discussion focused on the technical challenges of
reducing LLM costs without affecting the quality of an
AI application.

We explored how different models could be used for document
processing, information extraction, classification and
question-answering tasks. While smaller models might work
well for simpler tasks, more capable models could still
be necessary for complicated inputs.

An important concern was that cost savings alone would not
be enough to justify switching models. Developers would
also need to compare response quality, latency and
reliability using examples from their actual workloads.

The discussion also highlighted the importance of clearly
explaining assumptions behind routing recommendations
instead of presenting estimated savings as guaranteed
results.

### Direct Quotes

- "A model might perform well on general benchmarks but still struggle with our specific documents."
- "You should make it clear that the percentage is an assumption."
- "I would use the recommendation to shortlist models and then run my own evaluation."

### Most Surprising Thing

What surprised me was that developers might use TokenLens
to discover suitable model alternatives rather than
immediately switch models based on its recommendations.
The tool should help users make better decisions instead
of making decisions for them.

### What Changed in TokenLens

Add a "Before switching models" checklist to the results
page, helping users evaluate response quality, latency,
context requirements and reliability before making
production changes.

- **Affected Pages:** `/report/[id]`, `/report/sample`
- **Files:** `src/components/report/before-switching-checklist.tsx`, `src/components/report/report-view.tsx`
- **Commit:** `dd206b8` (`feat: add model evaluation checklist to reports`)

---

## Interviewee 3 — K. P.

- **Role:** Technical Co-founder
- **Company Stage:** Bootstrapped startup (2–5 employees)
- **Date:** December 18, 2026
- **Channel:** LinkedIn DM
- **Permission to Quote:** No verbatim quotes captured (notes only)
- **Approximate Monthly LLM Spend:** $150–$250

### Conversation Summary

The discussion focused on how small startup teams manage
their AI expenses while balancing product development,
customer requirements and limited budgets.

One of the main challenges explored was the time required
to manually compare model prices across different
providers. For a small team, regularly checking pricing
documentation and calculating potential savings could
take valuable time away from product development.

Privacy was another important concern. Although approximate
request counts and token usage might be acceptable to share,
developers may not feel comfortable sharing confidential
system prompts, customer conversations or internal
business information with an external tool.

The discussion also highlighted the importance of providing
official pricing sources, transparent calculations and
practical explanations alongside recommendations.

### Notes (Paraphrased — No Verbatim DM Quotes)

*Note: Exact verbatim sentences from the LinkedIn DM were not recorded, so the points below are paraphrased notes rather than direct quotes.*

- Wanted to reduce the time required to compare model pricing across different providers.
- Asked for a clear explanation of how confidential application and customer information is handled.
- Wanted transparent calculations that help users understand their estimated savings.

### Most Surprising Thing

What surprised me most was that privacy concerns could
prevent someone from using a free tool, even if it could
potentially reduce their expenses. Communicating what
information is required is therefore important for
building user trust.

### What Changed in TokenLens

Add a short privacy note below the AI workload description
field, explaining that users only need to provide
approximate usage information and should avoid entering
sensitive data.

- **Affected Page:** `/analyze`
- **File:** `src/components/workload/intake-panel.tsx`
- **Commit:** `d212532` (`feat: add privacy guidance to AI intake`)
---

## Product Improvement Plan

The customer discovery exercise identified three potential
areas for improvement:

1. **Token Usage Guide:** Help users find and estimate their
   monthly request counts and token usage.

2. **Privacy Note:** Clearly communicate what information
   users should and should not provide during AI intake.

3. **Model Switching Checklist:** Help users evaluate
   alternative models before applying recommendations
   in production.

These improvements are intended to make TokenLens easier
to use, more transparent and more useful for developers
managing LLM API expenses.

All three improvements are implemented and verified in commits `6d3310f`, `d212532`, and `dd206b8` (`49/49` Vitest tests passing).