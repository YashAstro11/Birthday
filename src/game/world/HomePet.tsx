'use client';

import { Billboard, RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { localPlayerTransform } from '@/game/controls/inputState';
import { HomePetConfig } from '@/types/multiplayer';

export function HomePet({
  pet,
  position = [-1.3, 0, 1.8],
}: {
  pet: HomePetConfig;
  position?: [number, number, number];
}) {
  const bodyRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const rootRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    if (!bodyRef.current || !rootRef.current) return;
    const t = clock.getElapsedTime();

    const hopSpeed = pet.type === 'bunny' ? 4.4 : 3.2;
    const hopAmp = pet.type === 'bunny' ? 0.14 : 0.05;
    bodyRef.current.position.y = Math.abs(Math.sin(t * hopSpeed)) * hopAmp;

    if (tailRef.current) {
      tailRef.current.rotation.z = Math.sin(t * 9) * 0.42;
    }

    // Gently turn toward local player if nearby inside Our Home
    const worldPos = new THREE.Vector3();
    rootRef.current.getWorldPosition(worldPos);
    const dx = localPlayerTransform.position.x - worldPos.x;
    const dz = localPlayerTransform.position.z - worldPos.z;
    if (Math.hypot(dx, dz) < 5.0) {
      const targetRot = Math.atan2(dx, dz);
      let diff = targetRot - rootRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rootRef.current.rotation.y += diff * Math.min(1, delta * 5);
    }
  });

  if (pet.type === 'none') return null;

  const bodyColor =
    pet.type === 'puppy'
      ? '#f3c58f'
      : pet.type === 'kitty'
        ? '#ffd9eb'
        : '#fff5f9';
  const earColor =
    pet.type === 'puppy'
      ? '#b37a4c'
      : pet.type === 'kitty'
        ? '#b89eff'
        : '#ffb3d6';

  return (
    <group ref={rootRef} position={position} rotation={[0, 0.7, 0]}>
      {/* Soft shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.32, 14]} />
        <meshBasicMaterial color="#402c66" transparent opacity={0.22} />
      </mesh>

      <group ref={bodyRef}>
        {/* Torso */}
        <RoundedBox args={[0.38, 0.3, 0.5]} radius={0.12} position={[0, 0.28, 0]} castShadow>
          <meshStandardMaterial color={bodyColor} roughness={0.75} />
        </RoundedBox>

        {/* Pastel Collar */}
        <mesh position={[0, 0.34, 0.2]}>
          <torusGeometry args={[0.14, 0.03, 8, 14]} />
          <meshStandardMaterial color="#ff6fa5" emissive="#ff6fa5" emissiveIntensity={0.3} />
        </mesh>

        {/* Paws */}
        {[
          [-0.12, 0.08, 0.16],
          [0.12, 0.08, 0.16],
          [-0.12, 0.08, -0.16],
          [0.12, 0.08, -0.16],
        ].map(([px, py, pz], idx) => (
          <mesh key={idx} position={[px, py, pz]} castShadow>
            <cylinderGeometry args={[0.055, 0.055, 0.16, 8]} />
            <meshStandardMaterial color="#fff8ef" roughness={0.7} />
          </mesh>
        ))}

        {/* Head */}
        <group position={[0, 0.48, 0.24]}>
          <RoundedBox args={[0.34, 0.3, 0.3]} radius={0.12} castShadow>
            <meshStandardMaterial color={bodyColor} roughness={0.7} />
          </RoundedBox>

          {/* Nose */}
          <mesh position={[0, -0.02, 0.16]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshBasicMaterial color="#ff7aa8" />
          </mesh>

          {/* Eyes */}
          <mesh position={[-0.08, 0.04, 0.15]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshBasicMaterial color="#2a2139" />
          </mesh>
          <mesh position={[0.08, 0.04, 0.15]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshBasicMaterial color="#2a2139" />
          </mesh>

          {/* Ears by Species */}
          {pet.type === 'puppy' && (
            <>
              <RoundedBox args={[0.08, 0.18, 0.12]} radius={0.03} position={[-0.18, 0.04, 0]} rotation={[0, 0, 0.25]}>
                <meshStandardMaterial color={earColor} />
              </RoundedBox>
              <RoundedBox args={[0.08, 0.18, 0.12]} radius={0.03} position={[0.18, 0.04, 0]} rotation={[0, 0, -0.25]}>
                <meshStandardMaterial color={earColor} />
              </RoundedBox>
            </>
          )}
          {pet.type === 'kitty' && (
            <>
              <mesh position={[-0.11, 0.18, 0]} rotation={[0, 0, 0.18]}>
                <coneGeometry args={[0.065, 0.15, 4]} />
                <meshStandardMaterial color={earColor} />
              </mesh>
              <mesh position={[0.11, 0.18, 0]} rotation={[0, 0, -0.18]}>
                <coneGeometry args={[0.065, 0.15, 4]} />
                <meshStandardMaterial color={earColor} />
              </mesh>
            </>
          )}
          {pet.type === 'bunny' && (
            <>
              <RoundedBox args={[0.075, 0.28, 0.075]} radius={0.03} position={[-0.08, 0.26, 0]} rotation={[0.12, 0, 0.1]}>
                <meshStandardMaterial color={earColor} />
              </RoundedBox>
              <RoundedBox args={[0.075, 0.28, 0.075]} radius={0.03} position={[0.08, 0.26, 0]} rotation={[0.12, 0, -0.1]}>
                <meshStandardMaterial color={earColor} />
              </RoundedBox>
            </>
          )}
        </group>

        {/* Wagging Tail */}
        <mesh
          ref={tailRef}
          position={[0, 0.36, -0.27]}
          rotation={[pet.type === 'bunny' ? 0 : -0.65, 0, 0]}
        >
          {pet.type === 'bunny' ? (
            <sphereGeometry args={[0.08, 8, 8]} />
          ) : (
            <cylinderGeometry args={[0.03, 0.045, 0.24, 6]} />
          )}
          <meshStandardMaterial color={earColor} />
        </mesh>
      </group>

      {/* Cute Pet Nameplate */}
      <Billboard position={[0, 1.04, 0]} follow>
        <Text
          fontSize={0.14}
          color="#fff8ef"
          outlineWidth={0.015}
          outlineColor="#3b215e"
        >
          {`${pet.name} ♥`}
        </Text>
      </Billboard>
    </group>
  );
}
