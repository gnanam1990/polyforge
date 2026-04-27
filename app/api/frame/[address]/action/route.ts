import { NextRequest, NextResponse } from "next/server";
import {
  createPublicClient,
  http,
  erc20Abi,
  parseUnits,
  isAddress,
} from "viem";
import { baseSepolia } from "viem/chains";
import { ADDRESSES, DEFAULT_CHAIN_ID } from "@/lib/contracts/addresses";
import { buildFrameHtml, type FrameButton } from "@/lib/frame/buildFrame";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const APPROVE_AMOUNT_USDC = 100; // single approval covers many trades

type Step =
  | "refresh"
  | "pick-amount"
  | "approve-prompt"
  | "approve-success"
  | "tx-success";

interface FramePostBody {
  untrustedData?: {
    buttonIndex?: number;
    transactionId?: string;
    address?: string;
  };
}

function htmlResponse(body: string) {
  return new NextResponse(body, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

function imageUrl(
  baseUrl: string,
  address: string,
  params: Record<string, string>,
) {
  const qs = new URLSearchParams({ ...params, t: String(Date.now()) });
  return `${baseUrl}/api/frame/${address}/image?${qs.toString()}`;
}

export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ address: string }> },
) {
  const { address } = await ctx.params;
  if (!isAddress(address)) {
    return NextResponse.json({ error: "bad address" }, { status: 400 });
  }

  const url = new URL(request.url);
  const explicitStep = url.searchParams.get("step") as Step | null;
  const sideParam = url.searchParams.get("side");
  const amountParam = url.searchParams.get("amount");

  const body = (await request.json().catch(() => ({}))) as FramePostBody;
  const buttonIndex = body.untrustedData?.buttonIndex;
  const userAddress = body.untrustedData?.address;
  const txHash = body.untrustedData?.transactionId;

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
  const actionPath = `${baseUrl}/api/frame/${address}/action`;
  const txPath = `${baseUrl}/api/frame/${address}/tx`;

  // Resolve effective step:
  //  - explicit ?step= takes precedence (re-renders, post-tx callbacks)
  //  - otherwise dispatch on Screen-1 buttonIndex (1=Buy YES, 2=Buy NO, 3=Refresh)
  let step: Step = "refresh";
  let side: "yes" | "no" | null = sideParam === "yes" || sideParam === "no" ? sideParam : null;

  if (explicitStep) {
    step = explicitStep;
  } else if (buttonIndex === 1) {
    step = "pick-amount";
    side = "yes";
  } else if (buttonIndex === 2) {
    step = "pick-amount";
    side = "no";
  } else {
    step = "refresh";
  }

  try {
    if (step === "refresh") {
      return htmlResponse(renderScreen1(baseUrl, address, actionPath));
    }

    if (step === "tx-success") {
      if (!side || !amountParam) {
        return htmlResponse(renderScreen1(baseUrl, address, actionPath));
      }
      return htmlResponse(
        renderScreen4(baseUrl, address, actionPath, side, amountParam, txHash),
      );
    }

    if (step === "approve-success") {
      // Don't re-check allowance here — node may not have propagated yet.
      // Show amount picker trustingly; if buy fails, Warpcast surfaces error.
      if (!side) {
        return htmlResponse(renderScreen1(baseUrl, address, actionPath));
      }
      return htmlResponse(
        renderAmountPicker(baseUrl, address, actionPath, txPath, side, true),
      );
    }

    if (step === "pick-amount") {
      if (!side) {
        return htmlResponse(renderScreen1(baseUrl, address, actionPath));
      }
      // Allowance check decides between approve prompt and amount picker.
      // userAddress comes from button-1 post on Screen 1 — Warpcast includes
      // it on tx-button POSTs; for plain post buttons it's not guaranteed,
      // so be defensive: if missing, show amount picker (the buy will fail
      // gracefully if not approved).
      let needsApproval = false;
      if (userAddress && isAddress(userAddress)) {
        try {
          const cfg = ADDRESSES[DEFAULT_CHAIN_ID];
          const client = createPublicClient({
            chain: baseSepolia,
            transport: http(
              process.env.NEXT_PUBLIC_RPC_URL || "https://sepolia.base.org",
            ),
          });
          const allowance = (await client.readContract({
            address: cfg.collateral as `0x${string}`,
            abi: erc20Abi,
            functionName: "allowance",
            args: [
              userAddress as `0x${string}`,
              address as `0x${string}`,
            ],
          })) as bigint;
          needsApproval = allowance < parseUnits(String(APPROVE_AMOUNT_USDC), 6);
        } catch {
          needsApproval = false;
        }
      }
      if (needsApproval) {
        return htmlResponse(
          renderApprovePrompt(baseUrl, address, actionPath, txPath, side),
        );
      }
      return htmlResponse(
        renderAmountPicker(baseUrl, address, actionPath, txPath, side, false),
      );
    }

    // Unknown step — fall through to Screen 1.
    return htmlResponse(renderScreen1(baseUrl, address, actionPath));
  } catch (err) {
    return NextResponse.json(
      { error: "frame action failed", detail: String(err) },
      { status: 500 },
    );
  }
}

// Screen 1: vibe image with current prices + Buy YES / Buy NO / Refresh
function renderScreen1(baseUrl: string, address: string, actionPath: string) {
  const buttons: FrameButton[] = [
    { label: "Buy YES", action: "post" },
    { label: "Buy NO", action: "post" },
    { label: "Refresh", action: "post" },
  ];
  return buildFrameHtml({
    imageUrl: imageUrl(baseUrl, address, {}),
    postUrl: actionPath,
    buttons,
  });
}

// Screen 2: "Approve 100 USDC to trade" with single tx button + cancel
function renderApprovePrompt(
  baseUrl: string,
  address: string,
  actionPath: string,
  txPath: string,
  side: "yes" | "no",
) {
  const buttons: FrameButton[] = [
    {
      label: "Approve 100 USDC",
      action: "tx",
      target: `${txPath}?step=approve&side=${side}`,
      postUrl: `${actionPath}?step=approve-success&side=${side}`,
    },
    { label: "Cancel", action: "post", postUrl: `${actionPath}?step=refresh` },
  ];
  return buildFrameHtml({
    imageUrl: imageUrl(baseUrl, address, {
      step: "approve-prompt",
      side,
    }),
    postUrl: actionPath,
    buttons,
  });
}

// Screen 3 / 2.5: amount picker with $1 / $5 / $10 / $25 tx buttons
function renderAmountPicker(
  baseUrl: string,
  address: string,
  actionPath: string,
  txPath: string,
  side: "yes" | "no",
  postApprove: boolean,
) {
  const amounts = ["1", "5", "10", "25"];
  const buttons: FrameButton[] = amounts.map((amount) => ({
    label: `$${amount}`,
    action: "tx" as const,
    target: `${txPath}?side=${side}&amount=${amount}`,
    postUrl: `${actionPath}?step=tx-success&side=${side}&amount=${amount}`,
  }));
  return buildFrameHtml({
    imageUrl: imageUrl(baseUrl, address, {
      step: postApprove ? "approve-success" : "pick-amount",
      side,
    }),
    postUrl: actionPath,
    buttons,
  });
}

// Screen 4: success — "✓ Bought $X SIDE" + dashboard link + Buy more
function renderScreen4(
  baseUrl: string,
  address: string,
  actionPath: string,
  side: "yes" | "no",
  amount: string,
  txHash: string | undefined,
) {
  const buttons: FrameButton[] = [
    {
      label: "Open dashboard",
      action: "link",
      target: `${baseUrl}/dashboard`,
    },
    {
      label: "Buy more",
      action: "post",
      postUrl: `${actionPath}?step=refresh`,
    },
  ];
  return buildFrameHtml({
    imageUrl: imageUrl(baseUrl, address, {
      step: "success",
      side,
      amount,
      ...(txHash ? { tx: txHash } : {}),
    }),
    postUrl: actionPath,
    buttons,
  });
}

