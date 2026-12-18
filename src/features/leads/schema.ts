import { z } from "zod";

export const LeadRequestSchema = z
  .object({
    email: z.string().trim().email("Please enter a valid email address").max(254),
    company: z.string().trim().max(120).optional(),
    role: z.string().trim().max(120).optional(),
    spendBand: z.string().trim().max(60).optional(),
    kind: z.enum(["report", "price_alert"]).default("report"),
    consent: z.literal(true, {
      error: "Consent is required to email your report or price alerts.",
    }),
    reportId: z
      .string()
      .regex(/^[A-Za-z0-9_-]{21}$/, "Invalid report ID")
      .optional(),
    website: z.string().max(200).optional(), // honeypot
  })
  .strict();

export type LeadRequest = z.infer<typeof LeadRequestSchema>;
