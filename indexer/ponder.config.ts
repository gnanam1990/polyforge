import { createConfig, factory } from "ponder";
import { parseAbiItem } from "viem";

import factoryJson from "../contracts/out/PolyForgeFactory.sol/PolyForgeFactory.json" with { type: "json" };
import marketJson from "../contracts/out/PolyMarket.sol/PolyMarket.json" with { type: "json" };

const factoryAbi = factoryJson.abi;
const marketAbi = marketJson.abi;

const FACTORY_ADDRESS = "0xCa62F55c199347aFDB98A6f0199cC493b1496222" as const;

// Stage 4 factory deploy was 2026-04-24; 29_900_000 is a conservative lower bound.
const START_BLOCK = 29_900_000;

const MARKET_CREATED_EVENT = parseAbiItem(
  "event MarketCreated(address indexed market, address indexed creator, string question, uint256 deadline, uint8 vibeKey)",
);

export default createConfig({
  chains: {
    baseSepolia: {
      id: 84532,
      rpc: process.env.PONDER_RPC_URL_84532 ?? "https://sepolia.base.org",
    },
  },
  contracts: {
    PolyForgeFactory: {
      abi: factoryAbi,
      chain: "baseSepolia",
      address: FACTORY_ADDRESS,
      startBlock: START_BLOCK,
    },
    PolyMarket: {
      abi: marketAbi,
      chain: "baseSepolia",
      address: factory({
        address: FACTORY_ADDRESS,
        event: MARKET_CREATED_EVENT,
        parameter: "market",
      }),
      startBlock: START_BLOCK,
    },
  },
});
