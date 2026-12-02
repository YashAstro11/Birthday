'use client';

import { Heart, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/gameStore';

export function HugRequestToast({
  onRespond,
}: {
  onRespond: (accept: boolean) => void;
}) {
  const room = useGameStore((s) => s.room);
  const localRole = useGameStore((s) => s.localRole);
  const [expiredReqId, setExpiredReqId] = useState<number | null>(null);

  const req = room?.interactions?.hugRequest;
  const reqTs = typeof req?.createdAt === 'number' ? req.createdAt : null;

  useEffect(() => {
    if (!req || req.status !== 'pending' || reqTs === null) return;
    const msLeft = Math.max(0, reqTs + 45000 - Date.now());
    const timer = window.setTimeout(() => {
      setExpiredReqId(reqTs);
    }, msLeft);
    return () => window.clearTimeout(timer);
  }, [req, reqTs]);

  if (
    !req ||
    !localRole ||
    req.to !== localRole ||
    req.status !== 'pending' ||
    (reqTs !== null && expiredReqId === reqTs)
  ) {
    return null;
  }

  const fromName = req.from === 'yash' ? 'Yash' : 'Mukku';

  return (
    <div className="fixed inset-x-0 bottom-36 md:bottom-20 z-30 flex justify-center px-4">
      <div className="flex items-center gap-3 rounded-2xl border border-[#ffb8d9]/60 bg-[#321f4d]/90 px-4 py-3 text-[#fff8ef] shadow-2xl backdrop-blur-md">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ff8fb1]/30 text-[#ffb8d9]">
          <Heart className="h-5 w-5 fill-current animate-pulse" />
        </div>
        <div className="text-sm">
          <span className="font-semibold">{fromName}</span> wants to give you a warm hug!
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onRespond(true)}
            className="rounded-xl bg-gradient-to-r from-[#ff8fb1] to-[#d8c7ff] px-3 py-1.5 text-xs font-semibold text-[#2d1a47] shadow hover:brightness-105 active:scale-95"
          >
            Accept
          </button>
          <button
            type="button"
            onClick={() => onRespond(false)}
            aria-label="Decline hug"
            className="flex h-7 w-7 items-center justify-center rounded-xl bg-white/10 text-white/80 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
