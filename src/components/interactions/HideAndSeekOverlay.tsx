'use client';

import { Eye, EyeOff, RefreshCw, Sparkles, Timer, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { PlayerRole } from '@/types/game';

interface HideAndSeekOverlayProps {
  onAdvanceToSeeking: () => Promise<void>;
  onMarkEscaped: () => Promise<void>;
  onPlayAgain: (seeker: PlayerRole, hider: PlayerRole, round: number) => Promise<void>;
  onEndGame: () => Promise<void>;
}

export function HideAndSeekOverlay({
  onAdvanceToSeeking,
  onMarkEscaped,
  onPlayAgain,
  onEndGame,
}: HideAndSeekOverlayProps) {
  const room = useGameStore((s) => s.room);
  const localRole = useGameStore((s) => s.localRole);

  const hs = room?.hideAndSeek;
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const advancedRoundRef = useRef<number>(0);
  const escapedRoundRef = useRef<number>(0);

  useEffect(() => {
    if (!hs || (hs.phase !== 'hiding' && hs.phase !== 'seeking')) {
      return;
    }

    const store = useGameStore.getState();
    if (store.activeModal?.type === 'cityMap') {
      store.setActiveModal(null);
    }

    const duration =
      hs.phase === 'hiding' ? hs.hideDurationSec : hs.seekDurationSec;

    const tick = () => {
      const elapsed = Math.max(0, (Date.now() - hs.startedAt) / 1000);
      const remaining = Math.min(duration, Math.max(0, Math.ceil(duration - elapsed)));
      setSecondsLeft(remaining);

      if (remaining === 0) {
        if (hs.phase === 'hiding' && advancedRoundRef.current !== hs.round) {
          advancedRoundRef.current = hs.round;
          onAdvanceToSeeking();
        } else if (hs.phase === 'seeking' && escapedRoundRef.current !== hs.round) {
          escapedRoundRef.current = hs.round;
          onMarkEscaped();
        }
      }
    };

    const init = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 250);
    return () => {
      window.clearTimeout(init);
      window.clearInterval(interval);
    };
  }, [hs, onAdvanceToSeeking, onMarkEscaped]);

  if (!hs || hs.phase === 'idle' || !localRole) {
    return null;
  }

  const seekerName = hs.seeker === 'yash' ? 'Yash' : 'Mukku';
  const hiderName = hs.hider === 'yash' ? 'Yash' : 'Mukku';
  const isSeeker = localRole === hs.seeker;

  return (
    <>
      {/* Seeker Blindfold Screen during 20s Hiding Phase */}
      {hs.phase === 'hiding' && isSeeker && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-gradient-to-b from-[#170f2e] via-[#27184a] to-[#3b215e] px-6 text-center text-[#fff8ef]">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#ffd86b] animate-pulse">
            <EyeOff className="h-8 w-8" />
          </div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#ffb8d9] mb-2">
            Chupan Chupai • Round {hs.round}
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold mb-2">No Peeking!</h2>
          <p className="text-sm sm:text-base text-[#ffeaf4]/85 max-w-sm mb-6">
            {hiderName} is finding a secret hiding spot somewhere in The Mukku World...
          </p>
          <div className="text-6xl font-bold text-[#ffd86b] tabular-nums drop-shadow-[0_0_20px_rgba(255,216,107,0.6)]">
            {secondsLeft}s
          </div>
          <button
            type="button"
            onClick={onEndGame}
            className="mt-8 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs text-white/75 hover:bg-white/20"
          >
            Cancel Game
          </button>
        </div>
      )}

      {/* Hider Banner during 20s Hiding Phase */}
      {hs.phase === 'hiding' && !isSeeker && (
        <div className="pointer-events-none fixed inset-x-0 top-24 sm:top-20 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-[#ffd86b]/55 bg-[#2a1a4a]/85 px-4 py-2.5 text-[#fff8ef] shadow-xl backdrop-blur-md">
            <Timer className="h-5 w-5 text-[#ffd86b] shrink-0" />
            <div className="text-left">
              <div className="text-sm font-bold text-[#ffd86b]">
                Quick! Go Hide — {secondsLeft}s
              </div>
              <div className="text-xs text-[#ffeaf4]/85">
                {seekerName} is blindfolded! Hide behind cottages, bushes, trees or rides.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active Seeking Banner (Both Players) */}
      {hs.phase === 'seeking' && (
        <div className="pointer-events-none fixed inset-x-0 top-24 sm:top-20 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-[#ffb8d9]/50 bg-[#2a1a4a]/80 px-4 py-2 text-[#fff8ef] shadow-xl backdrop-blur-md">
            {isSeeker ? (
              <Eye className="h-5 w-5 text-[#a9dcff] shrink-0" />
            ) : (
              <EyeOff className="h-5 w-5 text-[#ffb8d9] shrink-0" />
            )}
            <div className="text-left">
              <div className="text-sm font-bold">
                {isSeeker
                  ? `Find ${hiderName}! • ${secondsLeft}s`
                  : `Stay Hidden! • ${secondsLeft}s`}
              </div>
              <div className="text-[11px] text-[#ffeaf4]/80">
                {isSeeker
                  ? 'Nametags are hidden — get close to catch them!'
                  : `${seekerName} is searching — don't give yourself away!`}
              </div>
            </div>
            <button
              type="button"
              onClick={onEndGame}
              aria-label="End Hide and Seek"
              title="End Hide and Seek"
              className="ml-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Round Result Card (Found or Escaped) */}
      {(hs.phase === 'found' || hs.phase === 'escaped') && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#191030]/45 px-4 backdrop-blur-[2px]">
          <div className="w-full max-w-sm rounded-3xl border border-[#ffd86b]/55 bg-gradient-to-b from-[#2f1f54]/95 to-[#4b2763]/95 p-6 text-center text-[#fff8ef] shadow-2xl backdrop-blur-md">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#ffd86b]/20 text-[#ffd86b]">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-[#ffd86b]">
              {hs.phase === 'found' ? 'Found You!' : 'Master Hider!'}
            </h2>
            <p className="mt-2 text-sm text-[#ffeaf4]/90">
              {hs.phase === 'found'
                ? `${seekerName} caught ${hiderName}!`
                : `${hiderName} stayed completely hidden for ${hs.seekDurationSec} seconds!`}
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onPlayAgain(hs.hider, hs.seeker, hs.round + 1)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ffd86b] via-[#ffb8d9] to-[#d8c7ff] py-2.5 text-sm font-bold text-[#291845] shadow"
              >
                <RefreshCw className="h-4 w-4" />
                Swap Roles ({hiderName} Seeks)
              </button>
              <button
                type="button"
                onClick={onEndGame}
                className="rounded-xl border border-white/25 bg-white/10 py-2 text-xs font-semibold text-[#fff8ef] hover:bg-white/20"
              >
                Back to Exploring
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
