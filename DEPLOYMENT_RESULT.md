# Verychain 배포 결과

## 배포 정보
- **Network**: Verychain (Chain ID: 4613)
- **Deployer**: 0x877c1E9F6F879B0D77e3373F09911f8dAdD63F75
- **RPC URL**: https://rpc.verylabs.io
- **Block Explorer**: https://veryscan.io

## 배포된 컨트랙트 주소

### DIDRegistry
- **Address**: 0x3799e9e4C95cF4Cd4D91C2dCD65EC950B4950c58
- **Issuer**: 0x877c1E9F6F879B0D77e3373F09911f8dAdD63F75
- **Explorer**: https://veryscan.io/address/0x3799e9e4C95cF4Cd4D91C2dCD65EC950B4950c58

### ItemPayment
- **Address**: 0x6f702F5a2d9cbf6280a0C926c3cD79A7007Db5A1
- **Fee Receiver**: 0x877c1E9F6F879B0D77e3373F09911f8dAdD63F75
- **Explorer**: https://veryscan.io/address/0x6f702F5a2d9cbf6280a0C926c3cD79A7007Db5A1

## 다음 단계

1. **Backend .env 파일 업데이트**
   ```env
   DID_REGISTRY_ADDRESS=0x3799e9e4C95cF4Cd4D91C2dCD65EC950B4950c58
   ITEM_PAYMENT_ADDRESS=0x6f702F5a2d9cbf6280a0C926c3cD79A7007Db5A1
   ```

2. **Frontend .env.local 파일 업데이트**
   ```env
   NEXT_PUBLIC_DID_REGISTRY_ADDRESS=0x3799e9e4C95cF4Cd4D91C2dCD65EC950B4950c58
   NEXT_PUBLIC_ITEM_PAYMENT_ADDRESS=0x6f702F5a2d9cbf6280a0C926c3cD79A7007Db5A1
   ```

3. **아이템 가격 설정** (선택사항)
   ```bash
   cd contracts
   npx hardhat run scripts/setup-items.js --network verychain
   ```

## 배포 시간
2025-12-18 15:33 (KST)
