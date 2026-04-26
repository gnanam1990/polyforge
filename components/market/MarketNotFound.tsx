"use client";

import Link from "next/link";
import { Nav } from "@/components/Nav";
import {
  BASE,
  MONO,
  NIGHT,
  postcardCardStyle,
  SANS,
  SERIF,
  SUN,
  Sun,
} from "@/lib/onchain-summer-theme";

interface Props {
  address?: string;
}

export function MarketNotFound({ address }: Props) {
  return (
    <>
      <Nav />
      <main
        className="relative flex flex-1 items-center justify-center overflow-hidden px-6"
        style={{
          color: NIGHT,
          fontFamily: SANS,
          minHeight: "calc(100vh - 80px)",
        }}
      >
        <Sun />
        <div
          className="relative z-10 max-w-md p-8 text-center sm:p-10"
          style={postcardCardStyle}
        >
          <div
            className="text-[10px] uppercase tracking-[0.42em]"
            style={{ fontFamily: MONO, color: BASE }}
          >
            ✦ return to sender
          </div>
          <h1
            className="mt-3 leading-tight"
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: "clamp(36px, 5vw, 56px)",
              letterSpacing: "-0.025em",
              color: NIGHT,
            }}
          >
            No market at this address.
          </h1>
          <p
            className="mt-4 text-sm"
            style={{ color: NIGHT, opacity: 0.7, fontFamily: SANS }}
          >
            This isn&apos;t a Polyforge market on Base Sepolia. The address
            below either doesn&apos;t exist or wasn&apos;t deployed by the
            Polyforge factory.
          </p>
          {address && (
            <div
              className="mt-3 truncate text-xs tabular-nums"
              style={{ color: NIGHT, opacity: 0.5, fontFamily: MONO }}
            >
              {address}
            </div>
          )}
          <Link
            href="/"
            className="mt-7 inline-block rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:scale-[1.02]"
            style={{
              background: NIGHT,
              color: SUN,
              fontFamily: SANS,
              boxShadow:
                "0 12px 28px -10px rgba(10,11,31,0.5), inset 0 1px 0 rgba(255,255,255,0.08)",
            }}
          >
            ← Back home
          </Link>
        </div>
      </main>
    </>
  );
}
