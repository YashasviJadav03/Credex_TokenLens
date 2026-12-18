import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BeforeSwitchingChecklist } from "@/components/report/before-switching-checklist";
import { IntakePanel } from "@/components/workload/intake-panel";

describe("UX guidance additions", () => {
  it("renders the Before switching models checklist and routing disclaimer", () => {
    const html = renderToStaticMarkup(createElement(BeforeSwitchingChecklist));
    expect(html).toContain("Before switching models");
    expect(html).toContain("Test the model using examples from your actual workload.");
    expect(html).toContain("Compare response quality and accuracy.");
    expect(html).toContain("Measure response latency.");
    expect(html).toContain("Verify context window and output token requirements.");
    expect(html).toContain("Start with a small percentage of production traffic.");
    expect(html).toContain("routing savings depend on workload assumptions");
  });

  it("renders the AI intake privacy reassurance below the textarea", () => {
    const html = renderToStaticMarkup(
      createElement(IntakePanel, {
        onApplyExtracted: () => {},
        onFallbackToManual: () => {},
      }),
    );
    expect(html).toContain("You only need to share approximate usage details.");
    expect(html).toContain("Please do not include API keys");
  });
});
