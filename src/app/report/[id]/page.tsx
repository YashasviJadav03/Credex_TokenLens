import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportView } from "@/components/report/report-view";
import { getPublicReportById } from "@/features/reports/service";

function formatUsdWhole(microDollars: number): string {
  return `$${(microDollars / 1_000_000).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getPublicReportById(id);
  if (!report) {
    return {
      title: "Report Not Found | TokenLens",
    };
  }

  const isZero = report.totalAnnualSavingsMicroDollars === 0;
  const title = isZero
    ? "LLM Cost Audit: Already Efficient | TokenLens"
    : `Save ${formatUsdWhole(report.totalAnnualSavingsMicroDollars)}/yr on LLM APIs | TokenLens`;
  const description = isZero
    ? "Deterministic LLM cost audit showing an already-efficient stack across verified provider pricing."
    : `Deterministic LLM cost audit: ${formatUsdWhole(
        report.totalCurrentMonthlyMicroDollars,
      )}/mo -> ${formatUsdWhole(report.totalOptimizedMonthlyMicroDollars)}/mo.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

async function ReportLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getPublicReportById(id);
  if (!report) {
    notFound();
  }
  return <ReportView report={report} isSample={false} />;
}

export default function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8faf9] p-8 text-center text-sm text-[#475569]">
          Loading report…
        </div>
      }
    >
      <ReportLoader params={params} />
    </Suspense>
  );
}
