# Retrospective

## 1. The hardest bug you hit, and how you found it: what you suspected, what you tried, what worked.

One of the hardest bugs I faced while building TokenLens was a small rounding issue in the cost optimization engine. The difference was only one micro-dollar, but it was still important because the main purpose of the application is to calculate costs and savings accurately.

I was using integer micro-dollars instead of normal floating-point calculations to avoid precision issues. However, while running property-based tests using `fast-check`, a case appeared where the calculated savings did not exactly match the difference between the original and optimized costs.

The first thing to investigate was the rounding logic. The issue was not with the pricing data itself but with how the costs were calculated at different stages of optimization.

Some calculations were being divided into separate segments for normal and batch requests. For example, when `fast-check` generated an edge case with `monthlyRequests: 1`, `batchEligibleRatio: 0.5`, and `repeatedPrefixRatio: 0` (so caching did not apply), splitting the single request across `nonBatch` and `batch` segments rounded each segment individually (`Math.round`), creating a 1-micro-dollar difference from the unsplit `afterModelChange` cost.

The solution was to keep the previous cost unchanged whenever an optimization method was not applied. I updated the logic in `candidates.ts` so that caching and batch calculations only affected the cost when those methods were actually used.

This experience helped me understand the importance of testing edge cases rather than only testing normal examples. A calculation can look correct for most inputs and still fail for certain combinations.

It also made me appreciate property-based testing because it helped identify a problem that would have been difficult to notice through manual testing alone.

## 2. A decision you reversed during the week, and what changed your mind.

One decision I changed during the development of TokenLens was the choice of provider for hosted open-weight models.

Initially, I planned to include Groq because it is a popular platform for accessing open-weight models and seemed like a suitable option for the project. However, while preparing the model catalog and checking the official documentation, I found that some of the models I originally wanted to include were no longer available under the expected developer access and pricing conditions.

This was a problem because TokenLens is supposed to help users make decisions based on current pricing and model availability. Including outdated models would make the recommendations less useful, even if the calculations themselves were correct.

After reviewing the available options, I decided to use Together AI for the hosted open-weight provider category instead.

Even after making that change, I found that some of the initially selected Together AI models were no longer available through its serverless offering. I replaced those models with currently supported alternatives and updated the pricing catalog and documentation accordingly.

This decision taught me that choosing a technology or provider should not be based only on popularity or familiarity. It is also important to consider availability, pricing transparency and whether the service actually meets the requirements of the product.

I also realized that maintaining an LLM pricing catalog is not a one-time task because providers frequently update their models, pricing and access policies.

If I continue developing TokenLens, I would like to introduce a more systematic process for checking pricing changes and model availability.

## 3. How your intake prompt evolved: show one input that broke an early version and how you fixed it.

The purpose of AI intake in TokenLens is to allow users to describe their LLM usage in normal English instead of manually entering every workload detail.

Initially, the extraction approach allowed the LLM to identify model names directly from the user's description. However, this created a problem when users mentioned general model names instead of exact model IDs.

An example of the problematic input pattern was a user describing their model as `"GPT-4-class"`. This description does not identify a specific model with a known price.

The earlier approach could allow the LLM to guess a model name or return a model that was not available in the pricing catalog. Since the cost calculation depends on the exact model, accepting such an answer could result in incorrect calculations.

To solve this, I updated the system prompt to include the list of supported models directly from the model catalog. I also added clear instructions telling the LLM not to invent model names or guess an exact model when the information was missing.

The validation logic was updated so that unknown model IDs are converted to `null` and marked as missing. Users can then select the correct model during the review step.

I also introduced three categories for extracted information: `explicit`, `inferred` and `missing`. This helps users understand which details came directly from their description and which details need confirmation.

Another improvement was treating the user's description as untrusted data and preventing it from changing the instructions given to the LLM.

This experience taught me that improving an AI feature is not just about writing a better prompt. Proper validation, clear restrictions and user confirmation are equally important.

## 4. How you used AI coding tools: which ones, for what, what you didn't trust them with, and one time they were wrong and you caught it.

I used AI coding tools (Antigravity and AI chat assistants) during the development of TokenLens to help with planning, understanding technical concepts, generating initial code and debugging issues.

AI was useful while setting up the project structure, working on frontend components, implementing backend features and identifying possible test cases. It also helped me understand some of the libraries and tools that I had not worked with extensively before.

However, I did not want to depend completely on AI-generated code or information. TokenLens deals with financial calculations, so incorrect pricing or calculation logic could directly affect the usefulness of the application.

One example of an issue encountered during development was a dependency conflict between Vitest and `@testing-library/jest-dom`. The initially selected versions were incompatible, which caused `npm ci` to fail in GitHub Actions.

After checking the error logs and dependency requirements, the `jest-dom` version was changed to a compatible version. This resolved the dependency conflict.

Another area where AI-generated information needed careful verification was the model catalog. Some initially suggested models were no longer available through the expected provider services. The model names, availability and pricing needed to be checked against official provider documentation before being included.

I also kept the AI intake feature separate from the actual cost calculation engine. The LLM is only responsible for extracting structured workload information, while all pricing calculations are performed using deterministic TypeScript code.

This project helped me understand that AI can make development faster, but it does not remove the responsibility of understanding, testing and verifying the final implementation.

## 5. Self-rating from 1 to 10 on discipline, code quality, design sense, problem-solving, and product thinking, with one sentence of reasoning each.

- **Discipline — 6.5/10:** I started on Day 1 and kept commits structured across most of the week, but I missed committing on Day 5 (Dec 20) and had to catch up on consistency fixes on Day 6.
- **Code Quality — 8/10:** I kept the project modular, separated the cost calculation engine from the frontend and backend services, added strict Zod validation, and wrote 49 automated Vitest tests, though live integration coverage against real external APIs is still thin.
- **Design Sense — 7.5/10:** I focused on a clean and understandable interface that presents complicated pricing information clearly, although more usability testing and mobile Lighthouse tuning on the live deployment are still needed.
- **Problem-Solving — 8/10:** I identified and resolved concrete issues involving 1-micro-dollar rounding, dependency conflicts, Vercel `metadataBase` build failures, AI response validation, and concurrent Redis budget reservations.
- **Product Thinking — 6.5/10:** I built around transparency, privacy, and honest `$0`-savings handling, but all three early interviews were with teams spending under `$500/month` rather than our `$1,000–$20,000/month` target ICP, and the live LLM eval script still needs to be run against real keys.

## Overall Reflection

Building TokenLens helped me understand that developing a product involves much more than writing code. It requires understanding the problem, making technical decisions, testing assumptions and considering how users will interact with the application.

One of the most important things I learned was that accuracy and trust matter just as much as functionality, especially when a product helps users make financial decisions.

There are still areas where I would like to improve, including automated pricing updates, production monitoring, customer research and more detailed evaluation of model recommendations.

Overall, this project gave me practical experience in combining frontend development, backend engineering, AI integration, testing, deployment and product thinking within a limited development period.
