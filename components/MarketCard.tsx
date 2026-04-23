import type { CSSProperties } from "react";
import type { Vibe } from "@/lib/vibes";
import { formatUSD } from "@/lib/utils";

interface MarketCardProps {
  vibe: Vibe;
  question: string;
  yesPrice: number;
  volume: number;
  traders: number;
  deadline: string;
}

export function MarketCard({
  vibe,
  question,
  yesPrice,
  volume,
  traders,
  deadline,
}: MarketCardProps) {
  const noPrice = 100 - yesPrice;
  const { key } = vibe;

  const cardStyle: CSSProperties = {
    background: "var(--bg-elev)",
    color: "var(--fg)",
    fontFamily: "var(--font-body)",
    border: "var(--border-width) solid var(--border)",
    borderRadius: "var(--radius)",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    boxShadow:
      key === "cyberpunk"
        ? "0 0 0 1px var(--accent), 0 0 24px -8px var(--accent)"
        : key === "brutalist"
        ? "6px 6px 0 0 var(--fg)"
        : key === "degen"
        ? "0 8px 32px -8px rgba(255, 215, 0, 0.25)"
        : key === "zen"
        ? "0 2px 12px -4px rgba(0,0,0,0.06)"
        : "none",
    transition: "transform var(--duration) var(--easing)",
  };

  const topStrip: CSSProperties =
    key === "minimal"
      ? { height: 1, background: "var(--border)" }
      : key === "retro"
      ? {
          height: 10,
          background:
            "repeating-linear-gradient(90deg, var(--accent) 0 8px, var(--no) 8px 16px)",
        }
      : key === "degen"
      ? {
          height: 4,
          background:
            "linear-gradient(90deg, var(--no), var(--accent), var(--no))",
        }
      : key === "zen"
      ? {
          height: 3,
          background:
            "linear-gradient(90deg, transparent, var(--accent), transparent)",
        }
      : key === "brutalist"
      ? { height: 6, background: "var(--fg)" }
      : { height: 3, background: "var(--accent)" };

  const pad = "var(--pad)";

  const pillStyle: CSSProperties = {
    padding: "4px 10px",
    background:
      key === "brutalist"
        ? "var(--fg)"
        : key === "minimal"
        ? "transparent"
        : "color-mix(in srgb, var(--accent) 15%, transparent)",
    color:
      key === "brutalist"
        ? "var(--bg)"
        : key === "minimal"
        ? "var(--muted)"
        : "var(--accent)",
    border:
      key === "minimal"
        ? "1px solid var(--border)"
        : key === "retro"
        ? "2px solid var(--accent)"
        : "none",
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    letterSpacing: key === "cyberpunk" ? "0.12em" : "0.04em",
    textTransform: "uppercase",
    borderRadius:
      key === "brutalist" || key === "retro"
        ? 0
        : "calc(var(--radius) / 2)",
    fontWeight: 600,
  };

  const pillLabel =
    key === "cyberpunk"
      ? `[${vibe.name}]`
      : key === "retro"
      ? `▸ ${vibe.name}`
      : vibe.name;

  const questionStyle: CSSProperties = {
    margin: 0,
    padding: `0 ${pad} ${pad}`,
    fontFamily: "var(--font-display)",
    fontSize: key === "retro" ? 30 : key === "zen" ? 22 : 20,
    lineHeight: key === "retro" ? 1.1 : 1.25,
    fontWeight: key === "brutalist" ? 700 : 500,
    fontStyle: key === "degen" ? "italic" : "normal",
    textTransform:
      key === "cyberpunk" || key === "brutalist" ? "uppercase" : "none",
    letterSpacing: key === "brutalist" ? "-0.01em" : "normal",
    color: "var(--fg)",
  };

  const priceLabelStyle = (color: string): CSSProperties => ({
    fontFamily: "var(--font-mono)",
    fontSize: 13,
    fontWeight: 600,
    color,
    fontVariantNumeric: "tabular-nums",
  });

  const footerStyle: CSSProperties = {
    marginTop: "auto",
    padding: pad,
    borderTop: "1px solid var(--border)",
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--muted)",
    display: "flex",
    justifyContent: "space-between",
    gap: 8,
    fontVariantNumeric: "tabular-nums",
    letterSpacing: "0.04em",
    textTransform: key === "cyberpunk" ? "uppercase" : "none",
  };

  return (
    <article style={cardStyle}>
      <div style={topStrip} />

      <header
        style={{
          padding: pad,
          paddingBottom: "calc(var(--pad) * 0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <span style={pillStyle}>{pillLabel}</span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "var(--muted)",
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: key === "retro" || key === "brutalist" ? 0 : "50%",
              background: "var(--yes)",
              boxShadow:
                key === "cyberpunk" || key === "retro"
                  ? "0 0 8px var(--yes)"
                  : "none",
            }}
          />
          Live
        </span>
      </header>

      <h3 style={questionStyle}>{question}</h3>

      <div style={{ padding: `0 ${pad} ${pad}` }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <span style={priceLabelStyle("var(--yes)")}>
            {key === "brutalist" ? "YES" : "Yes"} {yesPrice}¢
          </span>
          <span style={priceLabelStyle("var(--no)")}>
            {key === "brutalist" ? "NO" : "No"} {noPrice}¢
          </span>
        </div>
        <div
          style={{
            display: "flex",
            height: key === "retro" ? 14 : key === "brutalist" ? 12 : 8,
            gap: key === "retro" || key === "brutalist" ? 3 : 0,
            border:
              key === "brutalist" ? "2px solid var(--fg)" : "none",
            borderRadius: key === "retro" || key === "brutalist" ? 0 : 999,
            overflow: "hidden",
          }}
        >
          <div style={{ flex: yesPrice, background: "var(--yes)" }} />
          <div style={{ flex: noPrice, background: "var(--no)" }} />
        </div>
      </div>

      <div style={footerStyle}>
        <span>Vol {formatUSD(volume)}</span>
        <span>{traders} traders</span>
        <span>{deadline}</span>
      </div>
    </article>
  );
}
