import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  
  console.log("Checking balance for deployer:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  const balanceInEth = ethers.formatEther(balance);
  
  console.log("Balance:", balanceInEth, "ETH");
  
  // Estimate gas needed for deployment (rough estimate)
  const estimatedGasNeeded = ethers.parseEther("0.01"); // 0.01 ETH should be enough
  
  if (balance < estimatedGasNeeded) {
    console.log("❌ Insufficient balance for deployment");
    console.log("Need at least 0.01 ETH for deployment");
    console.log("Get testnet ETH from: https://www.coinbase.com/faucets/base-sepolia-faucet");
  } else {
    console.log("✅ Sufficient balance for deployment");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });