const CACHE = new Map<string, { value: unknown; expires: number }>();
const MAX_SIZE = 100;
const TTL_MS = 60 * 60 * 1000;

export function cacheKey(
  question: string,
  deadline: number,
  vibeKey: string,
): string {
  return Buffer.from(`${question}|${deadline}|${vibeKey}`).toString("base64");
}

export function getCache<T>(key: string): T | null {
  const entry = CACHE.get(key);
  if (!entry) return null;
  if (entry.expires < Date.now()) {
    CACHE.delete(key);
    return null;
  }
  return entry.value as T;
}

export function setCache<T>(key: string, value: T): void {
  if (CACHE.size >= MAX_SIZE) {
    const first = CACHE.keys().next().value;
    if (first !== undefined) CACHE.delete(first);
  }
  CACHE.set(key, { value, expires: Date.now() + TTL_MS });
}
