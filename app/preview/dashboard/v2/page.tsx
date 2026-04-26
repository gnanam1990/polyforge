"use client";

import Link from "next/link";
import {
  MOCK_ACTIVITY,
  MOCK_CREATOR,
  MOCK_MARKETS,
  MOCK_POSITIONS,
  VIBE_ACCENTS,
  fmtUsd,
  shortAddr,
} from "../mock";

const DISPLAY = `"Fraunces", Georgia, "Times New Roman", serif`;
const BODY = `"Fraunces", Georgia, serif`;
const MONO = `"JetBrains Mono", ui-monospace, monospace`;

const INK = "#F2EFE7"; // off-white ink on dark paper
const PAPER = "#0A0908";
const SUB = "#9A958A";
const RULE = "rgba(242,239,231,0.18)";
const GOLD = "#D7B370";

export default function V2Editorial() {
  const c = MOCK_CREATOR;
  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{
        background: PAPER,
        color: INK,
        fontFamily: BODY,
      }}
    >
      <Grain />

      {/* masthead */}
      <header
        className="relative z-10 border-b"
        style={{ borderColor: RULE }}
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-8 py-4">
          <div
            className="text-[10px] uppercase tracking-[0.42em]"
            style={{ fontFamily: MONO, color: SUB }}
          >
            POLYFORGE — EST. 2026
          </div>
          <div
            className="text-[10px] uppercase tracking-[0.42em]"
            style={{ fontFamily: MONO, color: SUB }}
          >
            VOL. III · NO. 13 · APR 25 2026
          </div>
          <div
            className="text-[10px] uppercase tracking-[0.42em]"
            style={{ fontFamily: MONO, color: SUB }}
          >
            BASE SEPOLIA · CH 84532
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-[1200px] px-8 pt-12 pb-24">
        {/* title */}
        <div className="text-center">
          <div
            className="text-[10px] uppercase tracking-[0.5em]"
            style={{ fontFamily: MONO, color: GOLD }}
          >
            ✦ The Creator Ledger ✦
          </div>
          <h1
            className="mt-3 leading-[0.9]"
            style={{
              fontFamily: DISPLAY,
              fontWeight: 500,
              fontSize: "clamp(48px, 9vw, 116px)",
              letterSpacing: "-0.04em",
              fontStyle: "italic",
            }}
          >
            Forged{" "}
            <span style={{ fontStyle: "normal" }}>in</span> Public
          </h1>
          <p
            className="mx-auto mt-4 max-w-xl text-sm"
            style={{ color: SUB, fontFamily: BODY }}
          >
            A periodical of every market{" "}
            <em>{c.basename ?? shortAddr(c.address)}</em> has shaped, traded,
            and resolved on the open chain.
          </p>
        </div>

        <Rule />

        {/* hero numbers — newspaper-style three-column */}
        <section className="grid gap-10 sm:grid-cols-3">
          <BigStat
            kicker="No. of markets forged"
            value={String(c.totalMarkets).padStart(2, "0")}
            footnote={`since ${c.joinedLabel}`}
          />
          <BigStat
            kicker="Lifetime volume"
            value={fmtUsd(c.totalVolumeUsd)}
            footnote={`across ${c.totalTraders} traders`}
            italic
          />
          <BigStat
            kicker="Creator dividend"
            value={fmtUsd(c.claimableFeesUsd)}
            footnote="to be drawn"
            color={GOLD}
            cta={
              c.claimableFeesUsd > 0
                ? { label: "Withdraw fees", href: "#" }
                : undefined
            }
          />
        </section>

        <Rule />

        {/* markets */}
        <section>
          <SectionTitle
            kicker="The markets"
            title="A complete bibliography"
            right={`${MOCK_MARKETS.filter((m) => m.status === "active").length} live · ${MOCK_MARKETS.filter((m) => m.status === "resolved").length} resolved`}
          />

          <div className="mt-8 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {MOCK_MARKETS.map((m, i) => (
              <ArticleCard key={m.address} m={m} index={i + 1} />
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <Link
              href="/create"
              className="group inline-flex items-baseline gap-3 border-b pb-1"
              style={{ borderColor: GOLD, color: GOLD, fontFamily: DISPLAY }}
            >
              <span style={{ fontStyle: "italic", fontSize: 24 }}>
                Forge a new market
              </span>
              <span style={{ fontFamily: MONO, fontSize: 11 }}>→</span>
            </Link>
          </div>
        </section>

        <Rule />

        {/* two-up: positions + activity */}
        <section className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          {/* Positions as a tabular ledger */}
          <div>
            <SectionTitle
              kicker="In play"
              title="Open positions"
              right={`${MOCK_POSITIONS.length} held`}
            />
            <table className="mt-6 w-full text-left">
              <thead>
                <tr
                  className="border-b"
                  style={{ borderColor: RULE, color: SUB }}
                >
                  <Th>Market</Th>
                  <Th align="right">Side</Th>
                  <Th align="right">Shares</Th>
                  <Th align="right">Value</Th>
                </tr>
              </thead>
              <tbody>
                {MOCK_POSITIONS.map((p) => {
                  const value = p.shares * p.currentPrice;
                  const pnl = (p.currentPrice - p.entryPrice) * p.shares;
                  const pos = pnl >= 0;
                  const v = VIBE_ACCENTS[p.vibe];
                  return (
                    <tr
                      key={p.marketAddress}
                      className="border-b"
                      style={{ borderColor: RULE }}
                    >
                      <td className="py-4 pr-3 align-top">
                        <div
                          className="text-[10px] uppercase tracking-[0.32em]"
                          style={{ color: v.fg, fontFamily: MONO }}
                        >
                          {v.label}
                        </div>
                        <div
                          className="mt-1 max-w-[28ch] leading-snug"
                          style={{ fontFamily: DISPLAY, fontSize: 17 }}
                        >
                          {p.question}
                        </div>
                      </td>
                      <td
                        className="py-4 pr-3 text-right align-top tabular-nums"
                        style={{ fontFamily: MONO, fontSize: 13 }}
                      >
                        <span
                          style={{
                            color: p.side === "YES" ? "#7CCB8C" : "#E58CA0",
                          }}
                        >
                          {p.side}
                        </span>
                      </td>
                      <td
                        className="py-4 pr-3 text-right align-top tabular-nums"
                        style={{ fontFamily: MONO, fontSize: 13 }}
                      >
                        {p.shares.toFixed(2)}
                      </td>
                      <td className="py-4 text-right align-top">
                        <div
                          className="tabular-nums"
                          style={{ fontFamily: MONO, fontSize: 14 }}
                        >
                          {fmtUsd(value)}
                        </div>
                        <div
                          className="tabular-nums"
                          style={{
                            color: pos ? "#7CCB8C" : "#E58CA0",
                            fontFamily: MONO,
                            fontSize: 11,
                          }}
                        >
                          {pos ? "+" : ""}
                          {fmtUsd(pnl)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Activity as dispatches column */}
          <div>
            <SectionTitle
              kicker="Dispatches"
              title="Recent activity"
              right="last 8"
            />
            <ol className="mt-6 space-y-5">
              {MOCK_ACTIVITY.map((a, i) => (
                <DispatchItem key={i} a={a} index={i + 1} />
              ))}
            </ol>
          </div>
        </section>

        <Rule />

        {/* colophon */}
        <footer
          className="grid gap-6 text-center sm:grid-cols-3"
          style={{ color: SUB }}
        >
          <Colophon
            kicker="On the wire"
            body={shortAddr(c.address)}
            mono
          />
          <Colophon
            kicker="Editor at large"
            body={c.basename ?? "Anonymous"}
          />
          <Colophon
            kicker="Set in"
            body="Fraunces & JetBrains Mono"
          />
        </footer>
      </div>
    </main>
  );
}

/* ─────────── pieces ─────────── */

function Rule() {
  return (
    <div className="my-12 flex items-center gap-4" aria-hidden>
      <span className="h-px flex-1" style={{ background: RULE }} />
      <span
        style={{ color: GOLD, fontFamily: DISPLAY, fontStyle: "italic" }}
      >
        ✦
      </span>
      <span className="h-px flex-1" style={{ background: RULE }} />
    </div>
  );
}

function BigStat({
  kicker,
  value,
  footnote,
  italic,
  color,
  cta,
}: {
  kicker: string;
  value: string;
  footnote?: string;
  italic?: boolean;
  color?: string;
  cta?: { label: string; href: string };
}) {
  return (
    <div className="flex flex-col items-start">
      <span
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ fontFamily: MONO, color: SUB }}
      >
        {kicker}
      </span>
      <span
        className="mt-3 leading-[0.95] tabular-nums"
        style={{
          fontFamily: DISPLAY,
          fontWeight: 500,
          fontSize: "clamp(48px, 6vw, 84px)",
          fontStyle: italic ? "italic" : "normal",
          color: color ?? INK,
          letterSpacing: "-0.03em",
        }}
      >
        {value}
      </span>
      {footnote && (
        <span
          className="mt-2 text-sm"
          style={{ color: SUB, fontStyle: "italic" }}
        >
          {footnote}
        </span>
      )}
      {cta && (
        <a
          href={cta.href}
          className="mt-4 inline-flex items-center gap-2 border-b pb-0.5 text-sm"
          style={{
            borderColor: GOLD,
            color: GOLD,
            fontFamily: DISPLAY,
            fontStyle: "italic",
          }}
        >
          {cta.label} →
        </a>
      )}
    </div>
  );
}

function SectionTitle({
  kicker,
  title,
  right,
}: {
  kicker: string;
  title: string;
  right?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-6 border-b pb-3" style={{ borderColor: RULE }}>
      <div>
        <div
          className="text-[10px] uppercase tracking-[0.42em]"
          style={{ fontFamily: MONO, color: GOLD }}
        >
          ✦ {kicker}
        </div>
        <h2
          className="mt-2 leading-tight"
          style={{
            fontFamily: DISPLAY,
            fontSize: "clamp(28px, 3.5vw, 44px)",
            fontStyle: "italic",
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </h2>
      </div>
      {right && (
        <div
          className="text-[10px] uppercase tracking-[0.32em] pb-1"
          style={{ fontFamily: MONO, color: SUB }}
        >
          {right}
        </div>
      )}
    </div>
  );
}

function ArticleCard({
  m,
  index,
}: {
  m: (typeof MOCK_MARKETS)[number];
  index: number;
}) {
  const v = VIBE_ACCENTS[m.vibe];
  const noPct = 100 - m.yesPct;
  return (
    <Link
      href={`/market/${m.address}`}
      className="group block"
    >
      <div className="flex items-baseline gap-3">
        <span
          className="tabular-nums"
          style={{
            fontFamily: DISPLAY,
            color: GOLD,
            fontStyle: "italic",
            fontSize: 28,
            lineHeight: 1,
          }}
        >
          №{index.toString().padStart(2, "0")}
        </span>
        <span
          className="text-[10px] uppercase tracking-[0.42em]"
          style={{ color: v.fg, fontFamily: MONO }}
        >
          — {v.label}
        </span>
        <span
          className="ml-auto text-[10px] uppercase tracking-[0.32em]"
          style={{ color: SUB, fontFamily: MONO }}
        >
          {m.status === "resolved"
            ? `Resolved · ${m.outcome.toUpperCase()}`
            : `Closes ${m.deadlineLabel}`}
        </span>
      </div>

      <h3
        className="mt-3 leading-tight"
        style={{
          fontFamily: DISPLAY,
          fontSize: 22,
          letterSpacing: "-0.01em",
          color: INK,
        }}
      >
        <span
          className="float-left mr-2 text-[44px] leading-[0.85]"
          style={{
            fontFamily: DISPLAY,
            fontStyle: "italic",
            color: v.fg,
            fontWeight: 500,
          }}
        >
          {m.question.charAt(0)}
        </span>
        {m.question.slice(1)}
      </h3>

      <div className="clear-left mt-5">
        <div
          className="flex h-[2px] w-full"
          style={{ background: "rgba(242,239,231,0.12)" }}
        >
          <div
            className="h-full"
            style={{ width: `${m.yesPct}%`, background: "#7CCB8C" }}
          />
          <div
            className="h-full"
            style={{ width: `${noPct}%`, background: "#E58CA0" }}
          />
        </div>
        <div
          className="mt-2 flex items-center justify-between text-[11px] tabular-nums"
          style={{ fontFamily: MONO, color: SUB }}
        >
          <span style={{ color: "#7CCB8C" }}>Y · {m.yesPct}¢</span>
          <span>{fmtUsd(m.volumeUsd)}</span>
          <span style={{ color: "#E58CA0" }}>N · {noPct}¢</span>
        </div>
      </div>
    </Link>
  );
}

function Th({
  children,
  align,
}: {
  children: React.ReactNode;
  align?: "right";
}) {
  return (
    <th
      className={`py-2 ${align === "right" ? "text-right" : ""} text-[10px] uppercase tracking-[0.32em] font-normal`}
      style={{ fontFamily: MONO }}
    >
      {children}
    </th>
  );
}

function DispatchItem({
  a,
  index,
}: {
  a: (typeof MOCK_ACTIVITY)[number];
  index: number;
}) {
  const v = VIBE_ACCENTS[a.vibe];
  const verb =
    a.kind === "create"
      ? "forged"
      : a.kind === "trade"
        ? `bought ${a.side}`
        : a.kind === "claim"
          ? "claimed"
          : "earned fees on";
  const tail =
    a.kind === "trade"
      ? ` for ${fmtUsd(a.amountUsd)}`
      : a.kind === "claim"
        ? ` (${fmtUsd(a.payoutUsd)})`
        : a.kind === "fees"
          ? ` (${fmtUsd(a.amountUsd)})`
          : "";
  return (
    <li className="grid grid-cols-[40px_1fr_60px] items-baseline gap-4">
      <span
        className="tabular-nums"
        style={{
          fontFamily: DISPLAY,
          color: GOLD,
          fontStyle: "italic",
          fontSize: 22,
        }}
      >
        {index.toString().padStart(2, "0")}.
      </span>
      <p
        className="leading-snug"
        style={{ fontFamily: BODY, fontSize: 15 }}
      >
        <span
          className="text-[10px] uppercase tracking-[0.32em] mr-2"
          style={{ color: v.fg, fontFamily: MONO }}
        >
          [{v.label}]
        </span>
        Creator{" "}
        <em style={{ fontFamily: DISPLAY }}>{verb}</em>{" "}
        “{a.question}”{tail}.
      </p>
      <span
        className="text-right text-[10px] uppercase tracking-[0.28em] tabular-nums"
        style={{ color: SUB, fontFamily: MONO }}
      >
        {a.relative} ago
      </span>
    </li>
  );
}

function Colophon({
  kicker,
  body,
  mono,
}: {
  kicker: string;
  body: string;
  mono?: boolean;
}) {
  return (
    <div>
      <div
        className="text-[10px] uppercase tracking-[0.42em]"
        style={{ fontFamily: MONO, color: GOLD }}
      >
        {kicker}
      </div>
      <div
        className="mt-2 text-sm"
        style={{ fontFamily: mono ? MONO : DISPLAY, color: INK }}
      >
        {body}
      </div>
    </div>
  );
}

function Grain() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      style={{ opacity: 0.05, mixBlendMode: "overlay" }}
    >
      <filter id="pf-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.9"
          numOctaves="2"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#pf-grain)" />
    </svg>
  );
}
