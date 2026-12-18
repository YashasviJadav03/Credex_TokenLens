import type { SupabaseClient } from "@supabase/supabase-js";
import { sendResendReportEmail, type ReportEmailSender } from "@/lib/email";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { LeadRequest } from "./schema";

export interface LeadStore {
  insertLead(row: {
    email: string;
    company: string | null;
    role: string | null;
    spend_band: string | null;
    kind: "report" | "price_alert";
    consent: boolean;
    report_id: string | null;
  }): Promise<{ error: string | null }>;
}

export function createSupabaseLeadStore(
  client: SupabaseClient | null = getSupabaseServerClient(),
): LeadStore | null {
  if (!client) return null;
  return {
    async insertLead(row) {
      const { error } = await client.from("leads").insert(row);
      return { error: error ? error.message : null };
    },
  };
}

export async function captureLeadAndSendEmail(
  input: LeadRequest,
  deps: {
    store?: LeadStore | null;
    sendEmail?: ReportEmailSender;
    appUrl?: string;
  } = {},
): Promise<
  | {
      success: true;
      emailSent: boolean;
      reportUrl: string;
      message: string;
    }
  | {
      success: false;
      code: "DB_UNAVAILABLE" | "DB_ERROR";
      message: string;
    }
> {
  const appUrl = (
    deps.appUrl ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "https://tokenlens.vercel.app"
  ).replace(/\/$/, "");
  const reportUrl = input.reportId
    ? `${appUrl}/report/${input.reportId}`
    : `${appUrl}/report/sample`;

  // Honeypot check: pretend success without storing or emailing
  if (input.website && input.website.trim().length > 0) {
    return {
      success: true,
      emailSent: false,
      reportUrl,
      message: "Request received.",
    };
  }

  const store = deps.store !== undefined ? deps.store : createSupabaseLeadStore();
  if (!store) {
    return {
      success: false,
      code: "DB_UNAVAILABLE",
      message: "Database is not configured.",
    };
  }

  // Save lead FIRST
  const { error } = await store.insertLead({
    email: input.email,
    company: input.company ?? null,
    role: input.role ?? null,
    spend_band: input.spendBand ?? null,
    kind: input.kind,
    consent: input.consent,
    report_id: input.reportId ?? null,
  });

  if (error) {
    return {
      success: false,
      code: "DB_ERROR",
      message: "Failed to save your request.",
    };
  }

  // Then send email via Resend (never 500 if email fails)
  const sender = deps.sendEmail ?? sendResendReportEmail;
  const emailResult = await sender({
    to: input.email,
    reportUrl,
    kind: input.kind,
  });

  if (!emailResult.sent) {
    console.warn("Lead email delivery failed", {
      reason: emailResult.reason,
      statusCode: emailResult.statusCode,
    });
    return {
      success: true,
      emailSent: false,
      reportUrl,
      message:
        "Your report request was saved, but the email could not be sent right now. Please bookmark the report link directly.",
    };
  }

  return {
    success: true,
    emailSent: true,
    reportUrl,
    message: "Saved! Check your inbox for the link to your report.",
  };
}
