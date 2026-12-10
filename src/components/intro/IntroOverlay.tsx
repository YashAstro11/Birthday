'use client';

import {
  ArrowRight,
  Check,
  Copy,
  Heart,
  Loader2,
  Sparkles,
  Users,
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ensureAnonymousAuth } from '@/firebase/auth';
import { isFirebaseConfigured } from '@/firebase/config';
import {
  createRoom,
  generateRoomId,
  inspectRoom,
  normalizeRoomId,
} from '@/firebase/rooms';
import { soundManager } from '@/game/audio/soundManager';
import { useGameStore } from '@/store/gameStore';
import { PlayerRole } from '@/types/game';

type Step = 'title' | 'transition' | 'identity' | 'room';

export function IntroOverlay({
  onStartCinematic,
}: {
  onStartCinematic: (zoom: boolean) => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlRoom = normalizeRoomId(searchParams.get('room') ?? '');

  const setSession = useGameStore((s) => s.setSession);

  const [step, setStep] = useState<Step>(urlRoom ? 'identity' : 'title');
  const [selectedRole, setSelectedRole] = useState<PlayerRole | null>(null);
  const [roomCodeInput, setRoomCodeInput] = useState(urlRoom);
  const [customCodeInput, setCustomCodeInput] = useState('');
  const [savedWorld, setSavedWorld] = useState<{
    roomId: string;
    role: PlayerRole;
  } | null>(null);
  const [createdRoomId, setCreatedRoomId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [roomStatus, setRoomStatus] = useState<{
    exists: boolean;
    yashOccupied: boolean;
    mukkuOccupied: boolean;
  } | null>(null);

  const firebaseReady = isFirebaseConfigured();

  useEffect(() => {
    let timer: number | undefined;
    try {
      const raw = window.localStorage.getItem('mukku_world_last_room');
      if (raw) {
        const parsed = JSON.parse(raw) as { roomId?: string; role?: PlayerRole };
        if (parsed.roomId && (parsed.role === 'yash' || parsed.role === 'mukku')) {
          const valid = { roomId: parsed.roomId, role: parsed.role };
          timer = window.setTimeout(() => setSavedWorld(valid), 0);
        }
      }
    } catch {
      // Ignore storage access errors
    }
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  // Inspect invited room automatically when ?room= is present
  useEffect(() => {
    if (!urlRoom || !firebaseReady) return;
    let cancelled = false;
    (async () => {
      try {
        await ensureAnonymousAuth();
        const info = await inspectRoom(urlRoom);
        if (!cancelled) {
          setRoomStatus(info);
          if (info.exists) {
            if (info.yashOccupied && !info.mukkuOccupied) {
              setSelectedRole('mukku');
            } else if (info.mukkuOccupied && !info.yashOccupied) {
              setSelectedRole('yash');
            }
          }
        }
      } catch {
        // Handled on explicit join
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [urlRoom, firebaseReady]);

  const handleStartAdventure = () => {
    soundManager.initAndUnlock();
    soundManager.play('click');
    setStep('transition');
    onStartCinematic(true);
    window.setTimeout(() => {
      setStep('identity');
    }, 950);
  };

  const handleSelectRole = async (role: PlayerRole) => {
    soundManager.initAndUnlock();
    soundManager.play('click');
    setSelectedRole(role);
    setErrorMsg(null);

    // If joined directly via invite link, enter the invited room automatically!
    if (urlRoom) {
      await enterExistingRoom(urlRoom, role);
      return;
    }
    setStep('room');
  };

  const handleCreatePrivateWorld = async () => {
    if (!selectedRole) return;
    setErrorMsg(null);
    setLoading(true);
    soundManager.play('collect');

    try {
      if (!firebaseReady) {
        const previewId = generateRoomId();
        setSession({
          roomId: previewId,
          localRole: selectedRole,
          localUid: `local-${selectedRole}`,
          demoMode: true,
        });
        router.push(`/game?room=${encodeURIComponent(previewId)}&role=${selectedRole}&preview=1`);
        return;
      }

      const user = await ensureAnonymousAuth();
      const newRoomId = await createRoom(
        selectedRole,
        user.uid,
        customCodeInput.trim() || undefined
      );
      setCreatedRoomId(newRoomId);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not create private room. Check Firebase Auth & Database settings.'
      );
    } finally {
      setLoading(false);
    }
  };

  const enterExistingRoom = async (targetRoomId: string, role: PlayerRole) => {
    const clean = normalizeRoomId(targetRoomId);
    if (!clean) {
      setErrorMsg('Please enter a valid room code.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    soundManager.play('collect');

    try {
      if (!firebaseReady) {
        setSession({
          roomId: clean,
          localRole: role,
          localUid: `local-${role}`,
          demoMode: true,
        });
        router.push(`/game?room=${encodeURIComponent(clean)}&role=${role}&preview=1`);
        return;
      }

      await ensureAnonymousAuth();
      const info = await inspectRoom(clean);
      if (!info.exists) {
        setErrorMsg(`No world found with code "${clean}". Double-check the link!`);
        setLoading(false);
        return;
      }
      if (role === 'yash' && info.yashOccupied) {
        setErrorMsg('Yash is already inside this world from another session.');
        setLoading(false);
        return;
      }
      if (role === 'mukku' && info.mukkuOccupied) {
        setErrorMsg('Mukku is already inside this world from another session.');
        setLoading(false);
        return;
      }

      setSession({
        roomId: clean,
        localRole: role,
        localUid: 'pending',
        demoMode: false,
      });
      router.push(`/game?room=${encodeURIComponent(clean)}&role=${role}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to enter room right now.'
      );
      setLoading(false);
    }
  };

  const inviteUrl =
    typeof window !== 'undefined' && createdRoomId
      ? `${window.location.origin}/?room=${encodeURIComponent(createdRoomId)}`
      : '';

  const copyInviteUrl = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="relative z-10 flex min-h-dvh flex-col items-center justify-between px-4 py-8 sm:py-12 text-[#fff8ef]">
      {/* Header Title */}
      <header className="text-center mt-2 sm:mt-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1 text-xs font-medium tracking-widest uppercase text-[#ffd86b] backdrop-blur-md mb-3">
          <Sparkles className="h-3.5 w-3.5" />
          Birthday Adventure
        </div>
        <h1 className="text-4xl sm:text-6xl font-bold tracking-wider drop-shadow-[0_4px_24px_rgba(255,184,217,0.45)]">
          THE MUKKU WORLD
        </h1>
        <p className="mt-2 text-base sm:text-xl text-[#ffe6f3]/90 font-light">
          A little universe, made for two.
        </p>
      </header>

      {/* Center / Bottom Interactive Panel */}
      <main className="w-full max-w-md mb-4 sm:mb-8">
        {step === 'title' && (
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={handleStartAdventure}
              className="group relative inline-flex items-center gap-3 rounded-full border border-[#ffd86b]/70 bg-gradient-to-r from-[#ffb8d9] via-[#d8c7ff] to-[#a9dcff] px-8 py-4 text-base sm:text-lg font-bold text-[#291845] shadow-[0_0_35px_rgba(255,184,217,0.55)] transition duration-300 hover:scale-105 active:scale-95"
            >
              <span>Start Adventure</span>
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
            {savedWorld && firebaseReady && (
              <button
                type="button"
                onClick={() => enterExistingRoom(savedWorld.roomId, savedWorld.role)}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#231942]/75 px-5 py-2 text-xs font-semibold text-[#ffeaf4] backdrop-blur-md hover:bg-[#2f2259]"
              >
                <Heart className="h-3.5 w-3.5 text-[#ff8fb1] fill-current" />
                Resume Saved World ({savedWorld.roomId} as{' '}
                {savedWorld.role === 'yash' ? 'Yash' : 'Mukku'})
              </button>
            )}
          </div>
        )}

        {step === 'transition' && (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-[#ffd86b] mb-2" />
            <p className="text-sm text-[#ffeaf4]/90 tracking-wide">
              Opening the sky portal...
            </p>
          </div>
        )}

        {step === 'identity' && (
          <div className="rounded-3xl border border-white/30 bg-[#231942]/75 p-6 backdrop-blur-xl shadow-2xl">
            <h2 className="text-center text-xl font-semibold mb-1">
              {urlRoom ? 'You Were Invited!' : 'Who Is Entering?'}
            </h2>
            <p className="text-center text-xs sm:text-sm text-[#ffeaf4]/80 mb-5">
              {urlRoom
                ? `Joining private world ${urlRoom}`
                : 'Choose your character for this adventure'}
            </p>

            {errorMsg && (
              <div className="mb-4 rounded-xl border border-rose-300/40 bg-rose-500/20 px-3.5 py-2.5 text-xs text-rose-100">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={loading || Boolean(roomStatus?.yashOccupied)}
                onClick={() => handleSelectRole('yash')}
                className="flex flex-col items-center gap-2 rounded-2xl border border-[#8fb8ff]/50 bg-[#8fb8ff]/15 p-4 text-center transition hover:bg-[#8fb8ff]/25 disabled:opacity-45"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#8fb8ff] to-[#9b7ede] text-lg font-bold text-[#1e1538]">
                  Y
                </div>
                <span className="font-semibold">Join as Yash</span>
                <span className="text-[11px] text-[#cfe2ff]">
                  {roomStatus?.yashOccupied ? 'Already inside' : 'Blue & Lavender'}
                </span>
              </button>

              <button
                type="button"
                disabled={loading || Boolean(roomStatus?.mukkuOccupied)}
                onClick={() => handleSelectRole('mukku')}
                className="flex flex-col items-center gap-2 rounded-2xl border border-[#ffb8d9]/50 bg-[#ffb8d9]/15 p-4 text-center transition hover:bg-[#ffb8d9]/25 disabled:opacity-45"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#ffb8d9] to-[#d8c7ff] text-lg font-bold text-[#3b1c47]">
                  M
                </div>
                <span className="font-semibold">Join as Mukku</span>
                <span className="text-[11px] text-[#ffd9ec]">
                  {roomStatus?.mukkuOccupied ? 'Already inside' : 'Pink & Lavender'}
                </span>
              </button>
            </div>

            {loading && (
              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#ffd86b]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Connecting to your world...
              </div>
            )}
          </div>
        )}

        {step === 'room' && selectedRole && (
          <div className="rounded-3xl border border-white/30 bg-[#231942]/80 p-6 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-[#ff8fb1] fill-current" />
                <span className="text-sm font-semibold">
                  Playing as {selectedRole === 'yash' ? 'Yash' : 'Mukku'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCreatedRoomId(null);
                  setStep('identity');
                }}
                className="text-xs text-[#d8c7ff] hover:underline"
              >
                Switch
              </button>
            </div>

            {!firebaseReady && (
              <div className="mb-4 rounded-xl border border-amber-300/40 bg-amber-400/15 px-3.5 py-2.5 text-xs text-amber-100">
                Firebase environment keys are not set yet. Creating a world will start{' '}
                <strong>Solo Preview Mode</strong>; add keys in <code>.env.local</code> for
                two-device multiplayer.
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 rounded-xl border border-rose-300/40 bg-rose-500/20 px-3.5 py-2.5 text-xs text-rose-100">
                {errorMsg}
              </div>
            )}

            {!createdRoomId ? (
              <div className="space-y-4">
                {firebaseReady && (
                  <input
                    type="text"
                    placeholder="Optional permanent code (e.g. YASH-MUKKU)"
                    value={customCodeInput}
                    onChange={(e) => setCustomCodeInput(e.target.value.toUpperCase())}
                    aria-label="Optional custom world code"
                    className="w-full rounded-xl border border-white/25 bg-black/25 px-3.5 py-2.5 text-xs text-white placeholder:text-white/45 outline-none focus:border-[#ffd86b]"
                  />
                )}
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleCreatePrivateWorld}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ffd86b] via-[#ffb8d9] to-[#d8c7ff] py-3.5 text-sm font-bold text-[#291845] shadow-lg transition hover:brightness-105 disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {firebaseReady ? 'Create Private World' : 'Enter Preview World'}
                </button>

                <div className="flex items-center gap-3 text-xs text-white/45">
                  <span className="h-px flex-1 bg-white/15" />
                  <span>OR JOIN WITH CODE</span>
                  <span className="h-px flex-1 bg-white/15" />
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    enterExistingRoom(roomCodeInput, selectedRole);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    placeholder="MUKKU-XXXXXX"
                    value={roomCodeInput}
                    onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                    aria-label="Private room code"
                    className="w-full rounded-xl border border-white/25 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-[#ffb8d9]"
                  />
                  <button
                    type="submit"
                    disabled={loading || !roomCodeInput.trim()}
                    className="shrink-0 rounded-xl border border-white/30 bg-white/15 px-4 py-2.5 text-sm font-semibold hover:bg-white/25 disabled:opacity-45"
                  >
                    Join
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#ffd86b]/40 bg-white/10 p-4 text-center">
                  <div className="text-xs text-[#ffd86b] uppercase tracking-wider">
                    Private Room Ready
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold tracking-widest">
                    {createdRoomId}
                  </div>
                  <p className="mt-1 text-xs text-[#ffeaf4]/80">
                    Share this invite link so{' '}
                    {selectedRole === 'yash' ? 'Mukku' : 'Yash'} joins automatically:
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-black/30 p-2">
                  <input
                    type="text"
                    readOnly
                    value={inviteUrl}
                    aria-label="Shareable invite link"
                    className="w-full bg-transparent px-2 text-xs text-[#fff8ef] outline-none"
                  />
                  <button
                    type="button"
                    onClick={copyInviteUrl}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#ffd86b] px-3 py-1.5 text-xs font-semibold text-[#291845]"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/game?room=${encodeURIComponent(createdRoomId)}&role=${selectedRole}`
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ffb8d9] to-[#a9dcff] py-3.5 text-sm font-bold text-[#291845] shadow-lg transition hover:brightness-105"
                >
                  <Users className="h-4 w-4" />
                  Enter Our World
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
