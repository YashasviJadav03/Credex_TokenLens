"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const target =
        typeof window !== "undefined" && url.startsWith("/")
          ? `${window.location.origin}${url}`
          : url;
      await navigator.clipboard.writeText(target);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce5e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#102820] hover:bg-[#eef3f1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#126C5D]"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#126C5D]" aria-hidden="true" />
          Link copied
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          Copy public link
        </>
      )}
    </button>
  );
}
