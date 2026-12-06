// Deploys FundChain to the local blockchain and tells the website where it is.
import { ethers } from "ethers";
import fs from "fs";

export async function deploy(rpcUrl) {
  // 1. Read the compiled contract (ABI + bytecode) that `hardhat compile` produced
  const artifact = JSON.parse(fs.readFileSync("artifacts/contracts/FundChain.sol/FundChain.json", "utf8"));

  // 2. Connect to the local blockchain and use its first built-in account to pay for deployment
  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const deployer = await provider.getSigner(0);

  // 3. Send the contract to the blockchain and wait until it is mined
  const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, deployer);
  const contract = await factory.deploy();
  await contract.waitForDeployment();
  const address = await contract.getAddress();

  // 4. Return the details the website needs to find the contract (served as /config.js)
  return {
    address,
    chainId: "0x7a69", // 31337 in hex, Hardhat's local chain id
    chainName: "FundChain Local (Hardhat)",
    rpcUrl,
    explorer: null, // local chain has no Etherscan
    local: true,
  };
}
