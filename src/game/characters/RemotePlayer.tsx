'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { PlayerRole } from '@/types/game';
import { ChatBubbleData, PlayerSyncData } from '@/types/multiplayer';
import { AvatarModel } from './AvatarModel';

interface RemotePlayerProps {
  role: PlayerRole;
  player: PlayerSyncData;
  showLabel?: boolean;
  chatBubble?: ChatBubbleData | null;
}

export function RemotePlayer({
  role,
  player,
  showLabel = true,
  chatBubble = null,
}: RemotePlayerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const initializedRef = useRef(false);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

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
        animation={player.connected ? player.animation : 'idle'}
        connected={player.connected}
        showLabel={showLabel}
        chatBubble={chatBubble}
      />
    </group>
  );
}
