import Link from "next/link";

const VARIANTS = [
  // — Aesthetic exploration —
  { n: "01", slug: "v1", name: "Terminal Pulse", pitch: "CRT/Bloomberg terminal — VT323, scanlines, ASCII headers, all-caps tabular grids.", accent: "#00FF94", group: "explore" },
  { n: "02", slug: "v2", name: "Forged in Print", pitch: "Editorial broadsheet (dark) — Fraunces set huge, hairline rules, drop caps, magazine asymmetry.", accent: "#D7B370", group: "explore" },
  { n: "03", slug: "v3", name: "Bento Forge", pitch: "Modern fintech bento — layered tiles with ambient gradient washes, soft borders, motion on load.", accent: "#9DB6FF", group: "explore" },
  { n: "04", slug: "v4", name: "Open Outcry", pitch: "Trading-pit ticker board — scrolling marquees, LED segments, amber + black exchange floor.", accent: "#FFB000", group: "explore" },
  { n: "05", slug: "v5", name: "Aqua Chrome", pitch: "Y2K MacOS Aqua — brushed metal title bars, gel buttons, glossy bevels, traffic lights.", accent: "#5EC8FF", group: "explore" },
  { n: "06", slug: "v6", name: "Arcade Cabinet", pitch: "8-bit pixel art — NES palette, high-score table, INSERT COIN, blinking stars.", accent: "#FFD400", group: "explore" },
  { n: "07", slug: "v7", name: "Spreadsheet", pitch: "Excel-on-steroids — formula bar, A/B/C cell grid, sheet tabs, conditional-formatted heat cells.", accent: "#3DD78F", group: "explore" },
  { n: "08", slug: "v8", name: "Concrete", pitch: "True brutalism — monolithic slabs, oversized 900-weight type, one red accent, raw concrete.", accent: "#E63946", group: "explore" },
  { n: "09", slug: "v9", name: "Star Atlas", pitch: "Astronomical chart — markets as constellation nodes, latitude/longitude graticule, parchment-on-night.", accent: "#F5D67A", group: "explore" },
  { n: "10", slug: "v10", name: "Index Card", pitch: "Library catalogue drawer — manila card stock, typewriter, red rule, FILED stamp, punch holes.", accent: "#E8DCB8", group: "explore" },
  { n: "11", slug: "v11", name: "Hyperwiki", pitch: "Wikipedia article on the creator — infobox sidebar, TOC, blue links, footnotes, [edit] hovers.", accent: "#7AAEFF", group: "explore" },
  { n: "12", slug: "v12", name: "Cover Story", pitch: "Fashion-magazine portfolio — full-bleed editorial spreads per market, masthead + pull quotes.", accent: "#FF3D6E", group: "explore" },
  { n: "13", slug: "v13", name: "House of Cards", pitch: "Felt-table tarot/poker — fanned hand of ornate playing cards, chip stack, suit symbols by vibe.", accent: "#E1B765", group: "explore" },
  { n: "19", slug: "v19", name: "Vinyl Liner", pitch: "12-inch sleeve — spinning record with center label, gold-pressed tracklist of markets, stereo liner notes.", accent: "#D4A24C", group: "explore" },
  { n: "20", slug: "v20", name: "Subway Map", pitch: "Transit wayfinding — markets as stations on a hand-drawn route, color-coded vibe lines, fare cards.", accent: "#D02233", group: "explore" },
  { n: "21", slug: "v21", name: "Vapor Static", pitch: "Glitch / vaporwave — chromatic-aberration title, magenta + cyan, 3D grid horizon, sunset gradient.", accent: "#FF00C8", group: "explore" },
  { n: "22", slug: "v22", name: "Long Receipt", pitch: "Thermal-printer receipt — perforated edges, dot-matrix, line-itemed activity, ASCII barcode, store credit.", accent: "#E8C97A", group: "explore" },
  { n: "23", slug: "v23", name: "Field Guide", pitch: "Naturalist's plate — Latin classification per vibe, engraved botanical illustrations, foxed paper, divider ornaments.", accent: "#9E7E36", group: "explore" },

  // — Base-flavored (for Batches submission) —
  { n: "14", slug: "v14", name: "Base Square", pitch: "Pure Base brand — flat blue squares on white, perfect grid, Coinbase-product clean.", accent: "#0052FF", group: "base" },
  { n: "15", slug: "v15", name: "Onchain Summer", pitch: "Yellow + Base blue postcard — sun motif, polaroid markets, Onchain Summer ’26 stamp.", accent: "#FFD12F", group: "base" },
  { n: "16", slug: "v16", name: "Builder’s Notebook", pitch: "Engineer’s blueprint — grid paper, drafting title block, dimensioned diagram of your output.", accent: "#7AAEFF", group: "base" },
  { n: "17", slug: "v17", name: "Smart Wallet", pitch: "Coinbase-Wallet feel — phone-shaped panel, soft cards, quick actions, gradient avatar.", accent: "#0052FF", group: "base" },
  { n: "18", slug: "v18", name: "Builder Card", pitch: "Collectible holographic stat card — foil avatar, level/XP bar, achievements, sharable to Farcaster.", accent: "#FF6BD6", group: "base" },
];

const GROUPS = [
  {
    id: "base",
    label: "Base-flavored",
    note: "Tuned to Coinbase / Base brand language — strongest fit for the Batches submission.",
  },
  {
    id: "explore",
    label: "Aesthetic exploration",
    note: "Bolder POVs across the design space. Pick one to splice into a Base direction, or ship as-is.",
  },
];

export default function DashboardIndex() {
  return (
    <main
      className="min-h-screen px-6 py-16"
      style={{
        background: "#05060A",
        color: "#E6E8EE",
        fontFamily: '"Satoshi", system-ui, sans-serif',
      }}
    >
      <div className="mx-auto max-w-3xl">
        <div
          className="text-[11px] uppercase tracking-[0.32em]"
          style={{ color: "#7C8195", fontFamily: '"JetBrains Mono", monospace' }}
        >
          Preview / Dashboard
        </div>
        <h1
          className="mt-3"
          style={{
            fontFamily: '"Fraunces", serif',
            fontSize: 48,
            letterSpacing: "-0.025em",
            lineHeight: 1,
          }}
        >
          Twenty-three directions for{" "}
          <span style={{ fontStyle: "italic" }}>/dashboard</span>.
        </h1>
        <p className="mt-4 text-sm" style={{ color: "#7C8195", maxWidth: 600 }}>
          Same data, twenty-three aesthetics. v14–v18 lean into Base brand
          language for the Batches submission; v1–v13, v19–v23 are bolder
          aesthetic exploration. Mock data only — no wagmi hooks until you pick.
        </p>

        {GROUPS.map((g) => (
          <section key={g.id} className="mt-12">
            <div className="flex items-baseline gap-3 border-b pb-3" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
              <h2
                style={{
                  fontFamily: '"Fraunces", serif',
                  fontSize: 26,
                  fontStyle: "italic",
                  letterSpacing: "-0.02em",
                }}
              >
                {g.label}
              </h2>
              <span className="ml-auto text-[11px] uppercase tracking-[0.28em]" style={{ color: "#7C8195", fontFamily: '"JetBrains Mono", monospace' }}>
                {VARIANTS.filter((v) => v.group === g.id).length} variants
              </span>
            </div>
            <p className="mt-3 text-[13px]" style={{ color: "#7C8195" }}>
              {g.note}
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {VARIANTS.filter((v) => v.group === g.id).map((v) => (
                <Link
                  key={v.slug}
                  href={`/preview/dashboard/${v.slug}`}
                  className="group block rounded-2xl border p-5 transition-all hover:-translate-y-0.5"
                  style={{
                    borderColor: "rgba(255,255,255,0.08)",
                    background: "rgba(255,255,255,0.025)",
                  }}
                >
                  <div className="flex items-baseline gap-3">
                    <span
                      className="tabular-nums"
                      style={{
                        fontFamily: '"Fraunces", serif',
                        fontSize: 22,
                        color: v.accent,
                        fontStyle: "italic",
                      }}
                    >
                      №{v.n}
                    </span>
                    <h3
                      style={{
                        fontFamily: '"Fraunces", serif',
                        fontSize: 19,
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {v.name}
                    </h3>
                    <span
                      className="ml-auto text-[10px] uppercase tracking-[0.28em]"
                      style={{
                        color: v.accent,
                        fontFamily: '"JetBrains Mono", monospace',
                      }}
                    >
                      →
                    </span>
                  </div>
                  <p className="mt-2 text-[13px] leading-snug" style={{ color: "#C8CCD6" }}>
                    {v.pitch}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <div
          className="mt-14 text-xs"
          style={{
            color: "#7C8195",
            fontFamily: '"JetBrains Mono", monospace',
          }}
        >
          /preview/dashboard/v1 … v23
        </div>
      </div>
    </main>
  );
}
