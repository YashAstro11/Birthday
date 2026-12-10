'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { liveScooterTransform } from '@/game/controls/inputState';
import { getInsideBuildingId } from '@/game/world/WorldColliders';
import { useGameStore } from '@/store/gameStore';
import { PlayerRole } from '@/types/game';
import { ChatBubbleData, PlayerSyncData } from '@/types/multiplayer';
import { AvatarModel } from './AvatarModel';

interface RemotePlayerProps {
  role: PlayerRole;
  player: PlayerSyncData;
  showLabel?: boolean;
  chatBubble?: ChatBubbleData | null;
  scooterSeat?: 'driver' | 'passenger' | null;
}

export function RemotePlayer({
  role,
  player,
  showLabel = true,
  chatBubble = null,
  scooterSeat = null,
}: RemotePlayerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const initializedRef = useRef(false);
  const weather = useGameStore((s) => s.room?.atmosphere?.weather ?? 'clear');
  const insideBuilding = getInsideBuildingId(
    player.position.x,
    player.position.y,
    player.position.z
  );
  const hasUmbrella =
    weather === 'rain' && player.position.y > -1.5 && !insideBuilding && !scooterSeat;

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (scooterSeat) {
      const seatOffset = scooterSeat === 'driver' ? 0.16 : -0.44;
      const seatY = scooterSeat === 'driver' ? 0.54 : 0.62;
      const r = liveScooterTransform.rotation;
      group.position.set(
        liveScooterTransform.position.x + Math.sin(r) * seatOffset,
        liveScooterTransform.position.y + seatY,
        liveScooterTransform.position.z + Math.cos(r) * seatOffset
      );
      group.rotation.y = r;
      initializedRef.current = true;
      return;
    }

    const target = player.position;
    if (!initializedRef.current) {
      group.position.set(target.x, target.y, target.z);
      group.rotation.y = player.rotation;
      initializedRef.current = true;
      return;
    }

    const lerpFactor = Math.min(1, delta * 11);
    group.position.x = THREE.MathUtils.lerp(group.position.x, target.x, lerpFactor);
    group.position.y = THREE.MathUtils.lerp(group.position.y, target.y, lerpFactor);
    group.position.z = THREE.MathUtils.lerp(group.position.z, target.z, lerpFactor);

    let diff = player.rotation - group.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    group.rotation.y += diff * lerpFactor;
  });

  return (
    <group
      ref={groupRef}
      position={[player.position.x, player.position.y, player.position.z]}
    >
      <AvatarModel
        role={role}
        name={player.name}
        animation={
          scooterSeat ? 'sit' : player.connected ? player.animation : 'idle'
        }
        connected={player.connected}
        showLabel={showLabel}
        chatBubble={chatBubble}
        avatarStyle={player.style ?? null}
        hasUmbrella={hasUmbrella}
      />
    </group>
  );
}
