import { getRedis } from "@/lib/redis";

export const dynamic = "force-dynamic";
const KEY = "portfolio:views";

export async function GET() {
  const redis = getRedis();
  if (!redis) return Response.json({ count: null }, { status: 503 });
  return Response.json({ count: (await redis.get<number>(KEY)) ?? 0 });
}

export async function POST() {
  const redis = getRedis();
  if (!redis) return Response.json({ count: null }, { status: 503 });
  return Response.json({ count: await redis.incr(KEY) });
}
