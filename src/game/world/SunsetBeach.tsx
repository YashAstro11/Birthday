'use client';

import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { BEACH_SPOTS } from '@/config/world';
import { useGameStore } from '@/store/gameStore';
import { createTiledTexture } from './proceduralTextures';
import { PathwayLantern } from './WorldProps';

function PalmTree({
  position,
  lean = 0.14,
}: {
  position: [number, number, number];
  lean?: number;
}) {
  return (
    <group position={position} rotation={[0, lean * 4, lean]}>
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.24, 2.7, 7]} />
        <meshStandardMaterial color="#b3835e" roughness={0.85} />
      </mesh>
      {[0, 1.25, 2.5, 3.75, 5.0].map((rot, idx) => (
        <group key={idx} position={[0, 2.65, 0]} rotation={[0, rot, 0]}>
          <mesh position={[0.75, -0.05, 0]} rotation={[0, 0, -0.42]} castShadow>
            <coneGeometry args={[0.38, 1.55, 5]} />
            <meshStandardMaterial color="#87d9a7" roughness={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function BeachUmbrella({
  position,
  color,
}: {
  position: [number, number, number];
  color: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 2.1, 6]} />
        <meshStandardMaterial color="#fff3e6" />
      </mesh>
      <mesh position={[0, 2.0, 0]} castShadow>
        <coneGeometry args={[1.25, 0.45, 8]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {/* Beach Lounger Mats */}
      <RoundedBox args={[0.8, 0.12, 1.7]} radius={0.05} position={[-0.65, 0.08, 0.35]}>
        <meshStandardMaterial color="#fff8ef" roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[0.8, 0.12, 1.7]} radius={0.05} position={[0.65, 0.08, 0.35]}>
        <meshStandardMaterial color="#ffe2ee" roughness={0.7} />
      </RoundedBox>
    </group>
  );
}

export function SunsetBeach() {
  const isUnderground = useGameStore((s) => s.isUnderground);
  const insideBuildingId = useGameStore((s) => s.insideBuildingId);

  const oceanRef = useRef<THREE.Mesh>(null);
  const oceanMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const flameRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Group>(null);
  const sandTex = useMemo(() => createTiledTexture('sand', 7, 10), []);
  const woodTex = useMemo(() => createTiledTexture('wood', 5, 2), []);
  const waterBump = useMemo(() => createTiledTexture('waterBump', 9, 9, false), []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (oceanRef.current) {
      oceanRef.current.position.y = -0.62 + Math.sin(t * 1.1) * 0.08;
    }
    if (oceanMatRef.current?.bumpMap) {
      oceanMatRef.current.bumpMap.offset.x =
        (oceanMatRef.current.bumpMap.offset.x + delta * 0.035) % 1;
      oceanMatRef.current.bumpMap.offset.y =
        (oceanMatRef.current.bumpMap.offset.y + delta * 0.022) % 1;
    }
    if (flameRef.current) {
      const s = 0.9 + Math.sin(t * 9) * 0.16;
      flameRef.current.scale.set(s, 1.1 + Math.cos(t * 7) * 0.2, s);
    }
    if (beamRef.current) {
      beamRef.current.rotation.y = t * 0.85;
    }
  });

  if (isUnderground) return null;

  const isInsideShack = insideBuildingId === 'beach-shack';

  return (
    <group>
      {/* Turquoise Pastel Ocean Surrounding Sunset Beach & Pier */}
      <mesh
        ref={oceanRef}
        position={[-58, -0.62, 3]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[52, 56]} />
        <meshStandardMaterial
          ref={oceanMatRef}
          color="#6ad8e6"
          bumpMap={waterBump}
          bumpScale={0.07}
          roughness={0.12}
          metalness={0.38}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Wooden Boardwalk Bridge connecting Our Home Terrace -> Beach Cove */}
      <RoundedBox
        args={[5.4, 0.8, 5.6]}
        radius={0.12}
        position={[-31.8, -0.4, 4.6]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#dfb388"
          map={woodTex}
          bumpMap={woodTex}
          bumpScale={0.03}
          roughness={0.84}
        />
      </RoundedBox>
      <PathwayLantern position={[-31.8, 0, 2.2]} glowColor="#ffd86b" />
      <PathwayLantern position={[-31.8, 0, 7.0]} glowColor="#ffd86b" />

      {/* Warm Sandy Sunset Beach Island */}
      <RoundedBox
        args={[23.2, 1.1, 34.4]}
        radius={0.25}
        position={[-44.7, -0.55, 3.0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#ffe8bd"
          map={sandTex}
          bumpMap={sandTex}
          bumpScale={0.05}
          roughness={0.94}
        />
      </RoundedBox>
      <mesh position={[-44.7, -2.7, 3.0]}>
        <cylinderGeometry args={[12.5, 6.2, 3.4, 8]} />
        <meshStandardMaterial color="#d2b6ff" roughness={0.9} />
      </mesh>

      {/* Beach Sign */}
      <group position={[-35.0, 0, 6.5]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.08, 1.1, 6]} />
          <meshStandardMaterial color="#8f6b56" />
        </mesh>
        <RoundedBox args={[2.1, 0.68, 0.14]} radius={0.08} position={[0, 1.15, 0]}>
          <meshStandardMaterial color="#ffb8d9" />
        </RoundedBox>
        <Text
          position={[0, 1.16, 0.09]}
          fontSize={0.18}
          color="#2b1945"
          anchorX="center"
        >
          Sunset Beach ♥
        </Text>
      </group>

      {/* Palm Trees & Pastel Beach Umbrellas */}
      <PalmTree position={[-52.5, 0, -9.5]} lean={0.12} />
      <PalmTree position={[-53.0, 0, 15.0]} lean={-0.14} />
      <PalmTree position={[-36.5, 0, 16.5]} lean={0.1} />

      <BeachUmbrella position={[-49.5, 0, 12.0]} color="#ffb8d9" />
      <BeachUmbrella position={[-50.5, 0, -2.5]} color="#a9dcff" />

      {/* === WALK-IN BEACH JUICE & MOCKTAIL SHACK (-43.5, -7.5) === */}
      <group position={[-43.5, 0, -7.5]}>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[5.8, 4.8]} />
          <meshStandardMaterial color="#f5cfa0" roughness={0.9} />
        </mesh>
        {/* Back, West, East & Front Jamb Walls */}
        <RoundedBox args={[6.0, 2.7, 0.3]} radius={0.05} position={[0, 1.35, -2.35]} castShadow>
          <meshStandardMaterial color="#fff3e6" />
        </RoundedBox>
        <RoundedBox args={[0.3, 2.7, 5.0]} radius={0.05} position={[-2.9, 1.35, 0]} castShadow>
          <meshStandardMaterial color="#fff3e6" />
        </RoundedBox>
        <RoundedBox args={[0.3, 2.7, 5.0]} radius={0.05} position={[2.9, 1.35, 0]} castShadow>
          <meshStandardMaterial color="#fff3e6" />
        </RoundedBox>
        <RoundedBox args={[1.7, 2.7, 0.3]} radius={0.05} position={[-2.15, 1.35, 2.35]} castShadow>
          <meshStandardMaterial color="#fff3e6" />
        </RoundedBox>
        <RoundedBox args={[1.7, 2.7, 0.3]} radius={0.05} position={[2.15, 1.35, 2.35]} castShadow>
          <meshStandardMaterial color="#fff3e6" />
        </RoundedBox>
        {/* Inside Juice Bar Counter */}
        <RoundedBox args={[3.2, 0.9, 0.75]} radius={0.08} position={[0, 0.45, -0.65]} castShadow>
          <meshStandardMaterial color="#ff9fc7" />
        </RoundedBox>
        <mesh position={[-0.6, 1.05, -0.65]}>
          <cylinderGeometry args={[0.14, 0.11, 0.28, 8]} />
          <meshStandardMaterial color="#a9dcff" />
        </mesh>
        <mesh position={[0.6, 1.05, -0.65]}>
          <cylinderGeometry args={[0.14, 0.11, 0.28, 8]} />
          <meshStandardMaterial color="#ffd86b" />
        </mesh>
        {/* Thatched Pastel Roof (hides when local player steps inside) */}
        {!isInsideShack && (
          <group position={[0, 2.7, 0]}>
            <mesh position={[0, 1.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[4.8, 2.0, 4]} />
              <meshStandardMaterial color="#ffcf87" roughness={0.85} />
            </mesh>
            <Text
              position={[0, 0.22, 2.55]}
              fontSize={0.28}
              color="#fff8ef"
              outlineWidth={0.02}
              outlineColor="#3b215e"
            >
              Sunset Bar
            </Text>
          </group>
        )}
      </group>

      {/* === BEACH BONFIRE & SITTING LOGS (-44.0, 11.5) === */}
      <group position={[BEACH_SPOTS.bonfire.x, 0, BEACH_SPOTS.bonfire.z]}>
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.75, 0.16, 6, 12]} />
          <meshStandardMaterial color="#9689a8" roughness={0.9} />
        </mesh>
        <mesh ref={flameRef} position={[0, 0.48, 0]}>
          <coneGeometry args={[0.42, 0.88, 7]} />
          <meshStandardMaterial
            color="#ff9f43"
            emissive="#ff6b35"
            emissiveIntensity={1.5}
          />
        </mesh>
        <pointLight position={[0, 1.1, 0]} color="#ffaa55" intensity={3.0} distance={10} />
        {/* Couple Log Bench beside bonfire (at -41.5, 11.5) */}
        <RoundedBox args={[0.62, 0.34, 2.2]} radius={0.14} position={[2.5, 0.17, 0]} castShadow>
          <meshStandardMaterial color="#a87954" roughness={0.9} />
        </RoundedBox>
      </group>

      {/* === WOODEN OCEAN PIER & LIGHTHOUSE (x: -74..-55, z: 1.2..5.8) === */}
      <group>
        <RoundedBox
          args={[19.2, 0.45, 4.6]}
          radius={0.08}
          position={[-64.5, -0.2, 3.5]}
          receiveShadow
        >
          <meshStandardMaterial
            color="#d4a075"
            map={woodTex}
            bumpMap={woodTex}
            bumpScale={0.04}
            roughness={0.84}
          />
        </RoundedBox>
        {[-58, -63, -68, -73].map((px) => (
          <group key={px}>
            <PathwayLantern position={[px, 0, 1.5]} glowColor="#ffd86b" />
            <PathwayLantern position={[px, 0, 5.5]} glowColor="#ffb8d9" />
          </group>
        ))}

        {/* Sunset Ocean Bench on Pier (-67.2, 3.5) */}
        <group position={[-67.2, 0, 3.5]} rotation={[0, -Math.PI / 2, 0]}>
          <RoundedBox args={[1.9, 0.12, 0.62]} radius={0.05} position={[0, 0.35, 0]}>
            <meshStandardMaterial color="#fff0d8" />
          </RoundedBox>
          <RoundedBox args={[1.9, 0.42, 0.1]} radius={0.04} position={[0, 0.62, -0.26]}>
            <meshStandardMaterial color="#fff0d8" />
          </RoundedBox>
        </group>

        {/* Glowing Candy-Striped Lighthouse at Pier End (-72.0, 3.5) */}
        <group position={[BEACH_SPOTS.lighthouse.x, 0, BEACH_SPOTS.lighthouse.z]}>
          <mesh position={[0, 1.3, 0]} castShadow>
            <cylinderGeometry args={[1.05, 1.4, 2.6, 12]} />
            <meshStandardMaterial color="#fff8ef" roughness={0.65} />
          </mesh>
          <mesh position={[0, 3.4, 0]} castShadow>
            <cylinderGeometry args={[0.82, 1.05, 1.8, 12]} />
            <meshStandardMaterial color="#ff8fb1" roughness={0.6} />
          </mesh>
          <mesh position={[0, 5.0, 0]} castShadow>
            <cylinderGeometry args={[0.7, 0.82, 1.5, 12]} />
            <meshStandardMaterial color="#fff8ef" roughness={0.6} />
          </mesh>
          <mesh position={[0, 6.2, 0]}>
            <cylinderGeometry args={[0.58, 0.58, 0.9, 10]} />
            <meshStandardMaterial
              color="#ffe58f"
              emissive="#ffd86b"
              emissiveIntensity={1.6}
            />
          </mesh>
          <mesh position={[0, 7.05, 0]} castShadow>
            <coneGeometry args={[0.85, 0.9, 10]} />
            <meshStandardMaterial color="#ff6fa5" />
          </mesh>
          {/* Rotating Lighthouse Beam */}
          <group ref={beamRef} position={[0, 6.2, 0]}>
            <mesh position={[3.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <coneGeometry args={[1.1, 6.4, 10]} />
              <meshBasicMaterial
                color="#fff3b8"
                transparent
                opacity={0.18}
              />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
