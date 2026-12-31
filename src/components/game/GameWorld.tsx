'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { FUNFAIR_GIFT, MEMORY_STONES } from '@/config/memories';
import { soundManager } from '@/game/audio/soundManager';
import { ThirdPersonCamera } from '@/game/camera/ThirdPersonCamera';
import { LocalPlayer } from '@/game/characters/LocalPlayer';
import { RemotePlayer } from '@/game/characters/RemotePlayer';
import { inputState, subscribeInputActions } from '@/game/controls/inputState';
import { AtmosphereAndWildlife } from '@/game/world/AtmosphereAndWildlife';
import { BirthdayKingdom } from '@/game/world/BirthdayKingdom';
import { DowntownCity } from '@/game/world/DowntownCity';
import { DowntownEastMarket } from '@/game/world/DowntownEastMarket';
import { EnvironmentEffects } from '@/game/world/EnvironmentEffects';
import { LoveFunfair } from '@/game/world/LoveFunfair';
import { MemoryGarden } from '@/game/world/MemoryGarden';
import { NewYear2027 } from '@/game/world/NewYear2027';
import { OurHome } from '@/game/world/OurHome';
import { PastelScooter } from '@/game/world/PastelScooter';
import { RealisticFoliage } from '@/game/world/RealisticFoliage';
import { StarryBridge } from '@/game/world/StarryBridge';
import { SunsetBeach } from '@/game/world/SunsetBeach';
import { UndergroundRooms } from '@/game/world/UndergroundRooms';
import { WelcomeIsland } from '@/game/world/WelcomeIsland';
import { WhisperingForestAndSky } from '@/game/world/WhisperingForestAndSky';
import { useGameStore } from '@/store/gameStore';
import {
  AnimationState,
  AreaId,
  EmoteType,
  HeartId,
  PlayerPosition,
  PlayerRole,
  StarId,
} from '@/types/game';

interface GameWorldProps {
  role: PlayerRole;
  syncTransform: (payload: {
    position: PlayerPosition;
    rotation: number;
    animation: AnimationState;
    area: AreaId;
  }) => void;
  triggerEmote: (type: EmoteType) => Promise<void>;
  onCollectStar: (starId: StarId) => Promise<boolean>;
  onCollectHeart: (heartId: HeartId) => Promise<boolean>;
  onDiscoverMemory: (memoryId: string) => Promise<void>;
  onOpenGift: () => Promise<void>;
  onDanceTogether: () => Promise<void>;
  onStartCountdown: () => Promise<void>;
  onHideAndSeekFound: () => Promise<void>;
  syncScooterTransform: (position: PlayerPosition, rotation: number) => void;
  onBoardScooter: (seat: 'driver' | 'passenger') => Promise<'driver' | 'passenger' | null>;
  onLeaveScooter: () => Promise<void>;
}

export function GameWorld({
  role,
  syncTransform,
  triggerEmote,
  onCollectStar,
  onCollectHeart,
  onDiscoverMemory,
  onOpenGift,
  onDanceTogether,
  onStartCountdown,
  onHideAndSeekFound,
  syncScooterTransform,
  onBoardScooter,
  onLeaveScooter,
}: GameWorldProps) {
  const room = useGameStore((s) => s.room);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const setCapturedPhotoUrl = useGameStore((s) => s.setCapturedPhotoUrl);
  const addFloatingEffect = useGameStore((s) => s.addFloatingEffect);
  const showToast = useGameStore((s) => s.showToast);

  const { gl, scene, camera } = useThree();

  const partnerRole: PlayerRole = role === 'yash' ? 'mukku' : 'yash';
  const partner = room?.players?.[partnerRole] ?? null;

  useFrame(() => {
    if (!inputState.captureScreenshotRequested) return;
    inputState.captureScreenshotRequested = false;
    try {
      gl.render(scene, camera);
      const dataUrl = gl.domElement.toDataURL('image/png');
      setCapturedPhotoUrl(dataUrl);
    } catch {
      setCapturedPhotoUrl(null);
    }
    setActiveModal({ type: 'photo' });
  });

  useEffect(() => {
    return subscribeInputActions({
      onEmote: (emote) => {
        triggerEmote(emote);
      },
    });
  }, [triggerEmote]);

  const handleSelectMemory = (memoryId: string) => {
    const memory = MEMORY_STONES.find((m) => m.id === memoryId);
    if (!memory) return;
    soundManager.play('memory');
    addFloatingEffect('sparkle', {
      x: memory.position.x,
      y: memory.position.y + 1.8,
      z: memory.position.z,
    });
    onDiscoverMemory(memoryId);
    setActiveModal({ type: 'memory', memory });
  };

  const handleOpenGift = () => {
    soundManager.play('collect');
    onOpenGift();
    setActiveModal({ type: 'gift', gift: FUNFAIR_GIFT });
  };

  const handleOpenPhotoSpot = () => {
    soundManager.play('click');
    inputState.captureScreenshotRequested = true;
  };

  const handleDanceTogether = () => {
    onDanceTogether();
    showToast('You danced together on the stage!', 'love');
  };

  const handleOpenDecorateHome = () => {
    soundManager.play('click');
    setActiveModal({ type: 'decorateHome' });
  };

  return (
    <>
      <EnvironmentEffects />
      <AtmosphereAndWildlife />
      <RealisticFoliage />

      <WelcomeIsland />
      <OurHome onOpenDecorate={handleOpenDecorateHome} />
      <SunsetBeach />
      <DowntownCity />
      <DowntownEastMarket />
      <MemoryGarden onSelectMemory={handleSelectMemory} />
      <WhisperingForestAndSky />
      <UndergroundRooms />
      <StarryBridge />
      <LoveFunfair
        onOpenGift={handleOpenGift}
        onOpenPhotoSpot={handleOpenPhotoSpot}
      />
      <BirthdayKingdom />
      <NewYear2027 />
      <PastelScooter
        scooter={room?.scooter}
        localRole={role}
        hidden={
          room?.hideAndSeek?.phase === 'hiding' ||
          room?.hideAndSeek?.phase === 'seeking'
        }
      />

      <LocalPlayer
        role={role}
        syncTransform={syncTransform}
        onCollectStar={onCollectStar}
        onCollectHeart={onCollectHeart}
        onInteractMemory={handleSelectMemory}
        onOpenGift={handleOpenGift}
        onOpenPhotoSpot={handleOpenPhotoSpot}
        onDanceTogether={handleDanceTogether}
        onStartCountdown={onStartCountdown}
        onHideAndSeekFound={onHideAndSeekFound}
        syncScooterTransform={syncScooterTransform}
        onBoardScooter={onBoardScooter}
        onLeaveScooter={onLeaveScooter}
      />

      {partner &&
        !(
          room?.hideAndSeek?.phase === 'hiding' &&
          role === room.hideAndSeek.seeker
        ) && (
          <RemotePlayer
            role={partnerRole}
            player={partner}
            showLabel={
              !(
                room?.hideAndSeek?.phase === 'hiding' ||
                room?.hideAndSeek?.phase === 'seeking'
              )
            }
            chatBubble={
              room?.hideAndSeek?.phase === 'hiding' ||
              room?.hideAndSeek?.phase === 'seeking'
                ? null
                : room?.interactions?.chat?.[partnerRole] ?? null
            }
            scooterSeat={
              room?.hideAndSeek?.phase === 'hiding' ||
              room?.hideAndSeek?.phase === 'seeking'
                ? null
                : room?.scooter?.driver === partnerRole
                  ? 'driver'
                  : room?.scooter?.passenger === partnerRole
                    ? 'passenger'
                    : null
            }
          />
        )}

      <ThirdPersonCamera />
    </>
  );
}
