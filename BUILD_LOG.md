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
- Added more unit tests, bringing the total number of Vitest tests to 47.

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
- Customer conversations are still pending.

**Tomorrow:**
- Talk to developers who use paid LLM APIs and understand their problems with managing API costs.
- Collect feedback on TokenLens and make improvements based on their suggestions.
- Run Lighthouse tests on the deployed website and fix any performance or accessibility issues.
- Verify the complete report-sharing and email delivery flow.
- Capture screenshots of the main pages and record a short demonstration video.
- Continue testing the application and complete the remaining documentation.


## Day 4 — 2026-12-19

**Hours worked:** Approximately 2 hours 30 minutes (early UX commits `6d3310f`–`dd206b8` at 00:12, plus `b51026e` (14:31) to `f0d3310` (15:18) and live Vercel verification)

**Shipped today:**
- Shipped three feedback-driven UX improvements on `/analyze` and `/report/*`: a `"Where do I find these numbers?"` token usage guide in `workload-line-card.tsx` (`6d3310f`), a privacy notice below the AI intake box in `intake-panel.tsx` (`d212532`), and a `"Before switching models"` evaluation checklist on results pages (`dd206b8`).
- Documented `CUSTOMER_CONVERSATIONS.md` (`b51026e`, `981d27b`).
- Fixed a Vercel production build failure (`ERR_INVALID_URL` in `src/app/layout.tsx` when `NEXT_PUBLIC_APP_URL` held a `<app>` placeholder) by adding `getAppUrl()` in `src/lib/app-url.ts` and wiring it into `layout.tsx`, `robots.ts`, `sitemap.ts`, and `src/features/leads/service.ts` (`f0d3310`).
- Added live deployment screenshots (`01-landing.png`, `02-analyze-single-line.png`, `03-analyze-multi-line.png`, `04-analyze-calculate.png`) under `public/screenshots/` and updated `README.md` with the live Vercel URL (`https://credex-token-lens.vercel.app/`).
- Verified `npm run lint`, `npm run typecheck`, `npm run test` (10 files, 49 tests passed), and `npm run build` (16 routes, 0 errors, tested with placeholder `NEXT_PUBLIC_APP_URL`).

**Learned:**
- Next.js `metadataBase: new URL(...)` evaluates during static page collection (`/_not-found`), so unvalidated placeholder env vars like `https://<app>.vercel.app` fail the entire production build unless guarded by a fallback helper.
- Checked live `/analyze` screenshots and noticed `AI_INTAKE_ENABLED` or env configuration needs to be verified on Vercel so the plain-English intake panel is visible in production.

**Stuck on:**
- Need to verify the latest `f0d3310` deployment on Vercel, update `NEXT_PUBLIC_APP_URL` in Vercel Project Settings to `https://credex-token-lens.vercel.app`, and confirm `AI_INTAKE_ENABLED` + LLM/Redis keys are set.
- Still need a `/report/sample` screenshot, Lighthouse Mobile scores for `/`, `/analyze`, and `/report/sample`, and a ~2-minute demo video link in `README.md`.

**Tomorrow:**
- Run Lighthouse Mobile audits on the live Vercel URL and fix any performance/accessibility findings below targets (85 / 90 / 90).
- Verify live `POST /api/reports` and `POST /api/leads` email delivery in incognito on Vercel.
- Capture the `/report/sample` screenshot, record the demo video, and finish Day 5–6 `BUILD_LOG.md` entries.
