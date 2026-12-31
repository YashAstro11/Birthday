'use client';

import { RoundedBox, Text } from '@react-three/drei';
import { useMemo } from 'react';
import { DOWNTOWN_SPOTS } from '@/config/world';
import { useGameStore } from '@/store/gameStore';
import { createTiledTexture } from './proceduralTextures';
import { PathwayLantern } from './WorldProps';

export function DowntownEastMarket() {
  const isUnderground = useGameStore((s) => s.isUnderground);
  const insideBuildingId = useGameStore((s) => s.insideBuildingId);
  const cobbleTex = useMemo(() => createTiledTexture('cobble', 7, 9), []);
  const woodTex = useMemo(() => createTiledTexture('wood', 3, 3), []);

  if (isUnderground) return null;

  const isInCafe = insideBuildingId === 'downtown-cafe';

  return (
    <group>
      {/* Downtown Market & Date Café Plaza Deck (x: 42..66.5, z: -15..16) */}
      <RoundedBox
        args={[24.6, 1.0, 31.0]}
        radius={0.14}
        position={[54.2, -0.5, 0.5]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#ddd7f6"
          map={cobbleTex}
          bumpMap={cobbleTex}
          bumpScale={0.03}
          roughness={0.85}
        />
      </RoundedBox>
      <mesh position={[54.2, -2.7, 0.5]}>
        <cylinderGeometry args={[12.0, 6.5, 3.4, 8]} />
        <meshStandardMaterial color="#8f78ca" roughness={0.9} />
      </mesh>

      {/* East City Boulevard Road & Crosswalk Stripes */}
      <mesh position={[48.0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28.0, 4.6]} />
        <meshStandardMaterial color="#67588f" roughness={0.88} />
      </mesh>
      {[38, 43, 48, 53, 58].map((rx) => (
        <mesh
          key={rx}
          position={[rx, 0.032, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[2.2, 0.28]} />
          <meshBasicMaterial color="#fff8ef" />
        </mesh>
      ))}
      <PathwayLantern position={[44.5, 0, -2.8]} glowColor="#ffd86b" />
      <PathwayLantern position={[44.5, 0, 2.8]} glowColor="#ffd86b" />
      <PathwayLantern position={[58.5, 0, -2.8]} glowColor="#ffb8d9" />
      <PathwayLantern position={[58.5, 0, 2.8]} glowColor="#ffb8d9" />

      {/* === NORTH-EAST SCENIC BOULEVARD LOOP (Downtown <-> Memory Garden) === */}
      <RoundedBox
        args={[6.0, 0.9, 28.8]}
        radius={0.12}
        position={[24.5, -0.45, -28.6]}
        receiveShadow
      >
        <meshStandardMaterial color="#9685c9" roughness={0.88} />
      </RoundedBox>
      <RoundedBox
        args={[15.3, 0.9, 5.1]}
        radius={0.12}
        position={[19.8, -0.45, -40.95]}
        receiveShadow
      >
        <meshStandardMaterial color="#9685c9" roughness={0.88} />
      </RoundedBox>
      {[-18, -24, -30, -36].map((rz) => (
        <group key={rz}>
          <mesh position={[24.5, 0.025, rz]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.28, 2.2]} />
            <meshBasicMaterial color="#ffe58f" />
          </mesh>
          <PathwayLantern position={[21.9, 0, rz]} glowColor="#a9dcff" />
          <PathwayLantern position={[27.1, 0, rz]} glowColor="#ffb8d9" />
        </group>
      ))}
      <PathwayLantern position={[16.5, 0, -38.7]} glowColor="#ffd86b" />
      <PathwayLantern position={[16.5, 0, -43.0]} glowColor="#ffd86b" />

      {/* === WALK-IN MOONLIGHT DATE CAFÉ (52.0, 0, -7.0) === */}
      <group position={[52.0, 0, -7.0]}>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[7.4, 6.2]} />
          <meshStandardMaterial
            color="#f2d5b8"
            map={woodTex}
            bumpMap={woodTex}
            bumpScale={0.025}
            roughness={0.78}
          />
        </mesh>

        {/* Walls with South Doorway (+Z) */}
        <RoundedBox args={[0.35, 3.2, 6.4]} radius={0.06} position={[-3.75, 1.6, 0]} castShadow>
          <meshStandardMaterial color="#fff3fa" />
        </RoundedBox>
        <RoundedBox args={[0.35, 3.2, 6.4]} radius={0.06} position={[3.75, 1.6, 0]} castShadow>
          <meshStandardMaterial color="#fff3fa" />
        </RoundedBox>
        <RoundedBox args={[7.8, 3.2, 0.35]} radius={0.06} position={[0, 1.6, -3.05]} castShadow>
          <meshStandardMaterial color="#fff3fa" />
        </RoundedBox>
        <RoundedBox args={[2.5, 3.2, 0.35]} radius={0.06} position={[-2.65, 1.6, 3.05]} castShadow>
          <meshStandardMaterial color="#fff3fa" />
        </RoundedBox>
        <RoundedBox args={[2.5, 3.2, 0.35]} radius={0.06} position={[2.65, 1.6, 3.05]} castShadow>
          <meshStandardMaterial color="#fff3fa" />
        </RoundedBox>

        {/* Inside Espresso Counter + Cocoa Cups + Pastry Dome */}
        <RoundedBox args={[3.8, 0.96, 0.85]} radius={0.08} position={[1.0, 0.48, -1.7]} castShadow>
          <meshStandardMaterial color="#b388eb" />
        </RoundedBox>
        <mesh position={[0.2, 1.1, -1.7]}>
          <cylinderGeometry args={[0.13, 0.1, 0.24, 10]} />
          <meshStandardMaterial color="#fff8ef" />
        </mesh>
        <mesh position={[1.3, 1.15, -1.7]}>
          <sphereGeometry args={[0.24, 10, 8]} />
          <meshStandardMaterial color="#ff9fc7" />
        </mesh>

        {/* Inside Couple Booth Sofa & Table (matches bench-cafe-booth at (49.8, 0, -6.0)) */}
        <RoundedBox args={[1.9, 0.52, 0.72]} radius={0.12} position={[-2.2, 0.26, 1.0]} castShadow>
          <meshStandardMaterial color="#ffb8d9" />
        </RoundedBox>
        <RoundedBox args={[1.9, 0.44, 0.16]} radius={0.06} position={[-2.2, 0.66, 1.28]}>
          <meshStandardMaterial color="#ff8fb1" />
        </RoundedBox>
        <RoundedBox args={[1.4, 0.56, 0.72]} radius={0.08} position={[-2.2, 0.28, 0.0]} castShadow>
          <meshStandardMaterial color="#fff8ef" />
        </RoundedBox>

        {/* Café Roof (auto-hides when inside) */}
        {!isInCafe && (
          <group position={[0, 3.2, 0]}>
            <RoundedBox args={[8.4, 0.42, 7.0]} radius={0.1} position={[0, 0.2, 0]} castShadow>
              <meshStandardMaterial color="#ff9fc7" />
            </RoundedBox>
            <Text
              position={[0, 0.55, 3.2]}
              fontSize={0.34}
              color="#fff8ef"
              outlineWidth={0.022}
              outlineColor="#3b215e"
            >
              Moonlight Café ☕
            </Text>
          </group>
        )}
      </group>

      {/* === BLOOM FOR MUKKU FLOWER STALL (52.5, 0, 7.5) === */}
      <group position={[DOWNTOWN_SPOTS.flowerStall.x, 0, DOWNTOWN_SPOTS.flowerStall.z]}>
        <RoundedBox args={[3.0, 0.9, 1.6]} radius={0.08} position={[0, 0.45, 0]} castShadow>
          <meshStandardMaterial color="#fff3e6" />
        </RoundedBox>
        {[
          [-0.9, '#ff6fa5'],
          [-0.3, '#ffd86b'],
          [0.3, '#c8b6ff'],
          [0.9, '#ff8fb1'],
        ].map(([bx, col], idx) => (
          <group key={idx} position={[bx as number, 1.05, 0.2]}>
            <mesh>
              <cylinderGeometry args={[0.18, 0.14, 0.3, 8]} />
              <meshStandardMaterial color="#e8c8a8" />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <dodecahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial color={col as string} />
            </mesh>
          </group>
        ))}
        {/* Awning Roof */}
        {[
          [-1.5, 0.8],
          [1.5, 0.8],
          [-1.5, -0.8],
          [1.5, -0.8],
        ].map(([px, pz], idx) => (
          <mesh key={idx} position={[px, 1.35, pz]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 2.7, 6]} />
            <meshStandardMaterial color="#8f6b56" />
          </mesh>
        ))}
        <RoundedBox args={[3.5, 0.22, 2.2]} radius={0.08} position={[0, 2.7, 0]} castShadow>
          <meshStandardMaterial color="#ffb8d9" />
        </RoundedBox>
        <Text
          position={[0, 3.08, 0.9]}
          fontSize={0.24}
          color="#fff8ef"
          outlineWidth={0.018}
          outlineColor="#3b215e"
        >
          Bloom Stall 💐
        </Text>
      </group>

      {/* === FAR EAST DECORATIVE MARKET TOWER === */}
      <group position={[62.5, 0, -6.5]}>
        <RoundedBox args={[5.4, 9.5, 6.2]} radius={0.14} position={[0, 4.75, 0]} castShadow>
          <meshStandardMaterial color="#cfe6ff" roughness={0.8} />
        </RoundedBox>
        <RoundedBox args={[5.8, 0.4, 6.6]} radius={0.08} position={[0, 9.7, 0]}>
          <meshStandardMaterial color="#ffd86b" />
        </RoundedBox>
      </group>
    </group>
  );
}
