'use client';

import { Camera, Check, Copy, Gift, Heart, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PHOTO_SPOT_CONTENT } from '@/config/memories';
import { useGameStore } from '@/store/gameStore';

export function GameModals() {
  const activeModal = useGameStore((s) => s.activeModal);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const roomId = useGameStore((s) => s.roomId);
  const localRole = useGameStore((s) => s.localRole);
  const demoMode = useGameStore((s) => s.demoMode);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  const isOwnedModal =
    activeModal?.type === 'memory' ||
    activeModal?.type === 'gift' ||
    activeModal?.type === 'photo' ||
    activeModal?.type === 'invite';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOwnedModal) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOwnedModal, activeModal]);

  // Safari / pre-Baseline fallback for closedby="any" light dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    setActiveModal(null);
  };

  const inviteUrl =
    typeof window !== 'undefined' && roomId
      ? `${window.location.origin}/?room=${encodeURIComponent(roomId)}`
      : '';

  const copyInvite = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const headingId = 'game-modal-title';

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={headingId}
      onClose={handleClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-white/35 bg-gradient-to-b from-[#2f2154]/95 to-[#462963]/95 p-6 text-[#fff8ef] shadow-2xl backdrop:bg-[#130d24]/65 backdrop:backdrop-blur-sm"
    >
      {activeModal?.type === 'memory' && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-[#ffd86b]">
              <Sparkles className="h-3.5 w-3.5" />
              {activeModal.memory.dateLabel}
            </span>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close memory"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <h1 id={headingId} className="text-xl font-semibold text-[#ffe8f3] mb-3">
            {activeModal.memory.title}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#fff8ef]/90 whitespace-pre-line">
            {activeModal.memory.message}
          </p>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              autoFocus
              onClick={handleClose}
              className="rounded-xl bg-[#ffd86b] px-4 py-2 text-sm font-semibold text-[#2d1a47] hover:brightness-105"
            >
              Keep Exploring
            </button>
          </div>
        </div>
      )}

      {activeModal?.type === 'gift' && (
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ff8fb1]/25 text-[#ffb8d9]">
            <Gift className="h-7 w-7" />
          </div>
          <p className="text-xs uppercase tracking-widest text-[#ffd86b]">
            {activeModal.gift.subtitle}
          </p>
          <h1 id={headingId} className="mt-1 text-xl font-semibold">
            {activeModal.gift.title}
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#ffeaf4]/90">
            {activeModal.gift.message}
          </p>
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              autoFocus
              onClick={handleClose}
              className="rounded-xl bg-gradient-to-r from-[#ffb8d9] to-[#ffd86b] px-5 py-2 text-sm font-semibold text-[#2d1a47]"
            >
              Sweet!
            </button>
          </div>
        </div>
      )}

      {activeModal?.type === 'photo' && (
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#a9dcff]/25 text-[#a9dcff]">
            <Camera className="h-7 w-7" />
          </div>
          <h1 id={headingId} className="text-xl font-semibold">
            {PHOTO_SPOT_CONTENT.title}
          </h1>
          <div className="my-4 rounded-2xl border-4 border-[#fff8ef]/80 bg-gradient-to-br from-[#6e5bd2]/60 via-[#ffb8d9]/40 to-[#ffd86b]/40 p-6">
            <div className="flex items-center justify-center gap-4 text-2xl">
              <span className="rounded-full bg-[#8fb8ff]/40 px-3 py-1 text-sm font-semibold">
                Yash
              </span>
              <Heart className="h-6 w-6 text-[#ff6fa5] fill-current animate-pulse" />
              <span className="rounded-full bg-[#ffb8d9]/40 px-3 py-1 text-sm font-semibold">
                Mukku
              </span>
            </div>
            <p className="mt-3 text-xs text-[#fff8ef]/85 italic">
              {PHOTO_SPOT_CONTENT.caption}
            </p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={handleClose}
            className="rounded-xl bg-[#a9dcff] px-5 py-2 text-sm font-semibold text-[#24193d]"
          >
            Save Moment
          </button>
        </div>
      )}

      {activeModal?.type === 'invite' && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h1 id={headingId} className="text-lg font-semibold">
              Invite Your Partner
            </h1>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close invite"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-sm text-[#ffeaf4]/85 mb-4">
            Send this private link to{' '}
            <span className="font-semibold text-[#ffd86b]">
              {localRole === 'yash' ? 'Mukku' : 'Yash'}
            </span>{' '}
            so they open directly into room{' '}
            <span className="font-mono font-semibold">{roomId}</span>.
          </p>
          {demoMode && (
            <p className="mb-3 rounded-xl bg-amber-400/20 border border-amber-300/40 px-3 py-2 text-xs text-amber-100">
              Preview mode is active (Firebase env vars missing). Add Firebase keys in{' '}
              <code>.env.local</code> for live two-device multiplayer.
            </p>
          )}
          <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-black/25 p-2">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              aria-label="Invite URL"
              className="w-full bg-transparent px-2 text-xs text-[#fff8ef] outline-none"
            />
            <button
              type="button"
              autoFocus
              onClick={copyInvite}
              className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#ffd86b] px-3 py-1.5 text-xs font-semibold text-[#2d1a47]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
