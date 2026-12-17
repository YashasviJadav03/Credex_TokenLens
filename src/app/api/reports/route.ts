import { NextResponse } from "next/server";
import { WorkloadListSchema } from "@/features/optimizer/workload-schema";
import { createAndPersistReport } from "@/features/reports/service";
import { checkEndpointRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = await checkEndpointRateLimit("reports", ip, 15, "10 m");
  if (!rl.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "RATE_LIMITED", message: "Too many report saves. Please try later." },
      },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: { code: "INVALID_INPUT", message: "Request body must be valid JSON." },
      },
      { status: 400 },
    );
  }

  const parsed = WorkloadListSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_INPUT",
          message: parsed.error.issues[0]?.message ?? "Invalid workload payload.",
        },
      },
      { status: 400 },
    );
  }

  const result = await createAndPersistReport(parsed.data.workloads);
  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        error: { code: result.code, message: result.message },
      },
      { status: result.code === "DB_UNAVAILABLE" ? 503 : 500 },
    );
  }

  return NextResponse.json(
    { success: true, id: result.id, report: result.report },
    { status: 201 },
  );
}
