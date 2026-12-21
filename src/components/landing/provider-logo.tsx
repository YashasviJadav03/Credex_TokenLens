export function ProviderLogo({ name }: { name: string }) {
  switch (name) {
    case "OpenAI":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#102820]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 3a4.5 4.5 0 0 1 3.9 2.25l3.1 1.79a4.5 4.5 0 0 1 0 7.79l-3.1 1.79A4.5 4.5 0 0 1 8.1 18.87L5 17.08a4.5 4.5 0 0 1 0-7.79l3.1-1.79A4.5 4.5 0 0 1 12 3Z" />
          <circle cx="12" cy="12" r="2.2" />
        </svg>
      );
    case "Anthropic":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#D97757]" fill="currentColor" aria-hidden="true">
          <path d="M14.7 4h-2.5L7.1 20h2.6l1.1-3.6h4.9L16.8 20h2.7L14.7 4Zm-3.1 10.1 1.7-5.6 1.7 5.6h-3.4Z" />
        </svg>
      );
    case "Google Gemini":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#2563EB]" fill="currentColor" aria-hidden="true">
          <path d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z" />
        </svg>
      );
    case "Mistral":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#F97316]" fill="currentColor" aria-hidden="true">
          <rect x="3" y="4" width="4" height="4" rx="0.5" />
          <rect x="17" y="4" width="4" height="4" rx="0.5" />
          <rect x="3" y="10" width="8" height="4" rx="0.5" />
          <rect x="13" y="10" width="8" height="4" rx="0.5" />
          <rect x="3" y="16" width="4" height="4" rx="0.5" />
          <rect x="10" y="16" width="4" height="4" rx="0.5" />
          <rect x="17" y="16" width="4" height="4" rx="0.5" />
        </svg>
      );
    case "DeepSeek":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#1D4ED8]" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M3 13c2.5-4.5 7-7 12-5.5 2.4.7 4.2 2.2 6 4.5-1.8 2.8-4.5 4.5-8 4.5-3.2 0-5.7-1.2-7.5-3.5" />
          <circle cx="15" cy="11" r="1.2" fill="currentColor" />
        </svg>
      );
    case "Together AI":
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#126C5D]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="9" cy="12" r="5" />
          <circle cx="15" cy="12" r="5" />
        </svg>
      );
  }
}
