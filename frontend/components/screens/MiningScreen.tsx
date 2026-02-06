'use client';
import { useState, useEffect } from "react";
import { Settings, Users, Plus } from "lucide-react";
import { useWallet } from "@/lib/hooks";
import { getNativeBalance } from "@/lib/utils/wallet";
import { ethers } from "ethers";

const verychatImage = "/assets/verychat.png";
const coupangIcon = "/assets/coupang-icon.png";
const bithumbIcon = "/assets/bithumb-icon.png";

interface MiningScreenProps {
  isMemeXConnected: boolean;
  onConnectMemeX: () => void;
}

export default function MiningScreen({ isMemeXConnected, onConnectMemeX }: MiningScreenProps) {
  const { address, isConnected } = useWallet();
  const [balance, setBalance] = useState<string>("295.2");
  const [miningAmount, setMiningAmount] = useState<string>("14.4");
  const [timer, setTimer] = useState<string>("07:16:44");
  const [friendsCount, setFriendsCount] = useState<number>(2);
  const [miningPower, setMiningPower] = useState<number>(3);
  const [userName, setUserName] = useState<string>("dulgi_530");
  const [progress, setProgress] = useState<number>(65);

  // 잔액 조회
  useEffect(() => {
    const fetchBalance = async () => {
      if (isConnected && address) {
        try {
          const nativeBalance = await getNativeBalance(address);
          const formatted = ethers.formatEther(nativeBalance);
          setBalance(parseFloat(formatted).toFixed(1));
        } catch (error) {
          console.error('잔액 조회 실패:', error);
        }
      }
    };
    fetchBalance();
  }, [isConnected, address]);

  // 타이머 시뮬레이션
  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => {
        const [hours, minutes, seconds] = prev.split(':').map(Number);
        let newSeconds = seconds - 1;
        let newMinutes = minutes;
        let newHours = hours;

        if (newSeconds < 0) {
          newSeconds = 59;
          newMinutes -= 1;
        }
        if (newMinutes < 0) {
          newMinutes = 59;
          newHours -= 1;
        }
        if (newHours < 0) {
          newHours = 23;
        }

        return `${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(2, '0')}:${String(newSeconds).padStart(2, '0')}`;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[#0c041e] relative size-full overflow-auto" data-name="Mining">
      {/* Header Section */}
      <div className="px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-white text-2xl font-bold">Mining</h1>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Users className="size-5 text-white" />
              <span className="text-white text-sm">{friendsCount}</span>
            </div>
            <button className="size-8 rounded-full bg-white flex items-center justify-center">
              <Plus className="size-4 text-[#0c041e]" />
            </button>
            <div className="size-8 rounded-full bg-white/10 flex items-center justify-center">
              <img src={verychatImage} alt="VeryChat" className="size-6 object-contain" />
            </div>
            <Settings className="size-5 text-white" />
          </div>
        </div>

        {/* User ID and Mining Power */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-white/70 text-sm">@{userName}</span>
            <div className="flex items-center gap-1">
              <img src={verychatImage} alt="VeryChat" className="size-4 object-contain" />
              <span className="text-white text-sm">마이닝 파워 X{miningPower}</span>
              <span className="text-white/50 text-xs">&gt;</span>
            </div>
          </div>
        </div>

        {/* Promotional Banner */}
        <div className="bg-gray-700/50 rounded-lg px-4 py-2 flex items-center justify-between mb-4">
          <span className="text-white text-sm">친구 3명 만들고 1000 VERY 받기</span>
          <span className="text-white/70 text-xs">선착순 1만명</span>
        </div>

        {/* Balance and History */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <img src={verychatImage} alt="VERY" className="size-6 object-contain" />
            <span className="text-white text-lg font-semibold">{balance}</span>
          </div>
          <button className="flex items-center gap-1 text-white/70 text-sm">
            <div className="flex flex-col gap-0.5">
              <div className="w-3 h-0.5 bg-white/70"></div>
              <div className="w-3 h-0.5 bg-white/70"></div>
              <div className="w-3 h-0.5 bg-white/70"></div>
            </div>
            <span>history</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex gap-4 px-4 pb-20">
        {/* Left Column - Boosters and Ads */}
        <div className="flex flex-col gap-3 w-24">
          {/* Friend Mining Boost Banner */}
          <div className="bg-black/50 rounded-lg p-2">
            <p className="text-white text-xs leading-tight">레벨 3부터 친구 채굴 부스트</p>
          </div>

          {/* Ad 1 - Coupang */}
          <div className="bg-white rounded-lg overflow-hidden relative">
            <div className="absolute top-1 left-1 size-5 bg-gradient-to-br from-purple-500 to-pink-500 rounded flex items-center justify-center z-10">
              <span className="text-white font-bold text-xs">1</span>
            </div>
            <div className="aspect-square bg-white flex items-center justify-center p-2">
              <img src={coupangIcon} alt="쿠팡" className="w-full h-full object-contain" />
            </div>
            <div className="p-2 bg-white">
              <p className="text-xs text-gray-600 text-center">쿠팡AD</p>
            </div>
          </div>

          {/* Ad 2 - Bithumb */}
          <div className="bg-white rounded-lg overflow-hidden relative">
            <div className="absolute top-1 left-1 size-5 bg-gradient-to-br from-purple-500 to-pink-500 rounded flex items-center justify-center z-10">
              <span className="text-white font-bold text-xs">1</span>
            </div>
            <div className="aspect-square bg-white flex items-center justify-center p-2">
              <img src={bithumbIcon} alt="빗썸" className="w-full h-full object-contain" />
            </div>
          </div>
        </div>

        {/* Center - Mining Visual */}
        <div className="flex-1 flex flex-col items-center">
          {/* Mining Tree Animation - VeryChat Image */}
          <div className="relative w-full aspect-square max-w-xs mb-4 flex items-center justify-center">
            <img 
              src={verychatImage} 
              alt="Mining" 
              className="w-full h-full object-contain animate-pulse"
            />
            {/* Sparkles Effect */}
            <div className="absolute top-8 left-12 w-2 h-2 bg-yellow-300 rounded-full animate-pulse"></div>
            <div className="absolute top-16 right-16 w-1.5 h-1.5 bg-yellow-300 rounded-full animate-pulse" style={{ animationDelay: '300ms' }}></div>
            <div className="absolute bottom-20 left-16 w-1.5 h-1.5 bg-yellow-300 rounded-full animate-pulse" style={{ animationDelay: '700ms' }}></div>
            <div className="absolute top-12 right-8 w-1.5 h-1.5 bg-yellow-300 rounded-full animate-pulse" style={{ animationDelay: '500ms' }}></div>
          </div>

          {/* 2x Event Banner */}
          <div className="bg-black/50 rounded-lg px-4 py-2 mb-4">
            <p className="text-white text-sm text-center">2배 이벤트 적용중</p>
          </div>

          {/* Mining Progress */}
          <div className="w-full max-w-xs">
            <div className="flex items-center gap-2 mb-2">
              <img src={verychatImage} alt="VERY" className="size-5 object-contain" />
              <span className="text-white text-lg font-semibold">{miningAmount}</span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden mb-2">
              <div 
                className="h-full bg-gradient-to-r from-pink-500 to-purple-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            {/* Timer */}
            <div className="text-center">
              <span className="text-white text-lg font-mono">{timer}</span>
            </div>
          </div>
        </div>

        {/* Right Column - Items */}
        <div className="flex flex-col gap-3 w-24">
          {/* Booster */}
          <div className="bg-gray-700/50 rounded-lg p-3 relative">
            <div className="absolute top-1 right-1 size-5 bg-red-500 rounded-full flex items-center justify-center z-10">
              <span className="text-white font-bold text-xs">2</span>
            </div>
            <div className="aspect-square bg-gradient-to-br from-purple-400 via-pink-400 to-yellow-400 rounded-lg flex items-center justify-center mb-2">
              <div className="w-8 h-8 bg-white/20 rounded"></div>
            </div>
            <p className="text-white text-xs text-center">Booster</p>
          </div>

          {/* Rain */}
          <div className="bg-gray-700/50 rounded-lg p-3 relative">
            <div className="absolute top-1 right-1 size-5 bg-red-500 rounded-full flex items-center justify-center z-10">
              <span className="text-white font-bold text-xs">4</span>
            </div>
            <div className="aspect-square bg-gradient-to-br from-pink-300 to-pink-500 rounded-lg flex items-center justify-center mb-2">
              <div className="text-2xl">☁️</div>
            </div>
            <p className="text-white text-xs text-center">Rain</p>
          </div>

          {/* Lucky Box */}
          <div className="bg-gray-700/50 rounded-lg p-3 relative">
            <div className="absolute top-1 right-1 size-5 bg-red-500 rounded-full flex items-center justify-center z-10">
              <span className="text-white font-bold text-xs">N</span>
            </div>
            <div className="aspect-square bg-gradient-to-br from-blue-400 to-pink-400 rounded-lg flex items-center justify-center mb-2">
              <div className="text-2xl">🎁</div>
            </div>
            <p className="text-white text-xs text-center">Lucky Box</p>
          </div>
        </div>
      </div>
    </div>
  );
}
