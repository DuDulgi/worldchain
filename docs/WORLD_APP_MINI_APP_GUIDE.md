# World App 미니앱 전환 가이드

> VeryChat-IDateu를 World App 내부에서 동작하는 미니앱으로 제공하기 위한 구현 가이드

---

## 1. 개요

### 1.1 목적

현재 VeryChat-IDateu는 **독립 웹앱**으로 개발되어 있으며, 브라우저에서 접속 후 IDKitWidget(QR 스캔)으로 World ID 인증을 수행한다. 본 문서는 동일 서비스를 **World App 미니앱**으로 출력하여 다음을 달성한다:

- **World App 유저 직접 노출**: 미니앱 스토어를 통해 수백만 World App 사용자에게 배포
- **인증 UX 단순화**: 미니앱 내부에서는 QR 스캔 불필요, 네이티브 드로어로 즉시 World ID 인증
- **지갑·결제 통합**: World App 지갑과 연동하여 아이템 결제 등 Web3 기능 원활 지원
- **단일 코드베이스 유지**: 브라우저/미니앱 환경 분기로 동일 프론트엔드 재사용

### 1.2 관련 문서와의 관계

| 문서 | 역할 |
|------|------|
| [WORLD_ID_MIGRATION.md](./WORLD_ID_MIGRATION.md) | 웹앱 기준 World ID 인증(IDKitWidget + QR) 마이그레이션 |
| **본 문서** | World App WebView 내 미니앱 출력, MiniKit-JS 기반 Verify/Wallet Auth 적용 |

World ID 마이그레이션(WORLD_ID_MIGRATION.md)이 완료된 후, 또는 병행하여 미니앱 전환을 진행한다.

### 1.3 World App 미니앱 개념

- **정의**: World App 내부 WebView에서 실행되는 웹 애플리케이션
- **SDK**: MiniKit-JS (`@worldcoin/minikit-js`) — World ID Verify, Wallet Auth, Pay 등 명령 제공
- **배포**: Developer Portal에서 제출 후 승인 시 미니앱 스토어에 노출
- **참고**: [World Mini Apps 공식 문서](https://docs.world.org/mini-apps)

---

## 2. 아키텍처 변경

### 2.1 웹앱 vs 미니앱 비교

| 항목 | 웹앱 (기존/대상) | 미니앱 (World App 내) |
|------|------------------|------------------------|
| **실행 환경** | 브라우저 | World App WebView |
| **World ID 인증** | IDKitWidget → QR 스캔 → World App 앱 실행 | MiniKit `verify` → 네이티브 드로어 (QR 불필요) |
| **로그인** | 소셜 로그인 + World ID | **Wallet Auth**(권장) 또는 소셜 로그인 |
| **지갑** | MetaMask 등 외부 지갑 연결 | World App 내장 지갑 (MiniKit `walletAuth`) |
| **결제** | MemeX 지갑 + ItemPayment | World App Pay / Send Transaction |
| **접근 경로** | URL 직접 입력, 링크 | 미니앱 스토어, 홈, 딥링크 |

### 2.2 미니앱 실행 구조

```
┌─────────────────────────────────────────────────────────────────┐
│                       World App (네이티브)                        │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │  WebView                                                    │ │
│  │  ┌───────────────────────────────────────────────────────┐  │ │
│  │  │  VeryChat-IDateu (Next.js)                            │  │ │
│  │  │  - MiniKitProvider                                    │  │ │
│  │  │  - MiniKit.commands.verify / walletAuth / pay         │  │ │
│  │  │  - Backend API 호출                                   │  │ │
│  │  └───────────────────────────────────────────────────────┘  │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                              │                                    │
│                              │ MiniKit postMessage                 │
│                              ▼                                    │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │  World App 네이티브 레이어                                   │ │
│  │  - Verify 드로어, Pay UI, 지갑 서명                         │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. 기술 스택 및 의존성

### 3.1 추가 패키지

| 패키지 | 버전 | 용도 |
|--------|------|------|
| `@worldcoin/minikit-js` | ^2.x | MiniKit SDK — Verify, Wallet Auth, Pay 등 |

> **참고**: 미니앱에서는 `@worldcoin/idkit`(IDKitWidget)을 사용하지 않는다. World App 내부이므로 MiniKit의 `verify` 명령이 QR 없이 네이티브 UI를 띄운다.

### 3.2 설치

```bash
cd frontend
pnpm add @worldcoin/minikit-js
# 또는
npm install @worldcoin/minikit-js
```

---

## 4. MiniKit-JS 적용

### 4.1 MiniKitProvider 래핑

**파일**: `frontend/app/layout.tsx`

루트 레이아웃에 `MiniKitProvider`를 추가하여 MiniKit을 앱 전역에서 사용 가능하게 한다.

```tsx
import { MiniKitProvider } from '@worldcoin/minikit-js/minikit-provider';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <MiniKitProvider>
        <body>{children}</body>
      </MiniKitProvider>
    </html>
  );
}
```

### 4.2 환경 감지

미니앱(World App WebView) 실행 여부를 `MiniKit.isInstalled()`로 판별한다.

```typescript
import { MiniKit } from '@worldcoin/minikit-js';

if (MiniKit.isInstalled()) {
  // World App 내부 → MiniKit verify, walletAuth 사용
} else {
  // 브라우저 → IDKitWidget (QR) 또는 소셜 로그인
}
```

### 4.3 MiniKit 초기화 컨텍스트

미니앱 실행 시 `MiniKit` 객체 또는 `window.WorldApp`에서 다음 정보를 얻을 수 있다:

| 필드 | 설명 |
|------|------|
| `MiniKit.user` | `walletAddress`, `username`, `profilePictureUrl`, `permissions` |
| `MiniKit.location` | `chat` \| `home` \| `app-store` \| `deep-link` \| `wallet-tab` |
| `MiniKit.deviceProperties` | `safeAreaInsets`, `deviceOS`, `worldAppVersion` |
| `MiniKit.walletAddress` | Wallet Auth 완료 후 지갑 주소 |

---

## 5. World ID Verify 전환

### 5.1 IDKitWidget vs MiniKit Verify

| 항목 | IDKitWidget (웹앱) | MiniKit Verify (미니앱) |
|------|---------------------|--------------------------|
| **호출 방식** | React 컴포넌트 렌더 | `MiniKit.commandsAsync.verify()` |
| **사용자 동작** | QR 코드 스캔 (별도 기기) | World App 내 네이티브 드로어 확인 |
| **app_id** | 필수 전달 | MiniKit이 자동 주입 (미니앱 컨텍스트) |
| **결과** | `ISuccessResult` (proof, nullifier_hash 등) | 동일 구조 |

### 5.2 MiniKit Verify 사용 예시

**파일**: `frontend/lib/hooks/useWorldID.ts` (또는 별도 `useMiniKitVerify.ts`)

```typescript
import { MiniKit, VerifyCommandInput, VerificationLevel } from '@worldcoin/minikit-js';

export async function verifyWithMiniKit(): Promise<{
  proof: string;
  merkle_root: string;
  nullifier_hash: string;
  verification_level: string;
} | null> {
  if (!MiniKit.isInstalled()) return null;

  const verifyPayload: VerifyCommandInput = {
    action: process.env.NEXT_PUBLIC_WORLD_ACTION || 'verify_human',
    verification_level: VerificationLevel.Orb,
  };

  const { finalPayload } = await MiniKit.commandsAsync.verify(verifyPayload);

  if (finalPayload.status === 'error') return null;

  const payload = finalPayload as {
    status: 'success';
    proof: string;
    merkle_root: string;
    nullifier_hash: string;
    verification_level: string;
  };

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/worldid/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      proof: payload.proof,
      merkle_root: payload.merkle_root,
      nullifier_hash: payload.nullifier_hash,
      verification_level: payload.verification_level,
    }),
  });

  if (!res.ok) throw new Error((await res.json()).error || 'Verification failed');

  return payload;
}
```

### 5.3 통합 인증 흐름 (환경 분기)

```
[미니앱] MiniKit.isInstalled() === true
  → MiniKit.commandsAsync.verify() 호출
  → 백엔드 /worldid/verify 검증
  → BasicProfileSetup (성별/생년월일/국가) → /app

[웹앱] MiniKit.isInstalled() === false
  → IDKitWidget 표시 (QR 스캔)
  → 동일 백엔드 /worldid/verify 검증
  → BasicProfileSetup → /app
```

---

## 6. Wallet Auth (미니앱 로그인)

### 6.1 Verify vs Wallet Auth 역할

World 공식 문서에 따르면:

- **Verify**: "고유 인간" 증명 (Sybil 방지) — 기능 게이팅용
- **Wallet Auth**: **로그인용** — 지갑 주소, 사용자명, 프로필 이미지 제공

> "Use Wallet Authentication as the primary auth flow. Do not use the Verify command for login purposes."  
> ([Wallet Auth 문서](https://docs.world.org/mini-apps/commands/wallet-auth))

### 6.2 미니앱 권장 인증 흐름

| 단계 | 명령 | 용도 |
|------|------|------|
| 1 | **Wallet Auth** | 로그인 (지갑 주소, username, profilePictureUrl 획득) |
| 2 | **Verify** | Sybil 방지 (1인 1계정, 매칭 등 기능 게이팅) |
| 3 | **BasicProfileSetup** | 성별/생년월일/국가 (서버 DB 저장) |

### 6.3 Wallet Auth 구현 개요

1. **백엔드**: `/api/nonce` (GET) — nonce 생성 후 쿠키에 저장
2. **프론트**: `MiniKit.commandsAsync.walletAuth({ nonce, ... })` 호출
3. **응답**: `message`, `signature`, `address` 수신
4. **백엔드**: `/api/complete-siwe` (POST) — SIWE 검증, 세션 생성

상세 구현은 [Wallet Auth 문서](https://docs.world.org/mini-apps/commands/wallet-auth) 참조.

---

## 7. 기타 MiniKit 명령 매핑

VeryChat-IDateu 기능과 MiniKit 명령 매핑:

| 앱 기능 | MiniKit 명령 | 비고 |
|---------|--------------|------|
| World ID 인증 (Sybil 방지) | `verify` | 매칭/좋아요 등 게이팅 |
| 로그인 (미니앱) | `wallet-auth` | 지갑 주소, 사용자 정보 |
| 유료 아이템 결제 | `pay` 또는 `send-transaction` | World App 지갑 사용 |
| MemeX 지갑 연결 | `wallet-auth` | World App = MemeX 연동 가정 시 |
| 푸시 알림 | `request-permission` → `send-notifications` | 매칭/채팅 알림 |
| 공유 | `share` | 프로필/매칭 결과 공유 |

---

## 8. Webview 제약 사항

World App WebView 스펙 ([문서](https://docs.world.org/mini-apps/more/webview-spec)):

### 8.1 지원 기능

- **WebView 엔진**: Android WebView, iOS WKWebView
- **카메라/파일**: 권한 허용 시 접근 가능
- **쿠키/스토리지**: Android 명시적 활성화, iOS 기본 지원
- **위치**: `navigator.geolocation` 지원

### 8.2 제한 사항

| 항목 | 제한 |
|------|------|
| **새 창** | 금지. 모든 이동은 현재 WebView 내에서만 |
| **줌** | iOS에서 비활성화 |
| **Alert** | iOS에서 미지원 — `alert()` 대신 커스텀 모달 사용 |

### 8.3 대응

- `window.open()` 사용 금지, Next.js 라우팅만 사용
- `alert()` / `confirm()` 대신 shadcn Dialog, Sonner Toast 등 UI 컴포넌트 사용
- 외부 결제/리다이렉트 플로우는 World App Pay 명령으로 대체 검토

---

## 9. 변경 대상 파일 목록

### 9.1 수정

| 파일 | 변경 내용 |
|------|-----------|
| `frontend/app/layout.tsx` | `MiniKitProvider` 래핑 |
| `frontend/lib/hooks/useWorldID.ts` | `MiniKit.isInstalled()` 분기, MiniKit `verify` 호출 |
| `frontend/components/screens/WorldIDVerification.tsx` | 미니앱일 때 IDKitWidget 대신 MiniKit verify 버튼 |
| `frontend/app/login/page.tsx` | 미니앱일 때 Wallet Auth 플로우 추가 |
| `frontend/package.json` | `@worldcoin/minikit-js` 추가 |

### 9.2 신규 생성 (선택)

| 파일 | 용도 |
|------|------|
| `frontend/lib/hooks/useMiniKit.ts` | MiniKit 환경 감지, Verify/WalletAuth 래핑 |
| `frontend/lib/utils/minikit-env.ts` | `isMiniApp(): boolean` 유틸 |
| `frontend/app/api/nonce/route.ts` | Wallet Auth nonce 생성 |
| `frontend/app/api/complete-siwe/route.ts` | SIWE 검증 및 세션 생성 |

### 9.3 백엔드

- `/worldid/verify`: 기존과 동일 (proof 검증)
- Wallet Auth용 `/api/nonce`, `/api/complete-siwe`는 Next.js API Route 또는 백엔드 Express 라우트로 구현 가능

---

## 10. 배포 및 미니앱 스토어

### 10.1 사전 요건

1. [Developer Portal](https://developer.worldcoin.org)에서 앱 등록
2. 앱 URL (미니앱 호스팅 주소) 설정
3. [App Guidelines](https://docs.world.org/mini-apps/guidelines/app-guidelines), [Design Guidelines](https://docs.world.org/mini-apps/guidelines/design-guidelines) 준수
4. [App Review Guidelines](https://docs.world.org/mini-apps/guidelines/policy) 확인

### 10.2 제출 절차

1. Developer Portal에서 미니앱 제출
2. 심사 후 승인 시 미니앱 스토어에 노출
3. 거절 시 [문서](https://docs.world.org/mini-apps/quick-start/app-store) 안내에 따라 @MateoSauton (Telegram) 문의

### 10.3 호스팅

- 미니앱은 HTTPS URL로 제공되는 웹앱이어야 함
- Vercel 등에 배포한 Next.js 앱 URL을 Developer Portal에 등록

---

## 11. 테스트

### 11.1 로컬 테스트

- `MiniKit.isInstalled()`는 World App WebView 내에서만 `true`
- 브라우저에서는 `false` → IDKitWidget/소셜 로그인 플로우로 폴백
- World App Simulator 또는 실제 기기에서 미니앱 URL로 접속하여 테스트

### 11.2 미니앱 테스트 절차

1. World App 설치 (iOS/Android)
2. 개발용 미니앱 URL을 딥링크로 열기: `worldapp://mini-app?app_id=app_xxx&path=/`
3. Wallet Auth, Verify, Pay 등 동작 확인
4. [Testing 문서](https://docs.world.org/mini-apps/quick-start/testing) 참조

### 11.3 환경 분기 테스트

| 환경 | `MiniKit.isInstalled()` | Verify 방식 | 로그인 |
|------|-------------------------|-------------|--------|
| 브라우저 | false | IDKitWidget (QR) | 소셜 로그인 |
| World App WebView | true | MiniKit verify | Wallet Auth |

---

## 12. 구현 Phase

### Phase 1: MiniKit 기반 환경 구축

| 순서 | 작업 | 예상 범위 |
|------|------|-----------|
| 1-1 | `@worldcoin/minikit-js` 설치 | `package.json` |
| 1-2 | `MiniKitProvider` 레이아웃 래핑 | `app/layout.tsx` |
| 1-3 | `useMiniKit` 또는 `useWorldID`에 `MiniKit.isInstalled()` 분기 추가 | `lib/hooks/` |
| 1-4 | WorldIDVerification에서 미니앱 시 MiniKit verify 사용 | `components/screens/` |

### Phase 2: Wallet Auth (미니앱 로그인)

| 순서 | 작업 | 예상 범위 |
|------|------|-----------|
| 2-1 | `/api/nonce` 라우트 구현 | `app/api/nonce/route.ts` |
| 2-2 | `/api/complete-siwe` 라우트 구현 | `app/api/complete-siwe/route.ts` |
| 2-3 | 로그인 페이지에 Wallet Auth 버튼 (미니앱일 때만) | `app/login/page.tsx` |
| 2-4 | 백엔드와 세션 연동 (필요 시) | `backend/` |

### Phase 3: 결제 및 부가 기능

| 순서 | 작업 | 예상 범위 |
|------|------|-----------|
| 3-1 | Pay / Send Transaction 명령 연동 (아이템 구매) | `ItemStore.tsx` 등 |
| 3-2 | Alert/Confirm → 커스텀 모달 교체 | 전역 |
| 3-3 | 새 창/외부 리다이렉트 사용 제거 | 전역 |

### Phase 4: 스토어 제출

| 순서 | 작업 | 예상 범위 |
|------|------|-----------|
| 4-1 | App Guidelines, Design Guidelines 준수 점검 | 전체 |
| 4-2 | Developer Portal에 미니앱 URL 등록 및 제출 | - |
| 4-3 | 심사 피드백 대응 | - |

---

## 13. 참고 자료

- [World Mini Apps 개요](https://docs.world.org/mini-apps)
- [MiniKit-JS Getting Started](https://docs.world.org/mini-apps/quick-start/installing)
- [MiniKit-JS GitHub](https://github.com/worldcoin/minikit-js)
- [Verify 명령](https://docs.world.org/mini-apps/commands/verify)
- [Wallet Auth 명령](https://docs.world.org/mini-apps/commands/wallet-auth)
- [Webview 스펙](https://docs.world.org/mini-apps/more/webview-spec)
- [Mini App Store 제출](https://docs.world.org/mini-apps/quick-start/app-store)
- [App Guidelines](https://docs.world.org/mini-apps/guidelines/app-guidelines)
- [기존 World ID 마이그레이션 문서](./WORLD_ID_MIGRATION.md)
- [시스템 아키텍처](./ARCHITECTURE.md)
