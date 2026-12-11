'use client';

import { MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { localPlayerTransform } from '@/game/controls/inputState';
import { useGameStore } from '@/store/gameStore';

export function CityMinimap() {
  const room = useGameStore((s) => s.room);
  const localRole = useGameStore((s) => s.localRole);
  const activeModal = useGameStore((s) => s.activeModal);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  const [playerPos, setPlayerPos] = useState({ x: 0, z: 5.5 });

  useEffect(() => {
    const id = window.setInterval(() => {
      const p = localPlayerTransform.position;
      setPlayerPos((prev) =>
        Math.abs(prev.x - p.x) > 0.25 || Math.abs(prev.z - p.z) > 0.25
          ? { x: p.x, z: p.z }
          : prev
      );
    }, 120);
    return () => window.clearInterval(id);
  }, []);

  const hs = room?.hideAndSeek;
  const isHideAndSeekActive =
    hs?.phase === 'hiding' || hs?.phase === 'seeking';
  if (activeModal || isHideAndSeekActive) return null;

  const hidePartnerBlip = false;
  const partnerRole = localRole === 'yash' ? 'mukku' : 'yash';
  const partner = room?.players?.[partnerRole];

  const myColor = localRole === 'yash' ? '#8fb8ff' : '#ffb8d9';
  const partnerColor = partnerRole === 'yash' ? '#8fb8ff' : '#ffb8d9';

  return (
    <button
      type="button"
      onClick={() => setActiveModal({ type: 'cityMap' })}
      aria-label="Open full city map"
      title="Open City Map (M)"
      className="fixed left-3 top-[78px] md:top-auto md:left-5 md:bottom-5 z-20 group flex flex-col items-center rounded-2xl border-2 border-white/35 bg-[#1b1334]/75 p-1.5 backdrop-blur-md shadow-xl transition hover:border-[#ffd86b]"
    >
      <div className="relative h-16 w-16 md:h-24 md:w-24 overflow-hidden rounded-xl bg-[#271d4a]">
        <svg
          viewBox={`${playerPos.x - 32} ${playerPos.z - 32} 64 64`}
          className="h-full w-full"
        >
          {/* Sunset Beach & Ocean Pier (West) */}
          <rect x={-74.2} y={1.2} width={19.2} height={4.6} rx={0.8} fill="#c9956b" />
          <circle cx={-72} cy={3.5} r={1.8} fill="#ff8fb1" />
          <rect x={-56.2} y={-14.2} width={23} height={34.4} rx={2} fill="#ffe4b5" opacity={0.9} />
          <rect x={-46.7} y={-10.1} width={6.4} height={5.2} fill="#ffcf87" />
          <rect x={-34.2} y={1.8} width={4.7} height={5.6} fill="#d8a87e" />
          {/* Our Home Terrace */}
          <rect x={-30.5} y={-2} width={17.7} height={13.5} rx={1.5} fill="#88c9a1" opacity={0.85} />
          <rect x={-27.7} y={0.3} width={9.4} height={8.4} rx={0.8} fill="#ffb8d9" />
          {/* Welcome Island */}
          <circle cx={0} cy={0} r={15.2} fill="#9ed9b5" opacity={0.88} />
          <rect x={-11.6} y={-7} width={5.2} height={5} fill="#ffe0ed" />
          <rect x={6.4} y={-6} width={5.2} height={5} fill="#cfe7ff" />
          {/* Downtown City East */}
          <rect x={12.8} y={-15} width={29.7} height={31} rx={2} fill="#c4b8e8" opacity={0.9} />
          <rect x={22} y={-10} width={8} height={8} fill="#ffd86b" />
          <rect x={33.6} y={-12} width={6.6} height={8} fill="#a9dcff" />
          <rect x={33.6} y={3.5} width={6.6} height={8.4} fill="#ffb8d9" />
          <circle cx={23.5} cy={7.5} r={2.2} fill="#83c9ff" />
          {/* East Market Plaza & North Boulevard Loop */}
          <rect x={42} y={-15} width={24.5} height={31} rx={2} fill="#d8d2f4" opacity={0.9} />
          <rect x={48} y={-10.3} width={8} height={6.6} fill="#ff9fc7" />
          <circle cx={52.5} cy={7.5} r={1.8} fill="#ffd86b" />
          <rect x={21.5} y={-43} width={6} height={28.8} fill="#9685c9" />
          <rect x={12.2} y={-43.5} width={15.3} height={5.1} fill="#9685c9" />
          {/* Whispering Pine Forest & Cloud Sky Island (West of Memory Garden) */}
          <rect x={-44.5} y={-49} width={23} height={24} rx={2} fill="#9cd9aa" opacity={0.9} />
          <rect x={-36.2} y={-37.2} width={7.4} height={6.4} fill="#b3835e" />
          <rect x={-22.5} y={-40.5} width={8.5} height={7} fill="#a6d99a" />
          <rect x={-44} y={-72} width={16} height={16} rx={3} fill="#fff5fd" opacity={0.45} stroke="#ffd86b" strokeDasharray="2 2" strokeWidth={0.8} />
          {/* Bridge & Memory Garden */}
          <rect x={-3.2} y={-22.5} width={6.4} height={9.5} fill="#e6cbb8" />
          <circle cx={0} cy={-36} r={15.2} fill="#9ed9b5" opacity={0.88} />
          <circle cx={0} cy={-36} r={3.3} fill="#83c9ff" />
          {/* Starry Bridge */}
          <rect x={-3.3} y={-104.5} width={6.6} height={52} fill="#5e4bb0" />
          <circle cx={-7} cy={-64} r={3.6} fill="#6b56c2" />
          <circle cx={7} cy={-78} r={3.6} fill="#6b56c2" />
          {/* Love Funfair & Starlight Cinema Terrace */}
          <rect x={-17.5} y={-140.5} width={35} height={37} rx={2} fill="#f2b8d8" opacity={0.88} />
          <rect x={17.2} y={-135} width={16.6} height={24} rx={2} fill="#5e4bb0" opacity={0.9} />
          {/* Birthday Kingdom */}
          <rect x={-3.4} y={-153.5} width={6.8} height={14} fill="#ffe4f2" />
          <circle cx={0} cy={-172} r={19.2} fill="#dec2ff" opacity={0.9} />
          <rect x={-5.7} y={-189.3} width={11.4} height={7.6} rx={1} fill="#ff8fb1" />
          <circle cx={0} cy={-170} r={2.6} fill="#ffd86b" />

          {/* Partner Marker (hidden during active Hide & Seek) */}
          {!hidePartnerBlip && partner?.connected && partner.position && (
            <circle
              cx={partner.position.x}
              cy={partner.position.z}
              r={2.5}
              fill={partnerColor}
              stroke="#ffffff"
              strokeWidth={1.1}
            />
          )}

          {/* Local Player Marker */}
          <circle
            cx={playerPos.x}
            cy={playerPos.z}
            r={3.0}
            fill={myColor}
            stroke="#ffd86b"
            strokeWidth={1.4}
          />
        </svg>
      </div>
      <div className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-[#fff8ef]/90">
        <MapPin className="h-2.5 w-2.5 text-[#ffd86b]" />
        <span className="hidden md:inline">Map (M)</span>
        <span className="md:hidden">Map</span>
      </div>
    </button>
  );
}
