// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

// Usage (Sepolia):
//   forge script script/Deploy.s.sol:Deploy \
//     --rpc-url $BASE_SEPOLIA_RPC_URL \
//     --broadcast \
//     --verify \
//     --etherscan-api-key $BASESCAN_API_KEY \
//     -vvvv
//
// Dry-run (no broadcast):
//   forge script script/Deploy.s.sol:Deploy \
//     --rpc-url $BASE_SEPOLIA_RPC_URL \
//     -vvv
//
// Required env vars: PRIVATE_KEY, PROTOCOL_TREASURY, BASE_SEPOLIA_RPC_URL.
// Deployment addresses are written to deployments/<chainId>.json.

import {Script, console2} from "forge-std/Script.sol";
import {PolyForgeFactory} from "../src/PolyForgeFactory.sol";
import {MockOracle} from "../src/mocks/MockOracle.sol";

contract Deploy is Script {
    uint256 internal constant BASE_MAINNET = 8453;
    uint256 internal constant BASE_SEPOLIA = 84532;

    address internal constant USDC_MAINNET = 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913;
    address internal constant USDC_SEPOLIA = 0x036CbD53842c5426634e7929541eC2318f3dCF7e;

    function run() external {
        uint256 chainId = block.chainid;
        uint256 pk = vm.envUint("PRIVATE_KEY");
        address treasury = vm.envAddress("PROTOCOL_TREASURY");
        address deployer = vm.addr(pk);

        string memory chainName;
        address usdc;

        if (chainId == BASE_SEPOLIA) {
            chainName = "Base Sepolia";
            usdc = USDC_SEPOLIA;
        } else if (chainId == BASE_MAINNET) {
            revert("Mainnet deploy not enabled in this script - use DeployMainnet.s.sol when ready");
        } else {
            revert("Unsupported chain - expected Base Sepolia (84532)");
        }

        console2.log("=== PolyForge Deployment ===");
        console2.log("Chain:       ", chainName);
        console2.log("Chain ID:    ", chainId);
        console2.log("Deployer:    ", deployer);
        console2.log("Treasury:    ", treasury);
        console2.log("USDC:        ", usdc);

        vm.startBroadcast(pk);

        MockOracle oracle = new MockOracle();
        PolyForgeFactory factory = new PolyForgeFactory(usdc, address(oracle), treasury);

        vm.stopBroadcast();

        console2.log("Oracle:      ", address(oracle));
        console2.log("Factory:     ", address(factory));

        _writeDeployment(chainId, chainName, deployer, treasury, usdc, address(oracle), address(factory));
    }

    function _writeDeployment(
        uint256 chainId,
        string memory chainName,
        address deployer,
        address treasury,
        address usdc,
        address oracle,
        address factory
    ) internal {
        string memory json = string.concat(
            "{\n",
            '  "chainId": ', vm.toString(chainId), ",\n",
            '  "chainName": "', chainName, '",\n',
            '  "deployer": "', vm.toString(deployer), '",\n',
            '  "treasury": "', vm.toString(treasury), '",\n',
            '  "usdc": "', vm.toString(usdc), '",\n',
            '  "oracle": "', vm.toString(oracle), '",\n',
            '  "factory": "', vm.toString(factory), '"\n',
            "}\n"
        );
        string memory path = string.concat("deployments/", vm.toString(chainId), ".json");
        vm.writeFile(path, json);
        console2.log("Wrote:       ", path);
    }
}
