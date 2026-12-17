import { Ratelimit } from "@upstash/ratelimit";
import type { Redis } from "@upstash/redis";
import { getRedisClient } from "./redis";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  unavailable?: boolean;
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export async function checkIntakeRateLimit(
  ip: string,
  redisClient: Redis | null = getRedisClient(),
): Promise<RateLimitResult> {
  if (!redisClient) {
    // Fail closed for LLM intake when Redis is unavailable
    return { allowed: false, remaining: 0, resetAt: Date.now() + 60_000, unavailable: true };
  }

  try {
    const limiter = new Ratelimit({
      redis: redisClient,
      limiter: Ratelimit.slidingWindow(5, "10 m"),
      prefix: "tokenlens:rl:intake",
    });
    const res = await limiter.limit(ip);
    return {
      allowed: res.success,
      remaining: res.remaining,
      resetAt: res.reset,
    };
  } catch {
    return { allowed: false, remaining: 0, resetAt: Date.now() + 60_000, unavailable: true };
  }
}

export async function checkEndpointRateLimit(
  prefix: string,
  identifier: string,
  requests: number,
  window: `${number} ${"s" | "m" | "h" | "d"}`,
  redisClient: Redis | null = getRedisClient(),
): Promise<RateLimitResult> {
  if (!redisClient) {
    // Non-LLM endpoints (deterministic optimize/reports) can degrade if Redis isn't configured in dev,
    // while in production Redis is configured.
    return { allowed: true, remaining: requests, resetAt: Date.now() + 60_000 };
  }

  try {
    const limiter = new Ratelimit({
      redis: redisClient,
      limiter: Ratelimit.slidingWindow(requests, window),
      prefix: `tokenlens:rl:${prefix}`,
    });
    const res = await limiter.limit(identifier);
    return {
      allowed: res.success,
      remaining: res.remaining,
      resetAt: res.reset,
    };
  } catch {
    return { allowed: true, remaining: requests, resetAt: Date.now() + 60_000 };
  }
}
