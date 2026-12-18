import { expect, test } from "@playwright/test";

test.describe("TokenLens E2E Journeys (Phase 9)", () => {
  test("landing -> analyze -> mocked AI intake -> review -> calculate", async ({ page }) => {
    await page.route("**/api/intake", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: {
            workloads: [
              {
                name: "Support bot",
                providerId: "openai",
                modelId: "gpt-6.3-astra",
                monthlyRequests: 40000,
                inputTokens: 2000,
                outputTokens: 400,
                taskType: "chat",
                qualityRequirement: "good_enough",
                repeatedPrefixRatio: 0.5,
                batchEligibleRatio: 0,
                provenance: {
                  providerId: "explicit",
                  modelId: "explicit",
                  monthlyRequests: "explicit",
                  inputTokens: "inferred",
                  outputTokens: "inferred",
                  taskType: "explicit",
                  qualityRequirement: "inferred",
                  repeatedPrefixRatio: "inferred",
                  batchEligibleRatio: "missing",
                },
                notes: ["Estimated token lengths from typical support chats."],
              },
            ],
          },
        }),
      });
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Your AI bill could be smaller." })).toBeVisible();

    await page.getByRole("link", { name: "Analyze my AI spend" }).first().click();
    await expect(page).toHaveURL(/\/analyze/);

    await page.getByLabel("Plain-English workload description").fill(
      "We run a support bot on gpt-6.3-astra, about 40k chats a month with a long system prompt.",
    );
    await page.getByRole("button", { name: "Extract workloads with AI" }).click();

    await expect(page.getByText("Review required:")).toBeVisible();
    await expect(page.getByRole("button", { name: "Calculate savings" })).toBeDisabled();

    await page.getByRole("button", { name: "Confirm all reviewed fields" }).click();
    await expect(page.getByRole("button", { name: "Calculate savings" })).toBeEnabled();

    await page.getByRole("button", { name: "Calculate savings" }).click();
    await expect(page.getByText(/You could save \$/)).toBeVisible();
  });

  test("AI failure fallback preserves user text and keeps manual form usable", async ({ page }) => {
    await page.route("**/api/intake", async (route) => {
      await route.fulfill({
        status: 429,
        contentType: "application/json",
        body: JSON.stringify({
          success: false,
          error: {
            code: "BUDGET_EXHAUSTED",
            message: "Daily AI extraction limit reached. Your text is preserved.",
          },
          originalText: "Keep this exact text for manual entry.",
        }),
      });
    });

    await page.goto("/analyze");
    const textarea = page.getByLabel("Plain-English workload description");
    await textarea.fill("Keep this exact text for manual entry.");
    await page.getByRole("button", { name: "Extract workloads with AI" }).click();

    await expect(page.getByRole("alert")).toContainText("Daily AI extraction limit reached");
    await expect(textarea).toHaveValue("Keep this exact text for manual entry.");
    await page.getByRole("button", { name: "Calculate savings" }).click();
    await expect(page.getByText(/Instant Cost Audit Preview/)).toBeVisible();
  });

  test("sample report shows high-savings Meterline CTA and mobile 375px layout has no overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/report/sample");

    await expect(page.getByText("Sample Report")).toBeVisible();
    await expect(page.getByText(/Talk to Meterline/)).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });
});
