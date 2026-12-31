'use client';

import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { DOWNTOWN_SPOTS } from '@/config/world';
import { useGameStore } from '@/store/gameStore';
import { createTiledTexture } from './proceduralTextures';
import { PathwayLantern } from './WorldProps';

function MultiStoryTower({
  position,
  width,
  depth,
  height,
  bodyColor,
  trimColor,
  floors,
}: {
  position: [number, number, number];
  width: number;
  depth: number;
  height: number;
  bodyColor: string;
  trimColor: string;
  floors: number;
}) {
  return (
    <group position={position}>
      <RoundedBox
        args={[width, height, depth]}
        radius={0.14}
        position={[0, height / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={bodyColor} roughness={0.82} />
      </RoundedBox>
      {/* Roof Crown */}
      <RoundedBox
        args={[width + 0.35, 0.45, depth + 0.35]}
        radius={0.08}
        position={[0, height + 0.2, 0]}
      >
        <meshStandardMaterial color={trimColor} roughness={0.7} />
      </RoundedBox>
      {/* Rooftop Spire */}
      <mesh position={[0, height + 1.2, 0]}>
        <cylinderGeometry args={[0.08, 0.14, 1.8, 6]} />
        <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.4} />
      </mesh>
      {/* Illuminated Floor Windows */}
      {Array.from({ length: floors }, (_, f) => {
        const wy = 1.6 + f * 2.1;
        return (
          <group key={f} position={[0, wy, 0]}>
            {[-width * 0.25, width * 0.25].map((wx, wi) => (
              <group key={wi}>
                <mesh position={[wx, 0, depth / 2 + 0.04]}>
                  <boxGeometry args={[0.9, 0.95, 0.06]} />
                  <meshStandardMaterial
                    color="#ffe79e"
                    emissive="#ffd86b"
                    emissiveIntensity={0.7}
                  />
                </mesh>
                <mesh position={[wx, 0, -depth / 2 - 0.04]}>
                  <boxGeometry args={[0.9, 0.95, 0.06]} />
                  <meshStandardMaterial
                    color="#ffe79e"
                    emissive="#ffd86b"
                    emissiveIntensity={0.7}
                  />
                </mesh>
              </group>
            ))}
            {[-depth * 0.25, depth * 0.25].map((wz, zi) => (
              <mesh key={`s-${zi}`} position={[-width / 2 - 0.04, 0, wz]}>
                <boxGeometry args={[0.06, 0.95, 0.9]} />
                <meshStandardMaterial
                  color="#ffe79e"
                  emissive="#ffd86b"
                  emissiveIntensity={0.7}
                />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

export function DowntownCity() {
  const isUnderground = useGameStore((s) => s.isUnderground);
  const insideBuildingId = useGameStore((s) => s.insideBuildingId);
  const fountainRippleRef = useRef<THREE.Mesh>(null);
  const cobbleTex = useMemo(() => createTiledTexture('cobble', 8, 8), []);

  const isInLobby = insideBuildingId === 'downtown-skytower';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (fountainRippleRef.current) {
      const c = (t * 0.7) % 1;
      fountainRippleRef.current.scale.setScalar(0.5 + c * 1.1);
      const mat = fountainRippleRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - c) * 0.55;
    }
  });

  return (
    <group>
      {/* Downtown East City District Ground */}
      <group visible={!isUnderground}>
        <RoundedBox
          args={[30.2, 1.0, 31.4]}
          radius={0.18}
          position={[27.8, -0.5, 0.5]}
          receiveShadow
        >
          <meshStandardMaterial
            color="#e7e0f7"
            map={cobbleTex}
            bumpMap={cobbleTex}
            bumpScale={0.03}
            roughness={0.85}
          />
        </RoundedBox>
        <mesh position={[28.5, -2.9, 0.5]}>
          <cylinderGeometry args={[14, 7.5, 3.8, 10]} />
          <meshStandardMaterial color="#9b7ede" roughness={0.9} />
        </mesh>
      </group>

      {/* Downtown Main Street Avenue & Crosswalks */}
      <mesh position={[22.0, 0.025, 2.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18.5, 3.8]} />
        <meshStandardMaterial color="#f5eefc" roughness={0.9} />
      </mesh>
      <mesh position={[20.0, 0.025, 2.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.4, 24.0]} />
        <meshStandardMaterial color="#f5eefc" roughness={0.9} />
      </mesh>

      {/* City Streetlamps */}
      {[
        [15.5, 0, -0.4],
        [15.5, 0, 4.4],
        [20.2, 0, -10.5],
        [28.5, 0, 12.0],
        [18.2, 0, 12.0],
      ].map((p, i) => (
        <PathwayLantern
          key={`cl-${i}`}
          position={p as [number, number, number]}
          glowColor="#ffd86b"
        />
      ))}

      {/* === GRAND PASTEL SKY TOWER (Enterable Lobby + Elevator to y=7.5 Rooftop!) === */}
      <group position={[26.0, 0, -6.0]}>
        {/* Lobby Floor */}
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.8, 7.8]} />
          <meshStandardMaterial color="#fff8ef" />
        </mesh>

        {/* Lobby Walls (door on West -X) */}
        <RoundedBox args={[0.3, 3.4, 8.0]} radius={0.05} position={[4.0, 1.7, 0]} castShadow>
          <meshStandardMaterial color="#f0e8ff" />
        </RoundedBox>
        <RoundedBox args={[8.0, 3.4, 0.3]} radius={0.05} position={[0, 1.7, -4.0]} castShadow>
          <meshStandardMaterial color="#f0e8ff" />
        </RoundedBox>
        <RoundedBox args={[8.0, 3.4, 0.3]} radius={0.05} position={[0, 1.7, 4.0]} castShadow>
          <meshStandardMaterial color="#f0e8ff" />
        </RoundedBox>
        <RoundedBox args={[0.3, 3.4, 2.8]} radius={0.05} position={[-4.0, 1.7, -2.6]} castShadow>
          <meshStandardMaterial color="#f0e8ff" />
        </RoundedBox>
        <RoundedBox args={[0.3, 3.4, 2.8]} radius={0.05} position={[-4.0, 1.7, 2.6]} castShadow>
          <meshStandardMaterial color="#f0e8ff" />
        </RoundedBox>
        <RoundedBox args={[0.4, 0.7, 3.0]} radius={0.05} position={[-4.0, 3.1, 0]}>
          <meshStandardMaterial color="#a9dcff" />
        </RoundedBox>

        {/* Ground Elevator Pad */}
        <group position={[2.2, 0, 0]}>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[1.1, 1.2, 0.16, 16]} />
            <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.65} />
          </mesh>
          <Text
            position={[0, 1.7, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            fontSize={0.22}
            color="#fff8ef"
            outlineWidth={0.018}
            outlineColor="#3b215e"
          >
            Rooftop Elevator (E) ↑
          </Text>
        </group>

        {/* Upper Tower Shaft + Rooftop Observatory Deck (hides when inside ground lobby) */}
        <group visible={!isInLobby}>
          <RoundedBox args={[8.0, 4.1, 8.0]} radius={0.1} position={[0, 5.45, 0]} castShadow>
            <meshStandardMaterial color="#d8c7ff" roughness={0.78} />
          </RoundedBox>
          {/* Glowing Upper Windows */}
          {[-2.0, 2.0].map((offset) => (
            <group key={`uw-${offset}`}>
              <mesh position={[-4.04, 5.4, offset]}>
                <boxGeometry args={[0.06, 1.5, 1.2]} />
                <meshStandardMaterial color="#ffe79e" emissive="#ffd86b" emissiveIntensity={0.75} />
              </mesh>
              <mesh position={[offset, 5.4, 4.04]}>
                <boxGeometry args={[1.2, 1.5, 0.06]} />
                <meshStandardMaterial color="#ffe79e" emissive="#ffd86b" emissiveIntensity={0.75} />
              </mesh>
            </group>
          ))}
          {/* Rooftop Deck Floor (y = 7.5) */}
          <mesh position={[0, 7.52, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[7.6, 7.6]} />
            <meshStandardMaterial color="#fff3fa" />
          </mesh>
          {/* Rooftop Glass Railings */}
          <mesh position={[0, 7.95, -3.85]}>
            <boxGeometry args={[7.8, 0.85, 0.12]} />
            <meshStandardMaterial color="#a9dcff" transparent opacity={0.45} />
          </mesh>
          <mesh position={[0, 7.95, 3.85]}>
            <boxGeometry args={[7.8, 0.85, 0.12]} />
            <meshStandardMaterial color="#a9dcff" transparent opacity={0.45} />
          </mesh>
          <mesh position={[-3.85, 7.95, 0]}>
            <boxGeometry args={[0.12, 0.85, 7.8]} />
            <meshStandardMaterial color="#a9dcff" transparent opacity={0.45} />
          </mesh>
          <mesh position={[3.85, 7.95, 0]}>
            <boxGeometry args={[0.12, 0.85, 7.8]} />
            <meshStandardMaterial color="#a9dcff" transparent opacity={0.45} />
          </mesh>

          {/* Rooftop Return Elevator Pad */}
          <group position={[2.2, 7.5, 0]}>
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[1.05, 1.15, 0.16, 16]} />
              <meshStandardMaterial color="#ffb8d9" emissive="#ff8fb1" emissiveIntensity={0.65} />
            </mesh>
            <Text
              position={[0, 1.5, 0]}
              rotation={[0, -Math.PI / 2, 0]}
              fontSize={0.22}
              color="#fff8ef"
              outlineWidth={0.018}
              outlineColor="#3b215e"
            >
              Down to Street (E) ↓
            </Text>
          </group>

          <Text
            position={[-4.1, 3.7, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            fontSize={0.32}
            color="#ffd86b"
            outlineWidth={0.02}
            outlineColor="#2e1b4d"
          >
            SKY TOWER
          </Text>
        </group>
      </group>

      {/* === TALL MULTI-STORY SKYLINE TOWERS (East Downtown) === */}
      <MultiStoryTower
        position={[36.9, 0, -8.0]}
        width={6.6}
        depth={8.0}
        height={13.2}
        bodyColor="#c9dcff"
        trimColor="#ffb8d9"
        floors={5}
      />
      <MultiStoryTower
        position={[36.9, 0, 7.7]}
        width={6.6}
        depth={8.4}
        height={10.8}
        bodyColor="#ffdce9"
        trimColor="#9b7ede"
        floors={4}
      />

      {/* === DISTANT COASTAL SKYLINE SILHOUETTE TOWERS === */}
      <MultiStoryTower
        position={[-62.0, -0.5, -22.0]}
        width={6.2}
        depth={7.0}
        height={11.5}
        bodyColor="#e6d6ff"
        trimColor="#a9dcff"
        floors={4}
      />
      <MultiStoryTower
        position={[-62.0, -0.5, 25.0]}
        width={6.0}
        depth={6.4}
        height={9.2}
        bodyColor="#ffe9d6"
        trimColor="#ffb8d9"
        floors={3}
      />

      {/* === DOWNTOWN FOUNTAIN PLAZA === */}
      <group position={[DOWNTOWN_SPOTS.fountain.x, 0, DOWNTOWN_SPOTS.fountain.z]}>
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <cylinderGeometry args={[2.2, 2.4, 0.5, 20]} />
          <meshStandardMaterial color="#fff8ef" />
        </mesh>
        <mesh position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.95, 20]} />
          <meshStandardMaterial color="#a9dcff" emissive="#72b9ff" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[0.32, 0.5, 1.3, 12]} />
          <meshStandardMaterial color="#d8c7ff" />
        </mesh>
        <mesh ref={fountainRippleRef} position={[0, 0.54, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.7, 0.88, 20]} />
          <meshBasicMaterial color="#fff8ef" transparent opacity={0.45} />
        </mesh>
      </group>
    </group>
  );
}
