'use client';

import { RoundedBox, Sparkles, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { NEW_YEAR_ARCH_SPOT } from '@/config/world';
import { useGameStore } from '@/store/gameStore';

const NY_FIREWORKS: Array<{ pos: [number, number, number]; color: string; phase: number }> = [
  { pos: [-8, 13, 2], color: '#ffd86b', phase: 0.0 },
  { pos: [9, 14, -4], color: '#ff8fb1', phase: 0.6 },
  { pos: [-20, 15, 4], color: '#a9dcff', phase: 1.1 },
  { pos: [-45, 16, 3], color: '#ffd86b', phase: 1.7 },
  { pos: [26, 15, 0], color: '#d8c7ff', phase: 2.1 },
  { pos: [0, 16, -24], color: '#ff6fa5', phase: 0.9 },
  { pos: [-35, 22, -62], color: '#ffd86b', phase: 1.4 },
  { pos: [50, 14, -2], color: '#b8f2e6', phase: 2.4 },
];

export function NewYear2027() {
  const isUnderground = useGameStore((s) => s.isUnderground);
  const fireworksActive = useGameStore((s) => Boolean(s.room?.newYear?.fireworksActive));

  const burstsRef = useRef<THREE.Group>(null);
  const starRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (starRef.current) {
      starRef.current.rotation.y = t * 1.3;
      starRef.current.position.y = 3.25 + Math.sin(t * 2.5) * 0.1;
    }

    if (burstsRef.current && fireworksActive) {
      burstsRef.current.children.forEach((burst, idx) => {
        const cfg = NY_FIREWORKS[idx];
        if (!cfg) return;
        const cycle = (t + cfg.phase) % 2.4;
        const prog = cycle / 2.4;
        const scale = 0.25 + prog * 3.1;
        burst.scale.setScalar(scale);
        burst.rotation.y = t * 1.2 + idx;
        burst.position.y = cfg.pos[1] + Math.sin(prog * Math.PI) * 1.6;
      });
    }
  });

  if (isUnderground) return null;

  return (
    <group>
      {/* Glowing "2027" New Year Celebration Arch near Welcome Plaza */}
      <group position={[NEW_YEAR_ARCH_SPOT.x, 0, NEW_YEAR_ARCH_SPOT.z]}>
        <mesh position={[-1.4, 1.3, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.18, 2.6, 8]} />
          <meshStandardMaterial color="#ffd86b" metalness={0.35} roughness={0.3} />
        </mesh>
        <mesh position={[1.4, 1.3, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.18, 2.6, 8]} />
          <meshStandardMaterial color="#ffd86b" metalness={0.35} roughness={0.3} />
        </mesh>
        <RoundedBox args={[3.4, 0.62, 0.24]} radius={0.1} position={[0, 2.65, 0]} castShadow>
          <meshStandardMaterial
            color="#ff8fb1"
            emissive="#ff6fa5"
            emissiveIntensity={0.45}
          />
        </RoundedBox>
        <Text
          position={[0, 2.67, -0.15]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.28}
          color="#fff8ef"
          outlineWidth={0.02}
          outlineColor="#3b215e"
        >
          ★ 2027 ★
        </Text>
        <Text
          position={[0, 2.67, 0.15]}
          fontSize={0.28}
          color="#fff8ef"
          outlineWidth={0.02}
          outlineColor="#3b215e"
        >
          ★ 2027 ★
        </Text>
        <mesh ref={starRef} position={[0, 3.25, 0]}>
          <octahedronGeometry args={[0.25, 0]} />
          <meshStandardMaterial
            color="#ffd86b"
            emissive="#ffd86b"
            emissiveIntensity={1.2}
          />
        </mesh>
        <Text
          position={[0, 0.9, 0.2]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.17}
          color="#ffd86b"
          outlineWidth={0.015}
          outlineColor="#2b1945"
        >
          2027 Surprise (E)
        </Text>
      </group>

      {/* Synced City-Wide 2027 Sky Fireworks */}
      {fireworksActive && (
        <group>
          <Sparkles
            count={95}
            scale={[50, 18, 45]}
            position={[0, 10, -8]}
            size={4.5}
            speed={0.55}
            color="#ffd86b"
          />
          <group ref={burstsRef}>
            {NY_FIREWORKS.map((fw, idx) => (
              <group key={idx} position={fw.pos}>
                {[0, 1, 2, 3, 4, 5, 6, 7].map((ray) => {
                  const a = (ray / 8) * Math.PI * 2;
                  return (
                    <mesh
                      key={ray}
                      position={[
                        Math.cos(a) * 1.15,
                        Math.sin(a * 2) * 0.55,
                        Math.sin(a) * 1.15,
                      ]}
                    >
                      <octahedronGeometry args={[0.2, 0]} />
                      <meshStandardMaterial
                        color={fw.color}
                        emissive={fw.color}
                        emissiveIntensity={1.9}
                      />
                    </mesh>
                  );
                })}
              </group>
            ))}
          </group>
        </group>
      )}
    </group>
  );
}
