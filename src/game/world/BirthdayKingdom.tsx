'use client';

import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { CAKE_SPOT } from '@/config/world';
import { useGameStore } from '@/store/gameStore';
import { createTiledTexture } from './proceduralTextures';
import { PathwayLantern } from './WorldProps';

const FIREWORK_ORIGINS: Array<{ pos: [number, number, number]; color: string; phase: number }> = [
  { pos: [-8, 12, -176], color: '#ffd86b', phase: 0 },
  { pos: [8, 13, -178], color: '#ff8fb1', phase: 1.3 },
  { pos: [0, 15, -182], color: '#a9dcff', phase: 2.5 },
  { pos: [-11, 11, -168], color: '#d8c7ff', phase: 3.7 },
  { pos: [11, 12, -168], color: '#ffd86b', phase: 4.8 },
];

const KINGDOM_BALLOONS: Array<{ pos: [number, number, number]; color: string }> = [
  { pos: [-6.5, 3.3, -158], color: '#ffb8d9' },
  { pos: [-5.8, 3.8, -158.6], color: '#ffd86b' },
  { pos: [6.5, 3.4, -158], color: '#a9dcff' },
  { pos: [5.9, 3.9, -158.5], color: '#d8c7ff' },
  { pos: [-8.5, 3.7, -172], color: '#ff8fb1' },
  { pos: [8.5, 3.7, -172], color: '#ffd86b' },
  { pos: [-4.5, 4.1, -179], color: '#a9dcff' },
  { pos: [4.5, 4.1, -179], color: '#ffb8d9' },
];

const KINGDOM_FLOATING_STARS: Array<[number, number, number]> = [
  [-9, 5.5, -163],
  [9, 5.8, -163],
  [-11, 6.2, -175],
  [11, 6.0, -175],
  [0, 8.2, -179],
];

export function BirthdayKingdom() {
  const birthdayUnlocked = useGameStore((s) => s.room?.world?.birthdayUnlocked);
  const finaleTriggered = useGameStore((s) => s.room?.world?.finaleTriggered);
  const insideBuildingId = useGameStore((s) => s.insideBuildingId);
  const isInCastle = insideBuildingId === 'castle-hall';

  const candlesRef = useRef<THREE.Group>(null);
  const fireworksRef = useRef<THREE.Group>(null);
  const floatingStarsRef = useRef<THREE.Group>(null);
  const marbleTex = useMemo(() => createTiledTexture('cobble', 8, 8), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (floatingStarsRef.current) {
      floatingStarsRef.current.children.forEach((star, idx) => {
        star.rotation.y = t * 1.1 + idx;
        star.position.y =
          KINGDOM_FLOATING_STARS[idx][1] + Math.sin(t * 1.8 + idx) * 0.35;
      });
    }

    if (candlesRef.current && finaleTriggered) {
      candlesRef.current.children.forEach((c, idx) => {
        const s = 1 + Math.sin(t * 14 + idx * 2) * 0.18;
        c.scale.set(s, s * 1.15, s);
      });
    }

    if (fireworksRef.current && finaleTriggered) {
      fireworksRef.current.children.forEach((burst, idx) => {
        const cfg = FIREWORK_ORIGINS[idx];
        if (!cfg) return;
        const cycle = (t + cfg.phase) % 2.4;
        const progress = cycle / 2.4;
        const scale = 0.25 + progress * 2.8;
        burst.scale.setScalar(scale);
        burst.rotation.y = t * 1.1;
        burst.position.y = cfg.pos[1] + Math.sin(progress * Math.PI) * 1.4;
      });
    }
  });

  return (
    <group>
      {/* Birthday Kingdom Island */}
      <mesh position={[0, -0.5, -172]} receiveShadow>
        <cylinderGeometry args={[19.5, 18.0, 1.0, 28]} />
        <meshStandardMaterial
          color="#f6e6ff"
          map={marbleTex}
          bumpMap={marbleTex}
          bumpScale={0.025}
          roughness={0.74}
          metalness={0.06}
        />
      </mesh>
      <mesh position={[0, -3.5, -172]}>
        <coneGeometry args={[17.8, 5.2, 16]} />
        <meshStandardMaterial color="#8364cf" roughness={0.9} />
      </mesh>

      {/* Glowing Pathway */}
      <mesh position={[0, 0.03, -160]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.4, 21]} />
        <meshStandardMaterial
          color="#ffd86b"
          emissive="#ffd86b"
          emissiveIntensity={0.28}
        />
      </mesh>

      {/* Golden Pathway Lanterns */}
      {[-2.6, 2.6].map((lx) =>
        [-154, -160, -166].map((lz) => (
          <PathwayLantern key={`kl-${lx}-${lz}`} position={[lx, 0, lz]} glowColor="#ffd86b" />
        ))
      )}

      {/* Castle Gate (Locked until 3 Stars + 5 Hearts) */}
      <group position={[0, 0, -149.5]}>
        <mesh position={[-3.3, 2.5, 0]} castShadow>
          <cylinderGeometry args={[0.55, 0.65, 5.0, 10]} />
          <meshStandardMaterial color="#d8c7ff" />
        </mesh>
        <mesh position={[3.3, 2.5, 0]} castShadow>
          <cylinderGeometry args={[0.55, 0.65, 5.0, 10]} />
          <meshStandardMaterial color="#d8c7ff" />
        </mesh>
        <mesh position={[-3.3, 5.6, 0]}>
          <coneGeometry args={[0.85, 1.4, 10]} />
          <meshStandardMaterial color="#ffb8d9" />
        </mesh>
        <mesh position={[3.3, 5.6, 0]}>
          <coneGeometry args={[0.85, 1.4, 10]} />
          <meshStandardMaterial color="#ffb8d9" />
        </mesh>
        <RoundedBox args={[7.4, 0.65, 0.6]} radius={0.1} position={[0, 4.6, 0]}>
          <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.35} />
        </RoundedBox>

        {!birthdayUnlocked && (
          <mesh position={[0, 2.1, 0]}>
            <planeGeometry args={[5.8, 4.0]} />
            <meshBasicMaterial
              color="#ffb8d9"
              transparent
              opacity={0.42}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        <Text
          position={[0, 3.7, 0.35]}
          fontSize={0.24}
          color="#fff8ef"
          outlineWidth={0.02}
          outlineColor="#3b215e"
        >
          {birthdayUnlocked
            ? 'Welcome to Birthday Kingdom!'
            : 'Locked — Collect 3 Stars & 5 Hearts'}
        </Text>
      </group>

      {/* Walk-in Pastel Fairytale Castle & Throne Hall (0, 0, -185.5) */}
      <group position={[0, 0, -185.5]}>
        {/* Interior Royal Floor & Carpet */}
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10.8, 7.2]} />
          <meshStandardMaterial color="#f6e3ff" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.045, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.6, 6.0]} />
          <meshStandardMaterial color="#ff8fb1" roughness={0.85} />
        </mesh>

        {/* Exterior & Interior Walls (Doorway South +Z x: -1.8..1.8) */}
        <RoundedBox args={[0.5, 4.8, 7.6]} radius={0.08} position={[-5.45, 2.4, 0]} castShadow>
          <meshStandardMaterial color="#fff3fa" roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[0.5, 4.8, 7.6]} radius={0.08} position={[5.45, 2.4, 0]} castShadow>
          <meshStandardMaterial color="#fff3fa" roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[11.4, 4.8, 0.5]} radius={0.08} position={[0, 2.4, -3.55]} castShadow>
          <meshStandardMaterial color="#fff3fa" roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[3.9, 4.8, 0.5]} radius={0.08} position={[-3.75, 2.4, 3.55]} castShadow>
          <meshStandardMaterial color="#fff3fa" roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[3.9, 4.8, 0.5]} radius={0.08} position={[3.75, 2.4, 3.55]} castShadow>
          <meshStandardMaterial color="#fff3fa" roughness={0.75} />
        </RoundedBox>

        {/* Golden Royal Couple Throne (matches bench-castle-throne at (0, 0, -187.0)) */}
        <group position={[0, 0, -1.5]}>
          <RoundedBox args={[2.4, 0.45, 0.9]} radius={0.1} position={[0, 0.24, 0]} castShadow>
            <meshStandardMaterial color="#ffd86b" roughness={0.45} />
          </RoundedBox>
          <RoundedBox args={[2.4, 1.1, 0.22]} radius={0.08} position={[0, 0.95, -0.34]} castShadow>
            <meshStandardMaterial color="#ff8fb1" roughness={0.55} />
          </RoundedBox>
          <mesh position={[0, 1.68, -0.34]}>
            <octahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.6} />
          </mesh>
        </group>

        {/* Roof, Birthday Banner & Turrets (auto-hide when inside Throne Hall) */}
        {!isInCastle && (
          <group>
            <RoundedBox args={[11.4, 1.5, 7.6]} radius={0.14} position={[0, 5.4, 0]} castShadow>
              <meshStandardMaterial color="#fff3fa" roughness={0.75} />
            </RoundedBox>
            {/* Birthday Banner */}
            <RoundedBox args={[7.8, 1.1, 0.2]} radius={0.08} position={[0, 5.2, 3.85]}>
              <meshStandardMaterial color="#ff8fb1" emissive="#ff6fa5" emissiveIntensity={0.3} />
            </RoundedBox>
            <Text
              position={[0, 5.2, 3.98]}
              fontSize={0.42}
              color="#fff8ef"
              outlineWidth={0.025}
              outlineColor="#4b2163"
            >
              HAPPY BIRTHDAY MUKKU!
            </Text>
            {[-5.5, 5.5].map((tx) => (
              <group key={tx} position={[tx, 0, 2.2]}>
                <mesh position={[0, 4.2, 0]} castShadow>
                  <cylinderGeometry args={[1.35, 1.5, 8.4, 12]} />
                  <meshStandardMaterial color="#d8c7ff" />
                </mesh>
                <mesh position={[0, 9.6, 0]}>
                  <coneGeometry args={[1.75, 2.6, 12]} />
                  <meshStandardMaterial color="#ff8fb1" />
                </mesh>
              </group>
            ))}
            {/* Center Tall Spire */}
            <mesh position={[0, 6.8, 0]} castShadow>
              <cylinderGeometry args={[1.6, 1.8, 7.0, 12]} />
              <meshStandardMaterial color="#a9dcff" />
            </mesh>
            <mesh position={[0, 11.7, 0]}>
              <coneGeometry args={[2.1, 3.0, 12]} />
              <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.25} />
            </mesh>
          </group>
        )}
      </group>

      {/* Giant 3-Tier Birthday Cake */}
      <group position={[CAKE_SPOT.position.x, 0, CAKE_SPOT.position.z]}>
        {/* Pedestal */}
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <cylinderGeometry args={[2.6, 2.8, 0.5, 24]} />
          <meshStandardMaterial color="#fff8ef" />
        </mesh>
        {/* Bottom Tier */}
        <mesh position={[0, 1.0, 0]} castShadow>
          <cylinderGeometry args={[2.0, 2.0, 1.0, 24]} />
          <meshStandardMaterial color="#ffb8d9" roughness={0.6} />
        </mesh>
        {/* Middle Tier */}
        <mesh position={[0, 1.85, 0]} castShadow>
          <cylinderGeometry args={[1.45, 1.45, 0.8, 24]} />
          <meshStandardMaterial color="#fff8ef" roughness={0.55} />
        </mesh>
        {/* Top Tier */}
        <mesh position={[0, 2.55, 0]} castShadow>
          <cylinderGeometry args={[0.95, 0.95, 0.65, 24]} />
          <meshStandardMaterial color="#d8c7ff" roughness={0.55} />
        </mesh>

        {/* Candles + Flames */}
        <group ref={candlesRef} position={[0, 2.9, 0]}>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2;
            const cx = Math.cos(a) * 0.55;
            const cz = Math.sin(a) * 0.55;
            return (
              <group key={i} position={[cx, 0, cz]}>
                <mesh position={[0, 0.25, 0]}>
                  <cylinderGeometry args={[0.06, 0.06, 0.5, 8]} />
                  <meshStandardMaterial color="#fff8ef" />
                </mesh>
                {finaleTriggered && (
                  <mesh position={[0, 0.6, 0]}>
                    <octahedronGeometry args={[0.12, 0]} />
                    <meshStandardMaterial
                      color="#ffd86b"
                      emissive="#ffae00"
                      emissiveIntensity={2.0}
                    />
                  </mesh>
                )}
              </group>
            );
          })}
        </group>

        {finaleTriggered && (
          <pointLight position={[0, 4.2, 0]} color="#ffd86b" intensity={4.5} distance={14} />
        )}

        <Text
          position={[0, 4.1, 0]}
          fontSize={0.25}
          color="#fff8ef"
          outlineWidth={0.02}
          outlineColor="#3b215e"
        >
          {finaleTriggered
            ? 'Happy Birthday, Mukku!'
            : 'Meet Together at the Cake!'}
        </Text>
      </group>

      {/* Kingdom Birthday Balloons */}
      {KINGDOM_BALLOONS.map((b, i) => (
        <group key={`kb-${i}`} position={b.pos}>
          <mesh>
            <sphereGeometry args={[0.52, 12, 12]} />
            <meshStandardMaterial color={b.color} emissive={b.color} emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0, -1.65, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 2.9, 4]} />
            <meshBasicMaterial color="#fff8ef" />
          </mesh>
        </group>
      ))}

      {/* Kingdom Floating Stars */}
      <group ref={floatingStarsRef}>
        {KINGDOM_FLOATING_STARS.map((pos, i) => (
          <mesh key={`ks-${i}`} position={pos}>
            <octahedronGeometry args={[0.45, 0]} />
            <meshStandardMaterial
              color="#ffd86b"
              emissive="#ffcf40"
              emissiveIntensity={0.95}
            />
          </mesh>
        ))}
      </group>

      {/* Celebration Fireworks */}
      {finaleTriggered && (
        <group ref={fireworksRef}>
          {FIREWORK_ORIGINS.map((fw, idx) => (
            <group key={idx} position={fw.pos}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((j) => {
                const phi = (j / 8) * Math.PI * 2;
                const theta = j % 2 === 0 ? 0.6 : -0.6;
                return (
                  <mesh
                    key={j}
                    position={[
                      Math.cos(phi) * Math.cos(theta) * 1.4,
                      Math.sin(theta) * 1.4,
                      Math.sin(phi) * Math.cos(theta) * 1.4,
                    ]}
                  >
                    <octahedronGeometry args={[0.18, 0]} />
                    <meshStandardMaterial
                      color={fw.color}
                      emissive={fw.color}
                      emissiveIntensity={1.6}
                    />
                  </mesh>
                );
              })}
            </group>
          ))}
        </group>
      )}
    </group>
  );
}
