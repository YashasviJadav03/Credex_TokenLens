"use client";

import { useState } from "react";
import { Calendar, CheckCircle2, Mail } from "lucide-react";
import type { SavingsBand } from "@/features/reports/savings-bands";

interface LeadCaptureCardProps {
  reportId: string;
  band: SavingsBand;
  isSample: boolean;
  monthlySavingsFormatted: string;
  hypotheticalMeterlineMonthlyFormatted: string;
}

const SPEND_BANDS = [
  "Under $500/mo",
  "$500 – $2,000/mo",
  "$2,000 – $10,000/mo",
  "$10,000 – $50,000/mo",
  "Over $50,000/mo",
];

export function LeadCaptureCard({
  reportId,
  band,
  isSample,
  monthlySavingsFormatted,
  hypotheticalMeterlineMonthlyFormatted,
}: LeadCaptureCardProps) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const kind = band === "low" ? "price_alert" : "report";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResultMsg(null);

    if (!consent) {
      setErrorMsg("Please check the consent box so we can send your report link.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company: company || undefined,
          role: role || undefined,
          spendBand: spendBand || undefined,
          kind,
          consent,
          reportId: isSample ? undefined : reportId,
          website,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        emailSent?: boolean;
        reportUrl?: string;
        message?: string;
        error?: { message?: string };
      };

      if (!res.ok || !json.success) {
        setErrorMsg(json.error?.message ?? "Could not submit your request. Please try again.");
        return;
      }

      setResultMsg(
        json.message ??
          (json.emailSent === false
            ? "Saved your request! Email delivery could not be sent right now—bookmark this report link directly."
            : "Saved! Check your inbox for your report link."),
      );
    } catch {
      setErrorMsg("Network error submitting your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Save report and next steps"
      className={`mt-8 rounded-2xl border p-6 sm:p-7 ${
        band === "high"
          ? "border-[#126C5D] bg-[#ddf4e8]/55"
          : "border-[#dce5e1] bg-white"
      }`}
    >
      {band === "high" && (
        <div className="mb-5 flex flex-col gap-4 border-b border-[#b7e2ce] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-block rounded-full bg-[#126C5D] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
              High savings opportunity (&gt; $1,000/mo)
            </span>
            <h2 className="mt-2 text-xl font-bold text-[#102820]">
              Talk to Meterline to capture {monthlySavingsFormatted}/mo + committed capacity
            </h2>
            <p className="mt-1 text-sm text-[#102820]/80">
              On top of list-price optimizations, Meterline&apos;s hypothetical 20% committed-capacity
              discount could add {hypotheticalMeterlineMonthlyFormatted}/mo (illustrative).
            </p>
          </div>
          <a
            href="#fictional-meterline-booking"
            onClick={(e) => {
              e.preventDefault();
              setResultMsg(
                "Demo placeholder: Meterline is a fictional company created for this assignment. Enter your email below to save this report.",
              );
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#126C5D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0e574b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D] focus-visible:ring-offset-2"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            Talk to Meterline (Demo)
          </a>
        </div>
      )}

      {band === "medium" && (
        <div className="mb-4">
          <h2 className="text-lg font-bold text-[#102820]">
            Email me this report ({monthlySavingsFormatted}/mo savings)
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Save a copy of this audit to your inbox. When your volume grows, Meterline can also
            layer committed-capacity pricing on top.
          </p>
        </div>
      )}

      {band === "low" && (
        <div className="mb-4">
          <h2 className="text-lg font-bold text-[#102820]">
            Your stack is already lean — get price-drop alerts
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Estimated savings are under $50/month, so switching models today may not be worth the
            migration effort. Leave your email and we&apos;ll notify you when provider prices drop
            for your stack.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Honeypot field hidden from real users */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="lead-website">Website</label>
          <input
            id="lead-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="lead-email" className="block text-xs font-medium text-[#102820] mb-1">
            Work email *
          </label>
          <input
            id="lead-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-sm text-[#102820] focus:border-[#126C5D] focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
          />
        </div>

        <div>
          <label htmlFor="lead-company" className="block text-xs font-medium text-[#102820] mb-1">
            Company (optional)
          </label>
          <input
            id="lead-company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Acme AI"
            className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-sm text-[#102820] focus:border-[#126C5D] focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
          />
        </div>

        <div>
          <label htmlFor="lead-role" className="block text-xs font-medium text-[#102820] mb-1">
            Role (optional)
          </label>
          <input
            id="lead-role"
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="CTO / Founding Engineer"
            className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-sm text-[#102820] focus:border-[#126C5D] focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
          />
        </div>

        <div>
          <label htmlFor="lead-spend" className="block text-xs font-medium text-[#102820] mb-1">
            Monthly LLM spend band (optional)
          </label>
          <select
            id="lead-spend"
            value={spendBand}
            onChange={(e) => setSpendBand(e.target.value)}
            className="w-full rounded-lg border border-[#dce5e1] bg-white px-3 py-2 text-sm text-[#102820] focus:border-[#126C5D] focus:outline-none focus:ring-2 focus:ring-[#126C5D]/20"
          >
            <option value="">Prefer not to say</option>
            {SPEND_BANDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 flex items-start gap-2 pt-1">
          <input
            id="lead-consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#dce5e1] accent-[#126C5D]"
          />
          <label htmlFor="lead-consent" className="text-xs text-[#475569]">
            I agree to receive this TokenLens report link (or price-drop alerts for my stack). Email
            and company name are never shown on public report links.
          </label>
        </div>

        {errorMsg && (
          <p role="alert" className="sm:col-span-2 text-xs text-red-700">
            {errorMsg}
          </p>
        )}

        {resultMsg && (
          <div
            role="status"
            className="sm:col-span-2 flex items-start gap-2 rounded-lg border border-[#b7e2ce] bg-[#ddf4e8] p-3 text-xs text-[#0d4f43]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{resultMsg}</span>
          </div>
        )}

        <div className="sm:col-span-2 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#102820] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#126C5D] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            {submitting
              ? "Saving…"
              : band === "low"
                ? "Notify me when prices drop"
                : "Email me this report"}
          </button>
        </div>
      </form>
    </section>
  );
}
