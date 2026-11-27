import { Redis } from "@upstash/redis";

/** Returns null when Upstash isn't configured, so the site still works without it. */
export function getRedis() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}
