import { NextResponse } from "next/server";
import { LeadRequestSchema } from "@/features/leads/schema";
import { captureLeadAndSendEmail } from "@/features/leads/service";
import { checkEndpointRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const ipLimit = await checkEndpointRateLimit("leads-ip", ip, 10, "10 m");
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "RATE_LIMITED", message: "Too many submissions. Please try later." },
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

  const parsed = LeadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_INPUT",
          message: parsed.error.issues[0]?.message ?? "Invalid lead submission.",
        },
      },
      { status: 400 },
    );
  }

  const recipientLimit = await checkEndpointRateLimit(
    "leads-email",
    parsed.data.email.toLowerCase(),
    3,
    "10 m",
  );
  if (!recipientLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RATE_LIMITED",
          message: "Too many emails requested for this address. Please try later.",
        },
      },
      { status: 429 },
    );
  }

  const result = await captureLeadAndSendEmail(parsed.data);
  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        error: { code: result.code, message: result.message },
      },
      { status: result.code === "DB_UNAVAILABLE" ? 503 : 500 },
    );
  }

  return NextResponse.json(result, { status: 201 });
}
