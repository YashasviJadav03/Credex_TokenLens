import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("Phase 1 smoke test", () => {
  it("merges Tailwind classes cleanly via cn()", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });
});
