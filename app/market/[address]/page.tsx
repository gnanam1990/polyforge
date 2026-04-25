import type { Metadata } from "next";
import { MarketPageClient } from "./MarketPageClient";
import { fetchMarketServer } from "@/lib/contracts/fetchMarketServer";

type Props = { params: Promise<{ address: string }> };

function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { address } = await params;
  const market = await fetchMarketServer(address);

  const baseUrl = getBaseUrl();
  const imageUrl = `${baseUrl}/api/frame/${address}/image`;
  const marketUrl = `${baseUrl}/market/${address}`;

  return {
    title: `${market.question} | PolyForge`,
    description: market.description || "Prediction market on Base",
    openGraph: {
      title: market.question,
      description: market.description,
      images: [{ url: imageUrl, width: 1200, height: 630 }],
    },
    other: {
      "fc:frame": "vNext",
      "fc:frame:image": imageUrl,
      "fc:frame:image:aspect_ratio": "1.91:1",
      "fc:frame:post_url": `${baseUrl}/api/frame/${address}/action`,
      "fc:frame:button:1": "Buy YES",
      "fc:frame:button:1:action": "link",
      "fc:frame:button:1:target": `${marketUrl}?side=yes`,
      "fc:frame:button:2": "Refresh prices",
    },
  };
}

export default async function MarketPage({ params }: Props) {
  const { address } = await params;
  return <MarketPageClient address={address} />;
}
