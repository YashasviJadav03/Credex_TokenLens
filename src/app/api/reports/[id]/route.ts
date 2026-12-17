import { NextResponse } from "next/server";
import { getPublicReportById } from "@/features/reports/service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const report = await getPublicReportById(id);

  if (!report) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "NOT_FOUND", message: "Report not found." },
      },
      { status: 404 },
    );
  }

  return NextResponse.json({ success: true, report }, { status: 200 });
}
