'use client';

import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { MEMORY_STONES } from '@/config/memories';
import { BENCHES } from '@/config/world';
import { useGameStore } from '@/store/gameStore';
import { createTiledTexture } from './proceduralTextures';
import { WalkInBuilding } from './WalkInBuilding';
import { CozyBench, HidingBush, PathwayLantern } from './WorldProps';

const TREES: Array<[number, number, number]> = [
  [-11.5, 0, -28],
  [11.5, 0, -28],
  [-12, 0, -44],
  [12, 0, -44],
  [0, 0, -25.5],
];

const GARDEN_LANTERNS: Array<[number, number, number]> = [
  [-4.2, 0, -26],
  [4.2, 0, -26],
  [-4.4, 0, -46],
  [4.4, 0, -46],
];

const PETAL_COUNT = 34;

export function MemoryGarden({
  onSelectMemory,
}: {
  onSelectMemory: (memoryId: string) => void;
}) {
  const discoveredMemories = useGameStore((s) => s.room?.world?.discoveredMemories);
  const isUnderground = useGameStore((s) => s.isUnderground);
  const heartsRef = useRef<THREE.Group>(null);
  const ripple1Ref = useRef<THREE.Mesh>(null);
  const ripple2Ref = useRef<THREE.Mesh>(null);
  const petalsRef = useRef<THREE.InstancedMesh>(null);
  const pondMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const grassTex = useMemo(() => createTiledTexture('grass', 6, 6), []);
  const waterBump = useMemo(() => createTiledTexture('waterBump', 3, 3, false), []);

  const petalDummy = useMemo(() => new THREE.Object3D(), []);
  const petalSeeds = useMemo(
    () =>
      Array.from({ length: PETAL_COUNT }, (_, i) => {
        const frac = (seed: number) => {
          const x = Math.sin(seed * 12.9898) * 43758.5453;
          return x - Math.floor(x);
        };
        return {
          x: (frac(i + 1) - 0.5) * 26,
          z: -36 + (frac(i + 37) - 0.5) * 26,
          yOffset: frac(i + 73) * 6,
          speed: 0.45 + frac(i + 111) * 0.45,
          sway: 0.6 + frac(i + 149) * 0.8,
          phase: frac(i + 193) * Math.PI * 2,
        };
      }),
    []
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (pondMatRef.current?.bumpMap) {
      pondMatRef.current.bumpMap.offset.x =
        (pondMatRef.current.bumpMap.offset.x + delta * 0.03) % 1;
      pondMatRef.current.bumpMap.offset.y =
        (pondMatRef.current.bumpMap.offset.y + delta * 0.02) % 1;
    }
    if (heartsRef.current) {
      heartsRef.current.children.forEach((c, idx) => {
        c.position.y = 2.4 + Math.sin(t * 1.8 + idx) * 0.35;
        c.rotation.y = t * 0.9 + idx;
      });
    }

    // Concentric Pond Ripples
    [ripple1Ref.current, ripple2Ref.current].forEach((mesh, idx) => {
      if (!mesh) return;
      const cycle = (t * 0.42 + idx * 0.5) % 1;
      mesh.scale.setScalar(0.35 + cycle * 2.65);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - cycle) * 0.45;
    });

    // Drifting Pink Cherry-Blossom Petals (single InstancedMesh draw call)
    const petals = petalsRef.current;
    if (petals) {
      for (let i = 0; i < PETAL_COUNT; i++) {
        const s = petalSeeds[i];
        const fall = (t * s.speed + s.yOffset) % 6.2;
        const y = 6.4 - fall;
        const x = s.x + Math.sin(t * s.sway + s.phase) * 0.9;
        const z = s.z + Math.cos(t * s.sway * 0.8 + s.phase) * 0.7;
        petalDummy.position.set(x, y, z);
        petalDummy.rotation.set(t * 1.2 + s.phase, t * 0.9, Math.sin(t + s.phase));
        petalDummy.updateMatrix();
        petals.setMatrixAt(i, petalDummy.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Memory Garden Island Base (hidden when local player enters underground cavern) */}
      <group visible={!isUnderground}>
        <mesh position={[0, -0.5, -36]} receiveShadow>
          <cylinderGeometry args={[15.6, 14.4, 1.0, 24]} />
          <meshStandardMaterial
            color="#c8ebd0"
            map={grassTex}
            bumpMap={grassTex}
            bumpScale={0.04}
            roughness={0.88}
          />
        </mesh>
        <mesh position={[0, -3.3, -36]}>
          <coneGeometry args={[14.2, 4.8, 14]} />
          <meshStandardMaterial color="#9b7ede" roughness={0.9} />
        </mesh>
      </group>

      {/* Walk-In Garden Conservatory */}
      <WalkInBuilding
        id="garden-greenhouse"
        label="Conservatory"
        center={[10.25, 0, -36]}
        size={[5.1, 5.0]}
        doorSide="west"
        wallColor="#e3f7eb"
        roofColor="#b8f2e6"
        trimColor="#ff8fb1"
      />

      {/* Reflective Pastel Pond + Expanding Ripples */}
      <mesh position={[0, 0.03, -36]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.3, 24]} />
        <meshStandardMaterial
          ref={pondMatRef}
          color="#9dd8ff"
          emissive="#72b9ff"
          emissiveIntensity={0.22}
          bumpMap={waterBump}
          bumpScale={0.05}
          roughness={0.1}
          metalness={0.42}
        />
      </mesh>
      <mesh ref={ripple1Ref} position={[0, 0.045, -36]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.85, 0.98, 24]} />
        <meshBasicMaterial color="#fff8ef" transparent opacity={0.4} />
      </mesh>
      <mesh ref={ripple2Ref} position={[0, 0.045, -36]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.85, 0.98, 24]} />
        <meshBasicMaterial color="#ffd6eb" transparent opacity={0.4} />
      </mesh>
      <mesh position={[0, 0.04, -36]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.25, 3.65, 24]} />
        <meshStandardMaterial color="#e8dff5" roughness={0.85} />
      </mesh>

      {/* Pondside Memory Bench */}
      <CozyBench bench={BENCHES[1]} />

      {/* Garden Pathway Lanterns */}
      {GARDEN_LANTERNS.map((pos, i) => (
        <PathwayLantern key={`gl-${i}`} position={pos} glowColor="#ffb8d9" />
      ))}

      {/* Cozy Hiding Bushes */}
      <HidingBush position={[-5.5, 0, -47.2]} />
      <HidingBush position={[5.5, 0, -47.2]} color="#f5b8d9" />

      {/* Drifting Cherry-Blossom Petals */}
      <instancedMesh ref={petalsRef} args={[undefined, undefined, PETAL_COUNT]}>
        <planeGeometry args={[0.22, 0.14]} />
        <meshBasicMaterial color="#ffb8d9" side={THREE.DoubleSide} transparent opacity={0.88} />
      </instancedMesh>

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
