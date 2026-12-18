import { ReportView } from "@/components/report/report-view";
import { getSampleReport } from "@/data/sample-report";
import { toPublicReportDto } from "@/features/reports/dto";

export const metadata = {
  title: "Sample Cost Audit Report | TokenLens by Meterline",
  description:
    "Explore a sample LLM cost optimization report showing model downgrades, routing, prompt caching, and batch savings.",
};

export default function SampleReportPage() {
  const computed = getSampleReport();
  const dto = toPublicReportDto({
    id: "sample",
    result_snapshot: computed,
    catalog_version: computed.catalogVersion,
    created_at: computed.checkedAt,
  });

  return <ReportView report={dto} isSample={true} />;
}
