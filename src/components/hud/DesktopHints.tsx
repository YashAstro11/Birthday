'use client';

import { emitEmoteAction, emitInteractAction } from '@/game/controls/inputState';
import { useGameStore } from '@/store/gameStore';

export function DesktopHints() {
  const interactPrompt = useGameStore((s) => s.interactPrompt);
  const activeModal = useGameStore((s) => s.activeModal);

  if (activeModal) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 hidden md:flex flex-col items-center gap-2.5 px-4">
      {interactPrompt && (
        <button
          type="button"
          onClick={() => emitInteractAction()}
          className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#ffd86b]/70 bg-[#2d1e4f]/85 px-4 py-2 text-sm font-medium text-[#fff8ef] backdrop-blur-md shadow-lg transition hover:scale-105"
        >
          <span className="rounded bg-[#ffd86b] px-1.5 py-0.5 text-xs font-bold text-[#2d1e4f]">
            E
          </span>
          <span>{interactPrompt.label}</span>
        </button>
      )}

      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/25 bg-[#201638]/55 px-4 py-1.5 text-xs text-[#fff8ef]/90 backdrop-blur-md shadow-lg">
        <span>
          <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono">WASD</kbd> Move
        </span>
        <span>
          <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono">Shift</kbd> Run
        </span>
        <span>
          <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono">Space</kbd> Jump
        </span>
        <span className="text-white/30">|</span>
        <button
          type="button"
          onClick={() => emitEmoteAction('wave')}
          className="hover:text-[#a9dcff] transition"
        >
          <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono">1</kbd> Wave
        </button>
        <button
          type="button"
          onClick={() => emitEmoteAction('dance')}
          className="hover:text-[#d8c7ff] transition"
        >
          <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono">2</kbd> Dance
        </button>
        <button
          type="button"
          onClick={() => emitEmoteAction('heart')}
          className="hover:text-[#ffb8d9] transition"
        >
          <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono">3</kbd> Heart
        </button>
        <button
          type="button"
          onClick={() => emitEmoteAction('hug')}
          className="hover:text-[#ff8fb1] transition"
        >
          <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono">4</kbd> Hug
        </button>
        <button
          type="button"
          onClick={() => emitEmoteAction('celebrate')}
          className="hover:text-[#ffd86b] transition"
        >
          <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono">5</kbd> Celebrate
        </button>
        <span className="text-white/45">• M Map • Drag sky to look</span>
      </div>
    </div>
  );
}
