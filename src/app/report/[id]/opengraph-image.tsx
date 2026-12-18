import { ImageResponse } from "next/og";
import { getPublicReportById } from "@/features/reports/service";

export const alt = "TokenLens LLM Cost Audit Report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function formatUsd(microDollars: number): string {
  return `$${(microDollars / 1_000_000).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export default async function ReportOpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getPublicReportById(id);

  const isZero = !report || report.totalAnnualSavingsMicroDollars === 0;
  const annualSavings = report ? formatUsd(report.totalAnnualSavingsMicroDollars) : "$0";
  const currentMonthly = report ? formatUsd(report.totalCurrentMonthlyMicroDollars) : "—";
  const optimizedMonthly = report ? formatUsd(report.totalOptimizedMonthlyMicroDollars) : "—";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F8FAF9",
          color: "#102820",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 30, fontWeight: 700 }}>
            tokenlens <span style={{ color: "#475569", fontWeight: 400 }}>by Meterline</span>
          </div>
          <div
            style={{
              backgroundColor: "#DDF4E8",
              color: "#0D4F43",
              padding: "10px 20px",
              borderRadius: 999,
              fontSize: 20,
              fontWeight: 600,
            }}
          >
            LLM Cost Audit
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 26, color: "#475569" }}>
            {isZero ? "Honest Audit Result" : "Estimated Annual Savings"}
          </div>
          <div style={{ fontSize: isZero ? 62 : 92, fontWeight: 800, color: "#126C5D" }}>
            {isZero ? "Already Efficient ($0 wasted)" : `${annualSavings} / year`}
          </div>
          <div style={{ fontSize: 26, color: "#102820" }}>
            Current: {currentMonthly}/mo → Optimized: {optimizedMonthly}/mo
          </div>
        </div>

        <div style={{ fontSize: 20, color: "#64748B" }}>
          Verified 2026-12-16 pricing · Deterministic engine · No double-counting
        </div>
      </div>
    ),
    { ...size },
  );
}
