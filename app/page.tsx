"use client";

import Link from "next/link";
import { Nav } from "@/components/Nav";
import { useAllMarkets } from "@/lib/contracts/useAllMarkets";
import {
  BASE,
  BigChip,
  CREAM,
  MONO,
  NIGHT,
  PINK,
  Polaroid,
  SANS,
  SectionHeader,
  SERIF,
  Stamp,
  SummerFooter,
  Sun,
  SUN,
} from "@/lib/onchain-summer-theme";
import { fmtUsd } from "@/lib/dashboard-adapters";

export default function Home() {
  const { markets, totalMarkets, totalVolumeUsd, totalTrades, isLoading } =
    useAllMarkets({ limit: 9 });

  return (
    <>
      <Nav />
      <main
        className="relative flex-1 overflow-hidden"
        style={{ color: NIGHT, fontFamily: SANS }}
      >
        <Sun />

        <div className="relative z-10 mx-auto max-w-[1200px] px-6 pb-20 pt-16">
          {/* Hero */}
          <section className="flex items-start justify-between gap-4">
            <div className="max-w-3xl">
              <div
                className="text-[11px] uppercase tracking-[0.42em]"
                style={{ fontFamily: MONO, color: NIGHT, opacity: 0.7 }}
              >
                ◆ POLYFORGE × ONCHAIN SUMMER ’26
              </div>
              <h1
                className="mt-3 leading-[0.85]"
                style={{
                  fontFamily: SANS,
                  fontWeight: 900,
                  fontSize: "clamp(56px, 11vw, 168px)",
                  letterSpacing: "-0.05em",
                  color: NIGHT,
                }}
              >
                WISH<br />
                <span style={{ color: BASE }}>YOU</span>{" "}
                <span style={{ color: PINK, fontFamily: SERIF, fontStyle: "italic", fontWeight: 500 }}>
                  were
                </span>{" "}
                <span
                  style={{
                    color: SUN,
                    WebkitTextStroke: `2px ${NIGHT}`,
                  }}
                >
                  HERE
                </span>
                <span style={{ color: NIGHT }}>.</span>
              </h1>
              <p
                className="mt-5 max-w-xl text-lg leading-relaxed"
                style={{ color: NIGHT, opacity: 0.85 }}
              >
                Type a yes/no question. Pick a vibe. Forge a fully-deployed
                prediction market on Base in under three minutes.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/create"
                  className="rounded-full px-6 py-3 text-base font-semibold transition-transform hover:scale-[1.02]"
                  style={{
                    background: NIGHT,
                    color: SUN,
                    fontFamily: SANS,
                    boxShadow:
                      "0 12px 28px -10px rgba(10,11,31,0.5), inset 0 1px 0 rgba(255,255,255,0.08)",
                  }}
                >
                  ✦ Forge a market
                </Link>
                <Link
                  href="#live-markets"
                  className="rounded-full px-6 py-3 text-base font-semibold transition-colors"
                  style={{
                    background: "#FFFFFF",
                    color: NIGHT,
                    fontFamily: SANS,
                    border: `1.5px solid ${NIGHT}`,
                    boxShadow: "0 8px 18px rgba(10,11,31,0.12)",
                  }}
                >
                  Browse markets →
                </Link>
              </div>
            </div>
            <Stamp />
          </section>

          {/* From-the-road stats */}
          <section className="mt-14 grid gap-4 sm:grid-cols-4">
            <BigChip
              color={NIGHT}
              label="MARKETS FORGED"
              value={
                isLoading && !totalMarkets
                  ? "—"
                  : String(totalMarkets).padStart(2, "0")
              }
              fg={SUN}
            />
            <BigChip
              color={BASE}
              label="VOLUME"
              value={
                isLoading && !markets.length
                  ? "—"
                  : fmtUsd(totalVolumeUsd, { compact: true })
              }
              fg="#FFFFFF"
            />
            <BigChip
              color={PINK}
              label="TRADES"
              value={
                isLoading && !markets.length
                  ? "—"
                  : String(totalTrades).padStart(2, "0")
              }
              fg="#FFFFFF"
            />
            <BigChip color={SUN} label="SIX VIBES" value="06" />
          </section>

          {/* Live markets */}
          <section id="live-markets" className="mt-20">
            <SectionHeader
              title="from the road"
              subtitle="every market live on base"
            />
            {markets.length === 0 ? (
              <EmptyMarkets isLoading={isLoading} />
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {markets.map((m, i) => (
                  <Polaroid key={m.address} m={m} index={i + 1} />
                ))}
                {totalMarkets > markets.length && (
                  <ShowMoreTile remaining={totalMarkets - markets.length} />
                )}
              </div>
            )}
          </section>

          {/* How it works */}
          <section className="mt-24">
            <SectionHeader
              title="how it works"
              subtitle="three steps · three minutes"
            />
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              <Step
                n="01"
                title="Type"
                body="Pose a yes/no question. Set a deadline. Anything from market caps to election calls to whether your friend will text back."
              />
              <Step
                n="02"
                title="Vibe"
                body="Pick from six visual languages — cyberpunk, minimal, degen, zen, retro, brutalist. The market wears the vibe in every detail."
              />
              <Step
                n="03"
                title="Forge"
                body="We deploy a CPMM market on Base, seed it with USDC liquidity, and hand you a Farcaster-shareable link. Two transactions, two minutes."
              />
            </div>
          </section>

          {/* Final invite */}
          <section
            className="mt-24 rounded-2xl px-8 py-12 text-center sm:px-12"
            style={{
              background: "#FFFFFF",
              boxShadow: "0 24px 60px rgba(10,11,31,0.18)",
              color: NIGHT,
            }}
          >
            <div
              className="text-[10px] uppercase tracking-[0.42em]"
              style={{ fontFamily: MONO, color: BASE }}
            >
              ✦ ready to forge
            </div>
            <h3
              className="mt-3 leading-tight"
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                fontSize: "clamp(36px, 5vw, 64px)",
                letterSpacing: "-0.025em",
                color: NIGHT,
              }}
            >
              Send your first market home.
            </h3>
            <p
              className="mx-auto mt-3 max-w-md text-base"
              style={{ color: NIGHT, opacity: 0.75 }}
            >
              Two on-chain transactions stand between you and a live
              prediction market.
            </p>
            <Link
              href="/create"
              className="mt-6 inline-flex items-center gap-2 rounded-full px-7 py-3 text-base font-semibold transition-transform hover:scale-[1.02]"
              style={{
                background: BASE,
                color: "#FFFFFF",
                fontFamily: SANS,
                boxShadow:
                  "0 12px 28px -10px rgba(0,82,255,0.55), inset 0 1px 0 rgba(255,255,255,0.18)",
              }}
            >
              ✦ Forge a market →
            </Link>
          </section>

          <SummerFooter
            rightSlot={
              <span>
                {totalMarkets} {totalMarkets === 1 ? "market" : "markets"} ·{" "}
                {fmtUsd(totalVolumeUsd, { compact: true })} volume
              </span>
            }
          />
        </div>
      </main>
    </>
  );
}

/* — pieces — */

function Step({
  n,
  title,
  body,
}: {
  n: string;
  title: string;
  body: string;
}) {
  return (
    <div
      className="rounded-2xl p-6"
      style={{
        background: "#FFFFFF",
        boxShadow: "0 18px 40px rgba(10,11,31,0.15)",
        color: NIGHT,
      }}
    >
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ fontFamily: MONO, color: BASE }}
      >
        ✦ step {n}
      </div>
      <h3
        className="mt-3 leading-none"
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: 44,
          letterSpacing: "-0.025em",
        }}
      >
        {title}.
      </h3>
      <p
        className="mt-4 text-[15px] leading-relaxed"
        style={{ color: NIGHT, opacity: 0.78 }}
      >
        {body}
      </p>
    </div>
  );
}

function EmptyMarkets({ isLoading }: { isLoading: boolean }) {
  return (
    <div
      className="mt-8 rounded-2xl p-12 text-center"
      style={{
        background: "rgba(255,255,255,0.5)",
        backdropFilter: "blur(6px)",
        color: NIGHT,
      }}
    >
      <h3
        className="leading-tight"
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: "clamp(28px, 4vw, 44px)",
          letterSpacing: "-0.02em",
        }}
      >
        {isLoading
          ? "Reading the postcards…"
          : "No postcards from the road yet."}
      </h3>
      {!isLoading && (
        <>
          <p className="mx-auto mt-3 max-w-md" style={{ opacity: 0.7 }}>
            Be the first to forge a market on Polyforge.
          </p>
          <Link
            href="/create"
            className="mt-5 inline-block rounded-full px-6 py-3 text-base font-semibold"
            style={{
              background: NIGHT,
              color: SUN,
              boxShadow:
                "0 12px 28px -10px rgba(10,11,31,0.5), inset 0 1px 0 rgba(255,255,255,0.08)",
            }}
          >
            ✦ Forge the first one
          </Link>
        </>
      )}
    </div>
  );
}

function ShowMoreTile({ remaining }: { remaining: number }) {
  return (
    <Link
      href="#"
      className="group flex min-h-[280px] flex-col items-center justify-center rounded-md border-2 border-dashed bg-white/40 p-6 backdrop-blur-sm transition-colors hover:bg-white/70"
      style={{ borderColor: NIGHT, color: NIGHT }}
      onClick={(e) => e.preventDefault()}
    >
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, lineHeight: 1 }}>
        +{remaining}
      </span>
      <span
        className="mt-2 text-center"
        style={{
          fontFamily: MONO,
          fontSize: 11,
          letterSpacing: "0.32em",
          textTransform: "uppercase",
        }}
      >
        more on the road
      </span>
      <span
        className="mt-2 text-center"
        style={{
          fontFamily: MONO,
          fontSize: 10,
          opacity: 0.55,
          letterSpacing: "0.32em",
          textTransform: "uppercase",
        }}
      >
        full list with indexer
      </span>
    </Link>
  );
}
