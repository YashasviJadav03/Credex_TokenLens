import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://tokenlens.vercel.app",
  ),
  title: "TokenLens by Meterline",
  description:
    "Free LLM cost audit and optimization web app. Compare model downgrades, routing, prompt caching, and batch pricing.",
  openGraph: {
    title: "TokenLens by Meterline — Your AI bill could be smaller.",
    description:
      "Analyze your LLM workloads, discover cheaper model alternatives, and uncover caching and batch savings.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenLens by Meterline",
    description:
      "Free LLM cost audit across 6 providers and 24 verified models.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#126C5D] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
