'use client';

import { Sparkles } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { AREAS } from '@/config/world';
import { useGameStore } from '@/store/gameStore';

const CLOUDS = [
  { pos: [-22, 10, -10] as [number, number, number], scale: 1.4, speed: 0.18 },
  { pos: [24, 12, -28] as [number, number, number], scale: 1.7, speed: 0.14 },
  { pos: [-26, 11, -55] as [number, number, number], scale: 1.2, speed: 0.2 },
  { pos: [22, 13, -95] as [number, number, number], scale: 1.5, speed: 0.16 },
  { pos: [-24, 14, -135] as [number, number, number], scale: 1.6, speed: 0.15 },
  { pos: [26, 15, -170] as [number, number, number], scale: 1.8, speed: 0.12 },
];

export function EnvironmentEffects() {
  const bgRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const cloudsRef = useRef<THREE.Group>(null);
  const targetBg = useMemo(() => new THREE.Color('#9fc9ff'), []);
  const targetFog = useMemo(() => new THREE.Color('#e8dcff'), []);

  const floatingEffects = useGameStore((s) => s.floatingEffects);
  const pruneFloatingEffects = useGameStore((s) => s.pruneFloatingEffects);
  const lastPruneRef = useRef(0);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const areaId = useGameStore.getState().currentArea;
    const area = AREAS[areaId];

    // Smooth sky & fog color transitions as player moves between areas
    targetBg.set(area.skyTop);
    targetFog.set(area.fogColor);
    bgRef.current?.lerp(targetBg, Math.min(1, delta * 1.8));
    fogRef.current?.color.lerp(targetFog, Math.min(1, delta * 1.8));

    // Gentle cloud drift
    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((child, idx) => {
        const cfg = CLOUDS[idx];
        if (!cfg) return;
        child.position.y = cfg.pos[1] + Math.sin(t * 0.45 + idx) * 0.45;
        child.position.x = cfg.pos[0] + Math.sin(t * cfg.speed + idx * 2) * 2.2;
      });
    }

    if (t - lastPruneRef.current > 0.6) {
      lastPruneRef.current = t;
      pruneFloatingEffects();
    }
  });

  return (
    <>
      <color ref={bgRef} attach="background" args={['#9fc9ff']} />
      <fog ref={fogRef} attach="fog" args={['#e8dcff', 28, 105]} />
      <group>
      {/* Dreamy Pastel Clouds */}
      <group ref={cloudsRef}>
        {CLOUDS.map((cloud, i) => (
          <group key={i} position={cloud.pos} scale={cloud.scale}>
            <mesh position={[0, 0, 0]}>
              <dodecahedronGeometry args={[1.6, 0]} />
              <meshStandardMaterial color="#fff8ef" roughness={0.95} />
            </mesh>
            <mesh position={[1.4, -0.2, 0.2]}>
              <dodecahedronGeometry args={[1.2, 0]} />
              <meshStandardMaterial color="#ffeef6" roughness={0.95} />
            </mesh>
            <mesh position={[-1.3, -0.25, -0.1]}>
              <dodecahedronGeometry args={[1.15, 0]} />
              <meshStandardMaterial color="#f2ecff" roughness={0.95} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Lightweight Ambient Fireflies & Magical Sparkles */}
      <Sparkles
        count={40}
        scale={[34, 10, 34]}
        position={[0, 3, -36]}
        size={3}
        speed={0.35}
        color="#ffd86b"
      />
      <Sparkles
        count={65}
        scale={[28, 14, 58]}
        position={[0, 5, -78]}
        size={3.2}
        speed={0.25}
        color="#fff8ef"
      />
      <Sparkles
        count={45}
        scale={[38, 12, 42]}
        position={[0, 4, -172]}
        size={3.5}
        speed={0.4}
        color="#ffb8d9"
      />

      {/* Ephemeral 3D Emote / Collectible Particle Bursts */}
      {floatingEffects.map((fx) => (
        <FloatingBurst key={fx.id} kind={fx.kind} position={fx.position} createdAt={fx.createdAt} />
      ))}
      </group>
    </>
  );
}

function FloatingBurst({
  kind,
  position,
  createdAt,
}: {
  kind: 'heart' | 'star' | 'sparkle' | 'hug' | 'dust';
  position: { x: number; y: number; z: number };
  createdAt: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const isDust = kind === 'dust';
  const color =
    kind === 'heart' || kind === 'hug'
      ? '#ff6fa5'
      : kind === 'star'
        ? '#ffd86b'
        : isDust
          ? '#fff3e6'
          : '#d8c7ff';

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    const elapsed = (Date.now() - createdAt) / 1000;
    if (isDust) {
      g.position.y = position.y + elapsed * 0.45;
      const expand = 0.65 + elapsed * 1.1;
      const fade = Math.max(0.01, 1 - elapsed / 0.9);
      g.scale.set(expand * fade, fade * 0.85, expand * fade);
      return;
    }
    g.position.y = position.y + elapsed * 1.15;
    g.rotation.y = elapsed * 2.5;
    const scale = Math.max(0.01, 1 - elapsed / 2.6);
    g.scale.setScalar(scale);
  });

  if (isDust) {
    return (
      <group ref={groupRef} position={[position.x, position.y, position.z]}>
        {[0, 1, 2].map((i) => {
          const angle = (i / 3) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.24, i * 0.04, Math.sin(angle) * 0.24]}
            >
              <dodecahedronGeometry args={[0.1, 0]} />
              <meshBasicMaterial color={color} transparent opacity={0.55} />
            </mesh>
          );
        })}
      </group>
    );
  }

  return (
    <group ref={groupRef} position={[position.x, position.y, position.z]}>
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i / 5) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.55, (i % 2) * 0.28, Math.sin(angle) * 0.55]}
          >
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.85}
            />
          </mesh>
        );
      })}
    </group>
  );
}
