# Verychain 마이그레이션 완료 요약

IDateU 프로젝트를 Verychain으로 마이그레이션하기 위한 모든 준비가 완료되었습니다.

## ✅ 완료된 작업

### 1. 환경 변수 설정 업데이트
- ✅ `frontend/env.local.example` - Verychain 설정으로 업데이트
- ✅ `backend/env.example` - Verychain 설정으로 업데이트
- ✅ 기본값 업데이트 (wallet.ts, onchain.js)

### 2. 코드 업데이트
- ✅ `frontend/lib/utils/wallet.ts` - 기본값 및 주석 업데이트
- ✅ `backend/src/services/onchain.js` - 기본값 업데이트
- ✅ 주석 및 에러 메시지 업데이트

### 3. 배포 도구 준비
- ✅ Hardhat 프로젝트 설정 (`contracts/package.json`)
- ✅ Hardhat 설정 파일 (`contracts/hardhat.config.js`)
- ✅ 배포 스크립트 (`contracts/scripts/deploy.js`)
- ✅ 아이템 가격 설정 스크립트 (`contracts/scripts/setup-items.js`)

### 4. 문서 작성
- ✅ Verychain 배포 가이드 (`docs/VERYCHAIN_DEPLOYMENT_GUIDE.md`)
- ✅ 체인 마이그레이션 가이드 업데이트 (`docs/CHAIN_MIGRATION_GUIDE.md`)
- ✅ RPC URL 확인 가이드 (`docs/RPC_URL_NOTES.md`)

### 5. 유틸리티 스크립트
- ✅ 환경 변수 설정 스크립트 (`scripts/setup-env.sh`)

## 📋 다음 단계

### Step 1: 스마트 컨트랙트 배포

```bash
cd contracts
npm install
cp .env.example .env  # .env 파일 편집 필요
npm run compile
npm run deploy:verychain
```

**필요한 정보:**
- 배포자 Private Key
- Issuer Address (DIDRegistry용)
- Fee Receiver Address (ItemPayment용)
- RPC URL 확인 (https://rpc.verychain.io 또는 https://rpc.verylabs.io)

### Step 2: 환경 변수 파일 생성

**방법 1: 스크립트 사용**
```bash
./scripts/setup-env.sh
```

**방법 2: 수동 생성**
- `backend/.env` 파일 생성 (env.example 참고)
- `frontend/.env.local` 파일 생성 (env.local.example 참고)

### Step 3: 컨트랙트 초기 설정

```bash
cd contracts
npx hardhat run scripts/setup-items.js --network verychain
```

또는 Veryscan에서 직접 `setItemPrice` 함수 호출

### Step 4: 테스트

1. Backend 시작 및 테스트
2. Frontend 시작 및 지갑 연결 테스트
3. DID 등록 테스트
4. 아이템 구매 테스트

## 📝 중요 사항

### RPC URL 확인
- 현재 설정: `https://rpc.verychain.io`
- 대안: `https://rpc.verylabs.io`
- 공식 문서에서 확인 필요 (참고: `docs/RPC_URL_NOTES.md`)

### 보안 주의사항
- ⚠️ `.env` 파일은 절대 공개 저장소에 커밋하지 마세요
- ⚠️ `ISSUER_PRIVATE_KEY`는 안전하게 보관하세요
- ⚠️ 프로덕션 환경에서는 시크릿 관리 서비스 사용 권장

### 체인 정보
- **Network Name**: Verychain
- **Chain ID**: 4613
- **Currency Symbol**: VERY
- **Block Explorer**: https://veryscan.io

## 📚 참고 문서

- [Verychain 배포 가이드](./docs/VERYCHAIN_DEPLOYMENT_GUIDE.md)
- [체인 마이그레이션 가이드](./docs/CHAIN_MIGRATION_GUIDE.md)
- [RPC URL 확인 가이드](./docs/RPC_URL_NOTES.md)
- [컨트랙트 README](./contracts/README.md)

## 🆘 문제 해결

문제가 발생하면 다음을 확인하세요:

1. **RPC 연결 실패**
   - RPC URL이 올바른지 확인
   - 네트워크 연결 상태 확인

2. **컨트랙트 배포 실패**
   - 충분한 VERY 토큰이 있는지 확인
   - Private Key가 올바른지 확인

3. **트랜잭션 실패**
   - 가스비가 충분한지 확인
   - 네트워크가 올바른지 확인 (Chain ID: 4613)

자세한 내용은 각 가이드 문서를 참고하세요.

