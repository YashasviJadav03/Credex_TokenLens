Project: TokenLens by Meterline (fictional company), a free LLM cost audit web app.
Stack: Next.js App Router, React, TypeScript strict, Tailwind, shadcn/ui, Zod, React Hook Form,
Zustand, Supabase Postgres, Upstash Redis, Resend, Recharts, Vitest, fast-check, Playwright,
GitHub Actions, Vercel.

Rules:
- Modular monolith. src/features/optimizer is pure and deterministic: no UI, db or network imports.
- Money is integer micro-dollars. Round once per cost segment. Format only for display.
- The LLM ONLY extracts workloads from text. It never prices or recommends.
- Strict Zod validation on every external input and LLM output.
- NEVER invent prices, benchmarks, model names, quotes, test results or logs. Leave TODO(VERIFY).
- Never touch git history. Never write BUILD_LOG, RETRO or CUSTOMER_CONVERSATIONS.
- Do only the phase asked. First state plan, files, acceptance criteria and wait for my OK.
- After coding run lint, typecheck, test, build and report real results, including failures.
- End with: summary, files changed, tests run, risks, one conventional commit message.
- WCAG AA, mobile-first, no secrets in the client bundle.
