"use client";

import { Nav } from "@/components/Nav";
import {
  NIGHT,
  postcardCardStyle,
  SANS,
  Sun,
} from "@/lib/onchain-summer-theme";

export function MarketSkeleton() {
  return (
    <>
      <Nav />
      <main
        className="relative flex-1 overflow-hidden"
        style={{ color: NIGHT, fontFamily: SANS, minHeight: "100vh" }}
      >
        <Sun />
        <div className="relative z-10 mx-auto max-w-5xl px-6 pt-12">
          {/* Polaroid hero skeleton */}
          <div
            className="rounded-md p-3 sm:p-4"
            style={{
              background: "#FFFFFF",
              boxShadow: "0 32px 80px rgba(10,11,31,0.28)",
              transform: "rotate(-1.4deg)",
            }}
          >
            <Shimmer
              className="rounded-sm"
              style={{ minHeight: "clamp(280px, 40vw, 420px)" }}
            />
            <div className="mt-3 flex items-center justify-between px-1">
              <Shimmer className="h-3 w-40 rounded-full" />
              <Shimmer className="h-3 w-32 rounded-full" />
            </div>
          </div>

          {/* Stats strip skeleton */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <Shimmer className="h-28 rounded-2xl" />
            <Shimmer className="h-28 rounded-2xl" />
            <Shimmer className="h-28 rounded-2xl" />
          </div>

          {/* Body grid skeleton */}
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              <Shimmer className="h-40 rounded-2xl" style={postcardCardStyle} />
              <Shimmer className="h-72 rounded-2xl" style={postcardCardStyle} />
              <Shimmer className="h-44 rounded-2xl" style={postcardCardStyle} />
            </div>
            <Shimmer className="h-96 rounded-2xl" style={postcardCardStyle} />
          </div>
        </div>
      </main>
    </>
  );
}

function Shimmer({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={className}
      style={{
        background:
          "linear-gradient(90deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0.6) 100%)",
        backgroundSize: "200% 100%",
        animation: "pf-shimmer 1.6s ease-in-out infinite",
        ...style,
      }}
    >
      <style>{`
        @keyframes pf-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
