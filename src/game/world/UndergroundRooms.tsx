'use client';

import { RoundedBox, Text } from '@react-three/drei';
import { UNDERGROUND_Y } from './WorldColliders';

const CRYSTALS: Array<{ pos: [number, number, number]; color: string; scale?: number }> = [
  { pos: [5.5, UNDERGROUND_Y, 11.8], color: '#a9dcff', scale: 1.2 },
  { pos: [-5.5, UNDERGROUND_Y, -40.2], color: '#ffb8d9', scale: 1.3 },
  { pos: [-1.8, UNDERGROUND_Y, -16.0], color: '#d8c7ff', scale: 0.9 },
  { pos: [7.6, UNDERGROUND_Y, -25.5], color: '#ffd86b', scale: 0.95 },
  { pos: [1.8, UNDERGROUND_Y, -6.0], color: '#a9dcff', scale: 0.7 },
  { pos: [4.2, UNDERGROUND_Y, -20.0], color: '#ffb8d9', scale: 0.75 },
  { pos: [1.8, UNDERGROUND_Y, -32.0], color: '#ffd86b', scale: 0.75 },
  { pos: [19.8, UNDERGROUND_Y, 13.8], color: '#ffd86b', scale: 1.05 },
  { pos: [-4.0, UNDERGROUND_Y, -65.0], color: '#a9dcff', scale: 0.85 },
  { pos: [-8.2, UNDERGROUND_Y, -95.5], color: '#ffb8d9', scale: 1.2 },
  { pos: [0.2, UNDERGROUND_Y, -95.5], color: '#ffd86b', scale: 1.1 },
];

export function UndergroundRooms() {
  return (
    <group>
      {/* === SURFACE STAIRWELL A: WELCOME ISLAND -> SECRET CELLAR === */}
      <group position={[6.5, 0, 7.2]}>
        {/* Entrance Arch at z = 4.2 */}
        <mesh position={[-1.2, 1.15, -2.9]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 2.3, 8]} />
          <meshStandardMaterial color="#b79ced" />
        </mesh>
        <mesh position={[1.2, 1.15, -2.9]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 2.3, 8]} />
          <meshStandardMaterial color="#b79ced" />
        </mesh>
        <RoundedBox args={[2.8, 0.45, 0.45]} radius={0.08} position={[0, 2.3, -2.9]}>
          <meshStandardMaterial color="#d8c7ff" />
        </RoundedBox>
        <Text
          position={[0, 2.85, -2.9]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.22}
          color="#fff8ef"
          outlineWidth={0.018}
          outlineColor="#3b215e"
        >
          Secret Cellar ↓
        </Text>

        {/* Side Guard Walls */}
        <RoundedBox args={[0.25, 0.9, 6.2]} radius={0.05} position={[-1.25, 0.45, 0.1]}>
          <meshStandardMaterial color="#c9b6f5" />
        </RoundedBox>
        <RoundedBox args={[0.25, 0.9, 6.2]} radius={0.05} position={[1.25, 0.45, 0.1]}>
          <meshStandardMaterial color="#c9b6f5" />
        </RoundedBox>

        {/* Descending Glowing Steps (y=0 -> -4.2) */}
        {Array.from({ length: 12 }, (_, i) => {
          const t = (i + 0.5) / 12;
          const stepY = -t * Math.abs(UNDERGROUND_Y);
          const stepZ = -3.0 + t * 6.0;
          return (
            <RoundedBox
              key={`ws-${i}`}
              args={[2.2, 0.36, 0.54]}
              radius={0.04}
              position={[0, stepY - 0.15, stepZ]}
            >
              <meshStandardMaterial
                color={i % 2 === 0 ? '#e3d5ff' : '#ffd6eb'}
                emissive={i % 2 === 0 ? '#9b7ede' : '#ff8fb1'}
                emissiveIntensity={0.2}
              />
            </RoundedBox>
          );
        })}
      </group>

      {/* === SURFACE STAIRWELL B: MEMORY GARDEN -> CRYSTAL CAVERN === */}
      <group position={[-9.5, 0, -34.8]}>
        <mesh position={[-1.2, 1.15, 2.9]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 2.3, 8]} />
          <meshStandardMaterial color="#ffb8d9" />
        </mesh>
        <mesh position={[1.2, 1.15, 2.9]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 2.3, 8]} />
          <meshStandardMaterial color="#ffb8d9" />
        </mesh>
        <RoundedBox args={[2.8, 0.45, 0.45]} radius={0.08} position={[0, 2.3, 2.9]}>
          <meshStandardMaterial color="#d8c7ff" />
        </RoundedBox>
        <Text
          position={[0, 2.85, 2.9]}
          fontSize={0.22}
          color="#fff8ef"
          outlineWidth={0.018}
          outlineColor="#3b215e"
        >
          Crystal Cavern ↓
        </Text>

        <RoundedBox args={[0.25, 0.9, 6.2]} radius={0.05} position={[-1.25, 0.45, -0.1]}>
          <meshStandardMaterial color="#c9b6f5" />
        </RoundedBox>
        <RoundedBox args={[0.25, 0.9, 6.2]} radius={0.05} position={[1.25, 0.45, -0.1]}>
          <meshStandardMaterial color="#c9b6f5" />
        </RoundedBox>

        {Array.from({ length: 12 }, (_, i) => {
          const t = (i + 0.5) / 12;
          const stepY = -t * Math.abs(UNDERGROUND_Y);
          const stepZ = 3.0 - t * 6.0;
          return (
            <RoundedBox
              key={`gs-${i}`}
              args={[2.2, 0.36, 0.54]}
              radius={0.04}
              position={[0, stepY - 0.15, stepZ]}
            >
              <meshStandardMaterial
                color={i % 2 === 0 ? '#d8c7ff' : '#a9dcff'}
                emissive={i % 2 === 0 ? '#9b7ede' : '#72b9ff'}
                emissiveIntensity={0.22}
              />
            </RoundedBox>
          );
        })}
      </group>

      {/* === UNDERGROUND FLOORING (y = -4.2) === */}
      {/* Welcome Secret Cellar Lounge */}
      <RoundedBox
        args={[8.6, 0.4, 5.4]}
        radius={0.08}
        position={[5.5, UNDERGROUND_Y - 0.2, 11.7]}
        receiveShadow
      >
        <meshStandardMaterial color="#3c2a63" roughness={0.85} />
      </RoundedBox>
      <mesh position={[5.5, UNDERGROUND_Y + 0.02, 11.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.0, 20]} />
        <meshStandardMaterial color="#ffb8d9" roughness={0.9} />
      </mesh>

      {/* Long Secret Tunnel connecting Welcome Cellar <-> Memory Crystal Cavern */}
      <RoundedBox
        args={[3.6, 0.4, 52.4]}
        radius={0.08}
        position={[3.0, UNDERGROUND_Y - 0.2, -15.5]}
        receiveShadow
      >
        <meshStandardMaterial color="#332257" roughness={0.85} />
      </RoundedBox>
      {/* Glowing Tunnel Stone Trim */}
      <mesh position={[1.5, UNDERGROUND_Y + 0.03, -15.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.18, 51]} />
        <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[4.5, UNDERGROUND_Y + 0.03, -15.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.18, 51]} />
        <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.45} />
      </mesh>

      {/* Hideout Alcove 1 (Midway West) */}
      <RoundedBox
        args={[4.8, 0.4, 5.8]}
        radius={0.08}
        position={[-0.3, UNDERGROUND_Y - 0.2, -16.0]}
        receiveShadow
      >
        <meshStandardMaterial color="#463173" roughness={0.85} />
      </RoundedBox>

      {/* Hideout Alcove 2 (Crystal Niche East) */}
      <RoundedBox
        args={[4.8, 0.4, 6.2]}
        radius={0.08}
        position={[6.3, UNDERGROUND_Y - 0.2, -25.5]}
        receiveShadow
      >
        <meshStandardMaterial color="#463173" roughness={0.85} />
      </RoundedBox>

      {/* Memory Crystal Cavern */}
      <RoundedBox
        args={[13.8, 0.4, 6.4]}
        radius={0.08}
        position={[-4.6, UNDERGROUND_Y - 0.2, -40.1]}
        receiveShadow
      >
        <meshStandardMaterial color="#3c2a63" roughness={0.85} />
      </RoundedBox>
      <mesh position={[-5.5, UNDERGROUND_Y + 0.02, -40.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.2, 20]} />
        <meshStandardMaterial color="#a9dcff" roughness={0.85} />
      </mesh>

      {/* === SURFACE STAIRWELL C: DOWNTOWN PLAZA -> METRO LOUNGE (17.0, 8.5) === */}
      <group position={[17.0, 0, 8.5]}>
        <mesh position={[-1.2, 1.15, -2.9]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 2.3, 8]} />
          <meshStandardMaterial color="#ffd86b" />
        </mesh>
        <mesh position={[1.2, 1.15, -2.9]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 2.3, 8]} />
          <meshStandardMaterial color="#ffd86b" />
        </mesh>
        <RoundedBox args={[2.8, 0.45, 0.45]} radius={0.08} position={[0, 2.3, -2.9]}>
          <meshStandardMaterial color="#a9dcff" />
        </RoundedBox>
        <Text
          position={[0, 2.85, -2.9]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.22}
          color="#fff8ef"
          outlineWidth={0.018}
          outlineColor="#3b215e"
        >
          Downtown Metro ↓
        </Text>
        <RoundedBox args={[0.25, 0.9, 6.2]} radius={0.05} position={[-1.3, 0.45, 0.1]}>
          <meshStandardMaterial color="#c9b6f5" />
        </RoundedBox>
        <RoundedBox args={[0.25, 0.9, 6.2]} radius={0.05} position={[1.3, 0.45, 0.1]}>
          <meshStandardMaterial color="#c9b6f5" />
        </RoundedBox>
        {Array.from({ length: 12 }, (_, i) => {
          const t = (i + 0.5) / 12;
          const stepY = -t * Math.abs(UNDERGROUND_Y);
          const stepZ = -3.0 + t * 6.0;
          return (
            <RoundedBox
              key={`dm-${i}`}
              args={[2.2, 0.36, 0.54]}
              radius={0.04}
              position={[0, stepY - 0.15, stepZ]}
            >
              <meshStandardMaterial
                color={i % 2 === 0 ? '#ffd86b' : '#a9dcff'}
                emissive={i % 2 === 0 ? '#ffd86b' : '#72b9ff'}
                emissiveIntensity={0.22}
              />
            </RoundedBox>
          );
        })}
      </group>

      {/* Downtown Branch Metro Tunnel & Metro Lounge */}
      <RoundedBox
        args={[13.4, 0.4, 4.0]}
        radius={0.08}
        position={[15.3, UNDERGROUND_Y - 0.2, 12.2]}
        receiveShadow
      >
        <meshStandardMaterial color="#332257" roughness={0.85} />
      </RoundedBox>
      <RoundedBox
        args={[7.4, 0.4, 6.0]}
        radius={0.08}
        position={[18.8, UNDERGROUND_Y - 0.2, 13.2]}
        receiveShadow
      >
        <meshStandardMaterial color="#3c2a63" roughness={0.85} />
      </RoundedBox>

      {/* Deep North Crystal Tunnel & Starry Subterranean Vault */}
      <RoundedBox
        args={[3.2, 0.4, 50.6]}
        radius={0.08}
        position={[-3.9, UNDERGROUND_Y - 0.2, -67.2]}
        receiveShadow
      >
        <meshStandardMaterial color="#332257" roughness={0.85} />
      </RoundedBox>
      <mesh position={[-3.9, UNDERGROUND_Y + 0.03, -67.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.24, 49]} />
        <meshStandardMaterial color="#a9dcff" emissive="#a9dcff" emissiveIntensity={0.45} />
      </mesh>
      <RoundedBox
        args={[13.0, 0.4, 8.2]}
        radius={0.08}
        position={[-4.0, UNDERGROUND_Y - 0.2, -95.5]}
        receiveShadow
      >
        <meshStandardMaterial color="#3c2a63" roughness={0.85} />
      </RoundedBox>
      <mesh position={[-4.0, UNDERGROUND_Y + 0.02, -95.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.6, 20]} />
        <meshStandardMaterial color="#ffb8d9" roughness={0.85} />
      </mesh>

      {/* Underground Glowing Crystal Clusters & Pillars */}
      {CRYSTALS.map((c, idx) => (
        <group key={`cry-${idx}`} position={c.pos} scale={c.scale ?? 1}>
          <mesh position={[0, 1.0, 0]}>
            <octahedronGeometry args={[0.58, 0]} />
            <meshStandardMaterial
              color={c.color}
              emissive={c.color}
              emissiveIntensity={0.85}
            />
          </mesh>
          <mesh position={[0.38, 0.55, 0.25]} rotation={[0.2, 0.3, -0.25]}>
            <octahedronGeometry args={[0.34, 0]} />
            <meshStandardMaterial
              color={c.color}
              emissive={c.color}
              emissiveIntensity={0.65}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
