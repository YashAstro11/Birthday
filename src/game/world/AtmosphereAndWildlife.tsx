'use client';

import { Sparkles, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { LANTERN_DOCK_SPOT } from '@/config/world';
import { localPlayerTransform } from '@/game/controls/inputState';
import { useGameStore } from '@/store/gameStore';
import { SkyLanternData } from '@/types/multiplayer';

const RAIN_COUNT = 160;

function RainSystem() {
  const pointsRef = useRef<THREE.Points>(null);

  const offsets = useMemo(() => {
    const arr = new Float32Array(RAIN_COUNT * 3);
    for (let i = 0; i < RAIN_COUNT; i++) {
      // Deterministic pseudo-random spread around player
      const seed = i * 97.13;
      arr[i * 3] = (((Math.sin(seed) * 43758.5453) % 1 + 1) % 1 - 0.5) * 32;
      arr[i * 3 + 1] = (((Math.cos(seed * 1.7) * 23421.631) % 1 + 1) % 1) * 18;
      arr[i * 3 + 2] = (((Math.sin(seed * 2.3) * 19283.11) % 1 + 1) % 1 - 0.5) * 32;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const posAttr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const fall = delta * 17.5;

    pts.position.set(
      localPlayerTransform.position.x,
      0,
      localPlayerTransform.position.z
    );

    for (let i = 0; i < RAIN_COUNT; i++) {
      let y = arr[i * 3 + 1] - fall;
      if (y < 0) y += 18;
      arr[i * 3 + 1] = y;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[offsets, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#d7ecff"
        size={0.16}
        transparent
        opacity={0.68}
        sizeAttenuation
      />
    </points>
  );
}

function ShootingStar({ index }: { index: number }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const m = meshRef.current;
    if (!m) return;
    const t = (clock.getElapsedTime() * 0.42 + index * 0.27) % 1;
    const spread = (index - 1.5) * 18;
    m.position.set(
      spread + (t - 0.5) * 42,
      26 - t * 14,
      localPlayerTransform.position.z - 26 + index * 4
    );
    m.visible = t < 0.72;
  });

  return (
    <mesh ref={meshRef} rotation={[0, 0, -0.35]}>
      <boxGeometry args={[1.6, 0.08, 0.08]} />
      <meshBasicMaterial color="#fff3b8" />
    </mesh>
  );
}

function FloatingWishLantern({
  lantern,
  phase,
}: {
  lantern: SkyLanternData;
  phase: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const cycleY = 1.6 + ((t * 0.7 + phase) % 24);
    const swayX = Math.sin(t * 0.8 + phase) * 0.65;
    const swayZ = Math.cos(t * 0.65 + phase) * 0.65;
    groupRef.current.position.set(lantern.x + swayX, cycleY, lantern.z + swayZ);
    groupRef.current.rotation.y = t * 0.35;
  });

  return (
    <group ref={groupRef} position={[lantern.x, 2, lantern.z]}>
      <mesh>
        <cylinderGeometry args={[0.28, 0.2, 0.56, 8]} />
        <meshStandardMaterial
          color={lantern.color || '#ffd86b'}
          emissive={lantern.color || '#ff9f43'}
          emissiveIntensity={1.2}
          transparent
          opacity={0.9}
        />
      </mesh>
      <mesh position={[0, -0.26, 0]}>
        <sphereGeometry args={[0.08, 6, 6]} />
        <meshBasicMaterial color="#fff7cc" />
      </mesh>
      <Text
        position={[0, 0.5, 0]}
        fontSize={0.19}
        maxWidth={3.2}
        color="#fff8ef"
        outlineWidth={0.015}
        outlineColor="#2b1945"
        anchorX="center"
      >
        {`"${lantern.wish}" — ${lantern.from === 'yash' ? 'Yash' : 'Mukku'}`}
      </Text>
    </group>
  );
}

function PondDuck({ phase }: { phase: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 0.45 + phase;
    const radius = 1.75;
    const x = Math.cos(t) * radius;
    const z = -36 + Math.sin(t) * radius;
    groupRef.current.position.set(x, 0.08 + Math.sin(t * 4) * 0.02, z);
    groupRef.current.rotation.y = -t;
  });

  return (
    <group ref={groupRef} position={[1.7, 0.08, -36]}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <sphereGeometry args={[0.2, 10, 8]} />
        <meshStandardMaterial color="#fff8ef" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.29, 0.14]} castShadow>
        <sphereGeometry args={[0.12, 10, 8]} />
        <meshStandardMaterial color="#fff8ef" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.27, 0.26]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.055, 0.11, 6]} />
        <meshStandardMaterial color="#ffb347" />
      </mesh>
    </group>
  );
}

function GardenButterfly({
  center,
  color,
  phase,
}: {
  center: [number, number, number];
  color: string;
  phase: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const leftRef = useRef<THREE.Mesh>(null);
  const rightRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phase;
    if (groupRef.current) {
      groupRef.current.position.set(
        center[0] + Math.cos(t * 1.1) * 1.8,
        center[1] + Math.sin(t * 2.4) * 0.28,
        center[2] + Math.sin(t * 1.1) * 1.8
      );
      groupRef.current.rotation.y = -t * 1.1;
    }
    const flap = Math.sin(t * 15) * 0.65;
    if (leftRef.current) leftRef.current.rotation.z = flap;
    if (rightRef.current) rightRef.current.rotation.z = -flap;
  });

  return (
    <group ref={groupRef} position={center}>
      <mesh ref={leftRef} position={[-0.07, 0, 0]}>
        <planeGeometry args={[0.14, 0.18]} />
        <meshBasicMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={rightRef} position={[0.07, 0, 0]}>
        <planeGeometry args={[0.14, 0.18]} />
        <meshBasicMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function AtmosphereAndWildlife() {
  const weather = useGameStore((s) => s.room?.atmosphere?.weather ?? 'clear');
  const lanternsMap = useGameStore((s) => s.room?.atmosphere?.lanterns);
  const isUnderground = useGameStore((s) => s.isUnderground);

  const lanternsList = useMemo(() => {
    if (!lanternsMap) return [];
    return Object.entries(lanternsMap)
      .sort(([, a], [, b]) => b.createdAt - a.createdAt)
      .slice(0, 14);
  }, [lanternsMap]);

  return (
    <group>
      {/* Memory Garden Sky Lantern Dock Marker */}
      <group visible={!isUnderground} position={[LANTERN_DOCK_SPOT.x, 0, LANTERN_DOCK_SPOT.z]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.16, 0.9, 8]} />
          <meshStandardMaterial color="#8f6b56" />
        </mesh>
        <mesh position={[0, 1.15, 0]}>
          <cylinderGeometry args={[0.24, 0.18, 0.45, 8]} />
          <meshStandardMaterial
            color="#ffd86b"
            emissive="#ff9f43"
            emissiveIntensity={1.1}
          />
        </mesh>
        <Text
          position={[0, 1.68, 0]}
          fontSize={0.2}
          color="#fff8ef"
          outlineWidth={0.015}
          outlineColor="#3b215e"
        >
          Wish Lanterns ✨
        </Text>
      </group>

      {/* Weather Effects (surface only) */}
      {!isUnderground && weather === 'rain' && <RainSystem />}

      {!isUnderground && weather === 'starfall' && (
        <group>
          <Sparkles
            count={110}
            scale={[90, 22, 220]}
            position={[0, 12, -70]}
            size={4.5}
            speed={0.55}
            color="#ffe58f"
          />
          {[0, 1, 2, 3].map((idx) => (
            <ShootingStar key={idx} index={idx} />
          ))}
        </group>
      )}

      {/* Released Floating Wish Lanterns */}
      {!isUnderground &&
        lanternsList.map(([id, lantern], idx) => (
          <FloatingWishLantern
            key={id}
            lantern={lantern}
            phase={(idx * 4.7) % 24}
          />
        ))}

      {/* Park Pond Ducks & Butterflies */}
      <group visible={!isUnderground}>
        <PondDuck phase={0} />
        <PondDuck phase={Math.PI} />
        <GardenButterfly center={[-5.5, 1.2, -33]} color="#ffb8d9" phase={0} />
        <GardenButterfly center={[5.5, 1.3, -38]} color="#a9dcff" phase={2.1} />
        <GardenButterfly center={[-4.5, 1.1, 4.5]} color="#ffd86b" phase={4.2} />
        <GardenButterfly center={[6.0, 1.2, -5.0]} color="#d8c7ff" phase={1.1} />
      </group>
    </group>
  );
}
