import { describe, expect, it, vi } from "vitest";
import { POST as leadsPost } from "@/app/api/leads/route";
import { captureLeadAndSendEmail, type LeadStore } from "@/features/leads/service";
import * as rateLimitMod from "@/lib/rate-limit";

function createInMemoryLeadStore(): LeadStore & { rows: unknown[] } {
  const rows: unknown[] = [];
  return {
    rows,
    async insertLead(row) {
      rows.push(row);
      return { error: null };
    },
  };
}

describe("Leads capture and Resend email (Phase 7d)", () => {
  it("saves the lead first and sends email via Resend", async () => {
    const store = createInMemoryLeadStore();
    const sendEmail = vi.fn().mockResolvedValue({ sent: true });

    const res = await captureLeadAndSendEmail(
      {
        email: "cto@seedstartup.io",
        company: "Seed Startup",
        role: "CTO",
        spendBand: "$2,000 – $10,000/mo",
        kind: "report",
        consent: true,
        reportId: "123456789012345678901",
      },
      { store, sendEmail, appUrl: "https://tokenlens.example" },
    );

    expect(res.success).toBe(true);
    expect(store.rows).toHaveLength(1);
    expect(sendEmail).toHaveBeenCalledWith({
      to: "cto@seedstartup.io",
      reportUrl: "https://tokenlens.example/report/123456789012345678901",
      kind: "report",
    });
    if (res.success) {
      expect(res.emailSent).toBe(true);
    }
  });

  it("saves the lead and returns success (never 500) when Resend returns 403", async () => {
    const store = createInMemoryLeadStore();
    const sendEmail = vi
      .fn()
      .mockResolvedValue({ sent: false, statusCode: 403, reason: "validation_error" });

    const res = await captureLeadAndSendEmail(
      {
        email: "reviewer@credex.example",
        kind: "report",
        consent: true,
        reportId: "123456789012345678901",
      },
      { store, sendEmail, appUrl: "https://tokenlens.example" },
    );

    expect(store.rows).toHaveLength(1);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.emailSent).toBe(false);
      expect(res.reportUrl).toContain("123456789012345678901");
      expect(res.message).toContain("could not be sent");
    }
  });

  it("ignores honeypot submissions without saving or sending email", async () => {
    const store = createInMemoryLeadStore();
    const sendEmail = vi.fn();

    const res = await captureLeadAndSendEmail(
      {
        email: "bot@spam.example",
        kind: "report",
        consent: true,
        website: "https://spam.example",
      },
      { store, sendEmail },
    );

    expect(res.success).toBe(true);
    expect(store.rows).toHaveLength(0);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rate limits per IP and per recipient address on POST /api/leads", async () => {
    const spy = vi
      .spyOn(rateLimitMod, "checkEndpointRateLimit")
      .mockResolvedValueOnce({ allowed: true, remaining: 9, resetAt: Date.now() + 60_000 })
      .mockResolvedValueOnce({ allowed: false, remaining: 0, resetAt: Date.now() + 60_000 });

    const req = new Request("http://localhost/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.5" },
      body: JSON.stringify({
        email: "repeat@example.com",
        kind: "report",
        consent: true,
      }),
    });

    const res = await leadsPost(req);
    expect(res.status).toBe(429);
    spy.mockRestore();
  });
});
