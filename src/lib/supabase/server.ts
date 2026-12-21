import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cachedServerClient: SupabaseClient | null | undefined;

/**
 * Server-only Supabase client using the service role key.
 * Never import this file from Client Components.
 */
export function getSupabaseServerClient(): SupabaseClient | null {
  if (typeof window !== "undefined") {
    throw new Error("getSupabaseServerClient must only be called on the server");
  }

  if (cachedServerClient !== undefined) {
    return cachedServerClient;
  }

  const url = (
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  );
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (
    !url ||
    !serviceKey ||
    url.includes("<") ||
    serviceKey.includes("<") ||
    (!url.startsWith("https://") && !url.startsWith("http://"))
  ) {
    cachedServerClient = null;
    return null;
  }

  cachedServerClient = createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedServerClient;
}
