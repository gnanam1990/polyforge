const COUNTS = new Map<string, number[]>();
const LIMIT = 5;
const WINDOW_MS = 60 * 1000;
/** Above this many tracked keys, drop the ones whose window has passed. */
const SWEEP_AT = 10_000;

function sweep(now: number): void {
  for (const [key, hits] of COUNTS) {
    if ((hits.at(-1) ?? 0) <= now - WINDOW_MS) COUNTS.delete(key);
  }
}

/** Number of keys held in memory; for tests. */
export function trackedKeyCount(): number {
  return COUNTS.size;
}

export function rateLimit(ip: string): {
  allowed: boolean;
  retryAfter?: number;
} {
  const now = Date.now();
  if (COUNTS.size > SWEEP_AT) sweep(now);
  const hits = (COUNTS.get(ip) ?? []).filter((t) => t > now - WINDOW_MS);
  if (hits.length >= LIMIT) {
    const oldest = hits[0]!;
    return {
      allowed: false,
      retryAfter: Math.ceil((oldest + WINDOW_MS - now) / 1000),
    };
  }
  hits.push(now);
  COUNTS.set(ip, hits);
  return { allowed: true };
}
