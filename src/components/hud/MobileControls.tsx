'use client';

import { Hand, Heart, Music, PartyPopper, Sparkles, ArrowUp } from 'lucide-react';
import { useRef, useState } from 'react';
import {
  emitEmoteAction,
  emitInteractAction,
  inputState,
} from '@/game/controls/inputState';
import { useGameStore } from '@/store/gameStore';

export function MobileControls() {
  const interactPrompt = useGameStore((s) => s.interactPrompt);
  const activeModal = useGameStore((s) => s.activeModal);

  const padRef = useRef<HTMLDivElement>(null);
  const activePointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [emoteOpen, setEmoteOpen] = useState(false);

  if (activeModal) return null;

  const updateJoystick = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.36;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setKnobOffset({ x: dx, y: dy });
    inputState.joystickX = dx / maxRadius;
    inputState.joystickY = -dy / maxRadius; // Up on screen = +forward
  };

  const resetJoystick = () => {
    activePointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    inputState.joystickX = 0;
    inputState.joystickY = 0;
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between p-4 sm:p-5 md:hidden select-none">
      {/* Left: Virtual Joystick */}
      <div
        ref={padRef}
        className="pointer-events-auto relative h-28 w-28 touch-none rounded-full border border-white/35 bg-white/15 backdrop-blur-md shadow-lg"
        onPointerDown={(e) => {
          e.stopPropagation();
          e.currentTarget.setPointerCapture(e.pointerId);
          activePointerId.current = e.pointerId;
          updateJoystick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          updateJoystick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (activePointerId.current === e.pointerId) resetJoystick();
        }}
        onPointerCancel={resetJoystick}
      >
        <div
          className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#fff8ef] to-[#ffd6eb] shadow-md border border-white/70"
          style={{
            transform: `translate(calc(-50% + ${knobOffset.x}px), calc(-50% + ${knobOffset.y}px))`,
          }}
        />
      </div>

      {/* Right: Action & Emote Buttons */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5 touch-none">
        {emoteOpen && (
          <div className="flex items-center gap-2 rounded-full border border-white/30 bg-[#2a1d47]/70 px-2.5 py-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                emitEmoteAction('wave');
                setEmoteOpen(false);
              }}
              aria-label="Wave"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#a9dcff]/30 text-white active:scale-95"
            >
              <Hand className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                emitEmoteAction('dance');
                setEmoteOpen(false);
              }}
              aria-label="Dance"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d8c7ff]/30 text-white active:scale-95"
            >
              <Music className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                emitEmoteAction('heart');
                setEmoteOpen(false);
              }}
              aria-label="Send Heart"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ff8fb1]/40 text-white active:scale-95"
            >
              <Heart className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                emitEmoteAction('celebrate');
                setEmoteOpen(false);
              }}
              aria-label="Celebrate"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ffd86b]/40 text-white active:scale-95"
            >
              <PartyPopper className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-2.5">
          {interactPrompt && (
            <button
              type="button"
              onClick={() => emitInteractAction()}
              className="flex h-12 items-center gap-1.5 rounded-full border border-[#ffd86b]/70 bg-[#ffd86b]/90 px-4 text-xs font-semibold text-[#32204f] shadow-lg active:scale-95"
            >
              <Sparkles className="h-4 w-4" />
              Interact
            </button>
          )}

          <button
            type="button"
            onClick={() => setEmoteOpen((v) => !v)}
            aria-label="Emotes"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/35 bg-white/20 text-[#fff8ef] backdrop-blur-md shadow-md active:scale-95"
          >
            <Sparkles className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => emitEmoteAction('hug')}
            aria-label="Hug"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-[#ffb8d9]/60 bg-[#ff8fb1]/80 text-white backdrop-blur-md shadow-md active:scale-95"
          >
            <Heart className="h-5 w-5 fill-current" />
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              inputState.jumpPressed = true;
            }}
            onPointerUp={() => {
              inputState.jumpPressed = false;
            }}
            onPointerCancel={() => {
              inputState.jumpPressed = false;
            }}
            aria-label="Jump"
            className="flex h-14 w-14 items-center justify-center rounded-full border border-white/50 bg-[#9b7ede]/85 text-white backdrop-blur-md shadow-lg active:scale-95"
          >
            <ArrowUp className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
