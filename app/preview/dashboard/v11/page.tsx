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

const SERIF = `"Fraunces", Georgia, "Times New Roman", serif`;
const SANS = `"Satoshi", system-ui, sans-serif`;
const MONO = `"JetBrains Mono", monospace`;

const PAPER = "#0E1014";
const TEXT = "#E2E5EE";
const SUB = "#8A91A0";
const LINK = "#7AAEFF";
const VISITED = "#C39BFF";
const RED = "#E66066";
const RULE = "rgba(255,255,255,0.08)";

export default function V11Hyperwiki() {
  const c = MOCK_CREATOR;

  const totalActive = MOCK_MARKETS.filter((m) => m.status !== "resolved").length;

  return (
    <main
      className="min-h-screen"
      style={{
        background: PAPER,
        color: TEXT,
        fontFamily: SERIF,
        fontSize: 16,
        lineHeight: 1.6,
      }}
    >
      {/* Wiki chrome */}
      <header
        className="border-b"
        style={{ borderColor: RULE, background: "rgba(255,255,255,0.02)" }}
      >
        <div className="mx-auto flex max-w-[1080px] items-center gap-4 px-6 py-3 text-[12px]" style={{ fontFamily: SANS, color: SUB }}>
          <span style={{ color: TEXT }}>Polypedia</span>
          <span>·</span>
          <a className="hover:underline" style={{ color: LINK }} href="#">Contents</a>
          <a className="hover:underline" style={{ color: LINK }} href="#">Markets</a>
          <a className="hover:underline" style={{ color: LINK }} href="#">Creators</a>
          <a className="hover:underline" style={{ color: LINK }} href="#">Indexes</a>
          <span className="ml-auto" style={{ fontFamily: MONO, fontSize: 11 }}>
            From Polypedia, the open prediction-market encyclopedia.
          </span>
        </div>
      </header>

      <article className="mx-auto max-w-[1080px] px-6 py-10">
        {/* Article tabs */}
        <nav
          className="flex items-center gap-5 border-b pb-2 text-[12px]"
          style={{ borderColor: RULE, fontFamily: SANS, color: SUB }}
        >
          <span style={{ color: TEXT, borderBottom: `2px solid ${LINK}`, paddingBottom: 6 }}>
            Article
          </span>
          <a className="hover:underline" href="#">Talk</a>
          <a className="hover:underline" href="#">Edit</a>
          <a className="hover:underline" href="#">History</a>
          <span className="ml-auto" style={{ color: SUB }}>
            <span style={{ color: TEXT }}>{c.basename ?? shortAddr(c.address)}</span> · entry №{c.totalMarkets.toString().padStart(3, "0")}
          </span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_300px]">
          {/* MAIN COLUMN */}
          <div>
            <h1
              className="leading-[0.95]"
              style={{
                fontFamily: SERIF,
                fontSize: "clamp(40px, 5vw, 64px)",
                letterSpacing: "-0.02em",
              }}
            >
              {c.basename ?? shortAddr(c.address)}{" "}
              <em
                style={{
                  fontStyle: "italic",
                  color: SUB,
                  fontSize: "0.5em",
                  letterSpacing: 0,
                }}
              >
                (creator)
              </em>
            </h1>
            <p
              className="mt-3 text-[13px]"
              style={{ color: SUB, fontFamily: SANS, fontStyle: "italic" }}
            >
              From Polypedia, the open prediction-market encyclopedia.
            </p>

            <p className="mt-6">
              <span
                style={{
                  fontFamily: SERIF,
                  fontSize: 56,
                  lineHeight: 0.85,
                  float: "left",
                  marginRight: 8,
                  marginTop: 6,
                  color: LINK,
                  fontStyle: "italic",
                }}
              >
                {(c.basename ?? shortAddr(c.address)).charAt(0).toUpperCase()}
              </span>
              {c.basename ?? "This address"} is a{" "}
              <Wikilink>creator</Wikilink> on{" "}
              <Wikilink>Polyforge</Wikilink>, a vibe-to-prediction-market
              builder deployed on{" "}
              <Wikilink>Base Sepolia</Wikilink>. Since {c.joinedLabel}, the
              account has forged{" "}
              <strong style={{ color: TEXT }}>
                {c.totalMarkets} markets
              </strong>
              <Footnote n={1} />, accumulated a lifetime traded volume of{" "}
              <strong style={{ color: TEXT }}>
                {fmtUsd(c.totalVolumeUsd)}
              </strong>
              <Footnote n={2} />, and accrued{" "}
              <strong style={{ color: TEXT }}>{fmtUsd(c.claimableFeesUsd)}</strong>{" "}
              in unwithdrawn creator fees<Footnote n={3} />. Of the {c.totalMarkets}{" "}
              markets, {totalActive} remain active and{" "}
              {c.totalMarkets - totalActive} have resolved.
            </p>

            <p className="mt-4">
              The creator&apos;s output spans the cyberpunk, minimal, degen, retro,
              and brutalist <Wikilink>vibes</Wikilink> &mdash; six visual
              dialects that share underlying contracts but differ in
              presentation. The largest single market by traded volume is{" "}
              <em>&ldquo;{MOCK_MARKETS[2].question}&rdquo;</em> in the{" "}
              <Wikilink>degen</Wikilink> vibe.
            </p>

            <Toc />

            {/* Section: Markets */}
            <Section id="markets" n="1" title="Markets" />
            <p className="mt-2">
              The following table lists all {c.totalMarkets} markets forged by
              the creator, sorted by deployment date.
            </p>
            <table className="mt-5 w-full text-[14px]" style={{ fontFamily: SANS }}>
              <thead>
                <tr style={{ color: SUB, borderBottom: `1px solid ${RULE}` }}>
                  <Th>№</Th>
                  <Th>Market</Th>
                  <Th>Vibe</Th>
                  <Th right>Yes</Th>
                  <Th right>Volume</Th>
                  <Th right>Status</Th>
                </tr>
              </thead>
              <tbody>
                {MOCK_MARKETS.map((m, i) => {
                  const v = VIBE_ACCENTS[m.vibe];
                  return (
                    <tr key={m.address} style={{ borderBottom: `1px solid ${RULE}` }}>
                      <Td>{i + 1}.</Td>
                      <Td>
                        <Link
                          href={`/market/${m.address}`}
                          style={{ color: LINK, textDecoration: "underline", textUnderlineOffset: 2 }}
                        >
                          {m.question}
                        </Link>
                      </Td>
                      <Td>
                        <a href="#" style={{ color: LINK, textDecoration: "underline", textUnderlineOffset: 2 }}>
                          {v.label.toLowerCase()}
                        </a>
                      </Td>
                      <Td right mono>{m.yesPct}¢</Td>
                      <Td right mono>{fmtUsd(m.volumeUsd)}</Td>
                      <Td right mono>
                        {m.status === "resolved" ? `resolved · ${m.outcome}` : "active"}
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Section: Trading activity */}
            <Section id="trading" n="2" title="Trading activity" />
            <p className="mt-2">
              In addition to creating markets, this address holds{" "}
              <strong style={{ color: TEXT }}>{MOCK_POSITIONS.length}</strong>{" "}
              open positions (totalling{" "}
              {fmtUsd(MOCK_POSITIONS.reduce((a, p) => a + p.shares * p.currentPrice, 0))}{" "}
              at current prices) across markets it created and others it merely
              traded in.
            </p>
            <ul className="mt-4 space-y-1.5 pl-6" style={{ listStyle: "disc" }}>
              {MOCK_POSITIONS.map((p) => {
                const value = p.shares * p.currentPrice;
                return (
                  <li key={p.marketAddress}>
                    <Link
                      href={`/market/${p.marketAddress}`}
                      style={{ color: LINK, textDecoration: "underline", textUnderlineOffset: 2 }}
                    >
                      {p.question}
                    </Link>{" "}
                    &mdash; {p.shares.toFixed(2)} {p.side} shares at{" "}
                    {(p.currentPrice * 100).toFixed(0)}¢, valued at{" "}
                    <span style={{ fontFamily: MONO }}>{fmtUsd(value)}</span>.
                  </li>
                );
              })}
            </ul>

            {/* Section: Recent edits / log */}
            <Section id="log" n="3" title="Recent log" />
            <p className="mt-2">
              The most recent on-chain interactions involving this address.
              Entries are ordered newest first.
            </p>
            <ol className="mt-4 space-y-1.5 pl-7" style={{ listStyle: "decimal" }}>
              {MOCK_ACTIVITY.map((a, i) => {
                const v = VIBE_ACCENTS[a.vibe];
                const verb =
                  a.kind === "create"
                    ? "forged"
                    : a.kind === "trade"
                      ? `bought ${a.side}`
                      : a.kind === "claim"
                        ? "claimed payout on"
                        : "earned creator fees on";
                const amt =
                  a.kind === "trade"
                    ? ` for ${fmtUsd(a.amountUsd)}`
                    : a.kind === "claim"
                      ? ` (${fmtUsd(a.payoutUsd)})`
                      : a.kind === "fees"
                        ? ` (${fmtUsd(a.amountUsd)})`
                        : "";
                return (
                  <li key={i}>
                    <span style={{ color: SUB, fontFamily: MONO, fontSize: 12 }}>
                      [{a.relative}]
                    </span>{" "}
                    <em>{verb}</em>{" "}
                    <em>&ldquo;{a.question}&rdquo;</em>{" "}
                    <a href="#" style={{ color: v.fg, textDecoration: "underline", textUnderlineOffset: 2, fontSize: 12, fontFamily: MONO, textTransform: "uppercase", letterSpacing: "0.18em" }}>
                      [{v.label}]
                    </a>
                    {amt}.
                  </li>
                );
              })}
            </ol>

            {/* Section: References */}
            <Section id="refs" n="4" title="References" />
            <ol className="mt-3 space-y-1.5 pl-7 text-[13px]" style={{ listStyle: "decimal", color: SUB }}>
              <li id="fn-1">
                Polyforge factory contract,{" "}
                <a href="#" style={{ color: LINK }}>0xCa62…6222</a>, on Base Sepolia (chain 84532).
              </li>
              <li id="fn-2">
                Aggregated <code style={{ fontFamily: MONO, color: TEXT }}>Trade</code> events emitted by markets created by this address.
              </li>
              <li id="fn-3">
                Per-market{" "}
                <code style={{ fontFamily: MONO, color: TEXT }}>accruedCreatorFees()</code>{" "}
                view, summed across all markets and converted to USDC.
              </li>
            </ol>
          </div>

          {/* INFOBOX */}
          <aside
            className="self-start rounded-sm border p-4 text-[13px]"
            style={{
              borderColor: RULE,
              background: "rgba(255,255,255,0.025)",
              fontFamily: SANS,
            }}
          >
            <div
              className="border-b pb-2 text-center"
              style={{ borderColor: RULE }}
            >
              <div
                className="text-[10px] uppercase tracking-[0.32em]"
                style={{ color: LINK, fontFamily: MONO }}
              >
                creator infobox
              </div>
              <div
                className="mt-1.5"
                style={{ fontFamily: SERIF, fontSize: 22, fontStyle: "italic", color: TEXT }}
              >
                {c.basename ?? shortAddr(c.address)}
              </div>
            </div>
            <dl className="mt-3 space-y-2">
              <Info k="Address" v={shortAddr(c.address)} mono />
              <Info k="Joined" v={c.joinedLabel} />
              <Info k="Markets" v={String(c.totalMarkets)} mono />
              <Info k="Lifetime volume" v={fmtUsd(c.totalVolumeUsd)} mono />
              <Info k="Unique traders" v={String(c.totalTraders)} mono />
              <Info k="Open positions" v={String(MOCK_POSITIONS.length)} mono />
              <Info k="Network" v="Base Sepolia · 84532" />
              <Info
                k="Vibes used"
                v={
                  <span>
                    {Object.entries(VIBE_ACCENTS)
                      .filter(([k]) => MOCK_MARKETS.some((m) => m.vibe === k))
                      .map(([k, v]) => v.label.toLowerCase())
                      .join(" · ")}
                  </span>
                }
              />
            </dl>

            <div className="mt-4 border-t pt-3" style={{ borderColor: RULE }}>
              <div className="text-[10px] uppercase tracking-[0.32em]" style={{ color: SUB, fontFamily: MONO }}>
                claimable fees
              </div>
              <div
                className="mt-1 leading-none tabular-nums"
                style={{
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  color: LINK,
                  fontSize: 36,
                }}
              >
                {fmtUsd(c.claimableFeesUsd)}
              </div>
              <button
                className="mt-3 w-full border px-3 py-2 text-[12px] uppercase tracking-[0.28em]"
                style={{
                  borderColor: LINK,
                  color: LINK,
                  background: "rgba(122,174,255,0.06)",
                  fontFamily: MONO,
                }}
              >
                ▸ Withdraw
              </button>
              <Link
                href="/create"
                className="mt-2 block w-full border px-3 py-2 text-center text-[12px] uppercase tracking-[0.28em]"
                style={{
                  borderColor: VISITED,
                  color: VISITED,
                  background: "rgba(195,155,255,0.06)",
                  fontFamily: MONO,
                }}
              >
                + Forge market
              </Link>
            </div>
          </aside>
        </div>

        <footer
          className="mt-14 border-t pt-4 text-[12px]"
          style={{ borderColor: RULE, color: SUB, fontFamily: SANS }}
        >
          This article was generated from on-chain state at block 14,802,337.
          <span style={{ marginLeft: 12, color: LINK, textDecoration: "underline" }}>
            View on Basescan
          </span>{" "}
          ·{" "}
          <span style={{ color: LINK, textDecoration: "underline" }}>
            See talk page
          </span>
        </footer>
      </article>
    </main>
  );
}

/* — pieces — */

function Wikilink({ children }: { children: React.ReactNode }) {
  return (
    <a
      href="#"
      style={{ color: LINK, textDecoration: "underline", textUnderlineOffset: 2 }}
    >
      {children}
    </a>
  );
}

function Footnote({ n }: { n: number }) {
  return (
    <a
      href={`#fn-${n}`}
      style={{ color: LINK, textDecoration: "none", verticalAlign: "super", fontSize: "0.7em" }}
    >
      [{n}]
    </a>
  );
}

function Toc() {
  const items = ["Markets", "Trading activity", "Recent log", "References"];
  return (
    <nav
      className="my-8 max-w-md rounded-sm border p-4 text-[13px]"
      style={{
        borderColor: RULE,
        background: "rgba(255,255,255,0.02)",
        fontFamily: SANS,
      }}
    >
      <div className="text-[10px] uppercase tracking-[0.32em]" style={{ color: SUB, fontFamily: MONO }}>
        Contents
      </div>
      <ol className="mt-2 space-y-1 pl-5" style={{ listStyle: "decimal", color: LINK }}>
        {items.map((t) => (
          <li key={t}>
            <a
              href={`#${t.toLowerCase().replace(/ /g, "-")}`}
              style={{ textDecoration: "underline", textUnderlineOffset: 2 }}
            >
              {t}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Section({ id, n, title }: { id: string; n: string; title: string }) {
  return (
    <h2
      id={id}
      className="mt-10 border-b pb-1 leading-tight"
      style={{
        borderColor: RULE,
        fontFamily: SERIF,
        fontSize: 28,
        letterSpacing: "-0.01em",
      }}
    >
      <span style={{ color: SUB, fontFamily: MONO, fontSize: 14, marginRight: 12 }}>
        {n}
      </span>
      {title}{" "}
      <a
        href="#"
        className="ml-2 align-middle text-[11px]"
        style={{ color: LINK, fontFamily: SANS }}
      >
        [edit]
      </a>
    </h2>
  );
}

function Th({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return (
    <th
      className={`py-2 ${right ? "text-right" : "text-left"} font-normal`}
      style={{ fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase" }}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  right,
  mono,
}: {
  children: React.ReactNode;
  right?: boolean;
  mono?: boolean;
}) {
  return (
    <td
      className={`py-2 ${right ? "text-right" : "text-left"}`}
      style={{ fontFamily: mono ? MONO : SANS, fontVariantNumeric: "tabular-nums" }}
    >
      {children}
    </td>
  );
}

function Info({
  k,
  v,
  mono,
}: {
  k: string;
  v: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b pb-1.5" style={{ borderColor: RULE }}>
      <dt className="text-[11px] uppercase tracking-[0.22em]" style={{ color: SUB, fontFamily: MONO }}>
        {k}
      </dt>
      <dd className="text-right" style={{ color: TEXT, fontFamily: mono ? MONO : SANS, fontSize: 13 }}>
        {v}
      </dd>
    </div>
  );
}
