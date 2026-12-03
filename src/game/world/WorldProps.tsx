'use client';

import { RoundedBox } from '@react-three/drei';
import { BenchConfig } from '@/config/world';

/**
 * Reusable cozy two-seat wooden bench with pastel cushion.
 */
export function CozyBench({ bench }: { bench: BenchConfig }) {
  return (
    <group
      position={[bench.position.x, bench.position.y, bench.position.z]}
      rotation={[0, bench.rotationY, 0]}
    >
      {/* Left & Right Wooden Legs */}
      {[-0.85, 0.85].map((lx) => (
        <mesh key={lx} position={[lx, 0.22, 0]} castShadow>
          <boxGeometry args={[0.14, 0.44, 0.62]} />
          <meshStandardMaterial color="#8f6b56" roughness={0.9} />
        </mesh>
      ))}
      {/* Seat Frame & Soft Pastel Cushion */}
      <RoundedBox args={[2.1, 0.14, 0.72]} radius={0.05} position={[0, 0.46, 0]} castShadow>
        <meshStandardMaterial color="#b98b70" roughness={0.85} />
      </RoundedBox>
      <RoundedBox args={[1.95, 0.1, 0.58]} radius={0.04} position={[0, 0.54, 0.02]}>
        <meshStandardMaterial color="#ffd6eb" roughness={0.75} />
      </RoundedBox>
      {/* Backrest Posts & Slats */}
      {[-0.85, 0.85].map((bx) => (
        <mesh key={`bp-${bx}`} position={[bx, 0.78, -0.28]} castShadow>
          <boxGeometry args={[0.1, 0.65, 0.1]} />
          <meshStandardMaterial color="#8f6b56" roughness={0.9} />
        </mesh>
      ))}
      <RoundedBox args={[2.0, 0.36, 0.1]} radius={0.04} position={[0, 0.92, -0.28]} castShadow>
        <meshStandardMaterial color="#b98b70" roughness={0.85} />
      </RoundedBox>
    </group>
  );
}

/**
 * Reusable lightweight pathway lantern (emissive bulb, zero heavy shadow lights).
 */
export function PathwayLantern({
  position,
  glowColor = '#ffd86b',
}: {
  position: [number, number, number];
  glowColor?: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 1.5, 6]} />
        <meshStandardMaterial color="#584378" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.58, 0]}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={glowColor}
          emissiveIntensity={1.15}
        />
      </mesh>
      <mesh position={[0, 1.78, 0]}>
        <coneGeometry args={[0.24, 0.18, 6]} />
        <meshStandardMaterial color="#584378" roughness={0.8} />
      </mesh>
    </group>
  );
}

/**
 * Cozy tall pastel hedge/bush cluster that doubles as a Hide & Seek cover spot.
 */
export function HidingBush({
  position,
  color = '#9ed9b5',
}: {
  position: [number, number, number];
  color?: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.95, 0]} castShadow>
        <dodecahedronGeometry args={[1.15, 0]} />
        <meshStandardMaterial color={color} roughness={0.88} />
      </mesh>
      <mesh position={[-0.75, 0.7, 0.35]} castShadow>
        <dodecahedronGeometry args={[0.82, 0]} />
        <meshStandardMaterial color={color} roughness={0.88} />
      </mesh>
      <mesh position={[0.75, 0.72, -0.3]} castShadow>
        <dodecahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial color="#b9e6cb" roughness={0.88} />
      </mesh>
    </group>
  );
}
