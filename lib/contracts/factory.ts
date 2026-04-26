import { createPublicClient, http } from "viem";
import { base, baseSepolia } from "viem/chains";
import { ADDRESSES, type SupportedChainId } from "./addresses";
import { factoryAbi, marketAbi } from "./abis";
import type { VibeKey } from "@/lib/vibes";

export const VIBE_KEY_TO_INDEX: Record<VibeKey, number> = {
  cyberpunk: 0,
  minimal: 1,
  degen: 2,
  zen: 3,
  retro: 4,
  brutalist: 5,
};

const clients = {
  8453: createPublicClient({
    chain: base,
    transport: http(process.env.NEXT_PUBLIC_RPC_URL_MAINNET || "https://mainnet.base.org"),
  }),
  84532: createPublicClient({
    chain: baseSepolia,
    transport: http(process.env.NEXT_PUBLIC_RPC_URL || "https://sepolia.base.org"),
  }),
} as const;

export async function readMarketCount(
  chainId: SupportedChainId,
): Promise<bigint> {
  return clients[chainId].readContract({
    address: ADDRESSES[chainId].factory as `0x${string}`,
    abi: factoryAbi,
    functionName: "marketCount",
  });
}

export async function readMarketAt(
  chainId: SupportedChainId,
  index: bigint,
): Promise<`0x${string}`> {
  return clients[chainId].readContract({
    address: ADDRESSES[chainId].factory as `0x${string}`,
    abi: factoryAbi,
    functionName: "allMarkets",
    args: [index],
  });
}

export async function readMarketQuestion(
  chainId: SupportedChainId,
  market: `0x${string}`,
): Promise<string> {
  return clients[chainId].readContract({
    address: market,
    abi: marketAbi,
    functionName: "question",
  });
}

export async function readAllMarkets(
  chainId: SupportedChainId,
): Promise<{ address: `0x${string}`; question: string }[]> {
  const count = await readMarketCount(chainId);
  const results: { address: `0x${string}`; question: string }[] = [];
  for (let i = 0n; i < count; i++) {
    const address = await readMarketAt(chainId, i);
    const question = await readMarketQuestion(chainId, address);
    results.push({ address, question });
  }
  return results;
}
