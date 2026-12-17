## Day 1 — 2026-12-16

**Hours worked:** 8 hours 23 minutes(27a3c1c (11:43) to 4c37681 (20:06))

**Shipped today:**
- Set up the project using Next.js, TypeScript and Tailwind CSS. Also configured Vitest and GitHub Actions for automated testing and CI.
- Researched and verified the pricing of 24 LLM models across 6 providers. Added the pricing details and official sources to the model catalog and `PRICING_SOURCES.md`.
- Built the core cost optimization engine using TypeScript. Used integer micro-dollar calculations to avoid floating-point errors while calculating costs and savings.
- Added tests to check the accuracy of the cost engine and make sure that different optimization methods do not count the same savings twice. All 23 tests passed.

**Learned:**
- Learned how dependency version conflicts can cause issues in GitHub Actions even when setting up a new project.
- Understood that model availability and pricing keep changing, so it is important to check official provider documentation instead of relying on outdated information.
- Learned how applying optimization methods step by step helps avoid double-counting savings from caching, batch processing and model switching.

**Stuck on:**
- Faced a dependency conflict during the initial CI setup, which caused `npm ci` to fail.
- Had some difficulty finding suitable and currently available models for the hosted open-weight provider. Ended up choosing Together AI instead of Groq.

**Tomorrow:**
- Build the manual workload input form with support for multiple workloads.
- Start working on the landing page and overall UI.
- Implement AI-based workload extraction with schema validation and manual fallback.
- Set up Redis-based rate limiting and daily LLM spending limits.
- Try to complete my first customer conversation to better understand real user requirements.

## Day 2 — 2026-12-17

**Hours worked:** ~2 hours (53 minutes git span from `495dcd2` (10:59) to `0330357` (11:53) + Vercel deployment debugging and verification)

**Shipped today:**
- Built the manual workload input form where users can add, edit and remove multiple workloads. Also added local storage so that users do not lose their entered data after refreshing the page.
- Built the landing page with FAQs, supported providers, a clearly labelled example and a sample report to help users understand the product.
- Implemented AI-based workload extraction from natural language. Users can review and correct the extracted information before proceeding with the calculation.
- Added rate limiting and a daily $5 spending limit using Upstash Redis to prevent unnecessary API usage and unexpected costs.
- Set up the Supabase database for storing reports, leads and events.
- Developed backend APIs for cost optimization, creating and retrieving reports, fetching model information and checking application health.
- Made sure that personal information is not exposed through publicly shared reports.
- Added more tests for AI extraction, budget limits and data privacy. All 39 tests passed.
- Completed `PROMPTS.md`, `MODEL_TIERS.md` and `DEVLOG.md`.

**Learned:**
- Learned how to manage form data using React Hook Form, Zod and Zustand without losing data on page refresh.
- Understood how Redis can handle multiple API requests at the same time while maintaining a fixed daily spending limit.
- Learned why AI-generated responses should be validated and confirmed by users instead of trusting them directly.
- Understood the importance of calculating costs again on the server rather than trusting values sent from the frontend.
- Learned how to separate public report data from private user information.

**Stuck on:**
- Faced a small rounding issue in the routing cost calculation, which was fixed.
- Ran into a Vercel build error because some backend dependencies were missing from the committed package files. Fixed it by updating and committing both package files.
- Had to carefully handle multiple requests reaching the budget limiter at the same time to make sure the daily spending limit was not exceeded.

**Tomorrow:**
- Build the complete results dashboard with cost comparisons, savings charts and model recommendations.
- Implement email capture and report-sharing functionality.
- Integrate transactional emails for sending report links to users.
- Work on dynamic Open Graph images for shared reports.
- Improve the UI, mobile responsiveness and overall user experience.
- Work on customer conversations and collect feedback from potential users.