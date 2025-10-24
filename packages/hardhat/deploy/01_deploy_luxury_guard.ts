import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

/**
 * Deploys LuxuryGuard contracts
 *
 * @param hre HardhatRuntimeEnvironment object.
 */
const deployLuxuryGuard: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  console.log("Deploying LuxuryGuard contracts with deployer:", deployer);

  // Deploy the main certificate contract
  const certificateDeployment = await deploy("LuxuryGuardCertificate", {
    from: deployer,
    args: [], // No constructor arguments needed
    log: true,
    autoMine: true,
  });

  // Deploy the dispute contract
  await deploy("LuxuryGuardDispute", {
    from: deployer,
    args: [certificateDeployment.address], // Pass certificate contract address
    log: true,
    autoMine: true,
  });

  // Get the deployed contracts
  const certificateContract = await hre.ethers.getContract<Contract>("LuxuryGuardCertificate", deployer);
  const disputeContract = await hre.ethers.getContract<Contract>("LuxuryGuardDispute", deployer);

  console.log("📜 LuxuryGuardCertificate deployed to:", certificateContract.target);
  console.log("⚖️  LuxuryGuardDispute deployed to:", disputeContract.target);

  // Get initial state
  const totalCertificates = await certificateContract.totalCertificates();
  console.log("📊 Total certificates:", totalCertificates.toString());

  console.log("✅ LuxuryGuard deployment complete!");
  console.log("🔗 Certificate Contract:", certificateContract.target);
  console.log("🔗 Dispute Contract:", disputeContract.target);
};

export default deployLuxuryGuard;

deployLuxuryGuard.tags = ["LuxuryGuard"];