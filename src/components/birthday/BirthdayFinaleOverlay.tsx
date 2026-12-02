'use client';

import { Heart, MailOpen, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BIRTHDAY_CONFIG } from '@/config/birthday';
import { CAKE_SPOT } from '@/config/world';
import { soundManager } from '@/game/audio/soundManager';
import { useGameStore } from '@/store/gameStore';

export function BirthdayFinaleOverlay({
  onCompleteCountdown,
}: {
  onCompleteCountdown: () => void;
}) {
  const room = useGameStore((s) => s.room);
  const activeModal = useGameStore((s) => s.activeModal);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  const countdownStartedAt = room?.world?.countdownStartedAt ?? null;
  const finaleTriggered = Boolean(room?.world?.finaleTriggered);

  const [countdownNum, setCountdownNum] = useState<number | null>(null);
  const completedRef = useRef(false);
  const letterDialogRef = useRef<HTMLDialogElement>(null);

  // Synchronized 3... 2... 1... countdown driven by countdownStartedAt
  useEffect(() => {
    if (!countdownStartedAt || finaleTriggered) {
      return;
    }

    const tick = () => {
      const elapsedSec = Math.max(0, (Date.now() - countdownStartedAt) / 1000);
      const remaining = Math.min(
        CAKE_SPOT.countdownSeconds,
        Math.ceil(CAKE_SPOT.countdownSeconds - elapsedSec)
      );
      if (remaining > 0) {
        setCountdownNum(remaining);
      } else {
        setCountdownNum(0);
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteCountdown();
        }
      }
    };

    const initTimer = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 150);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, [countdownStartedAt, finaleTriggered, onCompleteCountdown]);

  const activeCountdown =
    countdownStartedAt && !finaleTriggered ? countdownNum : null;

  // Trigger celebratory music & firework pops when finale starts
  const playedFinaleAudioRef = useRef(false);
  useEffect(() => {
    if (finaleTriggered && !playedFinaleAudioRef.current) {
      playedFinaleAudioRef.current = true;
      soundManager.switchToCelebration();
      soundManager.play('firework');
      const id1 = window.setTimeout(() => soundManager.play('firework'), 900);
      const id2 = window.setTimeout(() => soundManager.play('firework'), 1900);
      return () => {
        window.clearTimeout(id1);
        window.clearTimeout(id2);
      };
    }
  }, [finaleTriggered]);

  // Native <dialog> sync for Birthday Letter
  const letterOpen = activeModal?.type === 'letter';
  useEffect(() => {
    const dialog = letterDialogRef.current;
    if (!dialog) return;
    if (letterOpen && !dialog.open) {
      dialog.showModal();
    } else if (!letterOpen && dialog.open) {
      dialog.close();
    }
  }, [letterOpen]);

  const closeLetter = () => {
    if (letterDialogRef.current) {
      letterDialogRef.current.returnValue = '';
    }
    setActiveModal(null);
  };

  return (
    <>
      {/* 3... 2... 1... Countdown Overlay */}
      {activeCountdown !== null && activeCountdown > 0 && !finaleTriggered && (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-[#1b1236]/35 backdrop-blur-[2px]">
          <div className="flex flex-col items-center text-center text-[#fff8ef]">
            <span className="mb-2 text-sm uppercase tracking-[0.3em] text-[#ffd86b]">
              Make a wish together...
            </span>
            <div className="text-7xl sm:text-8xl font-bold text-[#ffd86b] drop-shadow-[0_0_25px_rgba(255,216,107,0.85)] animate-bounce">
              {activeCountdown}
            </div>
          </div>
        </div>
      )}

      {/* Birthday Celebration Banner & "Read My Letter" CTA */}
      {finaleTriggered && !letterOpen && (
        <div className="pointer-events-none fixed inset-x-0 top-24 sm:top-20 z-20 flex justify-center px-4">
          <div className="pointer-events-auto max-w-xl rounded-3xl border border-[#ffd86b]/55 bg-gradient-to-b from-[#2f1f54]/85 to-[#4f2861]/85 px-6 py-5 text-center text-[#fff8ef] shadow-2xl backdrop-blur-md">
            <div className="mb-1 flex items-center justify-center gap-2 text-[#ffd86b]">
              <Sparkles className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-[0.25em]">
                A Universe Made For Two
              </span>
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-wide bg-gradient-to-r from-[#ffd86b] via-[#ffb8d9] to-[#a9dcff] bg-clip-text text-transparent">
              {BIRTHDAY_CONFIG.mainHeadline}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#ffeaf4]/90">
              {BIRTHDAY_CONFIG.secondaryMessage}
            </p>
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  soundManager.play('memory');
                  setActiveModal({ type: 'letter' });
                }}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#ffd86b] via-[#ffb8d9] to-[#d8c7ff] px-6 py-2.5 text-sm font-bold text-[#2b1a46] shadow-lg shadow-pink-400/30 transition hover:scale-105 active:scale-95"
              >
                <MailOpen className="h-4 w-4" />
                {BIRTHDAY_CONFIG.letterButtonLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Animated Birthday Letter Modal */}
      <dialog
        ref={letterDialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="birthday-letter-title"
        onClose={closeLetter}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl border border-[#ffd86b]/50 bg-gradient-to-b from-[#fff8ef] to-[#ffeaf4] p-7 sm:p-8 text-[#3a244f] shadow-2xl backdrop:bg-[#170f2b]/75 backdrop:backdrop-blur-md"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#ffb8d9]/40 px-3 py-1 text-xs font-semibold text-[#7b3260]">
            <Heart className="h-3.5 w-3.5 fill-current" />
            For Mukku
          </div>
          <button
            type="button"
            onClick={closeLetter}
            aria-label="Close letter"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3a244f]/10 text-[#3a244f] hover:bg-[#3a244f]/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h1
          id="birthday-letter-title"
          className="text-2xl font-bold text-[#4a2663] mb-4"
        >
          {BIRTHDAY_CONFIG.letterTitle}
        </h1>

        <div className="max-h-[60vh] overflow-y-auto pr-1 text-base leading-relaxed text-[#462c5c] whitespace-pre-line">
          {BIRTHDAY_CONFIG.letterContent}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            autoFocus
            onClick={closeLetter}
            className="rounded-xl bg-[#4a2663] px-5 py-2.5 text-sm font-semibold text-[#fff8ef] hover:bg-[#5e337d]"
          >
            Hold Close &amp; Return
          </button>
        </div>
      </dialog>
    </>
  );
}
