const hre = require("hardhat");

async function main() {
  console.log("Deploying SmartGrid to Polygon Amoy...");
  
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  
  const balance = await deployer.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "MATIC");

  // Force high gas fees for Amoy
  const gasPrice = hre.ethers.parseUnits("120", "gwei"); 

  const SmartGrid = await hre.ethers.getContractFactory("SmartGrid");
  const smartGrid = await SmartGrid.deploy({
    gasPrice: gasPrice
  });

  await smartGrid.waitForDeployment();
  const address = await smartGrid.getAddress();

  console.log("SmartGrid deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
