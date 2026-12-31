'use client';

import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { BENCHES, WELCOME_SIGN } from '@/config/world';
import { useGameStore } from '@/store/gameStore';
import { createTiledTexture } from './proceduralTextures';
import { WalkInBuilding } from './WalkInBuilding';
import { CozyBench, HidingBush, PathwayLantern } from './WorldProps';

const WELCOME_LANTERNS: Array<[number, number, number]> = [
  [-2.4, 0, 2.5],
  [2.4, 0, 2.5],
  [-2.4, 0, -6.5],
  [2.4, 0, -6.5],
  [-2.7, 0, -16],
  [2.7, 0, -16],
];

const FLOWERS: Array<{ pos: [number, number, number]; color: string }> = [
  { pos: [-5, 0.05, 7], color: '#ffb8d9' },
  { pos: [-6.5, 0.05, 5], color: '#ffd86b' },
  { pos: [5.5, 0.05, 7.5], color: '#d8c7ff' },
  { pos: [7, 0.05, 4.5], color: '#ffb8d9' },
  { pos: [-4, 0.05, -7], color: '#a9dcff' },
  { pos: [4.5, 0.05, -8], color: '#ffd86b' },
  { pos: [-10, 0.05, 2], color: '#ff8fb1' },
  { pos: [9, 0.05, -9], color: '#d8c7ff' },
];

export function WelcomeIsland() {
  const isUnderground = useGameStore((s) => s.isUnderground);
  const grassTex = useMemo(() => createTiledTexture('grass', 6, 6), []);
  const cobbleTex = useMemo(() => createTiledTexture('cobble', 2, 10), []);
  const portalRingRef = useRef<THREE.Mesh>(null);
  const waterRef = useRef<THREE.Mesh>(null);
  const splashRippleRef = useRef<THREE.Mesh>(null);
  const mistRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (portalRingRef.current) {
      portalRingRef.current.rotation.z = t * 0.7;
    }
    if (waterRef.current) {
      waterRef.current.position.y = -0.9 + Math.sin(t * 4) * 0.06;
    }
    if (splashRippleRef.current) {
      const cycle = (t * 0.9) % 1;
      splashRippleRef.current.scale.setScalar(0.6 + cycle * 1.4);
      const mat = splashRippleRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - cycle) * 0.65;
    }
    if (mistRef.current) {
      mistRef.current.children.forEach((p, idx) => {
        const c = (t * 0.8 + idx * 0.33) % 1;
        p.position.y = 0.25 + c * 1.25;
        p.scale.setScalar(0.65 + (1 - c) * 0.55);
      });
    }
  });

  return (
    <group>
      {/* Main Floating Island Base (hidden when local player enters underground rooms) */}
      <group visible={!isUnderground}>
        <mesh position={[0, -0.5, 0]} receiveShadow>
          <cylinderGeometry args={[15.6, 14.5, 1.0, 24]} />
          <meshStandardMaterial
            color="#bce8cc"
            map={grassTex}
            bumpMap={grassTex}
            bumpScale={0.04}
            roughness={0.88}
          />
        </mesh>
        <mesh position={[0, -3.3, 0]}>
          <coneGeometry args={[14.3, 4.8, 14]} />
          <meshStandardMaterial color="#b79ced" roughness={0.9} />
        </mesh>
      </group>

      {/* Cozy Pastel City Avenue & Crosswalk */}
      <mesh position={[0, 0.02, -3.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.4, 22]} />
        <meshStandardMaterial
          color="#fff8ef"
          map={cobbleTex}
          bumpMap={cobbleTex}
          bumpScale={0.03}
          roughness={0.84}
        />
      </mesh>
      {[-1.2, -0.4, 0.4, 1.2].map((cx) => (
        <mesh key={`cw-${cx}`} position={[cx, 0.028, 3.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.42, 1.3]} />
          <meshStandardMaterial color="#ffe2f0" />
        </mesh>
      ))}
      <mesh position={[-6.8, 0.025, 4.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12.5, 2.1]} />
        <meshStandardMaterial color="#fff3e6" roughness={0.9} />
      </mesh>
      {/* Street Sign pointing to Our Home */}
      <group position={[-12.2, 0, 2.8]}>
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 1.7, 6]} />
          <meshStandardMaterial color="#8f6b56" />
        </mesh>
        <RoundedBox args={[2.1, 0.55, 0.12]} radius={0.05} position={[0, 1.65, 0]}>
          <meshStandardMaterial color="#ffb8d9" />
        </RoundedBox>
        <Text
          position={[0, 1.65, 0.08]}
          fontSize={0.2}
          color="#2c1d4a"
        >
          ← Our Home ♥
        </Text>
      </group>

      {/* Walk-In Cozy Library (Left) */}
      <WalkInBuilding
        id="welcome-library"
        label="Cozy Library"
        center={[-9.05, 0, -4.5]}
        size={[5.5, 5.2]}
        doorSide="east"
        wallColor="#fff8ef"
        roofColor="#ffb8d9"
        interiorDividerOffset={[-1.25, 0]}
      />

      {/* Walk-In Pastel Bakery (Right) */}
      <WalkInBuilding
        id="welcome-bakery"
        label="Pastel Bakery"
        center={[9.05, 0, -3.5]}
        size={[5.5, 5.2]}
        doorSide="west"
        wallColor="#f5ecff"
        roofColor="#a9dcff"
        interiorDividerOffset={[1.05, 0]}
      />

      {/* Small Waterfall on South-East Cliff with Ripples & Mist */}
      <group position={[11.2, 0, 10.6]}>
        <mesh position={[0, 1.1, 0]} castShadow>
          <dodecahedronGeometry args={[1.6, 0]} />
          <meshStandardMaterial color="#c9b6f5" roughness={0.85} />
        </mesh>
        <mesh position={[1.1, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.4, 18]} />
          <meshStandardMaterial color="#a9dcff" emissive="#83c9ff" emissiveIntensity={0.3} />
        </mesh>
        <mesh ref={splashRippleRef} position={[1.4, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.6, 0.85, 20]} />
          <meshBasicMaterial color="#fff8ef" transparent opacity={0.5} />
        </mesh>
        <group ref={mistRef} position={[1.5, 0, 0]}>
          {[-0.45, 0, 0.45].map((zOff, i) => (
            <mesh key={i} position={[0.15 * (i % 2), 0.3, zOff]}>
              <dodecahedronGeometry args={[0.24, 0]} />
              <meshBasicMaterial color="#e6f5ff" transparent opacity={0.45} />
            </mesh>
          ))}
        </group>
        <mesh ref={waterRef} position={[1.4, -0.9, 0]}>
          <boxGeometry args={[1.4, 4.4, 1.9]} />
          <meshStandardMaterial
            color="#a9dcff"
            emissive="#83c9ff"
            emissiveIntensity={0.35}
            transparent
            opacity={0.82}
          />
        </mesh>
      </group>

      {/* Boulevard East -> Downtown Sky Tower */}
      <mesh position={[7.8, 0.025, 2.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12.0, 2.8]} />
        <meshStandardMaterial color="#f5eefc" roughness={0.9} />
      </mesh>
      <group position={[12.4, 0, -0.2]}>
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 1.7, 6]} />
          <meshStandardMaterial color="#8f6b56" />
        </mesh>
        <RoundedBox args={[2.2, 0.55, 0.12]} radius={0.05} position={[0, 1.65, 0]}>
          <meshStandardMaterial color="#a9dcff" />
        </RoundedBox>
        <Text position={[0, 1.65, 0.08]} fontSize={0.2} color="#2c1d4a">
          Downtown City →
        </Text>
      </group>

      {/* Sunset Lookout Bench */}
      <CozyBench bench={BENCHES[0]} />

      {/* Warm Pathway Lanterns */}
      {WELCOME_LANTERNS.map((pos, i) => (
        <PathwayLantern key={`wl-${i}`} position={pos} />
      ))}

      {/* Cozy Hiding Bushes */}
      <HidingBush position={[-10.5, 0, -9.2]} />
      <HidingBush position={[10.8, 0, -7.8]} color="#b4e7c8" />
      <HidingBush position={[9.2, 0, 8.2]} />

      {/* Welcome Sign */}
      <group position={[WELCOME_SIGN.position.x, 0, WELCOME_SIGN.position.z]}>
        <mesh position={[0, 0.7, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 1.4, 8]} />
          <meshStandardMaterial color="#9e7b66" roughness={0.9} />
        </mesh>
        <RoundedBox args={[3.8, 1.25, 0.16]} radius={0.08} position={[0, 1.5, 0]} castShadow>
          <meshStandardMaterial color="#fff8ef" roughness={0.75} />
        </RoundedBox>
        <Text
          position={[0, 1.52, 0.1]}
          fontSize={0.16}
          maxWidth={3.3}
          textAlign="center"
          color="#4c356e"
          anchorX="center"
          anchorY="middle"
        >
          {WELCOME_SIGN.text}
        </Text>
      </group>

      {/* Colorful Low-Poly Flowers */}
      {FLOWERS.map((f, i) => (
        <group key={i} position={f.pos}>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.36, 5]} />
            <meshStandardMaterial color="#7bc98d" />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <dodecahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial
              color={f.color}
              emissive={f.color}
              emissiveIntensity={0.35}
            />
          </mesh>
        </group>
      ))}

      {/* Glowing Portal Arch to Memory Garden */}
      <group position={[0, 0, -13.2]}>
        <mesh ref={portalRingRef} position={[0, 2.2, 0]}>
          <torusGeometry args={[1.9, 0.16, 10, 28]} />
          <meshStandardMaterial
            color="#d8c7ff"
            emissive="#b79ced"
            emissiveIntensity={0.8}
          />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <circleGeometry args={[1.7, 24]} />
          <meshBasicMaterial color="#ffb8d9" transparent opacity={0.22} side={THREE.DoubleSide} />
        </mesh>
        <Text
          position={[0, 4.45, 0]}
          fontSize={0.28}
          color="#fff8ef"
          outlineWidth={0.02}
          outlineColor="#4b3275"
        >
          Memory Garden →
        </Text>
      </group>

      {/* Connecting Bridge: Welcome Island -> Memory Garden */}
      <group position={[0, -0.15, -18]}>
        <RoundedBox args={[5.8, 0.32, 9.6]} radius={0.08} receiveShadow>
          <meshStandardMaterial color="#f3d9c6" roughness={0.85} />
        </RoundedBox>
        {[-15.5, -18, -20.5].map((zPos) => (
          <group key={zPos}>
            <mesh position={[-2.7, 0.55, zPos + 18]}>
              <cylinderGeometry args={[0.1, 0.1, 1.1, 6]} />
              <meshStandardMaterial color="#c99e85" />
            </mesh>
            <mesh position={[2.7, 0.55, zPos + 18]}>
              <cylinderGeometry args={[0.1, 0.1, 1.1, 6]} />
              <meshStandardMaterial color="#c99e85" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
