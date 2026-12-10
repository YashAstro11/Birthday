'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { liveScooterTransform } from '@/game/controls/inputState';
import { PlayerRole } from '@/types/game';
import { ScooterSyncData } from '@/types/multiplayer';

interface PastelScooterProps {
  scooter?: ScooterSyncData | null;
  localRole: PlayerRole;
  hidden?: boolean;
}

export function PastelScooter({
  scooter,
  localRole,
  hidden = false,
}: PastelScooterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const frontWheelRef = useRef<THREE.Mesh>(null);
  const rearWheelRef = useRef<THREE.Mesh>(null);
  const floatHeartRef = useRef<THREE.Mesh>(null);
  const prevPosRef = useRef(new THREE.Vector3(-13.5, 0, 7.5));

  const initPos = scooter?.position ?? { x: -13.5, y: 0, z: 7.5 };
  const initRot = scooter?.rotation ?? 0.4;

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    if (hidden) return;

    const dt = Math.min(delta, 0.1);
    const isLocalDriver = scooter?.driver === localRole;

    if (isLocalDriver) {
      rootRef.current.position.set(
        liveScooterTransform.position.x,
        liveScooterTransform.position.y,
        liveScooterTransform.position.z
      );
      rootRef.current.rotation.y = liveScooterTransform.rotation;
    } else if (scooter) {
      const targetPos = scooter.position;
      const lerpAlpha = 1 - Math.exp(-12 * dt);
      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        targetPos.x,
        lerpAlpha
      );
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetPos.y,
        lerpAlpha
      );
      rootRef.current.position.z = THREE.MathUtils.lerp(
        rootRef.current.position.z,
        targetPos.z,
        lerpAlpha
      );

      let diff = scooter.rotation - rootRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rootRef.current.rotation.y += diff * lerpAlpha;

      liveScooterTransform.position.x = rootRef.current.position.x;
      liveScooterTransform.position.y = rootRef.current.position.y;
      liveScooterTransform.position.z = rootRef.current.position.z;
      liveScooterTransform.rotation = rootRef.current.rotation.y;
    }

    const distMoved = rootRef.current.position.distanceTo(prevPosRef.current);
    prevPosRef.current.copy(rootRef.current.position);
    const spin = distMoved * 2.8;
    if (frontWheelRef.current) frontWheelRef.current.rotation.x += spin;
    if (rearWheelRef.current) rearWheelRef.current.rotation.x += spin;

    if (floatHeartRef.current) {
      const t = state.clock.elapsedTime;
      floatHeartRef.current.position.y = 1.65 + Math.sin(t * 2.6) * 0.08;
      floatHeartRef.current.rotation.y = t * 1.4;
    }
  });

  if (hidden) return null;

  const isEmpty =
    (!scooter || (scooter.driver === 'none' && scooter.passenger === 'none'));

  return (
    <group
      ref={rootRef}
      position={[initPos.x, initPos.y, initPos.z]}
      rotation={[0, initRot, 0]}
    >
      {/* Rear Wheel (local -Z) */}
      <mesh
        ref={rearWheelRef}
        position={[0, 0.28, -0.72]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.28, 0.28, 0.2, 16]} />
        <meshStandardMaterial color="#372d47" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.28, -0.72]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.16, 0.16, 0.22, 12]} />
        <meshStandardMaterial color="#fff1dc" roughness={0.5} />
      </mesh>

      {/* Front Wheel (local +Z) */}
      <mesh
        ref={frontWheelRef}
        position={[0, 0.28, 0.72]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.28, 0.28, 0.2, 16]} />
        <meshStandardMaterial color="#372d47" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.28, 0.72]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.16, 0.16, 0.22, 12]} />
        <meshStandardMaterial color="#fff1dc" roughness={0.5} />
      </mesh>

      {/* Floorboard & Chassis */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.48, 0.12, 1.05]} />
        <meshStandardMaterial color="#ffeef6" roughness={0.55} />
      </mesh>

      {/* Rear Rounded Vespa Body */}
      <mesh position={[0, 0.56, -0.42]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.44, 0.86]} />
        <meshStandardMaterial color="#ffb3d9" roughness={0.4} metalness={0.12} />
      </mesh>

      {/* Two-Seater Cream Cushion (Driver front +Z, Passenger rear -Z) */}
      <mesh position={[0, 0.82, -0.14]} castShadow>
        <boxGeometry args={[0.42, 0.14, 0.94]} />
        <meshStandardMaterial color="#fff0d8" roughness={0.65} />
      </mesh>
      {/* Cute backrest pad */}
      <mesh position={[0, 0.98, -0.64]} castShadow>
        <boxGeometry args={[0.36, 0.2, 0.1]} />
        <meshStandardMaterial color="#fff0d8" roughness={0.65} />
      </mesh>

      {/* Front Shield & Neck */}
      <mesh position={[0, 0.68, 0.54]} rotation={[-0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.48, 0.76, 0.16]} />
        <meshStandardMaterial color="#ffb3d9" roughness={0.4} metalness={0.12} />
      </mesh>

      {/* Front Basket / Charm */}
      <mesh position={[0, 0.64, 0.68]} castShadow>
        <boxGeometry args={[0.32, 0.22, 0.18]} />
        <meshStandardMaterial color="#d8c8ff" roughness={0.7} />
      </mesh>

      {/* Handlebars */}
      <mesh position={[0, 1.12, 0.46]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.68, 10]} />
        <meshStandardMaterial color="#e8eefc" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* Cute Pastel Grips */}
      <mesh position={[-0.31, 1.12, 0.46]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 0.14, 10]} />
        <meshStandardMaterial color="#a68cff" roughness={0.5} />
      </mesh>
      <mesh position={[0.31, 1.12, 0.46]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 0.14, 10]} />
        <meshStandardMaterial color="#a68cff" roughness={0.5} />
      </mesh>

      {/* Front Glowing Headlight */}
      <mesh position={[0, 1.04, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.12, 14]} />
        <meshStandardMaterial
          color="#fff4b8"
          emissive="#ffe27a"
          emissiveIntensity={1.2}
        />
      </mesh>

      {/* Clear Windshield */}
      <mesh position={[0, 1.32, 0.5]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[0.42, 0.34, 0.03]} />
        <meshStandardMaterial
          color="#d9f3ff"
          transparent
          opacity={0.48}
          roughness={0.15}
        />
      </mesh>

      {/* Rear Taillight + License Heart Plate */}
      <mesh position={[0, 0.64, -0.87]}>
        <boxGeometry args={[0.18, 0.1, 0.05]} />
        <meshStandardMaterial
          color="#ff6b9d"
          emissive="#ff477e"
          emissiveIntensity={1.1}
        />
      </mesh>

      {/* Floating Heart Marker when parked & empty so players spot it easily */}
      {isEmpty && (
        <mesh ref={floatHeartRef} position={[0, 1.65, 0]}>
          <octahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial
            color="#ffd1e8"
            emissive="#ff85b3"
            emissiveIntensity={1.2}
          />
        </mesh>
      )}
    </group>
  );
}
