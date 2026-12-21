import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  GitBranch,
  Layers,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";
import { HeroAuditPreview } from "@/components/landing/hero-audit-preview";
import { ProviderLogo } from "@/components/landing/provider-logo";

const PROVIDERS = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Together AI",
];

const STEPS = [
  {
    icon: FileText,
    title: "1. Describe your workloads",
    body: "Paste a plain-English summary or enter your models, request counts, and token averages manually.",
  },
  {
    icon: Layers,
    title: "2. Review deterministic levers",
    body: "Our pure cost engine checks model downgrades, routing, prompt caching, and 24-hour batch pricing without double-counting.",
  },
  {
    icon: Sparkles,
    title: "3. Save & share your audit",
    body: "See annual savings, top-3 model alternatives with quality trade-offs, and get a sanitized shareable report link.",
  },
];

const FAQS = [
  {
    q: "Is my data stored?",
    a: "Form drafts stay in your browser localStorage. When you save or share a report, only structured model names, token volumes, and calculated savings are stored—never raw plain-English descriptions, emails, or company names on public links.",
  },
  {
    q: "How accurate is this?",
    a: "Every price is sourced from official provider pricing pages (checked 2026-12-16) and computed in deterministic integer micro-dollars. We assume identical token counts across models and label every assumption transparently.",
  },
  {
    q: "Do I need to connect an API key or create an account?",
    a: "No. TokenLens requires zero API keys and no login. You only enter an email if you choose to receive a saved copy of your report or price-drop alerts.",
  },
  {
    q: "How do you avoid double-counting caching and batch discounts?",
    a: "Levers apply sequentially on segmented traffic: model change (downgrade or routing, never both), then caching on each segment's own model, then batch pricing gated by each provider's stacking policy.",
  },
  {
    q: "What if my stack is already optimized?",
    a: "We tell you honestly. If no cheaper eligible option beats your current spend, TokenLens reports $0 savings and offers optional price-drop alerts instead of inventing savings.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#f7f8f3] text-[#102820]">
      <header className="border-b border-[#dce5e1] bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="text-base font-semibold tracking-tight text-[#102820]">
            tokenlens <span className="text-xs font-normal text-[#475569]">by Meterline</span>
          </Link>
          <nav aria-label="Primary" className="flex items-center gap-4 text-sm">
            <Link
              href="#how-it-works"
              className="hidden sm:inline text-[#475569] hover:text-[#102820] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D] rounded"
            >
              How it works
            </Link>
            <Link
              href="/report/sample"
              className="text-[#475569] hover:text-[#102820] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D] rounded"
            >
              Sample report
            </Link>
            <Link
              href="/analyze"
              className="rounded-lg bg-[#126C5D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e574b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D] focus-visible:ring-offset-2"
            >
              Analyze my AI spend
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero */}
        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ddf4e8] px-3 py-1 text-xs font-semibold text-[#0d4f43]">
              Every token counts · Verified 2026-12-16 pricing
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#102820] sm:text-5xl">
              Your AI bill could be smaller.
            </h1>
            <p className="mt-4 text-base text-[#475569] sm:text-lg">
              Analyze your LLM workloads, discover cheaper model alternatives, and uncover caching
              and batch savings without compromising quality.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href="/analyze"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#126C5D] px-6 py-3.5 text-sm font-semibold text-white shadow-xs hover:bg-[#0e574b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D] focus-visible:ring-offset-2"
              >
                Analyze my AI spend
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/report/sample"
                className="inline-flex w-full sm:w-auto items-center justify-center rounded-xl border border-[#dce5e1] bg-white px-6 py-3.5 text-sm font-semibold text-[#102820] hover:bg-[#eef3f1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
              >
                Explore a sample report
              </Link>
            </div>

            <p className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#475569] lg:justify-start">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#126C5D]" aria-hidden="true" />
                Free analysis
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#126C5D]" aria-hidden="true" />
                No API keys
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#126C5D]" aria-hidden="true" />
                No signup required
              </span>
            </p>
          </div>

          <div className="lg:col-span-6">
            <HeroAuditPreview />
          </div>
        </section>

        {/* Provider Strip */}
        <section aria-label="Supported providers" className="mt-14 border-y border-[#dce5e1] py-6">
          <p className="text-center text-xs font-medium uppercase tracking-wider text-[#475569]">
            Verified pricing across 6 providers (22 models)
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
            {PROVIDERS.map((name) => (
              <li
                key={name}
                className="inline-flex items-center gap-2 rounded-lg border border-[#dce5e1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#102820]"
              >
                <ProviderLogo name={name} />
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Visual Request Journey */}
        <section aria-labelledby="request-journey" className="mt-14">
          <div className="text-center max-w-2xl mx-auto">
            <h2 id="request-journey" className="text-2xl font-bold text-[#102820]">
              Every request deserves the right model
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              Your application workload mixes chat, extraction, summarization, and code. Sending
              all of it to one frontier model inflates your bill.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-[#dce5e1] bg-white p-6">
              <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-700">
                Without optimization
              </span>
              <h3 className="mt-3 text-base font-semibold text-[#102820]">
                One frontier model for every request
              </h3>
              <div className="mt-4 space-y-2 text-xs text-[#475569]">
                <div className="rounded-xl border border-[#eef3f1] bg-[#f7f8f3] p-3 flex items-center justify-between">
                  <span>All tasks (chat, tagging, summaries)</span>
                  <span className="font-mono font-semibold text-[#102820]">100% frontier rate</span>
                </div>
                <div className="rounded-xl border border-[#eef3f1] bg-[#f7f8f3] p-3 flex items-center justify-between">
                  <span>Repeated system prompts &amp; 24h batch jobs</span>
                  <span className="font-mono font-semibold text-red-700">Unnecessary cost</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#1d4235] bg-[#102820] p-6 text-white">
              <span className="inline-block rounded-full bg-[#126C5D] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#BDF887]">
                With TokenLens recommendations
              </span>
              <h3 className="mt-3 text-base font-semibold text-white">
                Four deterministic pricing levers, zero double-counting
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 flex items-start gap-2">
                  <Cpu className="h-4 w-4 text-[#BDF887] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold block">Model selection</span>
                    <span className="text-white/75">Matched to task &amp; quality floor</span>
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 flex items-start gap-2">
                  <Database className="h-4 w-4 text-[#BDF887] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold block">Prompt caching</span>
                    <span className="text-white/75">Min tokens &amp; TTL write math</span>
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 flex items-start gap-2">
                  <Timer className="h-4 w-4 text-[#BDF887] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold block">Batch processing</span>
                    <span className="text-white/75">24h deferrable jobs at 50% off</span>
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 flex items-start gap-2">
                  <GitBranch className="h-4 w-4 text-[#BDF887] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold block">Request routing</span>
                    <span className="text-white/75">Easy prompts to smaller models</span>
                  </div>
                </div>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-white/70">
                <ShieldCheck className="h-3.5 w-3.5 text-[#BDF887] shrink-0" aria-hidden="true" />
                TokenLens analyzes and recommends changes. It does not automatically modify or route
                production traffic.
              </p>
            </div>
          </div>
        </section>

        {/* 3-step section */}
        <section aria-labelledby="how-it-works" className="mt-14">
          <h2 id="how-it-works" className="text-center text-2xl font-bold text-[#102820]">
            From workload to savings
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="rounded-2xl border border-[#dce5e1] bg-white p-6 shadow-xs"
                >
                  <div className="inline-flex rounded-xl bg-[#ddf4e8] p-2.5 text-[#126C5D]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#102820]">{step.title}</h3>
                  <p className="mt-2 text-sm text-[#475569]">{step.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Social proof (explicitly labelled Mocked example) */}
        <section aria-label="Example outcome" className="mt-14">
          <div className="rounded-2xl border border-[#b7e2ce] bg-[#ddf4e8]/60 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#0d4f43] border border-[#b7e2ce]">
                Mocked example
              </span>
              <span className="font-mono text-xs text-[#0d4f43]">
                40k support chats + 200k ticket tags/mo
              </span>
            </div>
            <blockquote className="mt-4 text-base font-medium text-[#102820] sm:text-lg">
              &ldquo;We were sending every ticket-tagging job to a frontier model. TokenLens showed
              us how model tiering, caching, and 24-hour batch pricing cut our projected annual bill
              by over 70%.&rdquo;
            </blockquote>
            <p className="mt-2 text-xs text-[#475569]">
              — Illustrative B2B SaaS engineering team (mocked placeholder for layout preview)
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-heading" className="mt-14">
          <h2 id="faq-heading" className="text-center text-2xl font-bold text-[#102820]">
            Frequently asked questions
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-[#dce5e1] bg-white p-5 shadow-xs"
              >
                <h3 className="text-sm font-semibold text-[#102820]">{item.q}</h3>
                <p className="mt-2 text-sm text-[#475569]">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="mt-14 rounded-2xl border border-[#1d4235] bg-[#102820] p-8 text-center text-white">
          <h2 className="text-2xl font-bold">Ready to audit your LLM spend?</h2>
          <p className="mt-2 text-sm text-white/75 max-w-xl mx-auto">
            Get a deterministic breakdown across 22 verified models in under two minutes — no API
            keys or signup required.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/analyze"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#126C5D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0e574b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDF887]"
            >
              Optimize my AI spend
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/report/sample"
              className="inline-flex w-full sm:w-auto items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDF887]"
            >
              View sample report
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dce5e1] bg-white py-6">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 text-xs text-[#475569] sm:px-6">
          <span>TokenLens by Meterline (fictional company created for engineering audit)</span>
          <div className="flex items-center gap-4">
            <Link href="/analyze" className="hover:text-[#102820]">
              Analyze
            </Link>
            <Link href="/report/sample" className="hover:text-[#102820]">
              Sample Report
            </Link>
            <Link href="/privacy" className="hover:text-[#102820]">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
