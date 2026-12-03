'use client';

import { RoundedBox, Text } from '@react-three/drei';
import { useGameStore } from '@/store/gameStore';

interface WalkInBuildingProps {
  id: string;
  label: string;
  center: [number, number, number];
  size: [number, number]; // [widthX, depthZ]
  doorSide: 'east' | 'west';
  wallColor: string;
  roofColor: string;
  trimColor?: string;
  interiorDividerOffset?: [number, number];
}

/**
 * Enterable low-poly building with open doorway, cozy interior furniture,
 * and automatic roof hide when the local player steps inside.
 */
export function WalkInBuilding({
  id,
  label,
  center,
  size,
  doorSide,
  wallColor,
  roofColor,
  trimColor = '#ffd86b',
  interiorDividerOffset,
}: WalkInBuildingProps) {
  const insideBuildingId = useGameStore((s) => s.insideBuildingId);
  const isInside = insideBuildingId === id;

  const [w, d] = size;
  const wallH = 2.6;
  const wallT = 0.28;
  const halfW = w / 2;
  const halfD = d / 2;
  const doorGap = 2.1;
  const jambDepth = (d - doorGap) / 2;

  return (
    <group position={center}>
      {/* Cozy Interior Floor Rug */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w - 0.5, d - 0.5]} />
        <meshStandardMaterial color="#f5e6ff" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.1, 16]} />
        <meshStandardMaterial color={roofColor} roughness={0.85} />
      </mesh>

      {/* Solid Back Wall (opposite doorway) */}
      <RoundedBox
        args={[wallT, wallH, d]}
        radius={0.05}
        position={[doorSide === 'east' ? -halfW : halfW, wallH / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={wallColor} roughness={0.82} />
      </RoundedBox>

      {/* North & South Side Walls */}
      <RoundedBox
        args={[w, wallH, wallT]}
        radius={0.05}
        position={[0, wallH / 2, -halfD]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={wallColor} roughness={0.82} />
      </RoundedBox>
      <RoundedBox
        args={[w, wallH, wallT]}
        radius={0.05}
        position={[0, wallH / 2, halfD]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={wallColor} roughness={0.82} />
      </RoundedBox>

      {/* Glowing Windows on Side Walls */}
      <mesh position={[0, 1.4, -halfD - 0.16]}>
        <boxGeometry args={[1.1, 0.75, 0.06]} />
        <meshStandardMaterial color={trimColor} emissive={trimColor} emissiveIntensity={0.65} />
      </mesh>
      <mesh position={[0, 1.4, halfD + 0.16]}>
        <boxGeometry args={[1.1, 0.75, 0.06]} />
        <meshStandardMaterial color={trimColor} emissive={trimColor} emissiveIntensity={0.65} />
      </mesh>

      {/* Front Wall Jambs + Door Header */}
      <RoundedBox
        args={[wallT, wallH, jambDepth]}
        radius={0.05}
        position={[
          doorSide === 'east' ? halfW : -halfW,
          wallH / 2,
          -(doorGap / 2 + jambDepth / 2),
        ]}
        castShadow
      >
        <meshStandardMaterial color={wallColor} roughness={0.82} />
      </RoundedBox>
      <RoundedBox
        args={[wallT, wallH, jambDepth]}
        radius={0.05}
        position={[
          doorSide === 'east' ? halfW : -halfW,
          wallH / 2,
          doorGap / 2 + jambDepth / 2,
        ]}
        castShadow
      >
        <meshStandardMaterial color={wallColor} roughness={0.82} />
      </RoundedBox>
      <RoundedBox
        args={[wallT + 0.08, 0.55, doorGap + 0.3]}
        radius={0.05}
        position={[doorSide === 'east' ? halfW : -halfW, wallH - 0.25, 0]}
      >
        <meshStandardMaterial color={roofColor} roughness={0.75} />
      </RoundedBox>

      {/* Interior Hiding Partition / Counter / Bookshelf */}
      {interiorDividerOffset && (
        <group position={[interiorDividerOffset[0], 0, interiorDividerOffset[1]]}>
          <RoundedBox args={[0.85, 1.5, 1.65]} radius={0.08} position={[0, 0.75, 0]} castShadow>
            <meshStandardMaterial color="#b98b70" roughness={0.85} />
          </RoundedBox>
          <mesh position={[0, 1.65, 0]}>
            <octahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial color={trimColor} emissive={trimColor} emissiveIntensity={0.8} />
          </mesh>
        </group>
      )}

      {/* Roof (automatically hidden when player steps inside so interior is crystal clear!) */}
      {!isInside && (
        <group position={[0, wallH, 0]}>
          <mesh position={[0, 0.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[Math.max(w, d) * 0.78, 2.0, 4]} />
            <meshStandardMaterial color={roofColor} roughness={0.75} />
          </mesh>
          <Text
            position={[doorSide === 'east' ? halfW + 0.15 : -halfW - 0.15, 0.35, 0]}
            rotation={[0, doorSide === 'east' ? Math.PI / 2 : -Math.PI / 2, 0]}
            fontSize={0.22}
            color="#fff8ef"
            outlineWidth={0.018}
            outlineColor="#3b215e"
          >
            {label}
          </Text>
        </group>
      )}
    </group>
  );
}
