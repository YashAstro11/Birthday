'use client';

import { useEffect } from 'react';
import { FUNFAIR_GIFT, MEMORY_STONES } from '@/config/memories';
import { soundManager } from '@/game/audio/soundManager';
import { ThirdPersonCamera } from '@/game/camera/ThirdPersonCamera';
import { LocalPlayer } from '@/game/characters/LocalPlayer';
import { RemotePlayer } from '@/game/characters/RemotePlayer';
import { subscribeInputActions } from '@/game/controls/inputState';
import { BirthdayKingdom } from '@/game/world/BirthdayKingdom';
import { EnvironmentEffects } from '@/game/world/EnvironmentEffects';
import { LoveFunfair } from '@/game/world/LoveFunfair';
import { MemoryGarden } from '@/game/world/MemoryGarden';
import { StarryBridge } from '@/game/world/StarryBridge';
import { WelcomeIsland } from '@/game/world/WelcomeIsland';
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
}: GameWorldProps) {
  const room = useGameStore((s) => s.room);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const addFloatingEffect = useGameStore((s) => s.addFloatingEffect);
  const showToast = useGameStore((s) => s.showToast);

  const partnerRole: PlayerRole = role === 'yash' ? 'mukku' : 'yash';
  const partner = room?.players?.[partnerRole] ?? null;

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
    setActiveModal({ type: 'photo' });
  };

  const handleDanceTogether = () => {
    onDanceTogether();
    showToast('You danced together on the stage!', 'love');
  };

  return (
    <>
      <ambientLight intensity={0.85} color="#fff5fa" />
      <hemisphereLight args={['#ffd6eb', '#7e63b8', 0.65]} />
      <directionalLight
        position={[18, 28, 12]}
        intensity={1.15}
        color="#fff6e6"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={90}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
      />

      <EnvironmentEffects />

      <WelcomeIsland />
      <MemoryGarden onSelectMemory={handleSelectMemory} />
      <StarryBridge />
      <LoveFunfair
        onOpenGift={handleOpenGift}
        onOpenPhotoSpot={handleOpenPhotoSpot}
      />
      <BirthdayKingdom />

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
      />

      {partner && <RemotePlayer role={partnerRole} player={partner} />}

      <ThirdPersonCamera />
    </>
  );
}
