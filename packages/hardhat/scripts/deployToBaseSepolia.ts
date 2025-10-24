import { ethers } from "hardhat";

async function main() {
  console.log("🚀 Deploying LuxuryGuard to Base Sepolia...");
  
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");
  
  if (balance < ethers.parseEther("0.005")) {
    throw new Error("Insufficient balance. Need at least 0.005 ETH for deployment.");
  }
  
  // Deploy Certificate Contract
  console.log("📜 Deploying LuxuryGuardCertificate...");
  const CertificateFactory = await ethers.getContractFactory("LuxuryGuardCertificate");
  const certificateContract = await CertificateFactory.deploy();
  await certificateContract.waitForDeployment();
  
  const certificateAddress = await certificateContract.getAddress();
  console.log("✅ LuxuryGuardCertificate deployed to:", certificateAddress);
  
  // Deploy Dispute Contract
  console.log("⚖️ Deploying LuxuryGuardDispute...");
  const DisputeFactory = await ethers.getContractFactory("LuxuryGuardDispute");
  const disputeContract = await DisputeFactory.deploy(certificateAddress);
  await disputeContract.waitForDeployment();
  
  const disputeAddress = await disputeContract.getAddress();
  console.log("✅ LuxuryGuardDispute deployed to:", disputeAddress);
  
  // Verify deployment
  console.log("🔍 Verifying deployment...");
  const totalCertificates = await certificateContract.totalCertificates();
  console.log("Total certificates:", totalCertificates.toString());
  
  console.log("\n🎉 Deployment Summary:");
  console.log("========================");
  console.log("Network: Base Sepolia");
  console.log("Certificate Contract:", certificateAddress);
  console.log("Dispute Contract:", disputeAddress);
  console.log("Deployer:", deployer.address);
  console.log("Block Explorer: https://sepolia.basescan.org/");
  
  console.log("\n📋 Next Steps:");
  console.log("1. Verify contracts on Basescan:");
  console.log(`   yarn verify --network baseSepolia ${certificateAddress}`);
  console.log(`   yarn verify --network baseSepolia ${disputeAddress} ${certificateAddress}`);
  console.log("2. Update frontend to use these addresses");
  console.log("3. Test the dApp on Base Sepolia testnet");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });