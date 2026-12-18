import Link from "next/link";

export const metadata = {
  title: "Privacy & Data Handling | TokenLens by Meterline",
  description:
    "How TokenLens handles your workload descriptions, saved reports, and optional email addresses.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#f8faf9] text-[#102820]">
      <header className="border-b border-[#dce5e1] bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="font-semibold tracking-tight text-[#102820]">
            tokenlens <span className="text-xs font-normal text-[#475569]">by Meterline</span>
          </Link>
          <Link
            href="/analyze"
            className="rounded-lg bg-[#126C5D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e574b]"
          >
            Analyze my AI spend
          </Link>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
        <h1 className="text-3xl font-bold text-[#102820]">Privacy &amp; Data Handling</h1>
        <p className="text-sm text-[#475569]">
          TokenLens is designed so you can audit your LLM spend without connecting API keys or
          creating an account.
        </p>

        <section className="rounded-2xl border border-[#dce5e1] bg-white p-6 space-y-3 text-sm text-[#102820]">
          <h2 className="text-base font-semibold">1. Plain-English AI Intake</h2>
          <p className="text-[#475569]">
            If you use the optional AI extraction box on <code className="font-mono">/analyze</code>,
            your text is sent to the configured LLM provider solely to extract structured workload
            numbers. TokenLens never stores your raw plain-English description in the database.
          </p>
        </section>

        <section className="rounded-2xl border border-[#dce5e1] bg-white p-6 space-y-3 text-sm text-[#102820]">
          <h2 className="text-base font-semibold">2. Public Shareable Reports</h2>
          <p className="text-[#475569]">
            When you click &ldquo;Save &amp; view full shareable report,&rdquo; only structured model
            IDs, request volumes, token estimates, and calculated savings are stored under an
            unguessable 21-character ID. User-typed workload labels are replaced with generic labels
            like <code className="font-mono">Line 1 - chat</code>.
          </p>
        </section>

        <section className="rounded-2xl border border-[#dce5e1] bg-white p-6 space-y-3 text-sm text-[#102820]">
          <h2 className="text-base font-semibold">3. Email &amp; Lead Capture</h2>
          <p className="text-[#475569]">
            Email addresses, company names, roles, and spend bands are stored in a separate
            Row-Level-Security-protected table accessible only to the server. They are never
            exposed in public report APIs or Open Graph metadata.
          </p>
        </section>
      </main>
    </div>
  );
}
