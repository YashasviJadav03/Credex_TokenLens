import { describe, expect, it } from "vitest";
import { getSavingsBand } from "@/features/reports/savings-bands";

describe("Savings band thresholds (Phase 7c)", () => {
  it("classifies $0 and $49.99/mo as low", () => {
    expect(getSavingsBand(0, true)).toBe("low");
    expect(getSavingsBand(0, false)).toBe("low");
    expect(getSavingsBand(49_990_000, false)).toBe("low");
  });

  it("classifies $50.00 and $1,000.00 inclusive as medium", () => {
    expect(getSavingsBand(50_000_000, false)).toBe("medium");
    expect(getSavingsBand(1_000_000_000, false)).toBe("medium");
  });

  it("classifies $1,000.01/mo as high", () => {
    expect(getSavingsBand(1_000_010_000, false)).toBe("high");
  });

  it("treats isAlreadyEfficient=true as low even if flag is set", () => {
    expect(getSavingsBand(2_000_000_000, true)).toBe("low");
  });
});
