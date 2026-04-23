const hre = require("hardhat");

async function main() {
  console.log("Deploying SmartGrid to LOCALHOST...");
  const SmartGrid = await hre.ethers.deployContract("SmartGrid");
  await SmartGrid.waitForDeployment();
  console.log(`SmartGrid deployed to: ${SmartGrid.target}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
