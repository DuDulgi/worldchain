const { ethers } = require("hardhat");
require("dotenv").config();

/**
 * ItemPayment 컨트랙트에 아이템 가격 설정
 * 사용법: npx hardhat run scripts/setup-items.js --network verychain
 */
async function main() {
  const itemPaymentAddress = process.env.ITEM_PAYMENT_ADDRESS;
  
  if (!itemPaymentAddress) {
    throw new Error("ITEM_PAYMENT_ADDRESS 환경 변수가 설정되지 않았습니다.");
  }

  console.log("Setting up item prices...");
  console.log("ItemPayment Address:", itemPaymentAddress);

  const [signer] = await ethers.getSigners();
  console.log("Signer:", signer.address);

  const ItemPayment = await ethers.getContractFactory("ItemPayment");
  const itemPayment = ItemPayment.attach(itemPaymentAddress).connect(signer);

  // 아이템 가격 설정 (VERY 단위)
  const prices = [
    { itemId: 1, price: process.env.ITEM_1_PRICE || "10", name: "unlimited_likes" },
    { itemId: 2, price: process.env.ITEM_2_PRICE || "20", name: "profile_rewind" },
    { itemId: 3, price: process.env.ITEM_3_PRICE || "30", name: "super_like" },
    { itemId: 4, price: process.env.ITEM_4_PRICE || "40", name: "hide_onchain_record" },
  ];

  console.log("\n=== Setting Item Prices ===");
  
  for (const { itemId, price, name } of prices) {
    try {
      // 현재 가격 확인
      const currentPrice = await itemPayment.itemPrice(itemId);
      console.log(`\nItem ${itemId} (${name}):`);
      console.log(`  Current price: ${ethers.formatEther(currentPrice)} VERY`);
      
      if (currentPrice > 0n) {
        console.log(`  ⚠️  Price already set. Skipping...`);
        continue;
      }

      // 가격 설정
      const priceWei = ethers.parseEther(price);
      console.log(`  Setting price to ${price} VERY...`);
      
      const tx = await itemPayment.setItemPrice(itemId, priceWei);
      console.log(`  Transaction hash: ${tx.hash}`);
      
      await tx.wait();
      console.log(`  ✅ Price set successfully!`);
    } catch (error) {
      console.error(`  ❌ Failed to set price for item ${itemId}:`, error.message);
    }
  }

  console.log("\n=== Verification ===");
  for (const { itemId, name } of prices) {
    const price = await itemPayment.itemPrice(itemId);
    console.log(`Item ${itemId} (${name}): ${ethers.formatEther(price)} VERY`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

