import { NextRequest, NextResponse } from "next/server";
import { fetchMarketServer } from "@/lib/contracts/fetchMarketServer";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params;

  try {
    await request.json().catch(() => ({}));

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;

    await fetchMarketServer(address);

    const cacheBuster = Date.now();
    const imageUrl = `${baseUrl}/api/frame/${address}/image?t=${cacheBuster}`;
    const marketUrl = `${baseUrl}/market/${address}`;
    const postUrl = `${baseUrl}/api/frame/${address}/action`;

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta property="fc:frame" content="vNext" />
  <meta property="fc:frame:image" content="${imageUrl}" />
  <meta property="fc:frame:image:aspect_ratio" content="1.91:1" />
  <meta property="fc:frame:post_url" content="${postUrl}" />
  <meta property="fc:frame:button:1" content="Buy YES" />
  <meta property="fc:frame:button:1:action" content="link" />
  <meta property="fc:frame:button:1:target" content="${marketUrl}?side=yes" />
  <meta property="fc:frame:button:2" content="Refresh prices" />
</head>
<body>
  <p>Refreshed at ${new Date().toISOString()}</p>
</body>
</html>`;

    return new NextResponse(html, {
      status: 200,
      headers: { "Content-Type": "text/html" },
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Internal error", detail: String(err) },
      { status: 500 }
    );
  }
}
