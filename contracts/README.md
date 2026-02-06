# IDateU Smart Contracts

IDateU 프로젝트의 스마트 컨트랙트입니다.

## 📋 컨트랙트 목록

- **DIDRegistry.sol**: DID 기반 신원 인증 컨트랙트
- **ItemPayment.sol**: 아이템 결제 시스템 컨트랙트
- **MockToken.sol**: 테스트용 ERC-20 토큰 (선택사항)

## 🚀 배포 가이드

### 사전 준비

1. **Node.js 설치** (v18 이상)
2. **의존성 설치**:
   ```bash
   cd contracts
   npm install
   ```

3. **환경 변수 설정**:
   ```bash
   cp .env.example .env
   # .env 파일을 편집하여 필요한 값 설정
   ```

### Verychain 배포

1. **환경 변수 설정** (`.env` 파일):
   ```env
   PRIVATE_KEY=your_deployer_private_key_here
   RPC_URL=https://rpc.verychain.io
   ISSUER_ADDRESS=0x...  # DIDRegistry issuer 주소
   FEE_RECEIVER_ADDRESS=0x...  # ItemPayment 수수료 수신 주소
   ```

2. **컨트랙트 컴파일**:
   ```bash
   npm run compile
   ```

3. **배포 실행**:
   ```bash
   npm run deploy:verychain
   ```

4. **배포 결과 확인**:
   - 배포된 컨트랙트 주소가 콘솔에 출력됩니다
   - 이 주소들을 `.env` 파일에 저장하세요

### 배포 후 설정

배포 후 다음 작업을 수행해야 합니다:

1. **환경 변수 업데이트**:
   - `backend/.env`에 배포된 컨트랙트 주소 추가
   - `frontend/.env.local`에 배포된 컨트랙트 주소 추가

2. **아이템 가격 설정** (수동):
   ```bash
   # .env에 SETUP_ITEM_PRICES=true 추가 후 재배포
   # 또는 컨트랙트를 직접 호출하여 설정
   ```

3. **컨트랙트 검증** (선택사항):
   ```bash
   npm run verify
   ```

## 🔧 스크립트

- `npm run compile`: 컨트랙트 컴파일
- `npm run deploy:verychain`: Verychain에 배포
- `npm run verify`: 배포된 컨트랙트 검증

## ⚠️ 주의사항

1. **Private Key 보안**: `.env` 파일은 절대 공개 저장소에 커밋하지 마세요
2. **가스비**: 배포 전에 충분한 VERY 토큰이 있는지 확인하세요
3. **주소 확인**: 배포된 컨트랙트 주소를 정확히 기록하세요

## 📚 참고 자료

- [Hardhat 문서](https://hardhat.org/docs)
- [Verychain 문서](https://veryscan.io)

