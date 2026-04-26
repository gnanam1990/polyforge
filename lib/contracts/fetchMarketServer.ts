import { createPublicClient, http, isAddress, formatUnits } from "viem";
import { baseSepolia } from "viem/chains";
import { marketAbi } from "./abis";
import { VIBES, type VibeKey } from "@/lib/vibes";

const VIBE_MAP: VibeKey[] = [
  "cyberpunk",
  "minimal",
  "degen",
  "zen",
  "retro",
  "brutalist",
];

const client = createPublicClient({
  chain: baseSepolia,
  transport: http(process.env.NEXT_PUBLIC_RPC_URL || "https://sepolia.base.org"),
});

export interface ServerMarket {
  address: `0x${string}`;
  question: string;
  description: string;
  deadline: number;
  status: number;
  vibeKey: VibeKey;
  reserveYes: bigint;
  reserveNo: bigint;
  yesPrice: number;
  found: boolean;
}

export async function fetchMarketServer(address: string): Promise<ServerMarket> {
  if (!isAddress(address)) {
    return notFound(address);
  }

  const contract = { address: address as `0x${string}`, abi: marketAbi } as const;

  try {
    const [
      question,
      description,
      deadline,
      status,
      vibeKey,
      reserveYes,
      reserveNo,
      yesPriceRaw,
    ] = await Promise.all([
      client.readContract({ ...contract, functionName: "question" }),
      client.readContract({ ...contract, functionName: "description" }),
      client.readContract({ ...contract, functionName: "deadline" }),
      client.readContract({ ...contract, functionName: "status" }),
      client.readContract({ ...contract, functionName: "vibeKey" }),
      client.readContract({ ...contract, functionName: "reserveYes" }),
      client.readContract({ ...contract, functionName: "reserveNo" }),
      client.readContract({ ...contract, functionName: "getYesPrice" }),
    ]);

    const vKey = VIBE_MAP[Number(vibeKey)] ?? "minimal";

    return {
      address: address as `0x${string}`,
      question: question as string,
      description: description as string,
      deadline: Number(deadline as bigint),
      status: Number(status),
      vibeKey: vKey,
      reserveYes: reserveYes as bigint,
      reserveNo: reserveNo as bigint,
      yesPrice: Number(formatUnits(yesPriceRaw as bigint, 18)),
      found: true,
    };
  } catch {
    return notFound(address);
  }
}

function notFound(address: string): ServerMarket {
  return {
    address: (isAddress(address)
      ? (address as `0x${string}`)
      : "0x0000000000000000000000000000000000000000") as `0x${string}`,
    question: "Market not found",
    description: "This prediction market could not be loaded.",
    deadline: 0,
    status: 0,
    vibeKey: "minimal",
    reserveYes: 0n,
    reserveNo: 0n,
    yesPrice: 0.5,
    found: false,
  };
}

export { VIBES };
