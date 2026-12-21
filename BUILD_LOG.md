## Day 1 — 2026-12-16

**Hours worked:** 8 hours 23 minutes(27a3c1c (11:43) to 4c37681 (20:06))

**Shipped today:**
- Set up the project using Next.js, TypeScript and Tailwind CSS. Also configured Vitest and GitHub Actions for automated testing and CI.
- Researched and verified the pricing of 22 active LLM models across 6 providers (after excluding tracker-only deprecated Mistral entries). Added the pricing details and official sources to the model catalog and `PRICING_SOURCES.md`.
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
- Follow up on initial customer outreach (`R. S.` chat on Dec 16) and schedule the next developer interviews.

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
- Continue customer conversations (`A. M.` on Dec 17) and organize notes for `CUSTOMER_CONVERSATIONS.md`.

## Day 3 — 2026-12-18

**Hours worked:** Approximately 4 hours 36 minutes (estimated from `42b4d08` (15:00) to `b17f318` (19:36))

**Shipped today:**
- Built the complete results dashboard where users can view their current monthly costs, optimized costs, annual savings and alternative model recommendations.
- Added charts and tables to explain how much money users can save through model switching, routing, caching and batch processing.
- Added the top three alternative model recommendations along with their pricing, quality levels and trade-offs.
- Added different recommendations based on the amount of money users can save. Also handled cases where users are already using a cost-efficient setup.
- Implemented email collection and integrated Resend for sending report links. Added rate limiting and validation to prevent spam and unnecessary requests.
- Made sure that user information is saved before sending the email so that an email delivery failure does not affect the entire process.
- Added dynamic Open Graph images for shared reports, a privacy page, `sitemap.ts` and `robots.txt`.
- Improved the accessibility and mobile responsiveness of the website by fixing text contrast, adding keyboard navigation support and improving form controls.
- Added Playwright tests for important user journeys, including AI workload extraction, manual fallback and mobile responsiveness.
- Completed `ARCHITECTURE.md`, `TESTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `METRICS.md` and `LANDING_COPY.md`. Also updated `README.md`.
- Added more unit tests, bringing the total number of Vitest tests to 47 (later 49 after UX guidance tests).

**Learned:**
- Learned how to use dynamic imports to avoid loading heavy chart components unnecessarily and improve page performance.
- Understood how Next.js handles dynamic routes and why Suspense boundaries are important when working with dynamic route parameters.
- Learned how to handle email delivery failures without affecting other parts of the application.
- Understood that showing savings alone is not enough. Users should also understand why a particular model is recommended and what trade-offs are involved.
- Learned more about accessibility and how small changes in text contrast, keyboard navigation and form controls can improve the overall user experience.
- Understood the importance of thinking about the business side of a product, including customer acquisition, conversion rates and revenue.

**Stuck on:**
- Faced a Next.js build issue while implementing the dynamic report page. Fixed it by handling the dynamic route parameters inside a Suspense boundary.
- Had to carefully handle email delivery failures and rate limiting without making the process difficult for genuine users.
- Still need to verify the email delivery flow on the deployed website and check the actual Lighthouse scores.
- Customer conversation notes from Dec 16–18 (`R. S.`, `A. M.`, `K. P.`) still need to be written up cleanly in `CUSTOMER_CONVERSATIONS.md` and turned into UI changes.

**Tomorrow:**
- Talk to developers who use paid LLM APIs and understand their problems with managing API costs.
- Collect feedback on TokenLens and make improvements based on their suggestions.
- Run Lighthouse tests on the deployed website and fix any performance or accessibility issues.
- Verify the complete report-sharing and email delivery flow.
- Capture screenshots of the main pages and record a short demonstration video.
- Continue testing the application and complete the remaining documentation.


## Day 4 — 2026-12-19

**Hours worked:** Approximately 2 hours 30 minutes (late-night UX updates around 00:12, plus afternoon work from `b51026e` (14:31) to `f0d3310` (15:18) and deployment checks)

**Shipped today:**
- Added three user-experience improvements based on feedback: a short guide near the token inputs explaining where to find usage numbers, a privacy note below the plain-English intake box, and a "Before switching models" checklist on the results page.
- Updated `CUSTOMER_CONVERSATIONS.md` with clearer notes, implementation details, and quotes.
- Fixed a Vercel production build failure caused by a placeholder URL in the environment settings by adding a safe fallback helper for the public app URL across metadata, sitemap, robots, and email links.
- Added four screenshots of the live landing and workload editor pages and updated `README.md` with the deployed Vercel URL.
- Re-ran linting, typechecking, all 49 unit and property tests, and the production build locally to confirm everything passes cleanly.

**Learned:**
- Learned that Next.js evaluates metadata URLs during the static build step, so even a placeholder environment variable in Vercel can break the whole build if it is not validated first.
- Checking the live `/analyze` page in a real browser quickly caught that the AI intake box was hidden in production, reminding me how important it is to verify environment flags on the live deployment rather than assuming local settings match.

**Stuck on:**
- Still need to confirm the latest Vercel deployment passes after updating the environment variables (`NEXT_PUBLIC_APP_URL` and AI intake flags).
- Still need to capture a screenshot of the results page, run Lighthouse mobile checks on the live site, and record the short demo video.

**Tomorrow:**
- Verify the live Vercel deployment end to end, including AI intake, saving a report, and sending a report email in incognito.
- Run Lighthouse mobile audits on the landing page, workload editor, and sample report, and fix any issues that show up.
- Capture the remaining results screenshot, record the demo video, and finish the final documentation and build log entries.

## Day 5 — 2026-12-20

**Hours worked:** 0

**Shipped today:**
- No code or documentation commits were made today (took a Sunday break after Saturday's deployment debugging and planned to complete the final audit fixes, verification, and Day 6 wrap-up on Monday).

**Learned:**
- Taking a full day off left less buffer for running live Lighthouse checks and final consistency reviews before the deadline.

**Stuck on:**
- Needed to reconcile documentation counts (`22` vs `24` models, `49` tests, `17`-word subheadline), remove tracker-only Mistral models, and finish live verification.

**Tomorrow:**
- Run a full consistency audit across code, catalog, and all Markdown deliverables, fix every mismatch, and verify lint, typecheck, tests, and build.

## Day 6 — 2026-12-21

**Hours worked:** Approximately 6 hours 30 minutes (final audit, redesign, bonus features, and live Vercel/Supabase/Upstash/Gemini setup from 11:57 to 18:25)

**Shipped today:**
- Removed the two deprecated Mistral models (`mistral-medium-3-5` and `mistral-large-2512`) that relied on third-party trackers, bringing the catalog to 22 models sourced strictly from official provider pricing pages, and updated `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `README.md`, `TESTS.md`, and landing page counts.
- Added promotional end-date notices (`Dec 31, 2026` for `gemini-3.8-flash` and `Jan 11/12, 2027` for Gemini 4 implicit cache write fees) to the report view.
- Fixed count and wording inconsistencies across `TESTS.md`, `README.md`, `DEVLOG.md`, `LANDING_COPY.md`, `ARCHITECTURE.md`, `PROMPTS.md`, `CUSTOMER_CONVERSATIONS.md`, `UNIT_ECONOMICS.md`, `GTM.md`, `RETRO.md`, and `BUILD_LOG.md`.
- Redesigned the landing page (interactive hero audit preview, provider logos, visual request journey), `/analyze` workspace (2-column layout with sticky live Cost Overview, collapsible cards, token distribution bar, duplicate action), and `/report/*` results page (dark-graphite KPI hero with Monthly/Annual toggle, cost waterfall chart, downloadable summary, and What-If Scenario Simulator).
- Fixed a form-submission and stale-`localStorage` issue on `/analyze` so **Calculate savings** surfaces field errors cleanly and migrates retired model IDs automatically.
- Added three bonus features: OpenAI/Anthropic usage CSV import (with filename confirmation banner and 3 unit tests, bringing Vitest to 52 tests), an embeddable `<script>` widget (`/embed` + `public/embed.js`), and `LAUNCH_POST.md`.
- Configured Supabase Postgres (migration + `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY`), Upstash Redis (`UPSTASH_REDIS_REST_*`), Gemini (`gemini-3.5-flash-lite`), and Resend in Vercel Production, and verified live AI extraction, CSV import, and report saving on `credex-token-lens.vercel.app`.

**Learned:**
- Cross-checking every root Markdown file against the actual code and test output caught subtle drift (such as `47` vs `52` tests and tracker-sourced deprecated models) that an automated reviewer would flag.
- Free-tier Gemini API keys serve specific model IDs (`gemini-3.5-flash-lite` worked while `gemini-2.5-flash` returned `404`), and Vercel Preview-only variables are not visible to the live Production URL unless explicitly enabled for Production.

**Stuck on:**
- Needed to turn off Vercel Deployment Protection so reviewers can open the live URL in incognito without a Vercel login prompt.
- Final manual steps: run Mobile Lighthouse checks and record the ~2-minute demo video link for `README.md`.

**Tomorrow:**
- Final submission wrap-up complete on Day 6.
