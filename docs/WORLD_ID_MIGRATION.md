# World ID 마이그레이션 구현 문서

> 기존 자체 DID + KYC 신원인증 시스템을 World ID(Worldcoin) 기반으로 교체하기 위한 구현 가이드

---

## 1. 개요

### 1.1 목적

현재 시스템은 소셜 로그인 + 자체 KYC(생년월일/성별/국가 입력) → `DIDRegistry` 컨트랙트에 커밋 해시를 저장하는 방식으로 신원인증을 처리한다. 이를 **World ID**의 Proof of Personhood(고유 인간 증명)으로 교체하여 다음을 달성한다:

- **Sybil 방지 강화**: 홍채 기반 생체인증으로 중복 계정/사기 계정 원천 차단
- **프라이버시 강화**: ZK Proof(영지식 증명)로 개인정보를 서버에 저장하지 않음
- **자체 KYC 로직 제거**: 5단계 KYC 위자드(생년월일/성별/국가/신분증/얼굴인증) 불필요
- **사용자 경험 개선**: 복잡한 KYC 과정 대신 World App QR 스캔 한 번으로 인증

### 1.2 하이브리드 접근 방식

World ID는 **"이 사람이 고유한 인간이다"만 증명**하며, 성별/나이/국가 정보는 제공하지 않는다. 데이팅 앱에서 성별과 성인 인증은 핵심 정보이므로, 다음과 같은 하이브리드 방식을 채택한다:

| 항목 | 처리 방식 |
|------|-----------|
| **고유 인간 증명 (Sybil 방지)** | World ID (Orb/Device) |
| **성별** | 자체 프로필 입력 (서버 DB만 저장, 온체인 X) |
| **성인 인증 (만 19세)** | 자체 프로필 입력 (서버 DB만 저장, 온체인 X) |
| **국가** | 자체 프로필 입력 (서버 DB만 저장, 온체인 X) |

### 1.3 인증 흐름 변경

```
[기존 흐름]
소셜 로그인 → KYC 5단계 (성별/나이/국가/신분증/얼굴) → DIDRegistry 온체인 등록

[변경 흐름]
소셜 로그인 → World ID 인증 (QR 스캔) → 기본 프로필 입력 (성별/생년월일/국가) → 서버 저장
```

---

## 2. 기술 스택 변경사항

### 2.1 추가되는 의존성

| 패키지 | 버전 | 위치 | 용도 |
|--------|------|------|------|
| `@worldcoin/idkit` | ^2.4.2 | frontend | IDKitWidget (World ID 인증 UI 컴포넌트) |
| `@worldcoin/idkit-core` | ^2.1.0 | backend | `verifyCloudProof()` 서버 검증 함수 |

> **참고**: `@worldcoin/idkit`은 React 의존성이 있으므로 프론트엔드 전용. 백엔드에서는 `@worldcoin/idkit-core`의 `backend` 서브모듈을 사용한다.

### 2.2 환경 변수 추가

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_WORLD_APP_ID=app_xxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_WORLD_ACTION=verify_human
NEXT_PUBLIC_WORLD_VERIFICATION_LEVEL=orb
```

**Backend** (`backend/.env`):
```env
WORLD_APP_ID=app_xxxxxxxxxxxxxxxxxxxx
WORLD_ACTION=verify_human
```

### 2.3 World ID Developer Portal 설정

1. [https://developer.worldcoin.org](https://developer.worldcoin.org) 접속
2. 앱 생성 → `app_id` 발급
3. Action 정의: `verify_human` (1인당 1회 인증)
4. Verification Level: `orb` (데이팅 앱이므로 강력한 인증 권장)

---

## 3. 변경 대상 파일 목록

### 3.1 삭제 대상

| 파일 | 이유 |
|------|------|
| `contracts/contracts/DIDRegistry.sol` | World ID가 대체 |
| `frontend/components/screens/KYCSetup.tsx` | 5단계 KYC 위자드 → World ID 위젯으로 교체 |
| `frontend/lib/utils/did.ts` | 자체 DID 유틸리티 불필요 |

### 3.2 수정 대상

| 파일 | 변경 내용 |
|------|-----------|
| **Backend** | |
| `backend/src/models/User.js` | World ID 필드 추가 (nullifier_hash 등) |
| `backend/src/routes/kyc.js` | World ID 검증 라우트로 교체 |
| `backend/src/routes/auth.js` | 소셜 로그인 유지 + World ID 인증 상태 확인 |
| `backend/src/routes/status.js` | DID 상태 → World ID 인증 상태로 변경 |
| `backend/src/services/onchain.js` | DID 관련 함수 제거, ItemPayment 관련만 유지 |
| `backend/src/index.js` | 라우트 등록 변경 |
| `backend/.env.example` | World ID 환경 변수 추가 |
| `backend/README.md` | DID/KYC 관련 설명을 World ID로 업데이트 |
| **Frontend** | |
| `frontend/lib/hooks/use-did.ts` | World ID 인증 흐름으로 교체 → `useWorldID.ts`로 대체 |
| `frontend/lib/hooks/index.ts` | `use-did` export를 `useWorldID` export로 변경 |
| `frontend/lib/types/did.ts` | World ID 타입 정의로 교체 → `worldid.ts`로 대체 |
| `frontend/app/login/page.tsx` | `useDID` → `useWorldID` 임포트 변경, 인증 흐름 변경 |
| `frontend/components/screens/LoginScreen.tsx` | World ID 버튼 추가 |
| `frontend/components/screens/ProfileSettings.tsx` | `useDID` → `useWorldID` 임포트 변경 |
| `frontend/env.local.example` | World ID 환경 변수 추가, DID_REGISTRY_ADDRESS 제거 |
| `frontend/README.md` | DID Hook/타입 관련 설명 업데이트 |
| **Contracts** | |
| `contracts/scripts/deploy.js` | DIDRegistry 배포 제거 |
| `contracts/hardhat.config.js` | DIDRegistry 관련 설정 정리 |

### 3.4 `useDID` / `did.ts` 영향 범위 분석

기존 DID 관련 코드를 참조하는 모든 파일 목록 (grep 기반):

| 파일 | 참조 내용 | 필요 조치 |
|------|-----------|-----------|
| `frontend/app/login/page.tsx:7,13` | `import { useDID }`, `socialLogin`, `submitVCData` 호출 | `useWorldID`로 교체 |
| `frontend/components/screens/ProfileSettings.tsx:7,37` | `import { useDID }`, `userInfo: didUserInfo` 사용 | `useWorldID`로 교체 |
| `frontend/lib/hooks/index.ts:4` | `export * from './use-did'` | `./useWorldID`로 변경 |
| `frontend/lib/hooks/use-did.ts` (전체) | `DIDAuthState`, `DIDUserInfo`, `SocialProvider` 등 사용 | 파일 전체를 `useWorldID.ts`로 대체 |
| `frontend/lib/types/did.ts` (전체) | `VCFilteredData`, `OnChainCommit`, `DIDUserInfo` 등 정의 | 파일 전체를 `worldid.ts`로 대체 |
| `frontend/lib/utils/did.ts` (전체) | `createOnChainCommit`, `isDIDAuthenticated` 등 | 파일 삭제 |
| `frontend/README.md:61,68,75,93,149,152` | `use-did.ts`, `did.ts` 문서 참조 | 문서 업데이트 |
| `backend/src/routes/kyc.js:2,4` | `createDidCommit`, `registerOrUpdateDIDOnChain` 임포트 | World ID 검증으로 교체 |
| `backend/src/routes/status.js:3,13-23` | `getDIDInfo`, `checkIssuerStatus`, `did_commit` 참조 | World ID 상태 조회로 교체 |
| `backend/src/services/onchain.js:1-7,22,52-57,84-160,187-209` | DIDRegistry ABI, 주소, 함수 전체 | DID 관련 함수 제거 |
| `backend/src/utils/crypto.js:4` | `createDidCommit` 함수 정의 | 함수 삭제 |
| `backend/src/models/User.js:8-9` | `did_commit`, `is_adult` 필드 정의 | 레거시 보존 후 삭제 |
| `backend/README.md` | DID/KYC 관련 설명 | 문서 업데이트 |

### 3.3 신규 생성

| 파일 | 용도 |
|------|------|
| `backend/src/routes/worldid.js` | World ID 검증 API 라우트 |
| `frontend/components/screens/WorldIDVerification.tsx` | World ID 인증 UI 컴포넌트 |
| `frontend/components/screens/BasicProfileSetup.tsx` | 간소화된 프로필 입력 (성별/생년월일) |
| `frontend/lib/hooks/useWorldID.ts` | World ID 상태 관리 훅 |
| `frontend/lib/types/worldid.ts` | World ID 관련 타입 정의 |

---

## 4. 상세 구현 명세

### 4.1 Backend: User 모델 변경

**파일**: `backend/src/models/User.js`

```javascript
// 기존 필드 (유지)
social_provider: String,        // "google", "twitter"
social_id: String,              // 소셜 계정 고유 ID

// 기존 필드 (삭제)
// did_commit: String,          ← 삭제
// is_adult: Boolean,           ← 삭제 (아래로 대체)
// gender: Number,              ← 삭제 (아래로 대체)
// country_code: String,        ← 삭제 (아래로 대체)

// 신규 필드: World ID
world_id_nullifier: {           // nullifier_hash (app+action별 고유값)
  type: String,
  unique: true,
  sparse: true,
},
world_id_verified: {            // World ID 인증 완료 여부
  type: Boolean,
  default: false,
},
world_id_verification_level: {  // "orb" 또는 "device"
  type: String,
  enum: ['orb', 'device', null],
  default: null,
},
world_id_verified_at: {         // 인증 완료 시각
  type: Date,
  default: null,
},

// 신규 필드: 기본 프로필 (서버 DB만 저장)
profile_gender: {               // "male", "female", "other"
  type: String,
  enum: ['male', 'female', 'other', null],
  default: null,
},
profile_birth_year: {           // 출생 연도 (YYYY)
  type: Number,
  default: null,
},
profile_country: {              // 국가 코드 ("KR", "US", "JP" 등)
  type: String,
  default: null,
},
profile_completed: {            // 프로필 입력 완료 여부
  type: Boolean,
  default: false,
},
```

### 4.2 Backend: World ID 검증 API

**파일**: `backend/src/routes/worldid.js` (신규)

```
POST /worldid/verify
```

**요청 Body**:
```json
{
  "proof": "0x...",
  "merkle_root": "0x...",
  "nullifier_hash": "0x...",
  "verification_level": "orb"
}
```

#### 서버 검증 방식: SDK 함수 vs 직접 HTTP API

| 방식 | 장점 | 단점 |
|------|------|------|
| **SDK (`verifyCloudProof`)** (권장) | 타입 안전, 해싱 자동 처리, 공식 유지보수 | `@worldcoin/idkit-core` 의존성 추가 |
| **직접 HTTP API 호출** | 의존성 없음, 직접 제어 | signal/action 해싱을 수동 처리 필요 |

**방식 A: SDK 함수 사용 (권장)**

```javascript
// backend/src/routes/worldid.js
import { verifyCloudProof } from '@worldcoin/idkit-core/backend';

router.post('/verify', auth, async (req, res) => {
  const { proof, merkle_root, nullifier_hash, verification_level } = req.body;

  const verifyRes = await verifyCloudProof(
    { proof, merkle_root, nullifier_hash, verification_level },
    process.env.WORLD_APP_ID,   // "app_xxx..."
    process.env.WORLD_ACTION,   // "verify_human"
    ''                          // signal (빈 문자열 = 미사용)
  );

  if (verifyRes.success) {
    // nullifier 중복 체크 → DB 저장 → 응답
  } else {
    return res.status(400).json({ error: verifyRes.detail || 'Invalid proof' });
  }
});
```

> `verifyCloudProof`는 내부적으로 `POST https://developer.worldcoin.org/api/v2/verify/{app_id}`를 호출하며, action/signal을 자동으로 해싱 처리한다. 브라우저 환경에서 호출 시 에러를 던지므로 서버 전용이다.

**방식 B: 직접 HTTP API 호출**

```javascript
router.post('/verify', auth, async (req, res) => {
  const { proof, merkle_root, nullifier_hash, verification_level } = req.body;

  const verifyRes = await fetch(
    `https://developer.worldcoin.org/api/v2/verify/${process.env.WORLD_APP_ID}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nullifier_hash,
        merkle_root,
        proof,
        verification_level,
        action: process.env.WORLD_ACTION, // "verify_human"
      }),
    }
  );

  const result = await verifyRes.json();
  if (verifyRes.ok) {
    // nullifier 중복 체크 → DB 저장 → 응답
  } else {
    return res.status(400).json({ error: result.detail || 'Invalid proof' });
  }
});
```

> **결정**: SDK 방식(방식 A)을 권장한다. 해싱 로직을 직접 구현할 필요가 없고, 공식 라이브러리의 업데이트를 자동으로 반영할 수 있다.

**처리 로직**:
1. `verifyCloudProof()`로 World ID Cloud API 호출
2. 검증 성공 시 `nullifier_hash` 중복 체크 (이미 등록된 사용자 방지)
3. User 모델에 World ID 정보 저장
4. 성공 응답 반환

**응답**:
```json
{
  "ok": true,
  "world_id_verified": true,
  "verification_level": "orb",
  "verified_at": "2026-02-06T12:00:00.000Z"
}
```

**에러 케이스**:
| 상황 | HTTP 코드 | 에러 메시지 |
|------|-----------|-------------|
| 유효하지 않은 proof | 400 | `"Invalid World ID proof"` |
| 이미 사용된 nullifier | 409 | `"This World ID is already registered"` |
| Cloud API 호출 실패 | 502 | `"World ID verification service unavailable"` |
| 요청 타임아웃 | 504 | `"World ID verification timed out"` |
| 인증되지 않은 사용자 (x-user-id 없음) | 401 | `"Authentication required"` |

### 4.3 Backend: 프로필 입력 API

**파일**: `backend/src/routes/kyc.js` → 내용 교체 (파일명 `profile.js`로 변경 권장)

```
POST /profile/setup
```

**요청 Body**:
```json
{
  "gender": "male",
  "birth_year": 1995,
  "country": "KR"
}
```

**처리 로직**:
1. World ID 인증 완료 여부 확인 (미인증 시 403)
2. 성별 유효성 검사 (`male`, `female`, `other`)
3. 출생 연도로 만 19세 이상 확인
4. 국가 코드 유효성 검사 (ISO 3166-1 alpha-2)
5. User 모델에 프로필 정보 저장

**응답**:
```json
{
  "ok": true,
  "profile": {
    "gender": "male",
    "birth_year": 1995,
    "country": "KR",
    "is_adult": true,
    "profile_completed": true
  }
}
```

### 4.4 Backend: 인증 상태 API 변경

**파일**: `backend/src/routes/status.js`

```
GET /me/verification-status
```

**응답**:
```json
{
  "social_login": true,
  "world_id_verified": true,
  "verification_level": "orb",
  "verified_at": "2026-02-06T12:00:00.000Z",
  "profile_completed": true,
  "profile": {
    "gender": "male",
    "is_adult": true,
    "country": "KR"
  }
}
```

### 4.5 Backend: onchain.js 변경

**파일**: `backend/src/services/onchain.js`

**삭제할 함수**:
- `registerOrUpdateDIDOnChain()` — DIDRegistry 컨트랙트 호출 불필요
- `getDIDInfo()` — DIDRegistry 조회 불필요
- `checkIssuerStatus()` — Issuer 관련 로직 불필요

**유지할 함수**:
- `getItemPrice()` — ItemPayment 컨트랙트 조회
- Provider/Wallet 초기화 로직 (ItemPayment용으로 유지)

**삭제할 환경 변수**:
- `DID_REGISTRY_ADDRESS`
- `ISSUER_PRIVATE_KEY` (ItemPayment에서 사용하지 않는다면)

### 4.6 Frontend: World ID 인증 컴포넌트

**파일**: `frontend/components/screens/WorldIDVerification.tsx` (신규)

> **IDKitWidget 주의사항** (`@worldcoin/idkit` v2.4.2 기준):
> - Next.js에서 **반드시 `dynamic import`로 SSR 비활성화** 필요 (브라우저 전용 API 의존)
> - `VerificationLevel` enum과 `ISuccessResult` 타입은 일반 import 가능 (값/타입이므로)
> - `handleVerify`가 **먼저** 호출되고 (서버 검증용), 성공 시 `onSuccess`가 호출됨
> - `handleVerify`에서 throw하면 위젯에 에러 화면이 표시됨
> - `credential_type` 프로퍼티는 deprecated → `verification_level` 사용

#### IDKitWidget Props 레퍼런스 (v2.4.2)

| Prop | 타입 | 필수 | 기본값 | 설명 |
|------|------|------|--------|------|
| `app_id` | `` `app_${string}` `` | O | - | Developer Portal에서 발급받은 앱 ID |
| `action` | `string` | O | - | Developer Portal에서 설정한 액션 이름 |
| `onSuccess` | `(result: ISuccessResult) => void` | O | - | 검증 성공 후 호출 (handleVerify 이후) |
| `handleVerify` | `(result: ISuccessResult) => Promise<void>` | - | - | 서버 검증용 콜백 (throw 시 에러 표시) |
| `onError` | `(error: IErrorState) => void` | - | - | 에러 발생 시 호출 |
| `verification_level` | `VerificationLevel` | - | `"orb"` | 최소 인증 수준 |
| `signal` | `string` | - | `""` | ZK proof에 바인딩할 임의 데이터 |
| `bridge_url` | `string` | - | `"https://bridge.worldcoin.org"` | 커스텀 Wallet Bridge URL |
| `autoClose` | `boolean` | - | `true` | 완료 후 자동 닫기 |

#### ISuccessResult 타입

```typescript
interface ISuccessResult {
  proof: string;                        // ABI-encoded ZK proof
  merkle_root: string;                  // ABI-encoded Merkle tree root
  nullifier_hash: string;               // ABI-encoded 고유 사용자 식별자
  verification_level: VerificationLevel; // "orb" | "device" | "secure_document" | "document"
  // credential_type은 deprecated — verification_level 사용
}
```

#### 컴포넌트 구현 예시

```tsx
'use client';

import dynamic from 'next/dynamic';
import { VerificationLevel } from '@worldcoin/idkit';
import type { ISuccessResult } from '@worldcoin/idkit';

// SSR 비활성화 필수 — IDKitWidget은 브라우저 전용
const IDKitWidget = dynamic(
  () => import('@worldcoin/idkit').then((mod) => mod.IDKitWidget),
  { ssr: false }
);

interface Props {
  onVerified: (result: { nullifier_hash: string; verification_level: string }) => void;
}

export default function WorldIDVerification({ onVerified }: Props) {
  // 1단계: 서버 검증 (handleVerify → 먼저 호출됨)
  // throw 시 위젯에 에러 표시, resolve 시 onSuccess 호출
  const handleVerify = async (proof: ISuccessResult) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/worldid/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': localStorage.getItem('user_id') || '',
      },
      body: JSON.stringify({
        proof: proof.proof,
        merkle_root: proof.merkle_root,
        nullifier_hash: proof.nullifier_hash,
        verification_level: proof.verification_level,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Verification failed');
    }
  };

  // 2단계: 성공 처리 (onSuccess → handleVerify 성공 후 호출됨)
  const onSuccess = (result: ISuccessResult) => {
    onVerified({
      nullifier_hash: result.nullifier_hash,
      verification_level: result.verification_level,
    });
  };

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      <h2 className="text-2xl font-bold">신원 인증</h2>
      <p className="text-gray-500 text-center">
        World ID로 인증하여 실제 사용자임을 증명하세요.
        <br />
        개인정보는 일절 수집되지 않습니다.
      </p>

      <IDKitWidget
        app_id={process.env.NEXT_PUBLIC_WORLD_APP_ID as `app_${string}`}
        action={process.env.NEXT_PUBLIC_WORLD_ACTION!}
        verification_level={VerificationLevel.Orb}
        handleVerify={handleVerify}
        onSuccess={onSuccess}
        autoClose
      >
        {({ open }) => (
          <button
            onClick={open}
            className="bg-black text-white rounded-full px-8 py-4 text-lg font-semibold"
          >
            World ID로 인증하기
          </button>
        )}
      </IDKitWidget>
    </div>
  );
}
```

### 4.7 Frontend: 간소화된 프로필 입력

**파일**: `frontend/components/screens/BasicProfileSetup.tsx` (신규)

기존 5단계 KYC 위자드(`KYCSetup.tsx`)를 대체하는 간소화된 3단계 프로필 입력:

**Step 1**: 성별 선택 (Male / Female)
**Step 2**: 출생 연도 입력 (만 19세 확인)
**Step 3**: 국가 선택 (KR, US, JP, CN, Other)

→ 신분증 업로드, 얼굴 인증 단계는 **삭제** (World ID Orb 인증이 대체)

### 4.8 Frontend: useWorldID 훅

**파일**: `frontend/lib/hooks/useWorldID.ts` (신규)

```typescript
interface WorldIDState {
  isVerified: boolean;
  verificationLevel: 'orb' | 'device' | null;
  verifiedAt: string | null;
  isLoading: boolean;
}

interface UseWorldIDReturn extends WorldIDState {
  checkVerificationStatus: () => Promise<void>;
  verify: (proof: WorldIDProof) => Promise<boolean>;
  logout: () => void;
}
```

**주요 기능**:
- `checkVerificationStatus()`: 서버에서 World ID 인증 상태 조회
- `verify(proof)`: World ID proof를 서버에 전송하여 검증
- `logout()`: 인증 상태 초기화

### 4.9 Frontend: 로그인 페이지 흐름 변경

**파일**: `frontend/app/login/page.tsx`

```
변경 전:
  LoginScreen → (소셜 로그인) → KYCSetup (5단계) → /app

변경 후:
  LoginScreen → (소셜 로그인) → WorldIDVerification → BasicProfileSetup (3단계: 성별/생년월일/국가) → /app
```

**상태 머신**:
```
[login] → 소셜 로그인 성공
  → [world_id] → World ID 인증 (이미 인증됨이면 스킵)
    → [profile] → 기본 프로필 입력 (이미 입력됨이면 스킵)
      → [app] → 메인 앱으로 이동
```

### 4.10 Frontend: 타입 정의

**파일**: `frontend/lib/types/worldid.ts` (신규)

```typescript
export interface WorldIDProof {
  proof: string;
  merkle_root: string;
  nullifier_hash: string;
  verification_level: 'orb' | 'device';
}

export interface WorldIDVerificationState {
  isVerified: boolean;
  verificationLevel: 'orb' | 'device' | null;
  verifiedAt: string | null;
}

export interface BasicProfile {
  gender: 'male' | 'female' | 'other';
  birthYear: number;
  country: string;       // ISO 3166-1 alpha-2 ("KR", "US", "JP" 등)
  isAdult: boolean;
  profileCompleted: boolean;
}

export interface UserVerificationStatus {
  socialLogin: boolean;
  worldIdVerified: boolean;
  verificationLevel: 'orb' | 'device' | null;
  verifiedAt: string | null;
  profileCompleted: boolean;
  profile: BasicProfile | null;
}
```

### 4.11 DIDRegistry 컨트랙트 처리

**`contracts/contracts/DIDRegistry.sol`** → **삭제**

이미 Verychain에 배포된 컨트랙트(`0x3799...c58`)는 그대로 두되, 더 이상 호출하지 않는다. 신규 배포 시 DIDRegistry는 제외한다.

`contracts/scripts/deploy.js`에서 DIDRegistry 배포 코드를 제거하고, ItemPayment 배포만 유지한다.

### 4.12 환경 변수 정리

**Frontend** (`frontend/env.local.example`):
```env
# 기존 유지
NEXT_PUBLIC_API_BASE_URL=https://verychat-public-api.verychat.xyz
NEXT_PUBLIC_CHAIN_ID=4613
NEXT_PUBLIC_RPC_URL=https://rpc.verylabs.io
NEXT_PUBLIC_CHAIN_NAME=Verychain
NEXT_PUBLIC_NATIVE_CURRENCY_SYMBOL=VERY
NEXT_PUBLIC_BLOCK_EXPLORER_URL=https://veryscan.io
NEXT_PUBLIC_ITEM_PAYMENT_ADDRESS=0x6f702F5a2d9cbf6280a0C926c3cD79A7007Db5A1

# 삭제
# NEXT_PUBLIC_DID_REGISTRY_ADDRESS=0x3799...  ← 삭제

# 추가
NEXT_PUBLIC_WORLD_APP_ID=app_xxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_WORLD_ACTION=verify_human
NEXT_PUBLIC_WORLD_VERIFICATION_LEVEL=orb
```

**Backend** (`backend/.env.example`):
```env
# 기존 유지
PORT=4000
MONGODB_URI=mongodb://localhost:27017/idateu
RPC_URL=https://rpc.verylabs.io
CHAIN_ID=4613
ITEM_PAYMENT_ADDRESS=0x6f702F5a2d9cbf6280a0C926c3cD79A7007Db5A1

# 삭제
# DID_REGISTRY_ADDRESS=0x3799...  ← 삭제
# ISSUER_PRIVATE_KEY=...          ← 삭제 (DID 발급용이었음)

# 추가
WORLD_APP_ID=app_xxxxxxxxxxxxxxxxxxxx
WORLD_ACTION=verify_human
```

---

## 5. API 엔드포인트 변경 요약

### 5.1 삭제되는 엔드포인트

| Method | Path | 이유 |
|--------|------|------|
| `POST` | `/kyc/submit` | World ID + 프로필 입력으로 대체 |
| `GET` | `/me/did-status` | `/me/verification-status`로 대체 |

### 5.2 신규 엔드포인트

| Method | Path | 용도 |
|--------|------|------|
| `POST` | `/worldid/verify` | World ID proof 검증 |
| `POST` | `/profile/setup` | 기본 프로필 입력 (성별/생년월일) |
| `GET` | `/me/verification-status` | 통합 인증 상태 조회 |

### 5.3 유지되는 엔드포인트

| Method | Path | 비고 |
|--------|------|------|
| `POST` | `/auth/social/callback` | 소셜 로그인 (그대로 유지) |
| `POST` | `/items/purchase/fiat` | 아이템 구매 (그대로 유지) |
| `GET` | `/items/me` | 내 아이템 조회 (그대로 유지) |
| `POST` | `/webhook/item-purchased` | 온체인 구매 웹훅 (그대로 유지) |
| `POST` | `/memex/link-wallet` | 지갑 연결 (그대로 유지) |

---

## 6. 데이터 마이그레이션

### 6.1 기존 사용자 처리

기존에 자체 DID로 인증된 사용자가 있다면:

1. `world_id_verified = false` 상태로 유지
2. 앱 접속 시 World ID 재인증 안내 표시
3. 기존 `did_commit`, `is_adult`, `gender`, `country_code` 필드는 DB에 보존하되 더 이상 사용하지 않음
4. 충분한 마이그레이션 기간 후 레거시 필드 삭제

### 6.2 MongoDB 마이그레이션 스크립트

두 가지 방식으로 실행 가능:

#### 방식 A: mongo shell 직접 실행 (권장 — 간단한 일회성 마이그레이션)

```bash
# Docker 환경
docker exec -it <mongo_container> mongosh idateu --eval '
  db.users.updateMany(
    {},
    {
      $set: {
        world_id_verified: false,
        world_id_nullifier: null,
        world_id_verification_level: null,
        world_id_verified_at: null,
        profile_gender: null,
        profile_birth_year: null,
        profile_country: null,
        profile_completed: false
      }
    }
  );
'

# 로컬 환경
mongosh mongodb://localhost:27017/idateu --file scripts/migrate-worldid.js
```

**스크립트 파일** (`scripts/migrate-worldid.js`):

```javascript
// 1. 모든 사용자에게 World ID 필드 추가
const addResult = db.users.updateMany(
  {},
  {
    $set: {
      world_id_verified: false,
      world_id_nullifier: null,
      world_id_verification_level: null,
      world_id_verified_at: null,
      profile_gender: null,
      profile_birth_year: null,
      profile_country: null,
      profile_completed: false,
    }
  }
);
print(`World ID 필드 추가: ${addResult.modifiedCount}건 업데이트`);

// 2. 기존 gender/country를 새 필드로 복사 (선택)
const genderMap = { 1: 'male', 2: 'female', 3: 'other' };
let migratedCount = 0;
db.users.find({ gender: { $ne: null } }).forEach(user => {
  db.users.updateOne(
    { _id: user._id },
    {
      $set: {
        profile_gender: genderMap[user.gender] || null,
        profile_country: user.country_code || null,
        // birth_year는 기존에 저장하지 않았으므로 재입력 필요
      }
    }
  );
  migratedCount++;
});
print(`기존 프로필 마이그레이션: ${migratedCount}건`);

// 3. nullifier_hash 유니크 인덱스 생성
db.users.createIndex(
  { world_id_nullifier: 1 },
  { unique: true, sparse: true, name: 'idx_world_id_nullifier' }
);
print('world_id_nullifier 유니크 인덱스 생성 완료');
```

#### 방식 B: Mongoose 기반 Node.js 스크립트 (복잡한 마이그레이션 시)

```bash
# 실행
node scripts/migrate-worldid-mongoose.js
```

```javascript
// scripts/migrate-worldid-mongoose.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/idateu';

async function migrate() {
  await mongoose.connect(MONGODB_URI);
  const User = mongoose.connection.collection('users');

  // 1. World ID 필드 추가
  const result = await User.updateMany({}, {
    $set: {
      world_id_verified: false,
      world_id_nullifier: null,
      world_id_verification_level: null,
      world_id_verified_at: null,
      profile_gender: null,
      profile_birth_year: null,
      profile_country: null,
      profile_completed: false,
    }
  });
  console.log(`World ID 필드 추가: ${result.modifiedCount}건`);

  // 2. 기존 데이터 마이그레이션
  const genderMap = { 1: 'male', 2: 'female', 3: 'other' };
  const users = await User.find({ gender: { $ne: null } }).toArray();
  for (const user of users) {
    await User.updateOne({ _id: user._id }, {
      $set: {
        profile_gender: genderMap[user.gender] || null,
        profile_country: user.country_code || null,
      }
    });
  }
  console.log(`기존 프로필 마이그레이션: ${users.length}건`);

  // 3. 인덱스 생성
  await User.createIndex(
    { world_id_nullifier: 1 },
    { unique: true, sparse: true }
  );
  console.log('인덱스 생성 완료');

  await mongoose.disconnect();
  console.log('마이그레이션 완료');
}

migrate().catch(err => {
  console.error('마이그레이션 실패:', err);
  process.exit(1);
});
```

> **참고**: 프로덕션 환경에서는 방식 B(Mongoose)를 권장. 에러 핸들링과 로깅이 더 체계적이며, `.env` 파일에서 DB 접속 정보를 자동으로 읽는다.

---

## 7. 구현 순서 (Phase)

### Phase 1: Backend 기반 작업

| 순서 | 작업 | 예상 범위 |
|------|------|-----------|
| 1-1 | User 모델에 World ID 필드 추가 | `models/User.js` |
| 1-2 | `@worldcoin/idkit` 백엔드 설치 | `package.json` |
| 1-3 | `/worldid/verify` 라우트 구현 | `routes/worldid.js` (신규) |
| 1-4 | `/profile/setup` 라우트 구현 | `routes/kyc.js` → 교체 |
| 1-5 | `/me/verification-status` 구현 | `routes/status.js` 수정 |
| 1-6 | `onchain.js`에서 DID 관련 함수 제거 | `services/onchain.js` |
| 1-7 | `index.js`에 World ID 라우트 등록 | `index.js` |
| 1-8 | 환경 변수 업데이트 | `.env.example` |

### Phase 2: Frontend 기반 작업

| 순서 | 작업 | 예상 범위 |
|------|------|-----------|
| 2-1 | `@worldcoin/idkit` 프론트엔드 설치 | `package.json` |
| 2-2 | World ID 타입 정의 | `lib/types/worldid.ts` (신규) |
| 2-3 | `useWorldID` 훅 구현 | `lib/hooks/useWorldID.ts` (신규) |
| 2-4 | `WorldIDVerification` 컴포넌트 구현 | `components/screens/` (신규) |
| 2-5 | `BasicProfileSetup` 컴포넌트 구현 | `components/screens/` (신규) |
| 2-6 | 로그인 페이지 흐름 변경 | `app/login/page.tsx` |
| 2-7 | `LoginScreen` 수정 (World ID 안내 추가) | `components/screens/LoginScreen.tsx` |
| 2-8 | 환경 변수 업데이트 | `env.local.example` |

### Phase 3: 정리 및 문서화

| 순서 | 작업 | 예상 범위 |
|------|------|-----------|
| 3-1 | 기존 DID 관련 코드 제거 | `useDID.ts`, `did.ts` 등 |
| 3-2 | DIDRegistry 컨트랙트 배포 스크립트 제거 | `contracts/scripts/deploy.js` |
| 3-3 | 아키텍처 문서 업데이트 | `docs/ARCHITECTURE.md` |
| 3-4 | README 업데이트 | `README.md` |
| 3-5 | 데이터 마이그레이션 스크립트 작성 | `scripts/migrate-worldid.js` |

---

## 8. World ID 검증 흐름 상세

### 8.1 전체 시퀀스 다이어그램

```
사용자          Frontend           Backend          World ID Cloud
  │                │                  │                  │
  │  1. 로그인 클릭  │                  │                  │
  │───────────────►│                  │                  │
  │                │  2. 소셜 로그인   │                  │
  │                │─────────────────►│                  │
  │                │  3. user_id 반환  │                  │
  │                │◄─────────────────│                  │
  │                │                  │                  │
  │  4. World ID    │                  │                  │
  │     버튼 클릭   │                  │                  │
  │───────────────►│                  │                  │
  │                │  5. IDKitWidget   │                  │
  │  6. QR 스캔     │     모달 표시     │                  │
  │  (World App)   │                  │                  │
  │                │  7. ZK Proof 수신 │                  │
  │                │                  │                  │
  │                │  8. proof 전송    │                  │
  │                │─────────────────►│                  │
  │                │                  │  9. proof 검증    │
  │                │                  │─────────────────►│
  │                │                  │  10. 검증 결과    │
  │                │                  │◄─────────────────│
  │                │                  │                  │
  │                │                  │  11. nullifier    │
  │                │                  │      중복 체크     │
  │                │                  │  12. DB 저장      │
  │                │                  │                  │
  │                │  13. 성공 응답    │                  │
  │                │◄─────────────────│                  │
  │                │                  │                  │
  │  14. 프로필     │                  │                  │
  │      입력 화면  │                  │                  │
  │───────────────►│                  │                  │
  │                │  15. 프로필 저장   │                  │
  │                │─────────────────►│                  │
  │                │  16. 완료         │                  │
  │                │◄─────────────────│                  │
  │                │                  │                  │
  │  17. /app 이동  │                  │                  │
  │◄───────────────│                  │                  │
```

### 8.2 World ID Proof 구조

```typescript
// IDKitWidget에서 반환되는 proof 객체
{
  proof: "0x...",           // ABI-encoded ZK proof
  merkle_root: "0x...",     // Merkle tree root
  nullifier_hash: "0x...",  // 앱+액션별 고유 사용자 식별자
  verification_level: "orb" // "orb" 또는 "device"
}
```

### 8.3 nullifier_hash 동작 원리

```
nullifier_hash = f(identity_secret, app_id, action)
```

- 동일 사용자 + 동일 앱 + 동일 액션 → **항상 같은 nullifier_hash**
- 다른 앱이나 다른 액션 → **완전히 다른 nullifier_hash**
- nullifier_hash로는 사용자의 실제 신원을 역추적할 수 없음 (프라이버시 보장)

---

## 9. 보안 고려사항

### 9.1 검증 보안

| 항목 | 대응 |
|------|------|
| Proof 위조 | World ID Cloud API에서 ZK proof 검증 |
| Replay 공격 | nullifier_hash 중복 체크로 방지 |
| 중복 계정 | 1인 1 nullifier_hash로 원천 차단 |
| MITM 공격 | HTTPS 통신 + proof 무결성 검증 |

### 9.2 프라이버시

- World ID는 ZK Proof 기반이므로 서버가 사용자의 생체 정보를 알 수 없음
- nullifier_hash는 앱별로 다르므로 앱 간 사용자 추적 불가
- 성별/생년월일은 서버 DB에만 저장 (온체인 저장 X → 기존보다 프라이버시 향상)

### 9.3 가용성

- World ID Cloud API 장애 시 인증 불가 → 에러 핸들링 및 재시도 로직 필요
- World App 미설치 사용자 → Device Level 인증으로 폴백 옵션 제공 검토

---

## 10. 테스트 계획

### 10.1 World ID Simulator

World ID Developer Portal에서 제공하는 **Simulator**를 사용하여 실제 World App 없이 테스트 가능:

1. Developer Portal에서 앱 생성 시 Staging 모드 활성화
2. Simulator URL로 접속하여 가상 인증 수행
3. 프로덕션 전환 시 Staging → Production 모드 변경

### 10.2 테스트 시나리오

#### 정상 흐름

| 시나리오 | 기대 결과 |
|----------|-----------|
| 정상 인증 (Orb) | 인증 성공, nullifier 저장, 프로필 입력으로 이동 |
| 정상 인증 (Device) | 인증 성공 (설정에 따라 거부 가능) |
| 프로필 입력 완료 | 성별/생년월일/국가 저장, 메인 앱으로 이동 |
| 이미 인증된 사용자 재방문 | World ID 단계 스킵, 프로필 확인 후 앱 이동 |
| 기존 DID 사용자 재방문 | World ID 재인증 안내 표시 |

#### 에러 및 예외 처리

| 시나리오 | 기대 결과 |
|----------|-----------|
| 유효하지 않은 proof | 400 에러, 위젯에 에러 화면 표시 |
| 동일 World ID로 재인증 (중복) | 409 에러, "이미 등록된 World ID" 메시지 |
| 미인증 상태에서 프로필 입력 시도 | 403 에러 |
| 프로필 미입력 상태에서 매칭 시도 | 매칭 기능 접근 차단 |
| 만 19세 미만 생년월일 입력 | 프로필 저장 거부, 성인 인증 실패 메시지 |

#### 네트워크 및 외부 서비스 장애

| 시나리오 | 기대 결과 |
|----------|-----------|
| World ID Cloud API 장애 (5xx) | 502 에러, "인증 서비스 일시 장애" 메시지, 재시도 버튼 표시 |
| 네트워크 타임아웃 (요청 10초 초과) | 504 에러, "요청 시간 초과" 메시지, 재시도 안내 |
| World ID Cloud API 느린 응답 | 로딩 스피너 표시, 타임아웃까지 대기 |
| 백엔드 서버 다운 | fetch 실패, "서버에 연결할 수 없습니다" 메시지 |
| World App 연결 끊김 (QR 스캔 후) | IDKitWidget 내부 에러 → onError 콜백 호출 |

#### 재시도 및 세션 관리

| 시나리오 | 기대 결과 |
|----------|-----------|
| 인증 실패 후 동일 세션에서 재시도 | 위젯 재오픈 가능, 새 proof 생성 후 재검증 |
| 브라우저 새로고침 후 재시도 | localStorage에서 인증 상태 복원, 미인증이면 재인증 |
| 소셜 로그인 세션 만료 후 World ID 시도 | 401 에러, 소셜 로그인 페이지로 리다이렉트 |
| proof 검증 성공 but DB 저장 실패 | 500 에러, 재시도 시 동일 nullifier로 재검증 가능 |

---

## 11. 아키텍처 변경 전후 비교

### 변경 전

```
┌────────────┐     ┌────────────┐     ┌──────────────────┐
│  Frontend  │────►│  Backend   │────►│  DIDRegistry     │
│            │     │            │     │  (Verychain)     │
│ KYCSetup   │     │ /kyc/submit│     │                  │
│ (5 steps)  │     │ onchain.js │     │ isAdult, gender  │
│            │     │ crypto.js  │     │ countryCommit    │
└────────────┘     └────────────┘     └──────────────────┘
```

### 변경 후

```
┌────────────┐     ┌────────────┐     ┌──────────────────┐
│  Frontend  │────►│  Backend   │────►│  World ID Cloud  │
│            │     │            │     │  (Worldcoin API) │
│ IDKitWidget│     │ /worldid/  │     │                  │
│ (QR scan)  │     │   verify   │     │  ZK Proof 검증    │
│            │     │            │     │                  │
│ Profile    │     │ /profile/  │     └──────────────────┘
│ (2 steps)  │     │   setup    │
│            │     │            │     ┌──────────────────┐
│            │     │            │     │  MongoDB         │
│            │     │            │────►│  nullifier_hash  │
│            │     │            │     │  gender, birth   │
└────────────┘     └────────────┘     └──────────────────┘

                                      ┌──────────────────┐
                                      │  ItemPayment     │
                                      │  (Verychain)     │
                                      │  (변경 없음)      │
                                      └──────────────────┘
```

---

## 12. 참고 자료

- [World ID 공식 문서](https://docs.world.org/world-id)
- [IDKit SDK GitHub](https://github.com/worldcoin/idkit-js)
- [World ID Developer Portal](https://developer.worldcoin.org)
- [Cloud Verification API](https://docs.world.org/world-id/id/cloud)
- [@worldcoin/idkit npm](https://www.npmjs.com/package/@worldcoin/idkit)
- [기존 아키텍처 문서](./ARCHITECTURE.md)
