// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

// Usage (Sepolia dry-run):
//   forge script script/SeedMarkets.s.sol:SeedMarkets \
//     --rpc-url $BASE_SEPOLIA_RPC_URL -vvv
//
// Usage (Sepolia broadcast):
//   forge script script/SeedMarkets.s.sol:SeedMarkets \
//     --rpc-url $BASE_SEPOLIA_RPC_URL --broadcast -vvvv
//
// Seeds three test markets on the deployed factory. initialLiquidity is 0
// for all three — Sepolia USDC faucet was dry when seeding. Once
// `addLiquidity` is implemented (see NOTES.md pre-mainnet TODOs), seed
// liquidity before enabling the trading UI.

import {Script, console2} from "forge-std/Script.sol";
import {PolyForgeFactory} from "../src/PolyForgeFactory.sol";

contract SeedMarkets is Script {
    address internal constant FACTORY_SEPOLIA = 0xCa62F55c199347aFDB98A6f0199cC493b1496222;

    struct Spec {
        string question;
        string description;
        uint256 deadline;
        uint8 vibeKey;
    }

    function run() external {
        uint256 pk = vm.envUint("PRIVATE_KEY");

        require(block.chainid == 84532, "SeedMarkets is Sepolia-only");

        PolyForgeFactory factory = PolyForgeFactory(FACTORY_SEPOLIA);

        Spec[3] memory specs = [
            Spec({
                question: "Will Base reach 100M daily transactions by July 2026?",
                description: "Resolves YES if any single day between now and July 31, 2026 records >100M transactions on Base mainnet.",
                deadline: block.timestamp + 90 days,
                vibeKey: 1 // minimal
            }),
            Spec({
                question: "Will ETH close above $5,000 on June 1, 2026?",
                description: "Resolves YES if ETH/USD close on Coinbase on June 1, 2026 23:59 UTC >= $5,000.",
                deadline: block.timestamp + 60 days,
                vibeKey: 0 // cyberpunk
            }),
            Spec({
                question: "Will at least one Base dApp hit 1M MAU this year?",
                description: "Resolves YES if any Base-deployed dApp self-reports or verifiably hits 1,000,000+ monthly active users in any 2026 month.",
                deadline: block.timestamp + 180 days,
                vibeKey: 3 // zen
            })
        ];

        console2.log("=== Seeding Test Markets ===");
        console2.log("Factory:", address(factory));
        console2.log("Deployer:", vm.addr(pk));

        for (uint256 i; i < specs.length; ++i) {
            Spec memory s = specs[i];
            vm.startBroadcast(pk);
            address m = factory.createMarket(s.question, s.description, s.deadline, s.vibeKey, 0);
            vm.stopBroadcast();

            console2.log("");
            console2.log("Market", i + 1);
            console2.log("  vibeKey:  ", s.vibeKey);
            console2.log("  deadline: ", s.deadline);
            console2.log("  question: ", s.question);
            console2.log("  address:  ", m);
        }
    }
}
