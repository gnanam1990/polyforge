"use client";

export const PAYMASTER_URL = process.env.NEXT_PUBLIC_PAYMASTER_URL || "";

export const SPONSORED_LIMIT = 5;

const COUNTER_PREFIX = "polyforge_sponsored_count_";
const COUNT_CHANGED_EVENT = "polyforge:sponsored-count-changed";

function counterKey(address: string): string {
  return `${COUNTER_PREFIX}${address.toLowerCase()}`;
}

export function getSponsoredCount(address: string): number {
  if (typeof window === "undefined") return 0;
  const raw = window.localStorage.getItem(counterKey(address));
  if (!raw) return 0;
  const n = parseInt(raw, 10);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(SPONSORED_LIMIT, n));
}

export function getRemainingSponsored(address: string | undefined): number {
  if (!address) return 0;
  return Math.max(0, SPONSORED_LIMIT - getSponsoredCount(address));
}

export function canSponsor(address: string | undefined): boolean {
  if (!address) return false;
  return getSponsoredCount(address) < SPONSORED_LIMIT;
}

export function incrementSponsoredCount(address: string): void {
  if (typeof window === "undefined") return;
  const next = Math.min(SPONSORED_LIMIT, getSponsoredCount(address) + 1);
  window.localStorage.setItem(counterKey(address), String(next));
  window.dispatchEvent(
    new CustomEvent(COUNT_CHANGED_EVENT, {
      detail: { address: address.toLowerCase() },
    }),
  );
}

export function subscribeSponsoredCount(
  address: string | undefined,
  cb: () => void,
): () => void {
  if (typeof window === "undefined" || !address) return () => {};
  const target = address.toLowerCase();
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<{ address: string }>).detail;
    if (detail?.address === target) cb();
  };
  const storageHandler = (e: StorageEvent) => {
    if (e.key === counterKey(address)) cb();
  };
  window.addEventListener(COUNT_CHANGED_EVENT, handler);
  window.addEventListener("storage", storageHandler);
  return () => {
    window.removeEventListener(COUNT_CHANGED_EVENT, handler);
    window.removeEventListener("storage", storageHandler);
  };
}
