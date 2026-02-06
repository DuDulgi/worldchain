require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    verychain: {
      url: process.env.RPC_URL || "https://rpc.verylabs.io",
      chainId: 4613,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
  },
  etherscan: {
    apiKey: {
      verychain: process.env.VERYSCAN_API_KEY || "",
    },
    customChains: [
      {
        network: "verychain",
        chainId: 4613,
        urls: {
          apiURL: "https://veryscan.io/api",
          browserURL: "https://veryscan.io",
        },
      },
    ],
  },
};

