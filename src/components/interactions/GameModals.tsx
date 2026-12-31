'use client';

import {
  Camera,
  Check,
  CloudRain,
  Compass,
  Copy,
  Download,
  Eye,
  EyeOff,
  Gift,
  Heart,
  Home,
  MapPin,
  Navigation,
  Paintbrush,
  Shirt,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { PHOTO_ALBUM_FRAMES, PHOTO_SPOT_CONTENT } from '@/config/memories';
import { CITY_LANDMARKS, HOME_SPOT, SPAWN_POSITIONS } from '@/config/world';
import { createDefaultAvatarStyle, createDefaultHome } from '@/firebase/rooms';
import { soundManager } from '@/game/audio/soundManager';
import { localPlayerTransform } from '@/game/controls/inputState';
import { useGameStore } from '@/store/gameStore';
import { PlayerRole } from '@/types/game';
import {
  AvatarAuraStyle,
  AvatarGlassesStyle,
  AvatarHeadwearStyle,
  AvatarOutfitStyle,
  AvatarStyleConfig,
  BucketListItemData,
  GamesSyncData,
  HomeDecorItems,
  HomePetType,
  HomeRugStyle,
  HomeSyncData,
  HomeWallTheme,
  WeatherMode,
} from '@/types/multiplayer';
import { ArcadeGamesModal } from './ArcadeGamesModal';
import { NewYear2027Modal } from './NewYear2027Modal';

export function GameModals({
  onStartHideAndSeek,
  onUpdateHome,
  onAddLoveNote,
  onUpdateStyle,
  onUpdateGame,
  onSetWeather,
  onLaunchLantern,
  onToggleNewYearFireworks,
  onUpdateBucketList,
}: {
  onStartHideAndSeek?: (seeker: PlayerRole, hider: PlayerRole, round: number) => void;
  onUpdateHome?: (home: HomeSyncData) => Promise<void>;
  onAddLoveNote?: (text: string) => Promise<void>;
  onUpdateStyle?: (style: AvatarStyleConfig) => Promise<void>;
  onUpdateGame?: <K extends keyof GamesSyncData>(
    gameKey: K,
    data: GamesSyncData[K]
  ) => Promise<void>;
  onSetWeather?: (weather: WeatherMode) => Promise<void>;
  onLaunchLantern?: (
    wish: string,
    color: string,
    x: number,
    z: number
  ) => Promise<void>;
  onToggleNewYearFireworks?: (active: boolean) => Promise<void>;
  onUpdateBucketList?: (bucketList: Record<string, BucketListItemData>) => Promise<void>;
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
  const [noteInput, setNoteInput] = useState('');
  const [petNameDraft, setPetNameDraft] = useState<string | null>(null);
  const [wishInput, setWishInput] = useState('');
  const [lanternColor, setLanternColor] = useState('#ffd86b');
  const [cinemaIndex, setCinemaIndex] = useState(0);

  const isOwnedModal =
    activeModal?.type === 'memory' ||
    activeModal?.type === 'gift' ||
    activeModal?.type === 'photo' ||
    activeModal?.type === 'invite' ||
    activeModal?.type === 'settings' ||
    activeModal?.type === 'hideAndSeek' ||
    activeModal?.type === 'decorateHome' ||
    activeModal?.type === 'wardrobe' ||
    activeModal?.type === 'arcade' ||
    activeModal?.type === 'lanterns' ||
    activeModal?.type === 'cinema' ||
    activeModal?.type === 'newYear' ||
    activeModal?.type === 'cityMap';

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

                {/* Cute Home Pet Companion */}
                <div className="rounded-2xl border border-white/15 bg-white/5 p-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#b8f2e6] mb-2">
                    Home Pet Companion 🐾
                  </div>
                  {(() => {
                    const curPet = currentHome.pet ?? { type: 'puppy' as HomePetType, name: 'Mochi' };
                    const petOptions: Array<{ id: HomePetType; label: string }> = [
                      { id: 'puppy', label: '🐶 Puppy' },
                      { id: 'kitty', label: '🐱 Kitty' },
                      { id: 'bunny', label: '🐰 Bunny' },
                      { id: 'none', label: 'Rest / Off' },
                    ];
                    const nameVal = petNameDraft ?? curPet.name;
                    return (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-4 gap-1.5">
                          {petOptions.map((po) => (
                            <button
                              key={po.id}
                              type="button"
                              onClick={() =>
                                updateHome({
                                  ...currentHome,
                                  pet: { type: po.id, name: curPet.name || 'Mochi' },
                                })
                              }
                              className={`rounded-xl px-1.5 py-2 text-[11px] font-semibold border transition ${
                                curPet.type === po.id
                                  ? 'border-[#b8f2e6] bg-[#b8f2e6]/25 text-white'
                                  : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/15'
                              }`}
                            >
                              {po.label}
                            </button>
                          ))}
                        </div>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const cleanName = nameVal.trim().slice(0, 20) || 'Mochi';
                            setPetNameDraft(null);
                            updateHome({
                              ...currentHome,
                              pet: { type: curPet.type, name: cleanName },
                            });
                            showToast(`Pet renamed to ${cleanName}!`, 'love');
                          }}
                          className="flex gap-1.5"
                        >
                          <input
                            type="text"
                            maxLength={20}
                            value={nameVal}
                            onChange={(e) => setPetNameDraft(e.target.value)}
                            placeholder="Pet name (e.g. Mochi)..."
                            className="w-full rounded-xl border border-white/25 bg-black/25 px-3 py-1.5 text-xs text-white placeholder:text-white/45 outline-none focus:border-[#b8f2e6]"
                          />
                          <button
                            type="submit"
                            className="shrink-0 rounded-xl bg-[#b8f2e6] px-3 py-1.5 text-xs font-bold text-[#291845]"
                          >
                            Name
                          </button>
                        </form>
                      </div>
                    );
                  })()}
                </div>

                {/* Shared Home Love Notes Board */}
                <div className="rounded-2xl border border-white/15 bg-white/5 p-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#ffd86b] mb-2">
                    Home Love Notes Board ♥
                  </div>
                  <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1 mb-2.5">
                    {Object.entries(currentHome.loveNotes ?? {})
                      .sort(([, a], [, b]) => b.createdAt - a.createdAt)
                      .slice(0, 6)
                      .map(([id, n]) => (
                        <div
                          key={id}
                          className="rounded-xl bg-white/10 px-2.5 py-1.5 text-xs text-[#fff8ef]/90"
                        >
                          <span className="font-bold text-[#ffb8d9]">
                            {n.from === 'yash' ? 'Yash' : 'Mukku'}:{' '}
                          </span>
                          <span>{n.text}</span>
                        </div>
                      ))}
                    {Object.keys(currentHome.loveNotes ?? {}).length === 0 && (
                      <div className="text-[11px] text-white/55 italic">
                        Leave a sweet sticky note for your partner here!
                      </div>
                    )}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = noteInput.trim();
                      if (!clean) return;
                      setNoteInput('');
                      onAddLoveNote?.(clean);
                    }}
                    className="flex gap-1.5"
                  >
                    <input
                      type="text"
                      maxLength={200}
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Write a sweet home note..."
                      className="w-full rounded-xl border border-white/25 bg-black/25 px-3 py-1.5 text-xs text-white placeholder:text-white/45 outline-none focus:border-[#ffb8d9]"
                    />
                    <button
                      type="submit"
                      disabled={!noteInput.trim()}
                      className="shrink-0 rounded-xl bg-[#ffb8d9] px-3 py-1.5 text-xs font-bold text-[#291845] disabled:opacity-40"
                    >
                      Pin
                    </button>
                  </form>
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

      {activeModal?.type === 'wardrobe' && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h1 id={headingId} className="text-lg font-semibold flex items-center gap-2">
              <Shirt className="h-5 w-5 text-[#a9dcff]" />
              Wardrobe &amp; Style
            </h1>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close wardrobe"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {(() => {
            const role: PlayerRole = localRole ?? 'yash';
            const currentStyle =
              room?.players?.[role]?.style ?? createDefaultAvatarStyle(role);

            const applyStyle = (patch: Partial<AvatarStyleConfig>) => {
              onUpdateStyle?.({ ...currentStyle, ...patch });
            };

            const outfits: Array<{ id: AvatarOutfitStyle; label: string; swatch: string }> = [
              { id: 'classic', label: 'Classic', swatch: role === 'yash' ? '#8fb8ff' : '#ffb3d6' },
              { id: 'cozy-hoodie', label: 'Cozy Hoodie', swatch: '#9de8d4' },
              { id: 'party-tux', label: 'Party Gala', swatch: '#2d355b' },
              { id: 'princess-gown', label: 'Royal Pastel', swatch: '#ff9ec7' },
              { id: 'sunset-casual', label: 'Sunset Glow', swatch: '#ffaf87' },
            ];

            const headwears: Array<{ id: AvatarHeadwearStyle; label: string }> = [
              { id: 'none', label: 'None' },
              { id: 'birthday-crown', label: '👑 Crown' },
              { id: 'flower-clip', label: '🌸 Flower' },
              { id: 'party-cap', label: '🎉 Party Hat' },
              { id: 'cat-ears', label: '🐱 Cat Ears' },
            ];

            const glassesOpts: Array<{ id: AvatarGlassesStyle; label: string }> = [
              { id: 'none', label: 'None' },
              { id: 'cool-shades', label: '😎 Cool Shades' },
              { id: 'heart-glasses', label: '💖 Heart Glasses' },
            ];

            const auras: Array<{ id: AvatarAuraStyle; label: string }> = [
              { id: 'none', label: 'None' },
              { id: 'sparkles', label: '✨ Star Aura' },
              { id: 'hearts', label: '💕 Heart Aura' },
              { id: 'wings', label: '🪽 Fairy Wings' },
            ];

            return (
              <div className="max-h-[65vh] overflow-y-auto pr-1 space-y-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#ffd86b] mb-2">
                    Outfit Style
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {outfits.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => applyStyle({ outfit: o.id })}
                        className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold border transition ${
                          currentStyle.outfit === o.id
                            ? 'border-[#ffd86b] bg-white/20 text-white'
                            : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/15'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/60 shrink-0"
                          style={{ backgroundColor: o.swatch }}
                        />
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#ffb8d9] mb-2">
                    Headwear
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {headwears.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => applyStyle({ headwear: h.id })}
                        className={`rounded-xl px-2 py-2 text-[11px] font-semibold border transition ${
                          currentStyle.headwear === h.id
                            ? 'border-[#ffb8d9] bg-[#ffb8d9]/25 text-white'
                            : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/15'
                        }`}
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#a9dcff] mb-2">
                    Glasses
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {glassesOpts.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => applyStyle({ glasses: g.id })}
                        className={`rounded-xl px-2 py-2 text-[11px] font-semibold border transition ${
                          currentStyle.glasses === g.id
                            ? 'border-[#a9dcff] bg-[#a9dcff]/25 text-white'
                            : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/15'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#b8f2e6] mb-2">
                    Magic Aura &amp; Wings
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {auras.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => applyStyle({ aura: a.id })}
                        className={`rounded-xl px-2.5 py-2 text-xs font-semibold border transition ${
                          currentStyle.aura === a.id
                            ? 'border-[#b8f2e6] bg-[#b8f2e6]/25 text-white'
                            : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/15'
                        }`}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    autoFocus
                    onClick={handleClose}
                    className="rounded-xl bg-[#a9dcff] px-5 py-2 text-xs font-bold text-[#291845]"
                  >
                    Looking Good!
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {activeModal?.type === 'cityMap' && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h1 id={headingId} className="text-lg font-semibold flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#ffd86b]" />
              The Mukku City Map
            </h1>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close city map"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {(() => {
            const myPos = localPlayerTransform.position;
            const partnerRole: PlayerRole = localRole === 'yash' ? 'mukku' : 'yash';
            const partner = room?.players?.[partnerRole];
            const hsLocked =
              room?.hideAndSeek?.phase === 'hiding' ||
              room?.hideAndSeek?.phase === 'seeking';
            const unlocked = room?.world?.unlockedAreas;

            const isLandmarkUnlocked = (areaId: string) => {
              if (areaId === 'funfair') return Boolean(unlocked?.funfair);
              if (areaId === 'kingdom') return Boolean(unlocked?.kingdom || room?.world?.birthdayUnlocked);
              return true;
            };

            return (
              <div className="space-y-3">
                <div className="rounded-2xl border border-white/20 bg-[#181030] p-2 overflow-hidden">
                  <svg viewBox="-82 -198 154 222" className="w-full h-56 sm:h-64">
                    {/* Districts */}
                    <rect x={-74.2} y={1.2} width={19.2} height={4.6} rx={0.8} fill="#c9956b" />
                    <circle cx={-72} cy={3.5} r={2} fill="#ff8fb1" />
                    <rect x={-56.2} y={-14.2} width={23} height={34.4} rx={2} fill="#ffe4b5" opacity={0.9} />
                    <rect x={-46.7} y={-10.1} width={6.4} height={5.2} fill="#ffcf87" />
                    <rect x={-34.2} y={1.8} width={4.7} height={5.6} fill="#d8a87e" />
                    <rect x={-30.5} y={-2} width={17.7} height={13.5} rx={2} fill="#88c9a1" opacity={0.85} />
                    <rect x={-27.7} y={0.3} width={9.4} height={8.4} rx={1} fill="#ffb8d9" />
                    <circle cx={0} cy={0} r={15.2} fill="#9ed9b5" opacity={0.85} />
                    <rect x={12.8} y={-15} width={29.7} height={31} rx={2} fill="#c4b8e8" opacity={0.9} />
                    <rect x={22} y={-10} width={8} height={8} fill="#ffd86b" />
                    <rect x={42} y={-15} width={24.5} height={31} rx={2} fill="#d8d2f4" opacity={0.9} />
                    <rect x={48} y={-10.3} width={8} height={6.6} fill="#ff9fc7" />
                    <circle cx={52.5} cy={7.5} r={1.8} fill="#ffd86b" />
                    <rect x={21.5} y={-43} width={6} height={28.8} fill="#9685c9" />
                    <rect x={12.2} y={-43.5} width={15.3} height={5.1} fill="#9685c9" />
                    {/* Whispering Pine Forest & Cloud Island */}
                    <rect x={-44.5} y={-49} width={23} height={24} rx={2} fill="#9cd9aa" opacity={0.9} />
                    <rect x={-36.2} y={-37.2} width={7.4} height={6.4} fill="#b3835e" />
                    <rect x={-22.5} y={-40.5} width={8.5} height={7} fill="#a6d99a" />
                    <rect x={-44} y={-72} width={16} height={16} rx={3} fill="#fff5fd" opacity={0.4} stroke="#ffd86b" strokeDasharray="3 2" strokeWidth={0.9} />
                    <rect x={-3.2} y={-22.5} width={6.4} height={9.5} fill="#e6cbb8" />
                    <circle cx={0} cy={-36} r={15.2} fill="#9ed9b5" opacity={0.85} />
                    <circle cx={0} cy={-36} r={3.3} fill="#83c9ff" />
                    {/* Underground metro dotted network */}
                    <line
                      x1={3}
                      y1={12}
                      x2={19}
                      y2={12}
                      stroke="#ffd86b"
                      strokeWidth={1.2}
                      strokeDasharray="3 3"
                      opacity={0.65}
                    />
                    <line
                      x1={3}
                      y1={10}
                      x2={3}
                      y2={-40}
                      stroke="#ffd86b"
                      strokeWidth={1.2}
                      strokeDasharray="3 3"
                      opacity={0.55}
                    />
                    <line
                      x1={-4}
                      y1={-40}
                      x2={-4}
                      y2={-95}
                      stroke="#a9dcff"
                      strokeWidth={1.2}
                      strokeDasharray="3 3"
                      opacity={0.65}
                    />
                    {/* Starry Bridge */}
                    <rect x={-3.3} y={-104.5} width={6.6} height={52} fill="#5e4bb0" />
                    <circle cx={-7} cy={-64} r={3.6} fill="#6b56c2" />
                    <circle cx={7} cy={-78} r={3.6} fill="#6b56c2" />
                    {/* Love Funfair & Starlight Cinema */}
                    <rect x={-17.5} y={-140.5} width={35} height={37} rx={2} fill="#f2b8d8" opacity={0.88} />
                    <rect x={17.2} y={-135} width={16.6} height={24} rx={2} fill="#5e4bb0" opacity={0.9} />
                    {/* Birthday Kingdom */}
                    <rect x={-3.4} y={-153.5} width={6.8} height={14} fill="#ffe4f2" />
                    <circle cx={0} cy={-172} r={19.2} fill="#dec2ff" opacity={0.9} />
                    <rect x={-5.7} y={-189.3} width={11.4} height={7.6} rx={1} fill="#ff8fb1" />

                    {/* District Labels */}
                    <text x={-23} y={16} fontSize={5.5} fill="#ffb8d9" textAnchor="middle">
                      Our Home
                    </text>
                    <text x={0} y={19} fontSize={5.5} fill="#fff8ef" textAnchor="middle">
                      Welcome
                    </text>
                    <text x={28} y={20} fontSize={5.5} fill="#ffd86b" textAnchor="middle">
                      Downtown
                    </text>
                    <text x={20} y={-35} fontSize={5.5} fill="#b8f2e6" textAnchor="start">
                      Memory Park
                    </text>
                    <text x={12} y={-76} fontSize={5.5} fill="#d8c7ff" textAnchor="start">
                      Starry Skyway
                    </text>
                    <text x={21} y={-120} fontSize={5.5} fill="#ff8fb1" textAnchor="start">
                      Funfair
                    </text>
                    <text x={22} y={-170} fontSize={5.5} fill="#ffd86b" textAnchor="start">
                      Castle
                    </text>

                    {/* Partner Pin (hidden during Hide & Seek) */}
                    {!hsLocked && partner?.connected && partner.position && (
                      <circle
                        cx={partner.position.x}
                        cy={partner.position.z}
                        r={3.5}
                        fill={partnerRole === 'yash' ? '#8fb8ff' : '#ffb8d9'}
                        stroke="#ffffff"
                        strokeWidth={1.4}
                      />
                    )}

                    {/* My Live Pin */}
                    <circle
                      cx={myPos.x}
                      cy={myPos.z}
                      r={4.2}
                      fill={localRole === 'yash' ? '#8fb8ff' : '#ffb8d9'}
                      stroke="#ffd86b"
                      strokeWidth={1.8}
                    />
                  </svg>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between text-xs text-[#ffeaf4]/80">
                    <span className="font-semibold text-[#ffd86b] uppercase tracking-wider">
                      Fast Travel Waypoints
                    </span>
                    {hsLocked && (
                      <span className="text-[11px] text-amber-200">
                        Locked during Hide &amp; Seek
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                    {CITY_LANDMARKS.map((lm) => {
                      const canTravel = !hsLocked && isLandmarkUnlocked(lm.areaId);
                      return (
                        <button
                          key={lm.id}
                          type="button"
                          disabled={!canTravel}
                          onClick={() => {
                            setTeleportTarget({ ...lm.position });
                            handleClose();
                            soundManager.play('collect');
                            showToast(`Arrived at ${lm.label}!`, 'magic');
                          }}
                          className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-left text-xs font-medium text-[#fff8ef] hover:bg-white/20 disabled:opacity-40"
                        >
                          <Navigation className="h-3.5 w-3.5 shrink-0" style={{ color: lm.color }} />
                          <span className="truncate">{lm.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
      {activeModal?.type === 'arcade' && (
        <ArcadeGamesModal
          headingId={headingId}
          onClose={handleClose}
          onUpdateGame={onUpdateGame}
        />
      )}

      {activeModal?.type === 'lanterns' && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h1 id={headingId} className="text-lg font-semibold flex items-center gap-2">
              <CloudRain className="h-5 w-5 text-[#a9dcff]" />
              Weather &amp; Wish Sky Lanterns
            </h1>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close lanterns and weather"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {(() => {
            const curWeather: WeatherMode = room?.atmosphere?.weather ?? 'clear';
            const lanterns = Object.entries(room?.atmosphere?.lanterns ?? {}).sort(
              ([, a], [, b]) => b.createdAt - a.createdAt
            );

            return (
              <div className="space-y-4">
                <div className="rounded-2xl border border-white/15 bg-white/5 p-3.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#a9dcff] mb-2">
                    Synced City Weather
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['clear', '☀️ Clear'],
                        ['rain', '🌧️ Pastel Rain'],
                        ['starfall', '🌠 Starfall'],
                      ] as const
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          onSetWeather?.(mode);
                          if (mode === 'rain') {
                            showToast('Romantic rain started — umbrellas out!', 'magic');
                          } else if (mode === 'starfall') {
                            showToast('Make a wish — shooting stars in the sky!', 'love');
                          }
                        }}
                        className={`rounded-xl px-2 py-2.5 text-xs font-semibold border transition ${
                          curWeather === mode
                            ? 'border-[#a9dcff] bg-[#a9dcff]/25 text-white'
                            : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/15'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#ffd86b]/25 bg-white/5 p-3.5 space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#ffd86b]">
                    Release a Wish Sky Lantern ✨
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-white/70">Lantern Glow:</span>
                    {[
                      { hex: '#ffd86b', name: 'Gold' },
                      { hex: '#ff8fb1', name: 'Blush' },
                      { hex: '#b89eff', name: 'Lavender' },
                    ].map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setLanternColor(c.hex)}
                        className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                          lanternColor === c.hex
                            ? 'border-white bg-white/20 text-white'
                            : 'border-white/15 bg-white/5 text-white/70'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = wishInput.trim();
                      if (!clean) return;
                      setWishInput('');
                      const p = localPlayerTransform.position;
                      onLaunchLantern?.(clean, lanternColor, p.x, p.z);
                      showToast('Your wish lantern is floating into the sky!', 'love');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      maxLength={120}
                      value={wishInput}
                      onChange={(e) => setWishInput(e.target.value)}
                      placeholder="Write a birthday wish..."
                      className="w-full rounded-xl border border-white/25 bg-black/25 px-3 py-2 text-xs text-white placeholder:text-white/45 outline-none focus:border-[#ffd86b]"
                    />
                    <button
                      type="submit"
                      disabled={!wishInput.trim()}
                      className="shrink-0 rounded-xl bg-[#ffd86b] px-3.5 py-2 text-xs font-bold text-[#291845] disabled:opacity-40"
                    >
                      Release
                    </button>
                  </form>

                  {lanterns.length > 0 && (
                    <div className="max-h-28 overflow-y-auto space-y-1 pt-1">
                      {lanterns.slice(0, 6).map(([id, l]) => (
                        <div
                          key={id}
                          className="rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] text-[#fff8ef]/90"
                        >
                          <span className="font-bold text-[#ffd86b]">
                            {l.from === 'yash' ? 'Yash' : 'Mukku'}:{' '}
                          </span>
                          <span>&ldquo;{l.wish}&rdquo;</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {activeModal?.type === 'cinema' && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h1 id={headingId} className="text-lg font-semibold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#ffd86b]" />
              Starlight Cinema &amp; Photo Album
            </h1>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close cinema album"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {(() => {
            const safeIdx = cinemaIndex % PHOTO_ALBUM_FRAMES.length;
            const frame = PHOTO_ALBUM_FRAMES[safeIdx];
            return (
              <div className="space-y-4">
                <div
                  className="rounded-2xl border-2 bg-[#1a1135] p-5 text-center space-y-3 shadow-inner"
                  style={{ borderColor: frame.accentColor }}
                >
                  <div className="text-[11px] uppercase tracking-widest font-bold text-[#ffd86b]">
                    {frame.dateLabel} ({safeIdx + 1}/{PHOTO_ALBUM_FRAMES.length})
                  </div>
                  {frame.imageUrl ? (
                    <Image
                      src={frame.imageUrl}
                      alt={frame.title}
                      width={480}
                      height={320}
                      unoptimized
                      className="mx-auto max-h-52 w-auto rounded-xl border border-white/25 object-cover"
                    />
                  ) : (
                    <div className="mx-auto flex h-32 max-w-xs flex-col items-center justify-center rounded-xl border border-dashed border-white/25 bg-white/5 px-4">
                      <Heart className="h-7 w-7 text-[#ff8fb1] mb-1.5" />
                      <span className="text-xs font-semibold text-[#ffeaf4]">
                        {frame.title}
                      </span>
                    </div>
                  )}
                  <h2 className="text-base font-bold text-[#fff8ef]">{frame.title}</h2>
                  <p className="text-xs sm:text-sm text-[#ffeaf4]/85 leading-relaxed">
                    {frame.caption}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.play('heart');
                      showToast('Sharing warm caramel popcorn under the stars! 🍿', 'love');
                    }}
                    className="rounded-xl border border-[#ffb8d9]/40 bg-[#ffb8d9]/20 px-3.5 py-2 text-xs font-semibold text-[#ffb8d9] hover:bg-[#ffb8d9]/30"
                  >
                    Share Popcorn 🍿
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.play('click');
                        setCinemaIndex((i) => (i + 1) % PHOTO_ALBUM_FRAMES.length);
                      }}
                      className="rounded-xl bg-[#ffd86b] px-4 py-2 text-xs font-bold text-[#291845]"
                    >
                      Next Memory ▶
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {activeModal?.type === 'newYear' && (
        <NewYear2027Modal
          headingId={headingId}
          onClose={handleClose}
          onToggleFireworks={onToggleNewYearFireworks}
          onUpdateBucketList={onUpdateBucketList}
        />
      )}
    </dialog>
  );
}
