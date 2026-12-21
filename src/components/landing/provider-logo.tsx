export function ProviderLogo({ name }: { name: string }) {
  switch (name) {
    case "OpenAI":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#102820]" fill="currentColor" aria-hidden="true">
          <path d="M22.28 9.82a5.98 5.98 0 0 0-.51-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9A5.98 5.98 0 0 0 13.26 24a6.06 6.06 0 0 0 5.77-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.75-7.07ZM13.26 22.43a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.8.8 0 0 0 .39-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.49 4.5ZM3.6 18.3a4.47 4.47 0 0 1-.54-3.01l.14.09 4.78 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06L9.74 19.95a4.5 4.5 0 0 1-6.14-1.65ZM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 7.9Zm16.6 3.85-5.84-3.38 2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.68a.79.79 0 0 0-.39-.67Zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66ZM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08L8.7 5.46a.8.8 0 0 0-.39.68v6.72Zm1.1-2.37 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5v-3Z" />
        </svg>
      );
    case "Anthropic":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#191919]" fill="currentColor" aria-hidden="true">
          <path d="M13.83 4h2.98L22.5 20h-2.98l-5.69-16ZM7.2 4h3.06l5.69 16h-2.99l-1.15-3.45H5.64L4.49 20H1.5L7.2 4Zm-.72 9.95h4.5L8.73 7.21l-2.25 6.74Z" />
        </svg>
      );
    case "Google Gemini":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="gemini-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4285F4" />
              <stop offset="50%" stopColor="#9B72CB" />
              <stop offset="100%" stopColor="#D96570" />
            </linearGradient>
          </defs>
          <path
            d="M12 2c.55 5.25 4.75 9.45 10 10-5.25.55-9.45 4.75-10 10-.55-5.25-4.75-9.45-10-10 5.25-.55 9.45-4.75 10-10Z"
            fill="url(#gemini-grad)"
          />
        </svg>
      );
    case "Mistral":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
          <rect x="3" y="4" width="3.6" height="3.2" fill="#FFD800" />
          <rect x="17.4" y="4" width="3.6" height="3.2" fill="#FFD800" />
          <rect x="3" y="7.2" width="7.2" height="3.2" fill="#FFAF00" />
          <rect x="13.8" y="7.2" width="7.2" height="3.2" fill="#FFAF00" />
          <rect x="3" y="10.4" width="18" height="3.2" fill="#FF8205" />
          <rect x="3" y="13.6" width="3.6" height="3.2" fill="#FA500F" />
          <rect x="10.2" y="13.6" width="3.6" height="3.2" fill="#FA500F" />
          <rect x="17.4" y="13.6" width="3.6" height="3.2" fill="#FA500F" />
          <rect x="3" y="16.8" width="7.2" height="3.2" fill="#E10500" />
          <rect x="13.8" y="16.8" width="7.2" height="3.2" fill="#E10500" />
        </svg>
      );
    case "DeepSeek":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#4D6BFE]" fill="currentColor" aria-hidden="true">
          <path d="M19.8 8.7c-.6-.4-1.5-.1-2.2.4-.5-2-2.1-3.6-4.2-4.2-1.8-.5-3.7-.1-5.1 1-.6-.8-1.6-1.2-2.5-.9-.8.2-1.3.9-1.2 1.7.1.7.6 1.2 1.2 1.5-.8 1.3-1.1 2.9-.7 4.5.6 2.5 2.6 4.6 5.1 5.3 3.4 1 7-.4 8.7-3.3.9-1.5 1.1-3.2.7-4.8-.1-.5-.4-.9-.8-1.2Zm-8.5 6.8a3.6 3.6 0 0 1-3.5-3.6c0-1.9 1.6-3.5 3.5-3.5 1.3 0 2.5.7 3.1 1.8-.9.2-1.6 1-1.6 1.9 0 1 .8 1.9 1.9 1.9.3 0 .6-.1.8-.2a3.6 3.6 0 0 1-4.2 1.7Z" />
        </svg>
      );
    case "Together AI":
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#0F6FFF]" fill="currentColor" aria-hidden="true">
          <circle cx="8" cy="8" r="2.6" />
          <circle cx="16" cy="8" r="2.6" />
          <circle cx="8" cy="16" r="2.6" />
          <circle cx="16" cy="16" r="2.6" />
          <circle cx="12" cy="12" r="2.1" className="text-[#102820]" />
        </svg>
      );
  }
}
