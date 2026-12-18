import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ReportView } from "@/components/report/report-view";
import { getPublicReportById } from "@/features/reports/service";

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
