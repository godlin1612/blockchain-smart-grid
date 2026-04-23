const hre = require("hardhat");

async function main() {
  const feeData = await hre.ethers.provider.getFeeData();
  console.log("Current Fee Data:");
  console.log("Gas Price:", hre.ethers.formatUnits(feeData.gasPrice || 0n, "gwei"), "Gwei");
  console.log("Max Priority Fee:", hre.ethers.formatUnits(feeData.maxPriorityFeePerGas || 0n, "gwei"), "Gwei");
  
  // Get address from private key if needed
  const [signer] = await hre.ethers.getSigners();
  const address = await signer.getAddress();
  const balance = await hre.ethers.provider.getBalance(address);
  
  console.log("Deployer Address:", address);
  console.log("Deployer Balance:", hre.ethers.formatEther(balance), "MATIC");

  const gasEstimate = 1500000n; // Approx gas for SmartGrid
  const costAtCurrentFees = gasEstimate * (feeData.maxFeePerGas || feeData.gasPrice || 0n);
  console.log("Estimated Deployment Cost:", hre.ethers.formatEther(costAtCurrentFees), "MATIC");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
