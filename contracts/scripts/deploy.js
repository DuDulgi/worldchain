const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  
  console.log("Deploying contracts with account:", deployer.address);
  
  // 잔액 확인
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "VERY");
  
  if (balance === 0n) {
    console.warn("⚠️  Warning: Account balance is 0. Please fund your account before deploying.");
  }

  // 환경 변수에서 설정 가져오기
  const issuerAddress = process.env.ISSUER_ADDRESS || deployer.address;
  const feeReceiverAddress = process.env.FEE_RECEIVER_ADDRESS || deployer.address;

  console.log("\n=== Deployment Configuration ===");
  console.log("Issuer Address:", issuerAddress);
  console.log("Fee Receiver Address:", feeReceiverAddress);
  console.log("===============================\n");

  // 1. DIDRegistry 배포
  console.log("Deploying DIDRegistry...");
  const DIDRegistry = await ethers.getContractFactory("DIDRegistry");
  const didRegistry = await DIDRegistry.deploy(issuerAddress);
  await didRegistry.waitForDeployment();
  const didRegistryAddress = await didRegistry.getAddress();
  console.log("✅ DIDRegistry deployed to:", didRegistryAddress);

  // 2. ItemPayment 배포
  console.log("\nDeploying ItemPayment...");
  const ItemPayment = await ethers.getContractFactory("ItemPayment");
  const itemPayment = await ItemPayment.deploy(feeReceiverAddress);
  await itemPayment.waitForDeployment();
  const itemPaymentAddress = await itemPayment.getAddress();
  console.log("✅ ItemPayment deployed to:", itemPaymentAddress);

  // 배포 결과 출력
  console.log("\n=== Deployment Summary ===");
  console.log("Network: Verychain (Chain ID: 4613)");
  console.log("Deployer:", deployer.address);
  console.log("\nContract Addresses:");
  console.log("DID_REGISTRY_ADDRESS=" + didRegistryAddress);
  console.log("ITEM_PAYMENT_ADDRESS=" + itemPaymentAddress);
  console.log("\n⚠️  Please update your .env files with these addresses!");
  console.log("===========================\n");

  // 초기 설정 (선택사항)
  if (process.env.SETUP_ITEM_PRICES === "true") {
    console.log("\n=== Setting up Item Prices ===");
    const prices = [
      { itemId: 1, price: process.env.ITEM_1_PRICE || "10" }, // unlimited_likes
      { itemId: 2, price: process.env.ITEM_2_PRICE || "20" }, // profile_rewind
      { itemId: 3, price: process.env.ITEM_3_PRICE || "30" }, // super_like
      { itemId: 4, price: process.env.ITEM_4_PRICE || "40" }, // hide_onchain_record
    ];

    for (const { itemId, price } of prices) {
      try {
        const tx = await itemPayment.setItemPrice(itemId, ethers.parseEther(price));
        await tx.wait();
        console.log(`✅ Item ${itemId} price set to ${price} VERY`);
      } catch (error) {
        console.error(`❌ Failed to set price for item ${itemId}:`, error.message);
      }
    }
    console.log("============================\n");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

