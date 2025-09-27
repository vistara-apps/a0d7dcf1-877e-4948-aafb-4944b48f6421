import { ethers } from "hardhat";

async function main() {
  console.log("Deploying FairDraw Protocol contracts...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Chainlink VRF Configuration for Base
  const vrfCoordinator = "0x271682DEB8C4E0901D1a1550aD2e64D568E69909"; // Base mainnet
  const keyHash = "0x8af398995b04c28e9951adb9721ef74c74f93e6a478f39e7e0777be13527e7ef"; // 500 gwei
  const subscriptionId = process.env.VRF_SUBSCRIPTION_ID;

  if (!subscriptionId) {
    throw new Error("VRF_SUBSCRIPTION_ID environment variable is required");
  }

  // Deploy FairDraw contract
  console.log("Deploying FairDraw contract...");
  const FairDraw = await ethers.getContractFactory("FairDraw");
  const fairDraw = await FairDraw.deploy(
    vrfCoordinator,
    keyHash,
    subscriptionId
  );

  await fairDraw.waitForDeployment();
  const fairDrawAddress = await fairDraw.getAddress();

  console.log("FairDraw deployed to:", fairDrawAddress);

  // Verify contract on Etherscan (if on mainnet)
  if (process.env.NETWORK === "base") {
    console.log("Verifying contract on BaseScan...");
    try {
      await run("verify:verify", {
        address: fairDrawAddress,
        constructorArguments: [vrfCoordinator, keyHash, subscriptionId],
      });
      console.log("Contract verified successfully");
    } catch (error) {
      console.log("Contract verification failed:", error);
    }
  }

  // Save deployment info
  const deploymentInfo = {
    network: process.env.NETWORK || "localhost",
    fairDraw: fairDrawAddress,
    vrfCoordinator,
    keyHash,
    subscriptionId,
    deployedAt: new Date().toISOString(),
  };

  console.log("Deployment completed!");
  console.log("Deployment info:", deploymentInfo);

  // Save to file
  const fs = require("fs");
  fs.writeFileSync(
    "deployment.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("Deployment info saved to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

