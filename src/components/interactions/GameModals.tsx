'use client';

import {
  Camera,
  Check,
  Compass,
  Copy,
  Download,
  Eye,
  EyeOff,
  Gift,
  Heart,
  Home,
  Paintbrush,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PHOTO_SPOT_CONTENT } from '@/config/memories';
import { HOME_SPOT, SPAWN_POSITIONS } from '@/config/world';
import { createDefaultHome } from '@/firebase/rooms';
import { soundManager } from '@/game/audio/soundManager';
import { useGameStore } from '@/store/gameStore';
import { PlayerRole } from '@/types/game';
import {
  HomeDecorItems,
  HomeRugStyle,
  HomeSyncData,
  HomeWallTheme,
} from '@/types/multiplayer';

export function GameModals({
  onStartHideAndSeek,
  onUpdateHome,
}: {
  onStartHideAndSeek?: (seeker: PlayerRole, hider: PlayerRole, round: number) => void;
  onUpdateHome?: (home: HomeSyncData) => Promise<void>;
}) {
  const activeModal = useGameStore((s) => s.activeModal);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const roomId = useGameStore((s) => s.roomId);
  const localRole = useGameStore((s) => s.localRole);
  const demoMode = useGameStore((s) => s.demoMode);
  const room = useGameStore((s) => s.room);
  const capturedPhotoUrl = useGameStore((s) => s.capturedPhotoUrl);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useGameStore((s) => s.setGraphicsQuality);
  const dayNightMode = useGameStore((s) => s.dayNightMode);
  const setDayNightMode = useGameStore((s) => s.setDayNightMode);
  const setTeleportTarget = useGameStore((s) => s.setTeleportTarget);
  const showToast = useGameStore((s) => s.showToast);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  const isOwnedModal =
    activeModal?.type === 'memory' ||
    activeModal?.type === 'gift' ||
    activeModal?.type === 'photo' ||
    activeModal?.type === 'invite' ||
    activeModal?.type === 'settings' ||
    activeModal?.type === 'hideAndSeek' ||
    activeModal?.type === 'decorateHome';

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
          <p className="max-h-[55vh] overflow-y-auto pr-1 text-sm sm:text-base leading-relaxed text-[#fff8ef]/90 whitespace-pre-line">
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
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#a9dcff]/25 text-[#a9dcff]">
            <Camera className="h-6 w-6" />
          </div>
          <h1 id={headingId} className="text-xl font-semibold">
            {PHOTO_SPOT_CONTENT.title}
          </h1>
          <div className="my-4 rounded-2xl border-4 border-[#fff8ef]/85 bg-gradient-to-br from-[#6e5bd2]/60 via-[#ffb8d9]/40 to-[#ffd86b]/40 p-3">
            {capturedPhotoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={capturedPhotoUrl}
                alt="The Mukku World Snapshot"
                className="w-full h-48 object-cover rounded-xl shadow-inner"
              />
            ) : (
              <div className="flex items-center justify-center gap-4 py-8 text-2xl">
                <span className="rounded-full bg-[#8fb8ff]/40 px-3 py-1 text-sm font-semibold">
                  Yash
                </span>
                <Heart className="h-6 w-6 text-[#ff6fa5] fill-current animate-pulse" />
                <span className="rounded-full bg-[#ffb8d9]/40 px-3 py-1 text-sm font-semibold">
                  Mukku
                </span>
              </div>
            )}
            <p className="mt-2.5 text-xs text-[#fff8ef]/90 italic">
              {PHOTO_SPOT_CONTENT.caption}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {capturedPhotoUrl && (
              <a
                href={capturedPhotoUrl}
                download="mukku-world-snapshot.png"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#ffd86b] px-4 py-2 text-sm font-semibold text-[#24193d] hover:brightness-105"
              >
                <Download className="h-4 w-4" />
                Download Photo
              </a>
            )}
            <button
              type="button"
              autoFocus
              onClick={handleClose}
              className="rounded-xl bg-[#a9dcff] px-5 py-2 text-sm font-semibold text-[#24193d]"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {activeModal?.type === 'settings' && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h1 id={headingId} className="text-lg font-semibold">
              World Settings &amp; Helpers
            </h1>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close settings"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-white/15 bg-white/5 p-3.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#ffd86b] mb-2">
                Graphics Quality (Android Friendly)
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGraphicsQuality('balanced')}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    graphicsQuality === 'balanced'
                      ? 'bg-[#ffd86b] text-[#291845]'
                      : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  Cozy Smooth
                </button>
                <button
                  type="button"
                  onClick={() => setGraphicsQuality('high')}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    graphicsQuality === 'high'
                      ? 'bg-[#a9dcff] text-[#291845]'
                      : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  Crisp High
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/5 p-3.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#a9dcff] mb-2">
                City Day &amp; Night Time
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    ['auto', 'Auto'],
                    ['morning', 'Morning'],
                    ['sunset', 'Sunset'],
                    ['night', 'Night'],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setDayNightMode(mode)}
                    className={`rounded-xl px-2 py-2 text-[11px] font-semibold transition ${
                      dayNightMode === mode
                        ? 'bg-[#ffd86b] text-[#291845]'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/5 p-3.5 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#ffb8d9]">
                Quick Travel
              </div>
              {(() => {
                const partnerRole = localRole === 'yash' ? 'mukku' : 'yash';
                const partner = room?.players?.[partnerRole];
                const hsLocked =
                  room?.hideAndSeek?.phase === 'hiding' ||
                  room?.hideAndSeek?.phase === 'seeking';
                const partnerOnline = Boolean(partner?.connected && partner?.position);
                return (
                  <button
                    type="button"
                    disabled={!partnerOnline || hsLocked}
                    onClick={() => {
                      if (!partner?.position) return;
                      setTeleportTarget({
                        x: partner.position.x + (localRole === 'yash' ? -1.4 : 1.4),
                        y: partner.position.y,
                        z: partner.position.z,
                      });
                      handleClose();
                      showToast(
                        `Met up with ${partnerRole === 'yash' ? 'Yash' : 'Mukku'}!`,
                        'love'
                      );
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ffb8d9] to-[#d8c7ff] py-2.5 text-xs font-bold text-[#291845] disabled:opacity-40"
                  >
                    <Users className="h-4 w-4" />
                    {hsLocked
                      ? 'Disabled during Hide & Seek'
                      : partnerOnline
                        ? `Meet ${partnerRole === 'yash' ? 'Yash' : 'Mukku'}`
                        : `${partnerRole === 'yash' ? 'Yash' : 'Mukku'} is not connected`}
                  </button>
                );
              })()}

              <button
                type="button"
                onClick={() => {
                  const hsLocked =
                    room?.hideAndSeek?.phase === 'hiding' ||
                    room?.hideAndSeek?.phase === 'seeking';
                  if (hsLocked) {
                    showToast('Finish Hide & Seek round first!', 'info');
                    return;
                  }
                  setTeleportTarget({
                    x: HOME_SPOT.center.x + (localRole === 'yash' ? -0.8 : 0.8),
                    y: 0,
                    z: HOME_SPOT.center.z + 1.0,
                  });
                  handleClose();
                  showToast('Welcome home!', 'love');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#ffb8d9]/40 bg-[#ffb8d9]/20 py-2.5 text-xs font-semibold text-[#fff8ef] hover:bg-[#ffb8d9]/30"
              >
                <Home className="h-4 w-4 text-[#ffb8d9]" />
                Go to Our Home ♥
              </button>

              <button
                type="button"
                autoFocus
                onClick={() => {
                  const role = localRole ?? 'yash';
                  setTeleportTarget({ ...SPAWN_POSITIONS[role] });
                  handleClose();
                  showToast('Returned to Welcome Island!', 'info');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 py-2.5 text-xs font-semibold text-[#fff8ef] hover:bg-white/20"
              >
                <Compass className="h-4 w-4" />
                Return to Welcome Island
              </button>
            </div>
          </div>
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

      {activeModal?.type === 'hideAndSeek' && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h1 id={headingId} className="text-lg font-semibold flex items-center gap-2">
              <EyeOff className="h-5 w-5 text-[#ffd86b]" />
              Chupan Chupai (Hide &amp; Seek)
            </h1>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close Hide and Seek"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="text-sm text-[#ffeaf4]/85 mb-4">
            The Seeker&apos;s screen is completely blindfolded for <strong>20 seconds</strong> while
            the Hider runs to a secret spot. All nametags stay hidden — 90 seconds to find each other!
          </p>

          {(() => {
            const partnerRole: PlayerRole = localRole === 'yash' ? 'mukku' : 'yash';
            const partnerName = partnerRole === 'yash' ? 'Yash' : 'Mukku';
            const partnerOnline = Boolean(room?.players?.[partnerRole]?.connected);
            const nextRound = (room?.hideAndSeek?.round ?? 0) + 1;
            const myRole = localRole ?? 'yash';

            if (!partnerOnline && !demoMode) {
              return (
                <div className="rounded-2xl border border-amber-300/40 bg-amber-400/15 p-3.5 text-xs text-amber-100">
                  Wait for {partnerName} to join the room first so you can play together!
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    onStartHideAndSeek?.(myRole, partnerRole, nextRound);
                    handleClose();
                  }}
                  className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#a9dcff]/50 bg-[#a9dcff]/15 p-4 text-center hover:bg-[#a9dcff]/25"
                >
                  <Eye className="h-6 w-6 text-[#a9dcff]" />
                  <span className="text-sm font-bold">I&apos;ll Seek First</span>
                  <span className="text-[11px] text-[#ffeaf4]/75">
                    {partnerName} hides for 20s
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onStartHideAndSeek?.(partnerRole, myRole, nextRound);
                    handleClose();
                  }}
                  className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#ffb8d9]/50 bg-[#ffb8d9]/15 p-4 text-center hover:bg-[#ffb8d9]/25"
                >
                  <EyeOff className="h-6 w-6 text-[#ffb8d9]" />
                  <span className="text-sm font-bold">I&apos;ll Hide First</span>
                  <span className="text-[11px] text-[#ffeaf4]/75">
                    {partnerName} is blindfolded 20s
                  </span>
                </button>
              </div>
            );
          })()}
        </div>
      )}

      {activeModal?.type === 'decorateHome' && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h1 id={headingId} className="text-lg font-semibold flex items-center gap-2">
              <Paintbrush className="h-5 w-5 text-[#ffb8d9]" />
              Decorate Our Home
            </h1>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close decorate modal"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {(() => {
            const currentHome = room?.home ?? createDefaultHome();
            const updateHome = (next: HomeSyncData) => {
              soundManager.play('click');
              onUpdateHome?.(next);
            };

            const wallOptions: Array<{ id: HomeWallTheme; label: string; swatch: string }> = [
              { id: 'cream-blush', label: 'Cream & Blush', swatch: '#ffb8d9' },
              { id: 'lavender-dream', label: 'Lavender', swatch: '#9b7ede' },
              { id: 'sky-mint', label: 'Sky & Mint', swatch: '#8fb8ff' },
              { id: 'midnight-cozy', label: 'Cozy Night', swatch: '#483b75' },
            ];

            const rugOptions: Array<{ id: HomeRugStyle; label: string }> = [
              { id: 'heart-plush', label: 'Heart Plush' },
              { id: 'starry-wool', label: 'Starry Blue' },
              { id: 'pastel-stripes', label: 'Lavender Mint' },
            ];

            const decorOptions: Array<{ key: keyof HomeDecorItems; label: string }> = [
              { key: 'fairyLights', label: 'Fairy String Lights' },
              { key: 'coupleSofa', label: 'Couple Living Sofa' },
              { key: 'indoorTree', label: 'Cherry Bonsai' },
              { key: 'bookshelf', label: 'Story Bookshelf' },
              { key: 'teaTable', label: 'Tea & Cake Table' },
              { key: 'starLamp', label: 'Star Floor Lamp' },
              { key: 'heartWallArt', label: 'Y ♥ M Neon Sign' },
              { key: 'musicCorner', label: 'Vinyl Music Corner' },
            ];

            return (
              <div className="max-h-[65vh] overflow-y-auto pr-1 space-y-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#ffd86b] mb-2">
                    Wall Paint Theme
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {wallOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateHome({ ...currentHome, wallTheme: opt.id })}
                        className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold border transition ${
                          currentHome.wallTheme === opt.id
                            ? 'border-[#ffd86b] bg-white/20 text-white'
                            : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/15'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/60"
                          style={{ backgroundColor: opt.swatch }}
                        />
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#a9dcff] mb-2">
                    Living Room Rug
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {rugOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateHome({ ...currentHome, rugStyle: opt.id })}
                        className={`rounded-xl px-2 py-2 text-[11px] font-semibold border transition ${
                          currentHome.rugStyle === opt.id
                            ? 'border-[#a9dcff] bg-[#a9dcff]/25 text-white'
                            : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/15'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#ffb8d9] mb-2">
                    Furniture &amp; Decor (Synced Live!)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {decorOptions.map((item) => {
                      const active = Boolean(currentHome.decor[item.key]);
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() =>
                            updateHome({
                              ...currentHome,
                              decor: {
                                ...currentHome.decor,
                                [item.key]: !active,
                              },
                            })
                          }
                          className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium border transition ${
                            active
                              ? 'border-[#ffb8d9] bg-[#ffb8d9]/25 text-[#fff8ef]'
                              : 'border-white/15 bg-white/5 text-white/65 hover:bg-white/15'
                          }`}
                        >
                          <span>{item.label}</span>
                          <span className="text-[10px] font-bold">
                            {active ? 'ON' : 'OFF'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    autoFocus
                    onClick={handleClose}
                    className="rounded-xl bg-[#ffd86b] px-5 py-2 text-xs font-bold text-[#291845]"
                  >
                    Done Decorating
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </dialog>
  );
}
