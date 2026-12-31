'use client';

import {
  CloudRain,
  EyeOff,
  Gamepad2,
  Heart,
  Home,
  LogOut,
  Moon,
  Paintbrush,
  PartyPopper,
  Settings,
  Share2,
  Shirt,
  Star,
  Sun,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useEffect } from 'react';
import { soundManager } from '@/game/audio/soundManager';
import { useGameState } from '@/hooks/useGameState';
import { useGameStore } from '@/store/gameStore';

export function GameHUD({ onExitWorld }: { onExitWorld: () => void }) {
  const {
    localName,
    partnerName,
    partnerConnected,
    starsCount,
    starsTotal,
    heartsCount,
    heartsTotal,
    areaMeta,
    currentMissionText,
    firebaseConnected,
    demoMode,
  } = useGameState();

  const roomId = useGameStore((s) => s.roomId);
  const toast = useGameStore((s) => s.toast);
  const clearToast = useGameStore((s) => s.clearToast);
  const isMuted = useGameStore((s) => s.isMuted);
  const setMuted = useGameStore((s) => s.setMuted);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const isUnderground = useGameStore((s) => s.isUnderground);
  const insideBuildingId = useGameStore((s) => s.insideBuildingId);
  const timeOfDayLabel = useGameStore((s) => s.timeOfDayLabel);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => clearToast(), 4200);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  const toggleSound = () => {
    soundManager.initAndUnlock();
    const next = !isMuted;
    setMuted(next);
    soundManager.setMuted(next);
  };

  return (
    <>
      {/* Top-Left: Player & Partner Connection */}
      <div className="pointer-events-none fixed left-3 top-3 sm:left-5 sm:top-5 z-20 flex flex-col gap-2">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/30 bg-[#231942]/60 px-3.5 py-2 text-[#fff8ef] backdrop-blur-md shadow-lg">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-wide">{localName}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px]">
                {demoMode ? (
                  <>
                    <WifiOff className="h-3 w-3 text-[#ffd86b]" />
                    Preview
                  </>
                ) : firebaseConnected ? (
                  <>
                    <Wifi className="h-3 w-3 text-[#b8f2e6]" />
                    Live
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3 w-3 text-[#ffb8d9]" />
                    Syncing
                  </>
                )}
              </span>
            </div>

            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#ffeaf4]/85">
              <span
                className={`h-2 w-2 rounded-full ${
                  partnerConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-300/60'
                }`}
              />
              <span>
                {partnerConnected
                  ? `${partnerName} is here`
                  : `Waiting for ${partnerName}`}
              </span>
            </div>
          </div>

          {roomId && (
            <button
              type="button"
              onClick={() => setActiveModal({ type: 'invite' })}
              title="Share invite link"
              aria-label="Share invite link"
              className="ml-1 flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/15 text-[#fff8ef] transition hover:bg-white/25"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveModal({ type: 'hideAndSeek' })}
            title="Play Hide & Seek (Chupan Chupai)"
            aria-label="Play Hide and Seek"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ffd86b]/40 bg-[#ffd86b]/20 text-[#ffd86b] transition hover:bg-[#ffd86b]/35"
          >
            <EyeOff className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal({ type: 'wardrobe' })}
            title="Wardrobe & Outfits"
            aria-label="Open Wardrobe"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#a9dcff]/40 bg-[#a9dcff]/20 text-[#a9dcff] transition hover:bg-[#a9dcff]/35"
          >
            <Shirt className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal({ type: 'arcade' })}
            title="Play Couple Games (Ludo, Charades & More)"
            aria-label="Open Couple Game Arcade"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ffb8d9]/45 bg-[#ffb8d9]/25 text-[#ffb8d9] transition hover:bg-[#ffb8d9]/40"
          >
            <Gamepad2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal({ type: 'newYear' })}
            title="New Year 2027 Surprise & Fireworks"
            aria-label="Open New Year 2027 Surprise"
            className="flex h-8 items-center gap-1 rounded-full border border-[#ffd86b]/60 bg-gradient-to-r from-[#ffd86b]/30 to-[#ff8fb1]/30 px-2.5 text-[11px] font-bold text-[#ffd86b] transition hover:brightness-110"
          >
            <PartyPopper className="h-3.5 w-3.5" />
            <span>2027</span>
          </button>

          {insideBuildingId === 'our-home' && (
            <button
              type="button"
              onClick={() => setActiveModal({ type: 'decorateHome' })}
              title="Decorate Our Home"
              aria-label="Decorate Our Home"
              className="flex h-8 items-center gap-1 rounded-full border border-[#ffb8d9]/50 bg-[#ffb8d9]/25 px-2.5 text-xs font-semibold text-[#fff8ef] transition hover:bg-[#ffb8d9]/40"
            >
              <Paintbrush className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Decorate</span>
            </button>
          )}
        </div>
      </div>

      {/* Top-Right: Mission Progress, Stars, Hearts & Utility Buttons */}
      <div className="pointer-events-none fixed right-3 top-3 sm:right-5 sm:top-5 z-20 flex flex-col items-end gap-2">
        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-white/30 bg-[#231942]/60 px-3.5 py-2 text-[#fff8ef] backdrop-blur-md shadow-lg">
          <div className="flex items-center gap-3 text-xs sm:text-sm font-medium">
            <span className="flex items-center gap-1 text-[#ffd86b]">
              <Star className="h-4 w-4 fill-current" />
              {starsCount}/{starsTotal}
            </span>
            <span className="flex items-center gap-1 text-[#ff8fb1]">
              <Heart className="h-4 w-4 fill-current" />
              {heartsCount}/{heartsTotal}
            </span>
          </div>

          <span className="h-4 w-px bg-white/20" />

          <button
            type="button"
            onClick={toggleSound}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4 text-pink-200" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#ffd86b]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveModal({ type: 'lanterns' })}
            aria-label="Weather and Wish Lanterns"
            title="Weather & Wish Lanterns"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition"
          >
            <CloudRain className="h-4 w-4 text-[#a9dcff]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal({ type: 'settings' })}
            aria-label="Settings"
            title="Settings"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition"
          >
            <Settings className="h-4 w-4 text-[#d8c7ff]" />
          </button>

          <button
            type="button"
            onClick={onExitWorld}
            aria-label="Exit world"
            title="Exit world"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-rose-400/30 transition"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        <div className="max-w-[230px] sm:max-w-xs rounded-xl border border-white/25 bg-[#231942]/50 px-3 py-1.5 text-right text-[11px] sm:text-xs text-[#fff8ef]/90 backdrop-blur-md">
          <div className="flex items-center justify-end gap-1.5 font-semibold text-[#ffd86b]">
            {insideBuildingId === 'our-home' && <Home className="h-3.5 w-3.5 text-[#ffb8d9]" />}
            <span>
              {insideBuildingId === 'our-home'
                ? 'Our Home'
                : isUnderground
                  ? `Underground • ${areaMeta.name}`
                  : areaMeta.name}
            </span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] text-[#ffeaf4]">
              {timeOfDayLabel === 'Night' ? (
                <Moon className="h-2.5 w-2.5 text-[#a9dcff]" />
              ) : (
                <Sun className="h-2.5 w-2.5 text-[#ffd86b]" />
              )}
              {timeOfDayLabel}
            </span>
          </div>
          <div className="text-[#ffeaf4]/85">{currentMissionText}</div>
        </div>
      </div>

      {/* Center-Top Floating Story/Event Toast */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-24 sm:top-20 z-30 flex justify-center px-4">
          <div className="max-w-md rounded-2xl border border-white/40 bg-[#2d1e4f]/85 px-5 py-2.5 text-center text-sm font-medium text-[#fff8ef] shadow-xl backdrop-blur-md animate-[fadeInUp_0.25s_ease-out]">
            {toast.text}
          </div>
        </div>
      )}
    </>
  );
}
