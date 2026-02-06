# Verychain 배포 가이드

이 문서는 IDateU 프로젝트를 Verychain에 배포하는 방법을 단계별로 설명합니다.

## 📋 사전 준비

### 1. 필요한 도구 설치

- Node.js (v18 이상)
- npm 또는 yarn
- MetaMask 또는 다른 Web3 지갑
- Verychain 네트워크에 연결된 지갑 (VERY 토큰 보유)

### 2. Verychain 네트워크 정보

- **Network Name**: Verychain
- **Chain ID**: 4613
- **Currency Symbol**: VERY
- **RPC URL**: `https://rpc.verychain.io` (확인 필요)
- **Block Explorer**: `https://veryscan.io`

## 🚀 단계별 배포 가이드

### Step 1: 스마트 컨트랙트 배포

#### 1.1 의존성 설치

```bash
cd contracts
npm install
```

#### 1.2 환경 변수 설정

`contracts` 디렉토리에 `.env` 파일을 생성하고 다음 내용을 추가하세요:

```env
# Deployer Private Key (배포에 사용할 지갑의 Private Key)
# ⚠️ 보안 주의: 절대 공개 저장소에 커밋하지 마세요!
PRIVATE_KEY=your_deployer_private_key_here

# RPC URL (Verychain)
RPC_URL=https://rpc.verychain.io

# Issuer Address (DIDRegistry의 issuer로 설정될 주소)
# 배포자 주소와 다를 수 있습니다
ISSUER_ADDRESS=0x...

# Fee Receiver Address (ItemPayment의 수수료 수신 주소)
# 배포자 주소와 다를 수 있습니다
FEE_RECEIVER_ADDRESS=0x...

# Veryscan API Key (컨트랙트 검증용, 선택사항)
VERYSCAN_API_KEY=your_veryscan_api_key_here

# 배포 후 아이템 가격 자동 설정 (true/false)
SETUP_ITEM_PRICES=false

# 아이템 가격 설정 (VERY 단위)
ITEM_1_PRICE=10   # unlimited_likes
ITEM_2_PRICE=20   # profile_rewind
ITEM_3_PRICE=30   # super_like
ITEM_4_PRICE=40   # hide_onchain_record
```

#### 1.3 컨트랙트 컴파일

```bash
npm run compile
```

#### 1.4 배포 실행

```bash
npm run deploy:verychain
```

배포가 성공하면 다음과 같은 출력이 표시됩니다:

```
=== Deployment Summary ===
Network: Verychain (Chain ID: 4613)
Deployer: 0x...
Contract Addresses:
DID_REGISTRY_ADDRESS=0x...
ITEM_PAYMENT_ADDRESS=0x...
```

**⚠️ 중요**: 배포된 컨트랙트 주소를 안전하게 저장하세요!

### Step 2: Backend 환경 변수 설정

`backend` 디렉토리에 `.env` 파일을 생성하고 다음 내용을 추가하세요:

```env
PORT=4000
MONGODB_URI=mongodb://localhost:27017/idateu

# Blockchain Network
CHAIN_ID=4613
RPC_URL=https://rpc.verychain.io
CHAIN_NAME=Verychain
NATIVE_CURRENCY_SYMBOL=VERY
NATIVE_CURRENCY_NAME=Verychain
BLOCK_EXPLORER_URL=https://veryscan.io

# Smart Contract Addresses (Step 1에서 배포한 주소로 교체)
DID_REGISTRY_ADDRESS=0x...  # 배포된 DIDRegistry 주소
ITEM_PAYMENT_ADDRESS=0x...  # 배포된 ItemPayment 주소
EOA_WALLET_ADDRESS=0x...    # EOA 지갑 주소

# Issuer Private Key (DIDRegistry 컨트랙트의 issuer 권한이 있는 지갑의 Private Key)
# ⚠️ 보안 주의: 실제 운영 환경에서는 환경 변수나 시크릿 관리 서비스를 사용하세요
ISSUER_PRIVATE_KEY=your_issuer_private_key_here
```

### Step 3: Frontend 환경 변수 설정

`frontend` 디렉토리에 `.env.local` 파일을 생성하고 다음 내용을 추가하세요:

```env
NEXT_PUBLIC_API_BASE_URL=https://insectarium-public-api.memex.xyz
NEXT_PUBLIC_BACKEND_API_URL=http://localhost:4000

# Blockchain Network Configuration
NEXT_PUBLIC_CHAIN_ID=4613
NEXT_PUBLIC_RPC_URL=https://rpc.verychain.io
NEXT_PUBLIC_CHAIN_NAME=Verychain
NEXT_PUBLIC_NATIVE_CURRENCY_SYMBOL=VERY
NEXT_PUBLIC_NATIVE_CURRENCY_NAME=Verychain
NEXT_PUBLIC_BLOCK_EXPLORER_URL=https://veryscan.io

# Smart Contract Addresses (Step 1에서 배포한 주소로 교체)
NEXT_PUBLIC_DID_REGISTRY_ADDRESS=0x...  # 배포된 DIDRegistry 주소
NEXT_PUBLIC_ITEM_PAYMENT_ADDRESS=0x...  # 배포된 ItemPayment 주소
NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS=0x...  # ERC-20 토큰 주소 (선택사항)
```

### Step 4: 컨트랙트 초기 설정

배포 후 컨트랙트를 초기화해야 합니다.

#### 4.1 ItemPayment 아이템 가격 설정

ItemPayment 컨트랙트에 각 아이템의 가격을 설정해야 합니다. 다음 방법 중 하나를 사용하세요:

**방법 1: 배포 스크립트 사용**

`.env` 파일에서 `SETUP_ITEM_PRICES=true`로 설정하고 재배포하거나, 별도의 초기화 스크립트를 실행합니다.

**방법 2: 수동 설정**

Veryscan에서 ItemPayment 컨트랙트로 이동하여 `setItemPrice` 함수를 호출합니다:

- Item ID 1 (unlimited_likes): 10 VERY
- Item ID 2 (profile_rewind): 20 VERY
- Item ID 3 (super_like): 30 VERY
- Item ID 4 (hide_onchain_record): 40 VERY

또는 다음 스크립트를 사용할 수 있습니다:

```javascript
// scripts/setup-items.js
const { ethers } = require("hardhat");

async function main() {
  const itemPaymentAddress = process.env.ITEM_PAYMENT_ADDRESS;
  const itemPayment = await ethers.getContractAt("ItemPayment", itemPaymentAddress);
  
  const prices = [
    { itemId: 1, price: "10" },
    { itemId: 2, price: "20" },
    { itemId: 3, price: "30" },
    { itemId: 4, price: "40" },
  ];
  
  for (const { itemId, price } of prices) {
    const tx = await itemPayment.setItemPrice(itemId, ethers.parseEther(price));
    await tx.wait();
    console.log(`Item ${itemId} price set to ${price} VERY`);
  }
}

main().catch(console.error);
```

### Step 5: 테스트

배포 및 설정이 완료되면 다음을 테스트하세요:

1. **네트워크 연결 확인**
   - Frontend에서 지갑 연결 시 Verychain으로 전환되는지 확인
   - `GET /api/status/chain` 엔드포인트로 체인 연결 상태 확인

2. **DID 등록 테스트**
   - KYC 완료 후 DID 등록이 정상적으로 작동하는지 확인
   - Veryscan에서 트랜잭션 확인

3. **아이템 구매 테스트**
   - 아이템 구매 플로우가 정상적으로 작동하는지 확인
   - 결제 이벤트가 정상적으로 발생하는지 확인

## 🔍 문제 해결

### RPC 연결 실패

- RPC URL이 올바른지 확인 (`https://rpc.verychain.io`)
- 네트워크 연결 상태 확인
- 방화벽/네트워크 설정 확인

### 컨트랙트 호출 실패

- 컨트랙트 주소가 올바른지 확인
- 컨트랙트가 Verychain에 배포되었는지 확인
- ABI가 올바른지 확인

### 트랜잭션 실패

- 가스비가 충분한지 확인 (VERY 토큰 잔액)
- 네트워크가 올바른지 확인 (Chain ID: 4613)
- 컨트랙트의 권한 설정 확인 (issuer, owner 등)

## 📝 체크리스트

배포 전 확인사항:

- [ ] Verychain 네트워크에 연결된 지갑 준비
- [ ] 충분한 VERY 토큰 보유 (가스비용)
- [ ] RPC URL 확인 및 테스트
- [ ] 환경 변수 파일 생성 및 설정
- [ ] 컨트랙트 컴파일 성공
- [ ] 배포 스크립트 실행
- [ ] 배포된 컨트랙트 주소 저장
- [ ] Backend `.env` 파일 설정
- [ ] Frontend `.env.local` 파일 설정
- [ ] 컨트랙트 초기 설정 (아이템 가격 등)
- [ ] 테스트 실행

## 🔗 참고 자료

- [Verychain 공식 문서](https://veryscan.io)
- [Hardhat 문서](https://hardhat.org/docs)
- [Ethers.js 문서](https://docs.ethers.org/)

