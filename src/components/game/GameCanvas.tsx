'use client';

import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import * as THREE from 'three';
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
import { GameWorld } from './GameWorld';

interface GameCanvasProps {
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

export default function GameCanvas(props: GameCanvasProps) {
  const setSceneReady = useGameStore((s) => s.setSceneReady);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);

  return (
    <div className="fixed inset-0 z-0 touch-none select-none">
      <Canvas
        shadows="soft"
        dpr={graphicsQuality === 'high' ? [1, 1.85] : [0.85, 1.25]}
        camera={{ fov: 54, near: 0.1, far: 250, position: [0, 5, 13] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        onCreated={() => {
          setSceneReady(true);
        }}
      >
        <Suspense fallback={null}>
          <GameWorld {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}
