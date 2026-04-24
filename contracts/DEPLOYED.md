# PolyForge Deployments

## Base Sepolia (84532)

Deployed: 2026-04-24T02:39:45Z
Deployer: `0xDe51D465f34d58bc7E682dab0416b40A02f853ca`

### Contracts
- **PolyForgeFactory**: [0xCa62F55c199347aFDB98A6f0199cC493b1496222](https://sepolia.basescan.org/address/0xCa62F55c199347aFDB98A6f0199cC493b1496222#code)
- **MockOracle**: [0xE7E54aCE5d39ddD0589C15CE0bA5b28b67D9505C](https://sepolia.basescan.org/address/0xE7E54aCE5d39ddD0589C15CE0bA5b28b67D9505C#code)
- **Collateral (USDC)**: [0x036CbD53842c5426634e7929541eC2318f3dCF7e](https://sepolia.basescan.org/address/0x036CbD53842c5426634e7929541eC2318f3dCF7e#code) (canonical Base Sepolia USDC)

### Deploy transactions
- Oracle: [0x6c1e97ad6efd0e1c78a96efb6ee50ea1973e78e2279cd6e64b450168ef78080f](https://sepolia.basescan.org/tx/0x6c1e97ad6efd0e1c78a96efb6ee50ea1973e78e2279cd6e64b450168ef78080f)
- Factory: [0x32297812869d680c1ec1f9e2a49b3b3803f9b5255d9b86d523f031d66e88e968](https://sepolia.basescan.org/tx/0x32297812869d680c1ec1f9e2a49b3b3803f9b5255d9b86d523f031d66e88e968)

### Configuration
- Protocol Treasury: `0xDe51D465f34d58bc7E682dab0416b40A02f853ca` (= deployer for testnet)
- Fees: 2% LP / 1% creator / 0.5% protocol

### Test Markets

All three seeded with `initialLiquidity = 0` (Sepolia USDC faucet was dry
at seed time). Trading is therefore unavailable until `addLiquidity()` is
implemented — see NOTES.md pre-mainnet TODOs.

| # | Vibe | Question | Address |
|---|---|---|---|
| 1 | minimal (1) | Will Base reach 100M daily transactions by July 2026? | [0x441Fa6904302bCE24852DE6e9d2c120148d05C80](https://sepolia.basescan.org/address/0x441Fa6904302bCE24852DE6e9d2c120148d05C80#code) |
| 2 | cyberpunk (0) | Will ETH close above $5,000 on June 1, 2026? | [0xE18c523Cb576aeC46eBA3A5447e11F6957D0d51F](https://sepolia.basescan.org/address/0xE18c523Cb576aeC46eBA3A5447e11F6957D0d51F#code) |
| 3 | zen (3) | Will at least one Base dApp hit 1M MAU this year? | [0xA77e28843F1cD96b4F4223af82a6dC16304920C2](https://sepolia.basescan.org/address/0xA77e28843F1cD96b4F4223af82a6dC16304920C2#code) |

Seed transactions:
- [0x205116785c0041d7a7b4d574a458657263252dbc847baa08ff9944f41c5ee77a](https://sepolia.basescan.org/tx/0x205116785c0041d7a7b4d574a458657263252dbc847baa08ff9944f41c5ee77a)
- [0x8545b42b56b979ea09714c72d519e19e1ae04c8d8d3a88fdc2b20a2c12c72bd5](https://sepolia.basescan.org/tx/0x8545b42b56b979ea09714c72d519e19e1ae04c8d8d3a88fdc2b20a2c12c72bd5)
- [0xee487e497c86161b1a299b6c498592d61f9a12d9d9eb3b1104677f7de4e81ace](https://sepolia.basescan.org/tx/0xee487e497c86161b1a299b6c498592d61f9a12d9d9eb3b1104677f7de4e81ace)

## Base Mainnet (8453)
Not yet deployed.
