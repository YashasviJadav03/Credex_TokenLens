# MODEL_TIERS

TokenLens groups models into three quality tiers (**A**, **B**, **C**) **per task type** rather than using a single global score. All recommendations are framed as **candidates to evaluate**—never guaranteed quality equivalence.

## Quality Floor Mapping
- **Must stay frontier (`frontier`):** Tier `A` only
- **Good enough is fine (`good_enough`):** Tier `A` or `B`
- **Cheapest that works (`cheapest`):** Any non-null tier (`A`, `B`, or `C`)

## Basis & Judgment Note
Where official vendor model-positioning documentation states a model's intended workload tier (e.g., Anthropic's Models Overview distinguishing Fable/Opus for long-horizon reasoning & coding, Sonnet for balanced speed/intelligence, and Haiku for high-volume classification/routing), placements are marked **`judgment`** backed by the official model documentation URL. External third-party leaderboard URLs (Artificial Analysis / LiveBench) are not invented; where not directly verified, TokenLens conservatively marks `basis: "judgment"` and cites the official vendor page.

## Tier Placements by Model & Task Type

| Provider | Model ID | Chat | Classification / Extraction | Summarisation | Code Generation | RAG / Q&A | Agentic | Basis & Source |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| OpenAI | `gpt-6.3-astra` | A | A | A | A | A | A | `judgment` — https://openai.com/api/pricing/ |
| OpenAI | `gpt-6.2-sol` | B | A | A | B | B | B | `judgment` — https://openai.com/api/pricing/ |
| OpenAI | `gpt-6.1-terra` | B | B | B | B | B | B | `judgment` — https://developers.openai.com/api/docs/models/gpt-6.1-terra |
| OpenAI | `gpt-6-luna` | C | B | C | C | C | C | `judgment` — https://developers.openai.com/api/docs/models/gpt-6-luna |
| Anthropic | `claude-fable-5-2` | A | A | A | A | A | A | `judgment` — https://platform.claude.com/docs/en/about-claude/models/overview |
| Anthropic | `claude-opus-5-5` | A | A | A | A | A | A | `judgment` — https://platform.claude.com/docs/en/about-claude/models/overview |
| Anthropic | `claude-sonnet-5-5` | B | A | A | B | B | B | `judgment` — https://platform.claude.com/docs/en/about-claude/models/overview |
| Anthropic | `claude-haiku-5-5` | C | B | C | C | C | C | `judgment` — https://platform.claude.com/docs/en/about-claude/models/overview |
| Google Gemini | `gemini-4-carbon` | A | A | A | A | A | A | `judgment` — https://ai.google.dev/gemini-api/docs/pricing |
| Google Gemini | `gemini-4-neon` | A | A | A | B | A | B | `judgment` — https://ai.google.dev/gemini-api/docs/pricing |
| Google Gemini | `gemini-4-hydrogen` | B | B | B | B | B | B | `judgment` — https://ai.google.dev/gemini-api/docs/pricing |
| Google Gemini | `gemini-3.8-flash` | B | B | B | B | B | B | `judgment` — https://ai.google.dev/gemini-api/docs/pricing |
| Google Gemini | `gemini-3.5-flash-lite` | C | B | C | C | C | C | `judgment` — https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | `mistral-large-4-0` | A | A | A | A | A | A | `judgment` — https://docs.mistral.ai/models/mistral-large-4-0 |
| Mistral | `mistral-small-2603` | B | B | B | B | B | C | `judgment` — https://docs.mistral.ai/models/mistral-small-4 |
| Mistral | `ministral-3-3b-2512` | C | C | C | `null` | C | `null` | `judgment` — https://docs.mistral.ai/inference/pricing |
| DeepSeek | `deepseek-v4-pro` | A | A | A | A | A | A | `judgment` — https://api-docs.deepseek.com/quick_start/pricing/ |
| DeepSeek | `deepseek-flash` | C | B | C | C | C | C | `judgment` — https://api-docs.deepseek.com/quick_start/pricing/ |
| Together AI | `Qwen/Qwen4-Max` | A | A | A | A | A | A | `judgment` — https://docs.together.ai/docs/changelog |
| Together AI | `tencent/Hy4` | B | B | B | B | B | B | `judgment` — https://docs.together.ai/docs/changelog |
| Together AI | `Qwen/Qwen3.8-Flash` | B | B | B | B | B | C | `judgment` — https://docs.together.ai/docs/serverless-models |
| Together AI | `Qwen/Qwen3.5-9B` | C | C | C | `null` | C | `null` | `judgment` — https://docs.together.ai/docs/serverless-models |

## Judgment Notes & Provider Gaps
- **Ultra-small models (`ministral-3-3b-2512`, `Qwen/Qwen3.5-9B`):** Placed as `null` (ineligible) for `code_generation` and `agentic` tasks because 3B–9B models are unreliable for multi-step tool use and complex code synthesis.
- **Classification / Extraction promotion:** Mid-tier workhorses (`gpt-6.2-sol`, `claude-sonnet-5-5`) are placed in Tier `A` for `classification_extraction` and `summarisation`, and small models (`gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.5-flash-lite`, `deepseek-flash`) are placed in Tier `B` for `classification_extraction`, reflecting that structured tagging does not require frontier reasoning.
- **DeepSeek `tierGaps`:** DeepSeek officially offers only 2 active model tiers (`deepseek-v4-pro` flagship and `deepseek-flash` small/fast) with no distinct mid-tier model. No third model was invented to fill the gap.
- **Mistral `tierGaps`:** Mistral's active catalog uses only models with official vendor pricing (`mistral-large-4-0` flagship, `mistral-small-2603` small, and `ministral-3-3b-2512` smallest); deprecated models whose prices appeared only on third-party trackers (`mistral-medium-3-5`, `mistral-large-2512`) were removed.

## Verified Official Provider Docs (External Leaderboards Not Scraped)

No external third-party leaderboard rankings (such as Artificial Analysis or LiveBench) were scraped or verified during this build, so all 22 tier placements remain conservatively marked `basis: "judgment"` rather than inventing benchmark ranks. Each provider's primary model-overview or pricing documentation link is listed below:

| Provider | Primary Official Documentation Link |
| :--- | :--- |
| OpenAI | https://developers.openai.com/api/docs/models |
| Anthropic | https://platform.claude.com/docs/en/about-claude/models/overview |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | https://docs.mistral.ai/inference/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ |
| Together AI | https://docs.together.ai/docs/serverless-models |
