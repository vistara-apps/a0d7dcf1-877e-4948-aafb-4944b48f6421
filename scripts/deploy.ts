import { ethers } from "hardhat";

async function main() {
  console.log("Deploying FairDraw Protocol...");

  // Deploy FairDraw contract
  const FairDraw = await ethers.getContractFactory("FairDraw");
  const fairDraw = await FairDraw.deploy();
  await fairDraw.waitForDeployment();

  const fairDrawAddress = await fairDraw.getAddress();
  console.log("FairDraw deployed to:", fairDrawAddress);

  // For Base Sepolia testnet, you would deploy VRFDraw with actual VRF parameters
  // This is a placeholder for local development
  const VRFDraw = await ethers.getContractFactory("VRFDraw");
  const vrfDraw = await VRFDraw.deploy(
    "0x8103B0A8A00be2DDC778e6e7eaa21791Cd364625", // VRF Coordinator (Base Sepolia)
    "0x474e34a077df58807dbe9c96d3c009b23b3c6d0cce433e59bbf5b34f823bc56ba", // Gas Lane
    1234, // Subscription ID (placeholder)
    500000, // Callback gas limit
    fairDrawAddress
  );
  await vrfDraw.waitForDeployment();

  const vrfDrawAddress = await vrfDraw.getAddress();
  console.log("VRFDraw deployed to:", vrfDrawAddress);

  // Verify contracts on Etherscan (for mainnet deployment)
  if (process.env.ETHERSCAN_API_KEY) {
    console.log("Verifying contracts...");
    try {
      await hre.run("verify:verify", {
        address: fairDrawAddress,
        constructorArguments: [],
      });
      console.log("FairDraw verified");

      await hre.run("verify:verify", {
        address: vrfDrawAddress,
        constructorArguments: [
          "0x8103B0A8A00be2DDC778e6e7eaa21791Cd364625",
          "0x474e34a077df58807dbe9c96d3c009b23b3c6d0cce433e59bbf5b34f823bc56ba",
          1234,
          500000,
          fairDrawAddress
        ],
      });
      console.log("VRFDraw verified");
    } catch (error) {
      console.log("Verification failed:", error);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

