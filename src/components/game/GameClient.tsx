'use client';

import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { BirthdayFinaleOverlay } from '@/components/birthday/BirthdayFinaleOverlay';
import { LoadingScreen } from '@/components/game/LoadingScreen';
import { ChatBar } from '@/components/hud/ChatBar';
import { CityMinimap } from '@/components/hud/CityMinimap';
import { DesktopHints } from '@/components/hud/DesktopHints';
import { GameHUD } from '@/components/hud/GameHUD';
import { MobileControls } from '@/components/hud/MobileControls';
import { GameModals } from '@/components/interactions/GameModals';
import { HideAndSeekOverlay } from '@/components/interactions/HideAndSeekOverlay';
import { HugRequestToast } from '@/components/interactions/HugRequestToast';
import { normalizeRoomId } from '@/firebase/rooms';
import { soundManager } from '@/game/audio/soundManager';
import { useMultiplayer } from '@/hooks/useMultiplayer';
import { usePlayerControls } from '@/hooks/usePlayerControls';
import { useGameStore } from '@/store/gameStore';
import { PlayerRole } from '@/types/game';

const GameCanvas = dynamic(() => import('@/components/game/GameCanvas'), {
  ssr: false,
});

export function GameClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawRoom = searchParams.get('room') ?? '';
  const rawRole = searchParams.get('role');
  const previewParam = searchParams.get('preview') === '1';

  const roomId = normalizeRoomId(rawRoom);
  const role: PlayerRole | null =
    rawRole === 'yash' || rawRole === 'mukku' ? rawRole : null;

  const sceneReady = useGameStore((s) => s.sceneReady);
  const room = useGameStore((s) => s.room);
  const connectionError = useGameStore((s) => s.connectionError);
  const setSession = useGameStore((s) => s.setSession);
  const resetSession = useGameStore((s) => s.resetSession);

  useEffect(() => {
    if (!roomId || !role) {
      router.replace(roomId ? `/?room=${encodeURIComponent(roomId)}` : '/');
      return;
    }
    if (previewParam) {
      setSession({
        roomId,
        localRole: role,
        localUid: `local-${role}`,
        demoMode: true,
      });
    } else {
      try {
        window.localStorage.setItem(
          'mukku_world_last_room',
          JSON.stringify({ roomId, role })
        );
      } catch {
        // Ignore storage access errors
      }
    }
  }, [roomId, role, previewParam, router, setSession]);

  // Unlock Howler audio cleanly on first pointer or key interaction inside /game
  useEffect(() => {
    const unlock = () => {
      soundManager.initAndUnlock();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  usePlayerControls();

  const {
    syncLocalTransform,
    triggerEmote,
    respondHug,
    collectStarAction,
    collectHeartAction,
    discoverMemoryAction,
    openGiftAction,
    danceTogetherAction,
    startCountdownAction,
    triggerFinaleAction,
    startHideAndSeekAction,
    advanceToSeekingAction,
    markFoundAction,
    markEscapedAction,
    endHideAndSeekAction,
    updateHomeAction,
    updateStyleAction,
    updateGameAction,
    setWeatherAction,
    launchLanternAction,
    toggleNewYearFireworksAction,
    updateBucketListAction,
    sendChatAction,
    addLoveNoteAction,
    boardScooterAction,
    leaveScooterAction,
    syncScooterTransform,
  } = useMultiplayer(roomId || null, role);

  const handleExitWorld = () => {
    resetSession();
    router.push('/');
  };

  if (!roomId || !role) {
    return <LoadingScreen message="Taking you to the world entrance..." />;
  }

  if (connectionError) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#231942] px-6 text-center text-[#fff8ef]">
        <div className="max-w-md rounded-3xl border border-white/25 bg-white/10 p-6 backdrop-blur-md">
          <h1 className="text-xl font-bold text-[#ffb8d9] mb-2">
            Connection Interrupted
          </h1>
          <p className="text-sm text-[#ffeaf4]/85 mb-5">{connectionError}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-[#ffd86b] px-4 py-2 text-sm font-semibold text-[#291845]"
            >
              Retry Connection
            </button>
            <button
              type="button"
              onClick={() => {
                setSession({
                  roomId,
                  localRole: role,
                  localUid: `local-${role}`,
                  demoMode: true,
                });
              }}
              className="rounded-xl border border-white/30 bg-white/15 px-4 py-2 text-sm font-semibold"
            >
              Offline Preview
            </button>
            <button
              type="button"
              onClick={handleExitWorld}
              className="rounded-xl border border-white/20 px-4 py-2 text-sm text-white/80"
            >
              Back Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#231942]">
      {(!sceneReady || !room) && (
        <LoadingScreen message="Building islands, lighting stars & syncing your room..." />
      )}

      <GameCanvas
        role={role}
        syncTransform={syncLocalTransform}
        triggerEmote={triggerEmote}
        onCollectStar={collectStarAction}
        onCollectHeart={collectHeartAction}
        onDiscoverMemory={discoverMemoryAction}
        onOpenGift={openGiftAction}
        onDanceTogether={danceTogetherAction}
        onStartCountdown={startCountdownAction}
        onHideAndSeekFound={markFoundAction}
        syncScooterTransform={syncScooterTransform}
        onBoardScooter={boardScooterAction}
        onLeaveScooter={leaveScooterAction}
      />

      {room && (
        <>
          <GameHUD onExitWorld={handleExitWorld} />
          <CityMinimap />
          <ChatBar onSendChat={sendChatAction} />
          <DesktopHints />
          <MobileControls />
          <HugRequestToast onRespond={respondHug} />
          <GameModals
            onStartHideAndSeek={startHideAndSeekAction}
            onUpdateHome={updateHomeAction}
            onAddLoveNote={addLoveNoteAction}
            onUpdateStyle={updateStyleAction}
            onUpdateGame={updateGameAction}
            onSetWeather={setWeatherAction}
            onLaunchLantern={launchLanternAction}
            onToggleNewYearFireworks={toggleNewYearFireworksAction}
            onUpdateBucketList={updateBucketListAction}
          />
          <HideAndSeekOverlay
            onAdvanceToSeeking={advanceToSeekingAction}
            onMarkEscaped={markEscapedAction}
            onPlayAgain={startHideAndSeekAction}
            onEndGame={endHideAndSeekAction}
          />
          <BirthdayFinaleOverlay onCompleteCountdown={triggerFinaleAction} />
        </>
      )}
    </div>
  );
}
