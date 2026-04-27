import { NextRequest, NextResponse } from "next/server";
import { encodeFunctionData, erc20Abi, isAddress, parseUnits } from "viem";
import { ADDRESSES, DEFAULT_CHAIN_ID } from "@/lib/contracts/addresses";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const APPROVE_AMOUNT_USDC = 100;
const ALLOWED_AMOUNTS = new Set(["1", "5", "10", "25"]);

const buyAbi = [
  {
    type: "function",
    name: "buy",
    stateMutability: "nonpayable",
    inputs: [
      { name: "yesSide", type: "bool" },
      { name: "collateralIn", type: "uint256" },
      { name: "minSharesOut", type: "uint256" },
    ],
    outputs: [{ name: "sharesOut", type: "uint256" }],
  },
] as const;

const approveAbi = [
  {
    type: "function",
    name: "approve",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "value", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
] as const;

interface FrameTxBody {
  untrustedData?: { address?: string };
}

// Frame v1 transaction response shape:
//   https://docs.farcaster.xyz/reference/frames/spec#transactions
// chainId is CAIP-2: `eip155:<chainId>`. method is always eth_sendTransaction
// for v1. abi is the JSON ABI of the SINGLE function being called (not the
// full contract). data is 0x-prefixed encoded calldata.
export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ address: string }> },
) {
  const { address: marketAddress } = await ctx.params;
  if (!isAddress(marketAddress)) {
    return NextResponse.json({ error: "bad market address" }, { status: 400 });
  }

  const url = new URL(request.url);
  const step = url.searchParams.get("step"); // "approve" or absent (=> buy)
  const side = url.searchParams.get("side");
  const amount = url.searchParams.get("amount");

  const body = (await request.json().catch(() => ({}))) as FrameTxBody;
  const userAddress = body.untrustedData?.address;
  if (!userAddress || !isAddress(userAddress)) {
    return NextResponse.json(
      { error: "missing connected wallet on untrustedData.address" },
      { status: 400 },
    );
  }

  const cfg = ADDRESSES[DEFAULT_CHAIN_ID];
  const usdc = cfg.collateral as `0x${string}`;
  const chainCaip = `eip155:${DEFAULT_CHAIN_ID}`;

  if (step === "approve") {
    const value = parseUnits(String(APPROVE_AMOUNT_USDC), 6);
    const data = encodeFunctionData({
      abi: approveAbi,
      functionName: "approve",
      args: [marketAddress as `0x${string}`, value],
    });
    return NextResponse.json({
      chainId: chainCaip,
      method: "eth_sendTransaction",
      params: {
        abi: erc20Abi.filter(
          (item) => item.type === "function" && item.name === "approve",
        ),
        to: usdc,
        data,
        value: "0",
      },
    });
  }

  // Default path: buy(yesSide, collateralIn, minSharesOut)
  if (side !== "yes" && side !== "no") {
    return NextResponse.json({ error: "side must be yes|no" }, { status: 400 });
  }
  if (!amount || !ALLOWED_AMOUNTS.has(amount)) {
    return NextResponse.json(
      { error: "amount must be 1|5|10|25" },
      { status: 400 },
    );
  }

  const collateralIn = parseUnits(amount, 6);
  const data = encodeFunctionData({
    abi: buyAbi,
    functionName: "buy",
    args: [side === "yes", collateralIn, 0n],
  });

  return NextResponse.json({
    chainId: chainCaip,
    method: "eth_sendTransaction",
    params: {
      abi: buyAbi,
      to: marketAddress as `0x${string}`,
      data,
      value: "0",
    },
  });
}
