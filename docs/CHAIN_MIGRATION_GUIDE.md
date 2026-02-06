# 체인 마이그레이션 가이드

이 문서는 IDateU 프로젝트를 다른 블록체인 네트워크로 마이그레이션하는 방법을 설명합니다.

## 📋 개요

현재 프로젝트는 MemeCore Network (Formicarium Testnet)를 기본값으로 사용하지만, 환경 변수를 통해 다른 체인으로 쉽게 변경할 수 있습니다.

## 🔧 마이그레이션 단계

### 1. 스마트 컨트랙트 배포

새로운 체인에 스마트 컨트랙트를 배포해야 합니다:

#### 배포해야 할 컨트랙트

1. **DIDRegistry.sol** - DID 기반 신원 인증
2. **ItemPayment.sol** - 아이템 결제 시스템
3. **MockToken.sol** (선택사항) - 테스트용 토큰

#### 배포 스크립트 예시

```javascript
// deploy.js 예시
const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // DIDRegistry 배포
  const DIDRegistry = await ethers.getContractFactory("DIDRegistry");
  const didRegistry = await DIDRegistry.deploy(deployer.address); // issuer 주소
  await didRegistry.waitForDeployment();
  console.log("DIDRegistry deployed to:", await didRegistry.getAddress());

  // ItemPayment 배포
  const ItemPayment = await ethers.getContractFactory("ItemPayment");
  const itemPayment = await ItemPayment.deploy(feeReceiverAddress); // 수수료 수신 주소
  await itemPayment.waitForDeployment();
  console.log("ItemPayment deployed to:", await itemPayment.getAddress());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

### 2. Backend 환경 변수 설정

`backend/.env` 파일을 생성하고 다음 변수들을 설정합니다:

```env
# Blockchain Network
CHAIN_ID=YOUR_CHAIN_ID                    # 예: 1 (Ethereum Mainnet), 137 (Polygon)
RPC_URL=https://your-rpc-url.com         # RPC 엔드포인트
CHAIN_NAME=your-chain-name                # 체인 이름 (예: ethereum-mainnet)
NATIVE_CURRENCY_SYMBOL=ETH                # 네이티브 토큰 심볼
NATIVE_CURRENCY_NAME=Ethereum             # 네이티브 토큰 이름
BLOCK_EXPLORER_URL=https://etherscan.io/  # 블록 탐색기 URL

# Smart Contract Addresses (배포 후 업데이트)
DID_REGISTRY_ADDRESS=0x...                # 배포된 DIDRegistry 주소
ITEM_PAYMENT_ADDRESS=0x...                 # 배포된 ItemPayment 주소

# Issuer Private Key (DIDRegistry의 issuer 권한이 있는 지갑)
ISSUER_PRIVATE_KEY=your_private_key_here
```

### 3. Frontend 환경 변수 설정

`frontend/.env.local` 파일을 생성하고 다음 변수들을 설정합니다:

```env
# Blockchain Network Configuration
NEXT_PUBLIC_CHAIN_ID=YOUR_CHAIN_ID
NEXT_PUBLIC_RPC_URL=https://your-rpc-url.com
NEXT_PUBLIC_CHAIN_NAME=Your Chain Name
NEXT_PUBLIC_NATIVE_CURRENCY_SYMBOL=ETH
NEXT_PUBLIC_NATIVE_CURRENCY_NAME=Ethereum
NEXT_PUBLIC_BLOCK_EXPLORER_URL=https://etherscan.io/

# Smart Contract Addresses (Backend와 동일하게 설정)
NEXT_PUBLIC_DID_REGISTRY_ADDRESS=0x...
NEXT_PUBLIC_ITEM_PAYMENT_ADDRESS=0x...
NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS=0x...  # ERC-20 토큰 주소 (선택사항)
```

### 4. 컨트랙트 초기 설정

배포 후 컨트랙트를 초기화해야 합니다:

#### DIDRegistry 설정

- `setIssuer()` 함수로 issuer 주소 설정 (배포 시 이미 설정됨)
- 필요시 `setIssuer()`로 issuer 변경

#### ItemPayment 설정

- `setItemPrice(itemId, price)` 함수로 각 아이템 가격 설정
- `setFeeReceiver(address)` 함수로 수수료 수신 주소 설정

```javascript
// 초기화 스크립트 예시
const itemPayment = await ethers.getContractAt("ItemPayment", ITEM_PAYMENT_ADDRESS);

// 아이템 가격 설정
await itemPayment.setItemPrice(1, ethers.parseEther("10"));  // itemId 1 = 10 ETH
await itemPayment.setItemPrice(2, ethers.parseEther("20"));  // itemId 2 = 20 ETH
```

### 5. 테스트

마이그레이션 후 다음을 테스트합니다:

1. **네트워크 연결 확인**
   - Frontend에서 지갑 연결 시 올바른 네트워크로 전환되는지 확인
   - `GET /api/status/chain` 엔드포인트로 체인 연결 상태 확인

2. **DID 등록 테스트**
   - KYC 완료 후 DID 등록이 정상적으로 작동하는지 확인
   - 블록 탐색기에서 트랜잭션 확인

3. **아이템 구매 테스트**
   - 아이템 구매 플로우가 정상적으로 작동하는지 확인
   - 결제 이벤트가 정상적으로 발생하는지 확인

## 🌐 주요 체인별 설정 예시

### Ethereum Mainnet

```env
# Backend
CHAIN_ID=1
RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY
CHAIN_NAME=ethereum-mainnet
NATIVE_CURRENCY_SYMBOL=ETH
NATIVE_CURRENCY_NAME=Ethereum
BLOCK_EXPLORER_URL=https://etherscan.io/

# Frontend
NEXT_PUBLIC_CHAIN_ID=1
NEXT_PUBLIC_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY
NEXT_PUBLIC_CHAIN_NAME=Ethereum Mainnet
NEXT_PUBLIC_NATIVE_CURRENCY_SYMBOL=ETH
NEXT_PUBLIC_NATIVE_CURRENCY_NAME=Ethereum
NEXT_PUBLIC_BLOCK_EXPLORER_URL=https://etherscan.io/
```

### Polygon

```env
# Backend
CHAIN_ID=137
RPC_URL=https://polygon-rpc.com
CHAIN_NAME=polygon-mainnet
NATIVE_CURRENCY_SYMBOL=MATIC
NATIVE_CURRENCY_NAME=Polygon
BLOCK_EXPLORER_URL=https://polygonscan.com/

# Frontend
NEXT_PUBLIC_CHAIN_ID=137
NEXT_PUBLIC_RPC_URL=https://polygon-rpc.com
NEXT_PUBLIC_CHAIN_NAME=Polygon Mainnet
NEXT_PUBLIC_NATIVE_CURRENCY_SYMBOL=MATIC
NEXT_PUBLIC_NATIVE_CURRENCY_NAME=Polygon
NEXT_PUBLIC_BLOCK_EXPLORER_URL=https://polygonscan.com/
```

### BSC (Binance Smart Chain)

```env
# Backend
CHAIN_ID=56
RPC_URL=https://bsc-dataseed.binance.org
CHAIN_NAME=bsc-mainnet
NATIVE_CURRENCY_SYMBOL=BNB
NATIVE_CURRENCY_NAME=BNB
BLOCK_EXPLORER_URL=https://bscscan.com/

# Frontend
NEXT_PUBLIC_CHAIN_ID=56
NEXT_PUBLIC_RPC_URL=https://bsc-dataseed.binance.org
NEXT_PUBLIC_CHAIN_NAME=BSC Mainnet
NEXT_PUBLIC_NATIVE_CURRENCY_SYMBOL=BNB
NEXT_PUBLIC_NATIVE_CURRENCY_NAME=BNB
NEXT_PUBLIC_BLOCK_EXPLORER_URL=https://bscscan.com/
```

### Verychain

```env
# Backend
CHAIN_ID=4613
RPC_URL=https://rpc.verychain.io
CHAIN_NAME=Verychain
NATIVE_CURRENCY_SYMBOL=VERY
NATIVE_CURRENCY_NAME=Verychain
BLOCK_EXPLORER_URL=https://veryscan.io

# Frontend
NEXT_PUBLIC_CHAIN_ID=4613
NEXT_PUBLIC_RPC_URL=https://rpc.verychain.io
NEXT_PUBLIC_CHAIN_NAME=Verychain
NEXT_PUBLIC_NATIVE_CURRENCY_SYMBOL=VERY
NEXT_PUBLIC_NATIVE_CURRENCY_NAME=Verychain
NEXT_PUBLIC_BLOCK_EXPLORER_URL=https://veryscan.io
```

## ⚠️ 주의사항

1. **Private Key 보안**
   - `ISSUER_PRIVATE_KEY`는 절대 공개 저장소에 커밋하지 마세요
   - 프로덕션 환경에서는 시크릿 관리 서비스(AWS Secrets Manager, HashiCorp Vault 등) 사용

2. **가스비 고려**
   - 다른 체인으로 마이그레이션 시 가스비가 다를 수 있습니다
   - 사용자 경험을 위해 가스비를 고려한 UI/UX 설계 필요

3. **컨트랙트 호환성**
   - EVM 호환 체인에서는 대부분 동일한 컨트랙트 코드 사용 가능
   - 일부 체인 특화 기능이 필요한 경우 컨트랙트 수정 필요

4. **네트워크 전환**
   - 사용자가 지갑에서 네트워크를 전환할 수 있도록 UI 제공
   - 잘못된 네트워크 연결 시 경고 메시지 표시

## 🔍 문제 해결

### RPC 연결 실패

- RPC URL이 올바른지 확인
- RPC 제공업체의 API 키가 유효한지 확인
- 방화벽/네트워크 설정 확인

### 컨트랙트 호출 실패

- 컨트랙트 주소가 올바른지 확인
- 컨트랙트가 해당 체인에 배포되었는지 확인
- ABI가 올바른지 확인

### 트랜잭션 실패

- 가스비가 충분한지 확인
- 네트워크가 올바른지 확인
- 컨트랙트의 권한 설정 확인 (issuer, owner 등)

## 📚 참고 자료

- [Ethers.js 문서](https://docs.ethers.org/)
- [Hardhat 문서](https://hardhat.org/docs)
- [OpenZeppelin 컨트랙트 라이브러리](https://docs.openzeppelin.com/contracts)

