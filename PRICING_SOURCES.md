# PRICING_SOURCES

This file is the single source of truth for all model pricing, context limits, and provider discount policies in TokenLens, verified on `2026-12-16`. It covers 24 models across all six required provider categories—OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Together AI (selected as the hosted open-weight provider following Groq's August 2026 deprecation of free/dev `llama-3.1-8b-instant` and `llama-3.3-70b-versatile` accounts and shift to sales-gated 70B pricing)—spanning flagship, mid-tier, and smallest active models, with an explicit `tierGaps` note for DeepSeek. Primary vendor documentation is separated from third-party pricing trackers throughout, and any unpublished or unconfirmed limit is stated explicitly and handled conservatively in the cost engine.

Per `AGENTS.md`, `src/features/optimizer` represents all money as integer micro-dollars (`1 USD = 1,000,000 micro-dollars`) and rounds once per cost segment. Because sub-dollar per-million rates such as `$0.003` per 1M tokens (`deepseek-flash` off-peak cache hit) are fractional at the single-token level, the catalog stores rates as integer micro-dollars per 1M tokens (for example, `$0.003 = 3,000` micro-dollars per 1M tokens) and rounds once per traffic segment using `Math.round((tokens * rateMicroDollarsPer1M) / 1_000_000)` before summing.

## Master Catalog Summary

The table below consolidates standard per-1M-token USD rates, integer micro-dollar rates per 1M tokens, context limits, and verification status across all 24 catalog entries as of `2026-12-16`.

| Provider | Model Name / ID | Tier | Input ($/1M) | Output ($/1M) | Cached Input ($/1M) | Cache Write ($/1M) | Batch In / Out ($/1M) | Context Window | Max Output | Micro-Dollars/1M (In / Out) | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| OpenAI | `gpt-6.3-astra` | Flagship | $8.00 | $40.00 | $0.40 | $10.00 (30m) / $20.00 (12h) | $4.00 / $20.00 | 1,050,000 | 128,000 | 8,000,000 / 40,000,000 | Primary verified |
| OpenAI | `gpt-6.2-sol` | Mid-tier | $2.00 | $10.00 | $0.10 | $2.50 (30m) / $5.00 (12h) | $1.00 / $5.00 | 1,050,000 | 128,000 | 2,000,000 / 10,000,000 | Primary verified |
| OpenAI | `gpt-6.1-terra` | Lower-mid | $1.00 | $5.00 | $0.05 | $1.25 (30m) / $2.50 (12h) | $0.50 / $2.50 | 1,050,000 | 128,000 | 1,000,000 / 5,000,000 | Primary verified |
| OpenAI | `gpt-6-luna` | Smallest | $0.10 | $0.50 | $0.01 | $0.125 (30m) / $0.25 (12h) | $0.05 / $0.25 | 1,050,000 | 128,000 | 100,000 / 500,000 | Primary verified |
| Anthropic | `claude-fable-5-2` | Flagship | $8.00 | $40.00 | $0.20 | $10.00 (5m) / $16.00 (1h) | $4.00 / $20.00 | 1,000,000 | 128,000 | 8,000,000 / 40,000,000 | Primary pricing, specs & batch |
| Anthropic | `claude-opus-5-5` | Upper-mid | $4.00 | $20.00 | $0.20 | $5.00 (5m) / $8.00 (1h) | $2.00 / $10.00 | 1,000,000 | 128,000 | 4,000,000 / 20,000,000 | Primary pricing, specs & batch |
| Anthropic | `claude-sonnet-5-5` | Mid-tier | $2.00 | $10.00 | $0.10 | $2.50 (5m) / $4.00 (1h) | $1.00 / $5.00 | 1,000,000 | 128,000 | 2,000,000 / 10,000,000 | Primary pricing, specs & batch |
| Anthropic | `claude-haiku-5-5` | Smallest | $0.10 (<=100K) / $0.50 (>100K) | $0.50 (<=100K) / $2.50 (>100K) | $0.01 / $0.05 | $0.125 (5m) / $0.20 (1h) (<=100K) | $0.05 / $0.25 (<=100K) | 1,000,000 | 128,000 | 100,000 / 500,000 (<=100K) | Primary pricing, specs & batch |
| Google Gemini | `gemini-4-carbon` | Flagship | $4.00 | $20.00 | $0.20 (implicit) | $0.00 (until 2027-01-12) | $2.00 / $10.00 | 1,000,000 | 1,000,000 | 4,000,000 / 20,000,000 | Fully primary verified |
| Google Gemini | `gemini-4-neon` | Upper-mid | $3.00 | $15.00 | $0.15 (implicit) | $0.00 (until 2027-01-12) | $1.50 / $7.50 | 1,000,000 | 1,000,000 | 3,000,000 / 15,000,000 | Fully primary verified |
| Google Gemini | `gemini-4-hydrogen` | Mid-tier | $1.50 | $7.50 | $0.075 (implicit) | $0.00 (until 2027-01-12) | $0.75 / $3.75 | 1,000,000 | 1,000,000 | 1,500,000 / 7,500,000 | Fully primary verified |
| Google Gemini | `gemini-3.8-flash` | Small-mid | $0.75 (promo to 2026-12-31) | $3.75 (promo) | $0.075 | N/A (storage $0.50/1M/hr) | $0.375 / $1.875 (promo to 2026-12-31) | 1,000,000 | 65,536 | 750,000 / 3,750,000 | Primary verified |
| Google Gemini | `gemini-3.5-flash-lite` | Smallest | $0.30 | $2.50 | $0.03 | N/A (storage $1.00/1M/hr) | N/A (no batch) | 1,048,576 | 65,536 | 300,000 / 2,500,000 | Primary verified |
| Mistral | `mistral-large-4-0` | Flagship | $0.70 | $2.10 | $0.07 | $0.00 (no write fee) | $0.35 / $1.05 (-50% batch) | 1,000,000 | 1,000,000 (ctx cap) | 700,000 / 2,100,000 | Primary docs & batch |
| Mistral | `mistral-medium-3-5` (Deprecated) | Upper-mid | $1.50 | $7.50 | N/A | N/A | $0.75 / $3.75 (-50% batch) | 256,000 | 256,000 (ctx cap) | 1,500,000 / 7,500,000 | Trackers; deprecated |
| Mistral | `mistral-large-2512` (Deprecated) | Mid-tier | $0.50 | $1.50 | $0.05 | $0.00 (no write fee) | $0.25 / $0.75 (-50% batch) | 256,000 | 256,000 (ctx cap) | 500,000 / 1,500,000 | Trackers; deprecated |
| Mistral | `mistral-small-2603` | Small | $0.15 | $0.60 | $0.015 | $0.00 (no write fee) | $0.075 / $0.30 (-50% batch) | 262,144 | 262,144 (ctx cap) | 150,000 / 600,000 | Primary docs & batch (corrected context) |
| Mistral | `ministral-3-3b-2512` | Smallest | $0.10 | $0.10 | $0.01 | $0.00 (no write fee) | $0.05 / $0.05 (-50% batch) | 256,000 | 256,000 (ctx cap) | 100,000 / 100,000 | Primary docs & batch |
| DeepSeek | `deepseek-v4-pro` (`DeepSeek-V4-Pro-0813`) | Flagship | $1.32 Peak / $0.66 Off-Peak | $3.96 Peak / $1.98 Off-Peak | $0.044 Peak / $0.022 Off-Peak | $0.00 (auto-cache) | N/A (50% Off-Peak) | 1,000,000 | 384,000 | 1,320,000 / 3,960,000 (Peak) | Fully primary verified |
| DeepSeek | `deepseek-flash` (`DeepSeek-V4.1-Flash-1214`) | Small/Fast | $0.30 Peak / $0.15 Off-Peak | $1.20 Peak / $0.60 Off-Peak | $0.006 Peak / $0.003 Off-Peak | $0.00 (auto-cache) | N/A (50% Off-Peak) | 1,000,000 | 384,000 | 300,000 / 1,200,000 (Peak) | Fully primary verified |
| Together AI | `Qwen/Qwen4-Max` | Flagship | $1.50 | $4.50 | $0.075 | $0.00 (shared cache) | N/A (not confirmed) | 1,000,000 | Not published | 1,500,000 / 4,500,000 | Primary docs (corrected pricing) |
| Together AI | `tencent/Hy4` | Mid-tier | $0.83 | $2.50 | $0.042 | $0.00 (shared cache) | N/A (not confirmed) | 1,048,576 | Not published | 830,000 / 2,500,000 | Primary docs (corrected pricing) |
| Together AI | `Qwen/Qwen3.8-Flash` | Small-mid | $0.15 | $0.47 | N/A | N/A | N/A | 1,000,000 | Not published | 150,000 / 470,000 | Primary docs |
| Together AI | `Qwen/Qwen3.5-9B` | Smallest | $0.17 | $0.25 | N/A | N/A | N/A | 262,144 | Not published | 170,000 / 250,000 | Primary docs |

---

## OpenAI

- `gpt-6.3-astra`: input $8.00 / output $40.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- Prompt caching (`gpt-6.3-astra`): write $10.00 (30m) or $20.00 (12h) / read $0.40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Batch (`gpt-6.3-astra`): input $4.00 / output $20.00 per 1M tokens (-50% vs Standard) — https://openai.com/api/pricing/ — checked 2026-12-16
- Limits (`gpt-6.3-astra`): context window 1,050,000 / max output 128,000 tokens — https://developers.openai.com/api/docs/models — checked 2026-12-16
- `gpt-6.2-sol`: input $2.00 / output $10.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- Prompt caching (`gpt-6.2-sol`): write $2.50 (30m) or $5.00 (12h) / read $0.10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Batch (`gpt-6.2-sol`): input $1.00 / output $5.00 per 1M tokens (-50% vs Standard) — https://openai.com/api/pricing/ — checked 2026-12-16
- Limits (`gpt-6.2-sol`): context window 1,050,000 / max output 128,000 tokens — https://developers.openai.com/api/docs/models — checked 2026-12-16
- `gpt-6.1-terra`: input $1.00 / output $5.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- Prompt caching (`gpt-6.1-terra`): write $1.25 (30m) or $2.50 (12h) / read $0.05 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- Batch (`gpt-6.1-terra`): input $0.50 / output $2.50 per 1M tokens (-50% vs Standard) — https://openai.com/api/pricing/ — checked 2026-12-16
- Limits (`gpt-6.1-terra`): context window 1,050,000 / max output 128,000 tokens — https://developers.openai.com/api/docs/models/gpt-6.1-terra — checked 2026-12-16
- `gpt-6-luna`: input $0.10 / output $0.50 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- Prompt caching (`gpt-6-luna`): write $0.125 (30m) or $0.25 (12h) / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-6-luna — checked 2026-12-16
- Batch (`gpt-6-luna`): input $0.05 / output $0.25 per 1M tokens (-50% vs Standard) — https://openai.com/api/pricing/ — checked 2026-12-16
- Limits (`gpt-6-luna`): context window 1,050,000 / max output 128,000 tokens — https://developers.openai.com/api/docs/models — checked 2026-12-16
- Provider policy: minimum cacheable tokens 1,024; cache TTL 30 minutes (1.25x write) or 720 minutes / 12 hours (2.5x write); long-context surcharge applies at 2x input/cached-input and 1.5x output for prompts over 272,000 input tokens; eligible background requests are 30% below Standard and Fast mode is 2x Standard; batch and cache stacking is conservatively disabled (`batchAndCacheStack: false`) until officially confirmed; tier gaps none.

## Anthropic

- `claude-fable-5-2` (Claude Fable 5.2): input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (`claude-fable-5-2`): write $10.00 (5m) or $16.00 (1h) / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Batch (`claude-fable-5-2`): input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-16
- Limits (`claude-fable-5-2`): context window 1,000,000 / max output 128,000 tokens — https://platform.claude.com/docs/en/about-claude/models/overview — checked 2026-12-16
- `claude-opus-5-5` (Claude Opus 5.5): input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (`claude-opus-5-5`): write $5.00 (5m) or $8.00 (1h) / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Batch (`claude-opus-5-5`): input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-16
- Limits (`claude-opus-5-5`): context window 1,000,000 / max output 128,000 tokens — https://platform.claude.com/docs/en/about-claude/models/overview — checked 2026-12-16
- `claude-sonnet-5-5` (Claude Sonnet 5.5): input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (`claude-sonnet-5-5`): write $2.50 (5m) or $4.00 (1h) / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Batch (`claude-sonnet-5-5`): input $1.00 / output $5.00 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-16
- Limits (`claude-sonnet-5-5`): context window 1,000,000 / max output 128,000 tokens — https://platform.claude.com/docs/en/about-claude/models/overview — checked 2026-12-16
- `claude-haiku-5-5` (Claude Haiku 5.5): input $0.10 (<=100K) or $0.50 (>100K) / output $0.50 (<=100K) or $2.50 (>100K) per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (`claude-haiku-5-5`): write $0.125 (5m) or $0.20 (1h) / read $0.01 per 1M tokens up to 100K tokens (write $0.625 5m or $1.00 1h / read $0.05 over 100K) — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Batch (`claude-haiku-5-5`): input $0.05 (<=100K) or $0.25 (>100K) / output $0.25 (<=100K) or $1.25 (>100K) per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-16
- Limits (`claude-haiku-5-5`): context window 1,000,000 / max output 128,000 tokens — https://platform.claude.com/docs/en/about-claude/models/overview — checked 2026-12-16
- Provider policy: minimum cacheable tokens 4,096 for standard models (`claude-fable-5-2`, `claude-opus-5-5`, `claude-sonnet-5-5`) and 512 for `claude-haiku-5-5`; cache TTL 5 minutes (1.25x write) or 60 minutes (2.0x write); cache-read multipliers vary by model (0.025x on Fable 5.2, 0.05x on Opus 5.5 and Sonnet 5.5, 0.10x on Haiku 5.5); batch and cache stack (officially documented that prompt caching multipliers stack with the 50% Batch API discount); US-only inference adds a 1.1x multiplier and Fast mode on Opus 5.5 and Fable 5.2 costs 2.0x; tier gaps none.

## Google Gemini

- `gemini-4-carbon`: input $4.00 / output $20.00 (incl. thinking) per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (`gemini-4-carbon`): write $0.00 (implicit caching only through 2027-01-11; 1.25x base input starting 2027-01-12) / read $0.20 ($0.10 Batch/Flex, $0.36 Priority) per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Batch (`gemini-4-carbon`): input $2.00 / output $10.00 per 1M tokens (Flex $2.00 / $10.00; Priority $7.20 / $36.00) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Limits (`gemini-4-carbon`): context window 1,000,000 / max output 1,000,000 tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- `gemini-4-neon`: input $3.00 / output $15.00 (incl. thinking) per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (`gemini-4-neon`): write $0.00 (implicit caching only until 2027-01-12) / read $0.15 ($0.075 Batch/Flex, $0.27 Priority) per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Batch (`gemini-4-neon`): input $1.50 / output $7.50 per 1M tokens (Flex $1.50 / $7.50; Priority $5.40 / $27.00) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Limits (`gemini-4-neon`): context window 1,000,000 / max output 1,000,000 tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- `gemini-4-hydrogen`: input $1.50 / output $7.50 (incl. thinking) per 1M tokens (Free tier $0.00 on Standard/Priority) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (`gemini-4-hydrogen`): write $0.00 (implicit caching only until 2027-01-12) / read $0.075 ($0.0375 Batch/Flex, $0.135 Priority) per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Batch (`gemini-4-hydrogen`): input $0.75 / output $3.75 per 1M tokens (Flex $0.75 / $3.75; Priority $2.70 / $13.50) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Limits (`gemini-4-hydrogen`): context window 1,000,000 / max output 1,000,000 tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- `gemini-3.8-flash`: input $0.75 (promo through 2026-12-31; $1.50 from 2027-01-01) / output $3.75 (promo; $7.50 from 2027-01-01) per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (`gemini-3.8-flash`): write $0.00 (storage $0.50/1M/hr promo; $1.00/1M/hr from 2027-01-01) / read $0.075 (promo; $0.15 from 2027-01-01) per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Batch (`gemini-3.8-flash`): input $0.375 / output $1.875 per 1M tokens through 2026-12-31 ($0.75 / $3.75 starting 2027-01-01); Batch context caching $0.0375 ($0.075 starting 2027-01-01) + $0.50/1M tokens/hr storage — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Limits (`gemini-3.8-flash`): context window 1,000,000 / max output 65,536 tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- `gemini-3.5-flash-lite`: input $0.30 / output $2.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (`gemini-3.5-flash-lite`): write $0.00 (storage $1.00/1M/hr) / read $0.03 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Batch (`gemini-3.5-flash-lite`): N/A (not offered; Free Tier available within AI Studio limits) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Limits (`gemini-3.5-flash-lite`): context window 1,048,576 / max output 65,536 tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Provider policy: `gemini-4-argon` retired on December 15, 2026 and automatically routes to `gemini-4-carbon`; `gemini-3.1-flash-lite` ($0.25 / $1.50) shuts down May 7, 2027 with `gemini-3.5-flash-lite` as replacement; minimum cacheable tokens 4,096 for Gemini caching; cache TTL on Gemini 4 implicit caching currently has no user-billed TTL or write charge through January 11, 2027, shifting on January 12, 2027 to a 1.25x write fee and default minimum 5-minute TTL for the 0.05x read discount; batch and cache stacking is model-dependent—on Gemini 4 (`carbon`, `neon`, `hydrogen`), official Batch context caching stacks at 0.05x of Batch input ($0.10, $0.075, $0.0375); tier gaps none across Gemini 4 + Gemini 3.x (within Gemini 4 alone, no sub-$1.00 text tier exists).

## Mistral

Note: https://mistral.ai/pricing/ blocked automated scraping beyond plan summaries, while Mistral's official documentation (https://docs.mistral.ai) confirms `mistral-large-4-0`, `mistral-small-2603`, `ministral-3-8b-25-12`, the 50% Batch discount, and prompt caching mechanics. Note that `mistral-medium-3-5` and `mistral-large-3` (`mistral-large-2512`) are marked deprecated in official docs in favor of `mistral-large-4-0`.

- `mistral-large-4-0` (`mistral-large-4`, Flagship): input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/models/mistral-large-4-0 and https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Prompt caching (`mistral-large-4-0`): write $0.00 (no write surcharge documented) / read $0.07 per 1M tokens — https://docs.mistral.ai/models/mistral-large-4-0 and https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-16
- Batch (`mistral-large-4-0`): input $0.35 / output $1.05 per 1M tokens (-50% Batch API discount) — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-16
- Limits (`mistral-large-4-0`): context window 1,000,000 / max output 1,000,000 (bounded by context window) — https://docs.mistral.ai/models/mistral-large-4-0 — checked 2026-12-16
- `mistral-medium-3-5` (Deprecated since 2026-06-09): input $1.50 / output $7.50 per 1M tokens (secondary trackers) — https://docs.mistral.ai/models/mistral-medium-3-5 (trackers https://benchlm.ai/mistral/api-pricing, https://perimattic.com/products/llm-gateway/pricing/mistral-api/) — checked 2026-12-16
- Batch (`mistral-medium-3-5`): input $0.75 / output $3.75 per 1M tokens (secondary trackers) — https://perimattic.com/products/llm-gateway/pricing/mistral-api/ — checked 2026-12-16
- Limits (`mistral-medium-3-5`): context window 256,000 / max output 256,000 (bounded by context window) — https://docs.mistral.ai/resources/release-note/2026-04-28-mistral-medium-3-5-release — checked 2026-12-16
- `mistral-large-2512` (`mistral-large-3`, Deprecated since 2026-10-31): input $0.50 / output $1.50 per 1M tokens (secondary trackers) — https://docs.mistral.ai/models/mistral-large-3-25-12 (trackers https://www.maximem.ai/blog/mistral-api-pricing-2026, https://benchlm.ai/mistral/api-pricing) — checked 2026-12-16
- Prompt caching (`mistral-large-2512`): write $0.00 / read $0.05 per 1M tokens (secondary tracker) — https://www.maximem.ai/blog/mistral-api-pricing-2026 — checked 2026-12-16
- Batch (`mistral-large-2512`): input $0.25 / output $0.75 per 1M tokens (secondary trackers) — https://perimattic.com/products/llm-gateway/pricing/mistral-api/ — checked 2026-12-16
- Limits (`mistral-large-2512`): context window 256,000 / max output 256,000 (bounded by context window) — https://docs.mistral.ai/resources/release-notes/2025-12-02-mistral-large-3-and-ministral-3-release — checked 2026-12-16
- `mistral-small-2603` (`mistral-small-4`, Small): input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/models/mistral-small-4 — checked 2026-12-16
- Prompt caching (`mistral-small-2603`): write $0.00 / read $0.015 per 1M tokens (10% cached-input rule) — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-16
- Batch (`mistral-small-2603`): input $0.075 / output $0.30 per 1M tokens (-50% Batch API discount) — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-16
- Limits (`mistral-small-2603`): context window 262,144 / max output 262,144 (bounded by context window) — https://docs.mistral.ai/models/mistral-small-4 — checked 2026-12-16
- `ministral-3-3b-2512` (`Ministral 3 (3B)`, Smallest): input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Prompt caching (`ministral-3-3b-2512`): write $0.00 / read $0.01 per 1M tokens (10% cached-input rule) — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-16
- Batch (`ministral-3-3b-2512`): input $0.05 / output $0.05 per 1M tokens (-50% Batch API discount) — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-16
- Limits (`ministral-3-3b-2512`): context window 256,000 / max output 256,000 (bounded by context window) — https://benchlm.ai/mistral/api-pricing — checked 2026-12-16
- Provider policy: minimum cacheable tokens 64 (cache blocks are 64 tokens; prompts under 64 tokens have no cache hits); cache TTL not published by vendor (conservatively modelled without persistent TTL guarantee); cached input is billed at 10% of standard input with no write surcharge documented; batch processing offers a 50% discount; batch and cache stacking is conservatively disabled (`batchAndCacheStack: false`); tier gaps none.

## DeepSeek

- `deepseek-v4-pro` (`DeepSeek-V4-Pro-0813`, Flagship): input $1.32 Peak / $0.66 Off-Peak / output $3.96 Peak / $1.98 Off-Peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Prompt caching (`deepseek-v4-pro`): write $0.00 (auto-cache) / read $0.044 Peak / $0.022 Off-Peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Batch (`deepseek-v4-pro`): N/A (no 24h Batch API; 50% Off-Peak discount applies during 10:00–01:00 and 04:00–06:00 UTC weekdays, plus all weekends and Chinese public holidays) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Limits (`deepseek-v4-pro`): context window 1,000,000 / max output 384,000 tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- `deepseek-flash` (`DeepSeek-V4.1-Flash-1214`, Small/Fast): input $0.30 Peak / $0.15 Off-Peak / output $1.20 Peak / $0.60 Off-Peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Prompt caching (`deepseek-flash`): write $0.00 (auto-cache) / read $0.006 Peak / $0.003 Off-Peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Batch (`deepseek-flash`): N/A (50% Off-Peak schedule applies as above) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Limits (`deepseek-flash`): context window 1,000,000 / max output 384,000 tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Provider policy: minimum cacheable tokens 64 (64-token storage unit; prefixes under 64 tokens are not cached); cache TTL is auto-managed on disk (no developer-configurable TTL; unused entries cleared within hours to days); batch and cache stacking—no separate Batch API exists, while Off-Peak (50% off) and Cache Hit discounts stack directly in the official schedule ($0.044 -> $0.022 on Pro; $0.006 -> $0.003 on Flash), so the optimizer maps deferrable (`batchEligibleRatio`) DeepSeek traffic to Off-Peak scheduling; note that https://www.deepseek.com/platform/ lists lower headline prices ($0.435/$0.87 for Pro and $0.14/$0.28 for Flash) than `api-docs.deepseek.com`; `tierGaps`: DeepSeek officially offers only 2 active model tiers (`deepseek-v4-pro` flagship and `deepseek-flash` small/fast) with no distinct mid-tier model.

## Together AI (Hosted Open-Weight)

Together AI was selected over Groq because Groq deprecated `llama-3.1-8b-instant` and `llama-3.3-70b-versatile` on free/developer accounts in August 2026 and shifted Llama 3.3 70B to sales-gated pricing by October 2026.

- `Qwen/Qwen4-Max` (Flagship Open-Weight): input $1.50 / output $4.50 per 1M tokens — https://docs.together.ai/docs/changelog — checked 2026-12-16
- Prompt caching (`Qwen/Qwen4-Max`): write $0.00 (shared cache) / read $0.075 per 1M tokens — https://docs.together.ai/docs/changelog — checked 2026-12-16
- Limits (`Qwen/Qwen4-Max`): context window 1,000,000 / max output not published — https://docs.together.ai/docs/changelog — checked 2026-12-16
- `tencent/Hy4` (Mid-tier Open-Weight): input $0.83 / output $2.50 per 1M tokens — https://docs.together.ai/docs/changelog — checked 2026-12-16
- Prompt caching (`tencent/Hy4`): write $0.00 (shared cache) / read $0.042 per 1M tokens — https://docs.together.ai/docs/changelog — checked 2026-12-16
- Limits (`tencent/Hy4`): context window 1,048,576 / max output not published — https://docs.together.ai/docs/changelog — checked 2026-12-16
- `Qwen/Qwen3.8-Flash` (Small-mid Open-Weight): input $0.15 / output $0.47 per 1M tokens — https://docs.together.ai/docs/serverless-models — checked 2026-12-16
- `Qwen/Qwen3.5-9B` (Smallest Open-Weight): input $0.17 / output $0.25 per 1M tokens — https://docs.together.ai/docs/serverless-models — checked 2026-12-16
- Provider policy: serverless cache is shared, best-effort, and short-lived with no configurable retention window; batch and cache stacking conservatively blocked (`batchAndCacheStack: false`) since serverless batch-plus-cache stacking is not guaranteed; `tierGaps`: none (`openai/gpt-oss-120b` moved to Dedicated Endpoints and `Llama-3.2-3B-Instruct-Turbo` is no longer on Serverless, so `Qwen/Qwen3.8-Flash` and `Qwen/Qwen3.5-9B` serve the active serverless small tiers).

## Verification Notes

* Mistral models do not publish a separate smaller `max_output_tokens` cap per model; total tokens (`prompt + completion`) are bounded by each model's context window.
* `mistral-medium-3-5` and `mistral-large-2512` are marked deprecated in Mistral docs in favor of `mistral-large-4-0` and are flagged `deprecated: true` in the catalog.
* Together AI `Qwen/Qwen4-Max` and `tencent/Hy4` max output limits and `Qwen/Qwen3.8-Flash` / `Qwen/Qwen3.5-9B` context limits are conservatively bounded or omitted where not explicitly published in the serverless table.
