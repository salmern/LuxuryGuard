import { ethers } from "hardhat";

async function main() {
  console.log("🔄 Transfer ETH for Deployment");
  console.log("================================");
  
  const deployerAddress = "0xba0C2249477eaA71F0853123DaeBF6d47b3f84e2";
  const phantomAddress = "0xba0C2249477eaA71F0853123DaeBF6d47b3f84e2";
  
  console.log("Generated Deployer Address:", deployerAddress);
  console.log("Your Phantom Address:", phantomAddress);
  
  // Check balances
  const deployerBalance = await ethers.provider.getBalance(deployerAddress);
  const phantomBalance = await ethers.provider.getBalance(phantomAddress);
  
  console.log("\n💰 Current Balances:");
  console.log("Deployer:", ethers.formatEther(deployerBalance), "ETH");
  console.log("Phantom:", ethers.formatEther(phantomBalance), "ETH");
  
  const requiredAmount = ethers.parseEther("0.01");
  
  if (deployerBalance >= requiredAmount) {
    console.log("\n✅ Deployer has sufficient balance for deployment!");
    console.log("You can proceed with deployment:");
    console.log("yarn deploy --network baseSepolia");
  } else {
    console.log("\n❌ Deployer needs more ETH for deployment");
    console.log("Required:", ethers.formatEther(requiredAmount), "ETH");
    console.log("Current:", ethers.formatEther(deployerBalance), "ETH");
    console.log("Needed:", ethers.formatEther(requiredAmount - deployerBalance), "ETH");
    
    console.log("\n📝 To transfer ETH from Phantom to Deployer:");
    console.log("1. Open Phantom wallet");
    console.log("2. Send", ethers.formatEther(requiredAmount), "ETH");
    console.log("3. To address:", deployerAddress);
    console.log("4. Confirm on Base Sepolia network");
    console.log("5. Wait for confirmation");
    console.log("6. Run this script again to verify");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Error:", error);
    process.exit(1);
  });