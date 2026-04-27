import { ImageResponse } from "next/og";
import { fetchMarketServer } from "@/lib/contracts/fetchMarketServer";
import { VIBES } from "@/lib/vibes";

export const runtime = "edge";
export const dynamic = "force-dynamic";

type Step = "pick-amount" | "approve-prompt" | "approve-success" | "success";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params;
  const url = new URL(request.url);
  const step = url.searchParams.get("step") as Step | null;
  const sideParam = url.searchParams.get("side");
  const amountParam = url.searchParams.get("amount");
  const side: "yes" | "no" | null =
    sideParam === "yes" || sideParam === "no" ? sideParam : null;

  try {
    const market = await fetchMarketServer(address);
    if (!market.found) return fallback("Market not found");

    const vibe = VIBES[market.vibeKey];
    const yesPercent = Math.round(
      Math.max(0, Math.min(1, market.yesPrice)) * 100,
    );
    const noPercent = 100 - yesPercent;

    // Step-specific overlay text. Returns null for the default Screen-1 view.
    const overlay = renderOverlay(step, side, amountParam);

    return new ImageResponse(
      (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            height: "100%",
            backgroundColor: vibe.colors.bg,
            color: vibe.colors.fg,
            padding: 60,
            fontFamily: "system-ui, sans-serif",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                display: "flex",
                width: 44,
                height: 44,
                backgroundColor: vibe.colors.accent,
                borderRadius: vibe.layout.radius,
              }}
            />
            <div
              style={{
                display: "flex",
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: -0.5,
              }}
            >
              PolyForge
            </div>
            <div
              style={{
                display: "flex",
                marginLeft: 12,
                fontSize: 16,
                color: vibe.colors.muted,
                letterSpacing: 2,
              }}
            >
              BASE · {market.vibeKey.toUpperCase()}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 48,
              fontSize: 60,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: -1.5,
              maxWidth: "100%",
            }}
          >
            {truncate(market.question, 140)}
          </div>

          {overlay ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: 40,
                padding: "24px 32px",
                backgroundColor: vibe.colors.accent,
                color: vibe.colors.bg,
                borderRadius: vibe.layout.radius,
                fontSize: 44,
                fontWeight: 800,
                letterSpacing: -0.5,
                alignSelf: "flex-start",
              }}
            >
              {overlay.title}
              {overlay.sub ? (
                <div
                  style={{
                    display: "flex",
                    fontSize: 24,
                    fontWeight: 600,
                    marginTop: 8,
                    opacity: 0.85,
                  }}
                >
                  {overlay.sub}
                </div>
              ) : null}
            </div>
          ) : null}

          <div
            style={{
              display: "flex",
              marginTop: "auto",
              gap: 48,
              alignItems: "flex-end",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 18,
                  color: vibe.colors.muted,
                  letterSpacing: 3,
                }}
              >
                YES
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 96,
                  fontWeight: 800,
                  color: vibe.colors.yes,
                  lineHeight: 1,
                  marginTop: 8,
                }}
              >
                {yesPercent}¢
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 18,
                  color: vibe.colors.muted,
                  letterSpacing: 3,
                }}
              >
                NO
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 96,
                  fontWeight: 800,
                  color: vibe.colors.no,
                  lineHeight: 1,
                  marginTop: 8,
                }}
              >
                {noPercent}¢
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                flex: 1,
              }}
            >
              <div
                style={{
                  display: "flex",
                  padding: "14px 22px",
                  backgroundColor: vibe.colors.accent,
                  color: vibe.colors.bg,
                  fontSize: 22,
                  fontWeight: 700,
                  borderRadius: vibe.layout.radius,
                  letterSpacing: 0.5,
                }}
              >
                Trade now →
              </div>
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630 },
    );
  } catch {
    return fallback("Market not found");
  }
}

function renderOverlay(
  step: Step | null,
  side: "yes" | "no" | null,
  amount: string | null,
): { title: string; sub?: string } | null {
  const sideUpper = side ? side.toUpperCase() : "";
  if (step === "pick-amount" && side) {
    return { title: `Buying ${sideUpper}`, sub: "pick an amount" };
  }
  if (step === "approve-prompt" && side) {
    return {
      title: "Approve $100 USDC",
      sub: `One-time approval before buying ${sideUpper}`,
    };
  }
  if (step === "approve-success" && side) {
    return {
      title: "✓ Approved",
      sub: `Pick an amount to buy ${sideUpper}`,
    };
  }
  if (step === "success" && side && amount) {
    return {
      title: `✓ Bought $${amount} ${sideUpper}`,
      sub: "Open dashboard to view position",
    };
  }
  return null;
}

function truncate(s: string, max: number): string {
  if (!s) return "";
  return s.length <= max ? s : s.slice(0, max - 1).trimEnd() + "…";
}

function fallback(message: string) {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#050510",
          color: "#E6F9F1",
          justifyContent: "center",
          alignItems: "center",
          fontSize: 60,
          fontWeight: 700,
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {message}
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
