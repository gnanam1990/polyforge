export const ADDRESSES = {
  // Base mainnet (8453)
  8453: {
    factory: "0x0000000000000000000000000000000000000000", // not yet deployed
    collateral: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    oracle: "0x0000000000000000000000000000000000000000",
  },
  // Base Sepolia (84532)
  84532: {
    factory: "0xCa62F55c199347aFDB98A6f0199cC493b1496222",
    collateral: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
    oracle: "0xE7E54aCE5d39ddD0589C15CE0bA5b28b67D9505C",
  },
} as const;

export const DEFAULT_CHAIN_ID = 84532 as const;

export type SupportedChainId = keyof typeof ADDRESSES;
