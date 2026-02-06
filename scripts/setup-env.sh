#!/bin/bash

# IDateU Verychain 환경 변수 설정 스크립트
# 사용법: ./scripts/setup-env.sh

set -e

echo "🚀 IDateU Verychain 환경 변수 설정"
echo "=================================="
echo ""

# 색상 정의
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 배포된 컨트랙트 주소 입력
echo -e "${YELLOW}배포된 컨트랙트 주소를 입력하세요:${NC}"
read -p "DID_REGISTRY_ADDRESS: " DID_REGISTRY_ADDRESS
read -p "ITEM_PAYMENT_ADDRESS: " ITEM_PAYMENT_ADDRESS
read -p "EOA_WALLET_ADDRESS (선택사항): " EOA_WALLET_ADDRESS

# Issuer Private Key 입력
echo ""
echo -e "${YELLOW}Issuer Private Key를 입력하세요 (DIDRegistry의 issuer 권한이 있는 지갑):${NC}"
read -sp "ISSUER_PRIVATE_KEY: " ISSUER_PRIVATE_KEY
echo ""

# RPC URL 확인
read -p "RPC URL (기본값: https://rpc.verychain.io): " RPC_URL
RPC_URL=${RPC_URL:-https://rpc.verychain.io}

# Backend .env 파일 생성
echo ""
echo -e "${GREEN}Backend .env 파일 생성 중...${NC}"
cat > backend/.env << EOF
PORT=4000
MONGODB_URI=mongodb://localhost:27017/idateu

# Blockchain Network
CHAIN_ID=4613
RPC_URL=${RPC_URL}
CHAIN_NAME=Verychain
NATIVE_CURRENCY_SYMBOL=VERY
NATIVE_CURRENCY_NAME=Verychain
BLOCK_EXPLORER_URL=https://veryscan.io

# Smart Contract Addresses
DID_REGISTRY_ADDRESS=${DID_REGISTRY_ADDRESS}
ITEM_PAYMENT_ADDRESS=${ITEM_PAYMENT_ADDRESS}
EOA_WALLET_ADDRESS=${EOA_WALLET_ADDRESS:-}

# Issuer Private Key
ISSUER_PRIVATE_KEY=${ISSUER_PRIVATE_KEY}
EOF

echo -e "${GREEN}✅ Backend .env 파일이 생성되었습니다: backend/.env${NC}"

# Frontend .env.local 파일 생성
echo ""
echo -e "${GREEN}Frontend .env.local 파일 생성 중...${NC}"
cat > frontend/.env.local << EOF
NEXT_PUBLIC_API_BASE_URL=https://insectarium-public-api.memex.xyz
NEXT_PUBLIC_BACKEND_API_URL=http://localhost:4000

# Blockchain Network Configuration
NEXT_PUBLIC_CHAIN_ID=4613
NEXT_PUBLIC_RPC_URL=${RPC_URL}
NEXT_PUBLIC_CHAIN_NAME=Verychain
NEXT_PUBLIC_NATIVE_CURRENCY_SYMBOL=VERY
NEXT_PUBLIC_NATIVE_CURRENCY_NAME=Verychain
NEXT_PUBLIC_BLOCK_EXPLORER_URL=https://veryscan.io

# Smart Contract Addresses
NEXT_PUBLIC_DID_REGISTRY_ADDRESS=${DID_REGISTRY_ADDRESS}
NEXT_PUBLIC_ITEM_PAYMENT_ADDRESS=${ITEM_PAYMENT_ADDRESS}
NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS=
EOF

echo -e "${GREEN}✅ Frontend .env.local 파일이 생성되었습니다: frontend/.env.local${NC}"

echo ""
echo -e "${GREEN}✨ 환경 변수 설정이 완료되었습니다!${NC}"
echo ""
echo -e "${YELLOW}⚠️  보안 주의사항:${NC}"
echo "  - .env 파일은 절대 공개 저장소에 커밋하지 마세요"
echo "  - ISSUER_PRIVATE_KEY는 안전하게 보관하세요"
echo "  - 프로덕션 환경에서는 시크릿 관리 서비스를 사용하세요"
echo ""

