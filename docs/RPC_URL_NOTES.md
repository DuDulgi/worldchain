# Verychain RPC URL 확인

Verychain의 RPC URL은 다음 중 하나일 수 있습니다:

## 가능한 RPC URL

1. **https://rpc.verychain.io** (현재 설정값)
2. **https://rpc.verylabs.io** (대안)

## RPC URL 확인 방법

### 방법 1: 공식 문서 확인
- Verychain 공식 문서 또는 웹사이트에서 확인
- Veryscan.io에서 네트워크 정보 확인

### 방법 2: MetaMask에서 확인
1. MetaMask를 열고 네트워크 추가
2. 네트워크 정보에서 RPC URL 확인

### 방법 3: 직접 테스트
다음 명령어로 RPC URL을 테스트할 수 있습니다:

```bash
# curl을 사용한 테스트
curl -X POST https://rpc.verychain.io \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}'

# 또는
curl -X POST https://rpc.verylabs.io \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}'
```

응답에서 `"result": "0x1205"` (4613의 16진수)가 나오면 올바른 RPC URL입니다.

## RPC URL 업데이트

RPC URL이 다르다면 다음 파일들을 업데이트하세요:

1. `backend/.env` - `RPC_URL` 값
2. `frontend/.env.local` - `NEXT_PUBLIC_RPC_URL` 값
3. `contracts/.env` - `RPC_URL` 값
4. `contracts/hardhat.config.js` - `verychain` 네트워크의 `url` 값

## 참고

- RPC URL은 네트워크 제공자가 변경할 수 있습니다
- 공식 문서를 정기적으로 확인하는 것이 좋습니다
- 여러 RPC 제공업체가 있을 수 있습니다 (예: Infura, Alchemy 등)

