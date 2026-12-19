const DEFAULT_APP_URL = "https://credex-token-lens.vercel.app";

/**
 * Returns a validated public base URL without a trailing slash.
 * Falls back safely if NEXT_PUBLIC_APP_URL is unset or holds a placeholder.
 */
export function getAppUrl(override?: string): string {
  const candidates = [
    override,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    DEFAULT_APP_URL,
  ];

  for (const raw of candidates) {
    const trimmed = raw?.trim();
    if (!trimmed || trimmed.includes("<") || trimmed.includes(">")) {
      continue;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.origin;
      }
    } catch {
      // Try next candidate
    }
  }

  return DEFAULT_APP_URL;
}
