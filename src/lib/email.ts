import { Resend } from "resend";

export interface SendReportEmailParams {
  to: string;
  reportUrl: string;
  kind: "report" | "price_alert";
}

export type EmailSendResult =
  | { sent: true }
  | { sent: false; statusCode?: number; reason: string };

export type ReportEmailSender = (
  params: SendReportEmailParams,
) => Promise<EmailSendResult>;

export async function sendResendReportEmail(
  params: SendReportEmailParams,
): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();

  if (!apiKey || !from) {
    return { sent: false, reason: "EMAIL_NOT_CONFIGURED" };
  }

  const resend = new Resend(apiKey);
  const subject =
    params.kind === "price_alert"
      ? "TokenLens: Price-drop alerts enabled for your LLM stack"
      : "Your TokenLens LLM Cost Audit Report";

  const text =
    params.kind === "price_alert"
      ? `You're subscribed to TokenLens price-drop alerts.\n\nView your report anytime: ${params.reportUrl}\n\n— TokenLens by Meterline (fictional demo)`
      : `Here is your TokenLens LLM cost optimization report:\n\n${params.reportUrl}\n\n— TokenLens by Meterline (fictional demo)`;

  try {
    const { error } = await resend.emails.send({
      from,
      to: params.to,
      subject,
      text,
    });

    if (error) {
      const statusCode =
        "statusCode" in error && typeof error.statusCode === "number"
          ? error.statusCode
          : undefined;
      return { sent: false, statusCode, reason: error.name ?? "RESEND_ERROR" };
    }

    return { sent: true };
  } catch {
    return { sent: false, reason: "RESEND_EXCEPTION" };
  }
}
