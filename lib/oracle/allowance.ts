import "server-only";

/**
 * Keeps the Oracle free. Workers AI gives every Cloudflare account 10,000
 * "neurons" a day at no charge, reset at 00:00 UTC. On the Workers Free plan
 * Cloudflare simply refuses anything past that; on Workers Paid it would bill
 * for it. So the site keeps its own count in KV and stops short of the line,
 * whichever plan the account is on.
 *
 * KV can lag by up to a minute between locations, so the count is a close
 * estimate, which is why the cap leaves room under 10,000. The most one minute can add is
 * bounded by ORACLE_EVERYONE_LIMIT in wrangler.jsonc.
 */
export const DAILY_NEURONS = 8000;

type Counter = Pick<CloudflareEnv, "ORACLE_USAGE">;

const key = () => `neurons:${new Date().toISOString().slice(0, 10)}`;

/** This server instance's own count, for what KV has not caught up with yet. */
let local = { key: "", used: 0 };

async function usedToday(env: Counter) {
  const k = key();
  if (local.key !== k) local = { key: k, used: 0 };
  const stored = Number(await env.ORACLE_USAGE.get(k)) || 0;
  local.used = Math.max(local.used, stored);
  return local.used;
}

export async function hasAllowance(env: Counter) {
  return (await usedToday(env)) < DAILY_NEURONS;
}

export async function recordUse(env: Counter, neurons: number) {
  const used = (await usedToday(env)) + neurons;
  local.used = used;
  // Yesterday's count is no use to anyone: it expires on its own.
  await env.ORACLE_USAGE.put(key(), String(Math.ceil(used)), { expirationTtl: 2 * 24 * 60 * 60 });
}
