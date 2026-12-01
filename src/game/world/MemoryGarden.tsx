'use client';

import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { MEMORY_STONES } from '@/config/memories';
import { useGameStore } from '@/store/gameStore';

const TREES: Array<[number, number, number]> = [
  [-11.5, 0, -28],
  [11.5, 0, -28],
  [-12, 0, -44],
  [12, 0, -44],
  [0, 0, -25.5],
];

export function MemoryGarden({
  onSelectMemory,
}: {
  onSelectMemory: (memoryId: string) => void;
}) {
  const discoveredMemories = useGameStore((s) => s.room?.world?.discoveredMemories);
  const heartsRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (heartsRef.current) {
      heartsRef.current.children.forEach((c, idx) => {
        c.position.y = 2.4 + Math.sin(t * 1.8 + idx) * 0.35;
        c.rotation.y = t * 0.9 + idx;
      });
    }
  });

  return (
    <group>
      {/* Memory Garden Island Base */}
      <mesh position={[0, -0.5, -36]} receiveShadow>
        <cylinderGeometry args={[15.6, 14.4, 1.0, 24]} />
        <meshStandardMaterial color="#c8e6c9" roughness={0.85} />
      </mesh>
      <mesh position={[0, -3.3, -36]}>
        <coneGeometry args={[14.2, 4.8, 14]} />
        <meshStandardMaterial color="#9b7ede" roughness={0.9} />
      </mesh>

      {/* Reflective Pastel Pond */}
      <mesh position={[0, 0.03, -36]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.3, 24]} />
        <meshStandardMaterial
          color="#a9dcff"
          emissive="#72b9ff"
          emissiveIntensity={0.28}
          roughness={0.15}
          metalness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.04, -36]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.25, 3.65, 24]} />
        <meshStandardMaterial color="#e8dff5" roughness={0.85} />
      </mesh>

      {/* Glowing Trees */}
      {TREES.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, 1.1, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.35, 2.2, 7]} />
            <meshStandardMaterial color="#9e7b66" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.7, 0]} castShadow>
            <dodecahedronGeometry args={[1.45, 0]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#ffb8d9' : '#d8c7ff'}
              emissive={idx % 2 === 0 ? '#ff8fb1' : '#b79ced'}
              emissiveIntensity={0.25}
              roughness={0.8}
            />
          </mesh>
        </group>
      ))}

      {/* Floating Hearts Over Pond */}
      <group ref={heartsRef}>
        {[-1.5, 0, 1.5].map((x, idx) => (
          <mesh key={idx} position={[x, 2.4, -36 + (idx === 1 ? -1.1 : 1.1)]}>
            <octahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial
              color="#ff8fb1"
              emissive="#ff6fa5"
              emissiveIntensity={0.75}
            />
          </mesh>
        ))}
      </group>

      {/* Interactive Memory Stones */}
      {MEMORY_STONES.map((stone) => {
        const discovered = Boolean(discoveredMemories?.[stone.id]);
        return (
          <group
            key={stone.id}
            position={[stone.position.x, stone.position.y, stone.position.z]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectMemory(stone.id);
            }}
          >
            <mesh position={[0, 0.55, 0]} castShadow>
              <cylinderGeometry args={[0.6, 0.85, 1.1, 7]} />
              <meshStandardMaterial color="#ede3ff" roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.55, 0]}>
              <octahedronGeometry args={[0.36, 0]} />
              <meshStandardMaterial
                color={stone.accentColor}
                emissive={stone.accentColor}
                emissiveIntensity={discovered ? 0.95 : 0.45}
              />
            </mesh>
            <Text
              position={[0, 2.25, 0]}
              fontSize={0.2}
              color="#fff8ef"
              outlineWidth={0.018}
              outlineColor="#372459"
            >
              {discovered ? `✓ ${stone.title}` : stone.title}
            </Text>
          </group>
        );
      })}

      {/* North Exit Ramp to Starry Bridge */}
      <group position={[0, 0.12, -51.5]}>
        <RoundedBox args={[5.8, 0.35, 5.2]} radius={0.08} receiveShadow>
          <meshStandardMaterial color="#b79ced" roughness={0.7} />
        </RoundedBox>
        <Text
          position={[0, 2.2, -1]}
          fontSize={0.28}
          color="#fff8ef"
          outlineWidth={0.02}
          outlineColor="#2b1e4d"
        >
          Starry Bridge →
        </Text>
      </group>
    </group>
  );
}
