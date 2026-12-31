'use client';

import { RoundedBox, Sparkles, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { FOREST_SKY_SPOTS } from '@/config/world';
import { useGameStore } from '@/store/gameStore';
import { createTiledTexture } from './proceduralTextures';
import { PathwayLantern } from './WorldProps';

function PineTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.0, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.28, 2.0, 6]} />
        <meshStandardMaterial color="#8f6b56" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.4, 0]} castShadow>
        <coneGeometry args={[1.35, 1.9, 7]} />
        <meshStandardMaterial color="#7fd3a6" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.55, 0]} castShadow>
        <coneGeometry args={[1.05, 1.6, 7]} />
        <meshStandardMaterial color="#9ae5bb" roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.5, 0]} castShadow>
        <coneGeometry args={[0.7, 1.2, 7]} />
        <meshStandardMaterial color="#b8f2e6" roughness={0.75} />
      </mesh>
    </group>
  );
}

function HotAirBalloon({
  position,
  label,
}: {
  position: [number, number, number];
  label: string;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y =
      position[1] + Math.sin(clock.getElapsedTime() * 1.4) * 0.22;
  });

  return (
    <group ref={ref} position={position}>
      {/* Basket */}
      <RoundedBox args={[1.25, 0.78, 1.25]} radius={0.08} position={[0, 0.42, 0]} castShadow>
        <meshStandardMaterial color="#d8a87e" roughness={0.85} />
      </RoundedBox>
      {/* Ropes */}
      {[
        [-0.48, -0.48],
        [0.48, -0.48],
        [-0.48, 0.48],
        [0.48, 0.48],
      ].map(([rx, rz], i) => (
        <mesh key={i} position={[rx, 1.35, rz]}>
          <cylinderGeometry args={[0.02, 0.02, 1.3, 4]} />
          <meshStandardMaterial color="#fff3e6" />
        </mesh>
      ))}
      {/* Glowing Pastel Envelope */}
      <mesh position={[0, 2.95, 0]} castShadow>
        <sphereGeometry args={[1.45, 14, 12]} />
        <meshStandardMaterial
          color="#ffb8d9"
          emissive="#ff8fb1"
          emissiveIntensity={0.35}
          roughness={0.55}
        />
      </mesh>
      <mesh position={[0, 2.0, 0]}>
        <cylinderGeometry args={[0.85, 0.45, 0.65, 10]} />
        <meshStandardMaterial color="#ffd86b" />
      </mesh>
      <Text
        position={[0, 4.75, 0]}
        fontSize={0.26}
        color="#fff8ef"
        outlineWidth={0.02}
        outlineColor="#3b215e"
      >
        {label}
      </Text>
    </group>
  );
}

export function WhisperingForestAndSky() {
  const isUnderground = useGameStore((s) => s.isUnderground);
  const insideBuildingId = useGameStore((s) => s.insideBuildingId);

  const swingRef = useRef<THREE.Group>(null);
  const grassTex = useMemo(() => createTiledTexture('grass', 7, 7), []);
  const woodTex = useMemo(() => createTiledTexture('wood', 3, 3), []);

  useFrame(({ clock }) => {
    if (swingRef.current) {
      swingRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 1.6) * 0.09;
    }
  });

  if (isUnderground) return null;

  const isInTreehouse = insideBuildingId === 'forest-treehouse';

  return (
    <group>
      {/* Mossy Forest Trail Bridge West of Memory Garden */}
      <RoundedBox
        args={[8.6, 0.9, 7.0]}
        radius={0.14}
        position={[-18.3, -0.45, -37.0]}
        receiveShadow
      >
        <meshStandardMaterial color="#a6d99a" roughness={0.88} />
      </RoundedBox>
      <PathwayLantern position={[-17.8, 0, -34.0]} glowColor="#b8f2e6" />
      <PathwayLantern position={[-17.8, 0, -40.0]} glowColor="#b8f2e6" />

      {/* Whispering Pine Forest Terrace (x: -44.5..-21.5, z: -49..-25) */}
      <RoundedBox
        args={[23.0, 1.1, 24.0]}
        radius={0.22}
        position={[-33.0, -0.55, -37.0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#a3deb0"
          map={grassTex}
          bumpMap={grassTex}
          bumpScale={0.04}
          roughness={0.88}
        />
      </RoundedBox>
      <mesh position={[-33.0, -2.7, -37.0]}>
        <cylinderGeometry args={[12.0, 6.0, 3.4, 8]} />
        <meshStandardMaterial color="#8470c2" roughness={0.9} />
      </mesh>

      {/* Enchanted Pine Grove */}
      <PineTree position={[-41.5, 0, -28.0]} scale={1.1} />
      <PineTree position={[-24.0, 0, -27.5]} scale={0.95} />
      <PineTree position={[-42.2, 0, -37.5]} scale={1.2} />
      <PineTree position={[-42.0, 0, -46.5]} scale={1.05} />
      <PineTree position={[-23.8, 0, -47.0]} scale={1.0} />
      <PineTree position={[-33.5, 0, -47.0]} scale={1.15} />

      {/* Glowing Fairy Mushrooms */}
      {[
        [-25.5, -30.5],
        [-39.8, -32.2],
        [-30.5, -44.5],
      ].map(([mx, mz], i) => (
        <group key={i} position={[mx, 0, mz]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.07, 0.1, 0.4, 6]} />
            <meshStandardMaterial color="#fff8ef" />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <sphereGeometry args={[0.26, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial
              color="#ffb8d9"
              emissive="#ff7aa8"
              emissiveIntensity={0.6}
            />
          </mesh>
        </group>
      ))}

      {/* === WALK-IN FOREST TREEHOUSE CABIN (-32.5, 0, -34.0) === */}
      <group position={[-32.5, 0, -34.0]}>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[6.8, 6.2]} />
          <meshStandardMaterial
            color="#e0b88f"
            map={woodTex}
            bumpMap={woodTex}
            bumpScale={0.03}
            roughness={0.8}
          />
        </mesh>
        <RoundedBox args={[0.35, 3.0, 6.4]} radius={0.06} position={[-3.45, 1.5, 0]} castShadow>
          <meshStandardMaterial color="#b3835e" />
        </RoundedBox>
        <RoundedBox args={[7.2, 3.0, 0.35]} radius={0.06} position={[0, 1.5, -3.05]} castShadow>
          <meshStandardMaterial color="#b3835e" />
        </RoundedBox>
        <RoundedBox args={[7.2, 3.0, 0.35]} radius={0.06} position={[0, 1.5, 3.05]} castShadow>
          <meshStandardMaterial color="#b3835e" />
        </RoundedBox>
        <RoundedBox args={[0.35, 3.0, 2.0]} radius={0.06} position={[3.45, 1.5, -2.2]} castShadow>
          <meshStandardMaterial color="#b3835e" />
        </RoundedBox>
        <RoundedBox args={[0.35, 3.0, 2.0]} radius={0.06} position={[3.45, 1.5, 2.2]} castShadow>
          <meshStandardMaterial color="#b3835e" />
        </RoundedBox>

        {/* Cozy Rug Inside */}
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.6, 16]} />
          <meshStandardMaterial color="#ffd86b" />
        </mesh>

        {!isInTreehouse && (
          <group position={[0, 3.0, 0]}>
            <mesh position={[0, 1.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[5.8, 2.3, 4]} />
              <meshStandardMaterial color="#87d9a7" roughness={0.8} />
            </mesh>
            <Text
              position={[3.65, 0.3, 0]}
              rotation={[0, Math.PI / 2, 0]}
              fontSize={0.28}
              color="#fff8ef"
              outlineWidth={0.02}
              outlineColor="#3b215e"
            >
              Forest Cabin
            </Text>
          </group>
        )}
      </group>

      {/* === FLOWER FOREST COUPLE SWING (-38.0, 0, -42.5) === */}
      <group position={[-38.0, 0, -42.5]} rotation={[0, 0.4, 0]}>
        <mesh position={[-1.25, 1.35, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.12, 2.7, 8]} />
          <meshStandardMaterial color="#8f6b56" />
        </mesh>
        <mesh position={[1.25, 1.35, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.12, 2.7, 8]} />
          <meshStandardMaterial color="#8f6b56" />
        </mesh>
        <RoundedBox args={[2.9, 0.18, 0.2]} radius={0.05} position={[0, 2.65, 0]}>
          <meshStandardMaterial color="#ffb8d9" />
        </RoundedBox>
        <group ref={swingRef} position={[0, 2.55, 0]}>
          <mesh position={[-0.7, -1.0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 2.0, 6]} />
            <meshStandardMaterial color="#fff3e6" />
          </mesh>
          <mesh position={[0.7, -1.0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 2.0, 6]} />
            <meshStandardMaterial color="#fff3e6" />
          </mesh>
          <RoundedBox args={[1.65, 0.14, 0.65]} radius={0.06} position={[0, -2.02, 0]}>
            <meshStandardMaterial color="#ffe4b5" />
          </RoundedBox>
        </group>
      </group>

      {/* === HOT AIR BALLOON LAUNCH PAD (-26.5, 0, -44.5) === */}
      <group position={[FOREST_SKY_SPOTS.balloonLaunch.x, 0, FOREST_SKY_SPOTS.balloonLaunch.z]}>
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.1, 18]} />
          <meshStandardMaterial color="#ffd86b" />
        </mesh>
        <HotAirBalloon position={[0, 0.4, -1.8]} label="To Cloud Island (E) ↑" />
      </group>

      {/* === HIGH FLOATING CLOUD STARGAZING ISLAND (y = 14.0, x: -44..-28, z: -72..-56) === */}
      <group position={[-36.0, 14.0, -64.0]}>
        {/* Fluffy Layered Cloud Platform */}
        <RoundedBox args={[16.2, 1.2, 16.2]} radius={0.35} position={[0, -0.6, 0]} receiveShadow>
          <meshStandardMaterial color="#fff5fd" roughness={0.9} />
        </RoundedBox>
        <mesh position={[-5.2, -1.3, 4.0]}>
          <dodecahedronGeometry args={[3.4, 0]} />
          <meshStandardMaterial color="#f2e6ff" roughness={0.95} />
        </mesh>
        <mesh position={[5.0, -1.3, -4.0]}>
          <dodecahedronGeometry args={[3.6, 0]} />
          <meshStandardMaterial color="#ffeef8" roughness={0.95} />
        </mesh>

        {/* Starlight Arch & Sparkles */}
        <Sparkles count={40} scale={[14, 5, 14]} position={[0, 2.2, 0]} size={3.2} color="#ffd86b" />

        {/* Cloud Horizon Bench (matches bench-cloud-island at (-36.0, 14.0, -67.5)) */}
        <group position={[0, 0, -3.5]}>
          <RoundedBox args={[2.0, 0.14, 0.65]} radius={0.05} position={[0, 0.35, 0]}>
            <meshStandardMaterial color="#ffd86b" />
          </RoundedBox>
          <RoundedBox args={[2.0, 0.44, 0.1]} radius={0.04} position={[0, 0.62, -0.26]}>
            <meshStandardMaterial color="#ffb8d9" />
          </RoundedBox>
        </group>

        {/* Golden Brass Telescope (-40.5, 14.0, -66.5) */}
        <group position={[-4.5, 0, -2.5]}>
          <mesh position={[0, 0.65, 0]}>
            <cylinderGeometry args={[0.06, 0.18, 1.3, 6]} />
            <meshStandardMaterial color="#fff3e6" />
          </mesh>
          <mesh position={[0, 1.32, 0.15]} rotation={[0.9, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.15, 0.8, 10]} />
            <meshStandardMaterial color="#ffd86b" metalness={0.5} roughness={0.3} />
          </mesh>
        </group>

        {/* Return Balloon (-30.5, 14.0, -60.0 -> local +5.5, 0, +4.0) */}
        <group position={[5.5, 0, 4.0]}>
          <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.6, 16]} />
            <meshStandardMaterial color="#a9dcff" />
          </mesh>
          <HotAirBalloon position={[0, 0.4, -1.6]} label="Float Down (E) ↓" />
        </group>

        <Text
          position={[0, 2.8, -5.5]}
          fontSize={0.44}
          color="#ffd86b"
          outlineWidth={0.025}
          outlineColor="#2b1945"
        >
          Cloud Stargazing Island ✨
        </Text>
      </group>
    </group>
  );
}
