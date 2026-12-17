import { NextResponse } from "next/server";
import { optimizeReport } from "@/features/optimizer/engine";
import { WorkloadListSchema } from "@/features/optimizer/workload-schema";
import { checkEndpointRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = await checkEndpointRateLimit("optimize", ip, 30, "1 m");
  if (!rl.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "RATE_LIMITED", message: "Too many requests. Please slow down." },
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

  // Server-side deterministic recomputation (never trusts client-calculated figures)
  const report = optimizeReport(parsed.data.workloads);
  return NextResponse.json({ success: true, report }, { status: 200 });
}
