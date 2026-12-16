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