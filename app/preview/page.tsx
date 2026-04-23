import { VibeProvider } from "@/components/VibeProvider";
import { MarketCard } from "@/components/MarketCard";
import { VIBE_LIST } from "@/lib/vibes";

const SAMPLE = {
  question: "Will ETH close above $6,000 by July 1, 2026?",
  yesPrice: 42,
  volume: 124832,
  traders: 287,
  deadline: "Jul 1",
};

export default function PreviewPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#0A0A0A",
        padding: "48px 24px",
        color: "#EDEDED",
        fontFamily: '"Satoshi", system-ui, sans-serif',
      }}
    >
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <header style={{ marginBottom: 40 }}>
          <h1
            style={{
              fontFamily: '"Fraunces", Georgia, serif',
              fontSize: 40,
              margin: 0,
              fontWeight: 500,
              letterSpacing: "-0.02em",
            }}
          >
            Vibe Preview
          </h1>
          <p style={{ color: "#8A8A8A", margin: "8px 0 0", fontSize: 14 }}>
            Same market, six visual languages. Each card should read as a
            distinct product, not a reskin.
          </p>
        </header>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 24,
          }}
        >
          {VIBE_LIST.map((vibe) => (
            <section key={vibe.key} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  color: "#8A8A8A",
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                }}
              >
                <span style={{ color: "#EDEDED" }}>{vibe.name}</span>
                <span>{vibe.key}</span>
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 13,
                  color: "#A0A0A0",
                  fontStyle: "italic",
                }}
              >
                {vibe.tagline}
              </p>
              <VibeProvider vibe={vibe}>
                <MarketCard
                  vibe={vibe}
                  question={SAMPLE.question}
                  yesPrice={SAMPLE.yesPrice}
                  volume={SAMPLE.volume}
                  traders={SAMPLE.traders}
                  deadline={SAMPLE.deadline}
                />
              </VibeProvider>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
