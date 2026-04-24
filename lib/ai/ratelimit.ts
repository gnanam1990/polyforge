const COUNTS = new Map<string, number[]>();
const LIMIT = 5;
const WINDOW_MS = 60 * 1000;

export function rateLimit(ip: string): {
  allowed: boolean;
  retryAfter?: number;
} {
  const now = Date.now();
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
