'use client';

import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { STARRY_BRIDGE_COMPLETE_MESSAGE, STAR_COLLECTIBLES } from '@/config/world';
import { useGameStore } from '@/store/gameStore';

export function StarryBridge() {
  const collectedStars = useGameStore((s) => s.room?.world?.collectedStars);
  const allStars = Boolean(
    collectedStars?.['star-1'] &&
      collectedStars?.['star-2'] &&
      collectedStars?.['star-3']
  );

  const starsRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (starsRef.current) {
      starsRef.current.children.forEach((child, idx) => {
        child.rotation.y = t * 1.4 + idx;
        child.position.y = Math.sin(t * 2.2 + idx * 1.2) * 0.18;
      });
    }
  });

  return (
    <group>
      {/* Main Starry Bridge Walkway */}
      <RoundedBox args={[6.2, 0.35, 52]} radius={0.1} position={[0, 0.32, -78.5]} receiveShadow>
        <meshStandardMaterial
          color="#3f317a"
          emissive="#5843a8"
          emissiveIntensity={0.35}
          roughness={0.5}
        />
      </RoundedBox>

      {/* Glowing Bridge Side Rails */}
      {[-3.0, 3.0].map((x) => (
        <mesh key={x} position={[x, 0.65, -78.5]}>
          <boxGeometry args={[0.14, 0.14, 51.5]} />
          <meshStandardMaterial
            color="#ffd86b"
            emissive="#ffd86b"
            emissiveIntensity={0.65}
          />
        </mesh>
      ))}

      {/* Side Floating Star Island 1 (Left) */}
      <RoundedBox args={[5.5, 0.32, 3.8]} radius={0.08} position={[-4.5, 0.32, -64]}>
        <meshStandardMaterial color="#4e3d94" emissive="#634eb8" emissiveIntensity={0.3} />
      </RoundedBox>
      <mesh position={[-7, 0.15, -64]} receiveShadow>
        <cylinderGeometry args={[3.6, 3.1, 0.7, 16]} />
        <meshStandardMaterial color="#5946a6" roughness={0.75} />
      </mesh>

      {/* Side Floating Star Island 2 (Right) */}
      <RoundedBox args={[5.5, 0.32, 3.8]} radius={0.08} position={[4.5, 0.32, -78]}>
        <meshStandardMaterial color="#4e3d94" emissive="#634eb8" emissiveIntensity={0.3} />
      </RoundedBox>
      <mesh position={[7, 0.15, -78]} receiveShadow>
        <cylinderGeometry args={[3.6, 3.1, 0.7, 16]} />
        <meshStandardMaterial color="#5946a6" roughness={0.75} />
      </mesh>

      {/* Decorative Distant Floating Sky Islands */}
      <group position={[-18, 2.5, -70]}>
        <mesh>
          <cylinderGeometry args={[4, 2.5, 1.5, 10]} />
          <meshStandardMaterial color="#3c2f75" />
        </mesh>
      </group>
      <group position={[19, 3.5, -88]}>
        <mesh>
          <cylinderGeometry args={[4.5, 2.5, 1.8, 10]} />
          <meshStandardMaterial color="#483688" />
        </mesh>
      </group>

      {/* Glowing Crescent Moon in Night Sky */}
      <group position={[16, 17, -96]}>
        <mesh>
          <sphereGeometry args={[3.4, 20, 20]} />
          <meshBasicMaterial color="#fff3c4" />
        </mesh>
        <mesh position={[1.3, 0.6, 0.8]}>
          <sphereGeometry args={[3.1, 20, 20]} />
          <meshBasicMaterial color="#151238" />
        </mesh>
      </group>

      {/* 3 Collectible Stars */}
      <group ref={starsRef}>
        {STAR_COLLECTIBLES.map((star) => {
          const collected = Boolean(collectedStars?.[star.id]);
          if (collected) return null;
          return (
            <group key={star.id} position={[star.position.x, 0, star.position.z]}>
              <mesh position={[0, star.position.y, 0]}>
                <octahedronGeometry args={[0.52, 0]} />
                <meshStandardMaterial
                  color="#ffd86b"
                  emissive="#ffcf40"
                  emissiveIntensity={1.1}
                />
              </mesh>
              <mesh position={[0, star.position.y, 0]} rotation={[Math.PI / 4, 0, Math.PI / 4]}>
                <octahedronGeometry args={[0.52, 0]} />
                <meshStandardMaterial
                  color="#fff3b0"
                  emissive="#ffd86b"
                  emissiveIntensity={0.8}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Starry Bridge Exit Gate */}
      <group position={[0, 0.5, -100.5]}>
        <mesh position={[-3.1, 2.0, 0]}>
          <cylinderGeometry args={[0.25, 0.3, 4.0, 8]} />
          <meshStandardMaterial color="#d8c7ff" />
        </mesh>
        <mesh position={[3.1, 2.0, 0]}>
          <cylinderGeometry args={[0.25, 0.3, 4.0, 8]} />
          <meshStandardMaterial color="#d8c7ff" />
        </mesh>
        <RoundedBox args={[6.8, 0.55, 0.45]} radius={0.1} position={[0, 4.0, 0]}>
          <meshStandardMaterial
            color={allStars ? '#ffd86b' : '#9b7ede'}
            emissive={allStars ? '#ffd86b' : '#6e5bd2'}
            emissiveIntensity={0.6}
          />
        </RoundedBox>

        {!allStars ? (
          <mesh position={[0, 1.8, 0]}>
            <planeGeometry args={[5.8, 3.4]} />
            <meshBasicMaterial
              color="#9b7ede"
              transparent
              opacity={0.38}
              side={THREE.DoubleSide}
            />
          </mesh>
        ) : (
          <Text
            position={[0, 4.75, 0]}
            fontSize={0.28}
            color="#fff8ef"
            outlineWidth={0.02}
            outlineColor="#2b1e4d"
          >
            {STARRY_BRIDGE_COMPLETE_MESSAGE}
          </Text>
        )}

        <Text
          position={[0, 3.2, 0.25]}
          fontSize={0.22}
          color="#fff8ef"
          outlineWidth={0.015}
          outlineColor="#26194a"
        >
          {allStars ? 'Love Funfair Unlocked →' : 'Collect 3 Stars to Unlock'}
        </Text>
      </group>
    </group>
  );
}
