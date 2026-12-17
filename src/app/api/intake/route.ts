import { NextResponse } from "next/server";
import { checkIntakeRateLimit, getClientIp } from "@/lib/rate-limit";
import { IntakeRequestSchema } from "@/features/intake/schema";
import { extractWorkloadsFromText } from "@/features/intake/service";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_INPUT",
          message: "Request body must be valid JSON.",
        },
        originalText: "",
      },
      { status: 400 },
    );
  }

  const parsed = IntakeRequestSchema.safeParse(body);
  if (!parsed.success) {
    const rawDesc =
      typeof body === "object" && body !== null && "description" in body
        ? String((body as { description?: unknown }).description ?? "")
        : "";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_INPUT",
          message: parsed.error.issues[0]?.message ?? "Invalid workload description.",
        },
        originalText: rawDesc,
      },
      { status: 400 },
    );
  }

  const ip = getClientIp(request.headers);
  const rateLimit = await checkIntakeRateLimit(ip);
  if (!rateLimit.allowed) {
    const code = rateLimit.unavailable ? "REDIS_UNAVAILABLE" : "RATE_LIMITED";
    const status = rateLimit.unavailable ? 503 : 429;
    return NextResponse.json(
      {
        success: false,
        error: {
          code,
          message: rateLimit.unavailable
            ? "Rate limiter unavailable. Your text is preserved—please use the manual form."
            : "Too many AI intake requests. Please wait a few minutes or use the manual form.",
        },
        originalText: parsed.data.description,
      },
      { status },
    );
  }

  const result = await extractWorkloadsFromText(parsed.data.description);
  if (!result.success) {
    const status =
      result.error.code === "BUDGET_EXHAUSTED"
        ? 429
        : result.error.code === "REDIS_UNAVAILABLE"
          ? 503
          : result.error.code === "PROVIDER_TIMEOUT"
            ? 504
            : 422;
    return NextResponse.json(result, { status });
  }

  return NextResponse.json(result, { status: 200 });
}
