const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("SmartGridModule", (m) => {
  const smartGrid = m.contract("SmartGrid");
  return { smartGrid };
});
