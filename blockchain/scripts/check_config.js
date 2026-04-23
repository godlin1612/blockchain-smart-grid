const hre = require("hardhat");

async function main() {
  const network = hre.network.name;
  console.log("Current network:", network);
  const config = hre.network.config;
  console.log("Gas Price:", config.gasPrice);
  console.log("Max Priority Fee:", config.maxPriorityFeePerGas);
  console.log("Max Fee:", config.maxFeePerGas);
  console.log("Accounts count:", config.accounts.length);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
