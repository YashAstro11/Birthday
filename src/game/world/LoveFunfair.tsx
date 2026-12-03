'use client';

import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { FUNFAIR_SPOTS, HEART_COLLECTIBLES, RIDES_CONFIG } from '@/config/world';
import { useGameStore } from '@/store/gameStore';
import { WalkInBuilding } from './WalkInBuilding';
import { HidingBush } from './WorldProps';

const BALLOONS: Array<{ pos: [number, number, number]; color: string }> = [
  { pos: [-14, 3.4, -109], color: '#ffb8d9' },
  { pos: [-13.4, 3.8, -109.5], color: '#ffd86b' },
  { pos: [14, 3.5, -109], color: '#a9dcff' },
  { pos: [13.4, 3.9, -109.4], color: '#d8c7ff' },
  { pos: [-14, 3.6, -135], color: '#ff8fb1' },
  { pos: [14, 3.6, -135], color: '#ffd86b' },
];

export function LoveFunfair({
  onOpenGift,
  onOpenPhotoSpot,
}: {
  onOpenGift: () => void;
  onOpenPhotoSpot: () => void;
}) {
  const collectedHearts = useGameStore((s) => s.room?.world?.collectedHearts);
  const giftOpened = useGameStore((s) => s.room?.world?.giftOpened);
  const dancedTogether = useGameStore((s) => s.room?.world?.dancedTogether);

  const ferrisWheelRef = useRef<THREE.Group>(null);
  const gondolaRefs = useRef<Array<THREE.Mesh | null>>([]);
  const carouselRef = useRef<THREE.Group>(null);
  const heartsRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const syncSec = Date.now() / 1000;
    const wheelAngle = syncSec * RIDES_CONFIG.ferris.speed;
    if (ferrisWheelRef.current) {
      ferrisWheelRef.current.rotation.z = wheelAngle;
    }
    gondolaRefs.current.forEach((g) => {
      if (g) g.rotation.z = -wheelAngle;
    });
    if (carouselRef.current) {
      carouselRef.current.rotation.y = syncSec * RIDES_CONFIG.carousel.speed;
    }
    if (heartsRef.current) {
      heartsRef.current.children.forEach((child, idx) => {
        child.rotation.y = t * 1.5 + idx;
        child.position.y = Math.sin(t * 2.4 + idx) * 0.16;
      });
    }
  });

  return (
    <group>
      {/* Love Funfair Platform */}
      <RoundedBox args={[36, 1.0, 38]} radius={0.2} position={[0, -0.5, -122]} receiveShadow>
        <meshStandardMaterial color="#f9d8ec" roughness={0.82} />
      </RoundedBox>
      <mesh position={[0, -2.5, -122]}>
        <cylinderGeometry args={[17, 10, 3.2, 8]} />
        <meshStandardMaterial color="#9b7ede" roughness={0.9} />
      </mesh>

      {/* Dance Stage (Center) */}
      <group position={[FUNFAIR_SPOTS.danceStage.x, 0.08, FUNFAIR_SPOTS.danceStage.z]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[3.9, 4.2, 0.18, 24]} />
          <meshStandardMaterial
            color={dancedTogether ? '#ffd86b' : '#ff9ec9'}
            emissive={dancedTogether ? '#ffd86b' : '#ff6fa5'}
            emissiveIntensity={dancedTogether ? 0.55 : 0.25}
          />
        </mesh>
        <Text
          position={[0, 2.5, 0]}
          fontSize={0.24}
          color="#fff8ef"
          outlineWidth={0.02}
          outlineColor="#4b295e"
        >
          {dancedTogether ? '✓ Danced Together!' : 'Dance Stage (Press 2 Together)'}
        </Text>
      </group>

      {/* Ferris Wheel (Left) */}
      <group position={[-11.5, 0, -122]}>
        {/* Support Legs */}
        <mesh position={[-1.4, 3.5, 0]} rotation={[0, 0, -0.22]} castShadow>
          <cylinderGeometry args={[0.16, 0.22, 7.6, 8]} />
          <meshStandardMaterial color="#fff8ef" />
        </mesh>
        <mesh position={[1.4, 3.5, 0]} rotation={[0, 0, 0.22]} castShadow>
          <cylinderGeometry args={[0.16, 0.22, 7.6, 8]} />
          <meshStandardMaterial color="#fff8ef" />
        </mesh>
        {/* Rotating Wheel */}
        <group ref={ferrisWheelRef} position={[0, 6.8, 0]}>
          <mesh>
            <torusGeometry args={[4.4, 0.16, 8, 28]} />
            <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.35} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const angle = (i / 6) * Math.PI * 2;
            const gx = Math.cos(angle) * 4.4;
            const gy = Math.sin(angle) * 4.4;
            return (
              <group key={i}>
                <mesh position={[gx / 2, gy / 2, 0]} rotation={[0, 0, angle + Math.PI / 2]}>
                  <cylinderGeometry args={[0.05, 0.05, 4.4, 6]} />
                  <meshStandardMaterial color="#fff8ef" />
                </mesh>
                <RoundedBox
                  ref={(el) => {
                    gondolaRefs.current[i] = el;
                  }}
                  args={[0.9, 0.8, 0.8]}
                  radius={0.12}
                  position={[gx, gy, 0]}
                >
                  <meshStandardMaterial
                    color={i % 2 === 0 ? '#ffb8d9' : '#a9dcff'}
                    emissive={i % 2 === 0 ? '#ff8fb1' : '#7ac2ff'}
                    emissiveIntensity={0.2}
                  />
                </RoundedBox>
              </group>
            );
          })}
        </group>
        <Text
          position={[0, 1.4, 2.8]}
          fontSize={0.22}
          color="#fff8ef"
          outlineWidth={0.02}
          outlineColor="#4b295e"
        >
          Ride Ferris Wheel (E)
        </Text>
      </group>

      {/* Carousel (Right) */}
      <group position={[11.5, 0, -120]}>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[3.2, 3.4, 0.4, 16]} />
          <meshStandardMaterial color="#d8c7ff" />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <cylinderGeometry args={[0.32, 0.38, 4.0, 10]} />
          <meshStandardMaterial color="#ffd86b" />
        </mesh>
        <group ref={carouselRef}>
          <mesh position={[0, 4.4, 0]}>
            <coneGeometry args={[3.5, 1.8, 12]} />
            <meshStandardMaterial color="#ffb8d9" />
          </mesh>
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2;
            const px = Math.cos(a) * 2.2;
            const pz = Math.sin(a) * 2.2;
            return (
              <group key={i} position={[px, 2.0, pz]}>
                <mesh>
                  <cylinderGeometry args={[0.07, 0.07, 3.4, 6]} />
                  <meshStandardMaterial color="#ffd86b" />
                </mesh>
                <RoundedBox args={[0.7, 0.55, 0.9]} radius={0.15} position={[0, -0.4, 0]}>
                  <meshStandardMaterial color={i % 2 === 0 ? '#fff8ef' : '#a9dcff'} />
                </RoundedBox>
              </group>
            );
          })}
        </group>
        <Text
          position={[0, 1.4, 3.6]}
          fontSize={0.22}
          color="#fff8ef"
          outlineWidth={0.02}
          outlineColor="#4b295e"
        >
          Ride Carousel (E)
        </Text>
      </group>

      {/* Interactive Gift Box */}
      <group
        position={[FUNFAIR_SPOTS.giftBox.x, 0, FUNFAIR_SPOTS.giftBox.z]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenGift();
        }}
      >
        <RoundedBox args={[1.6, 1.3, 1.6]} radius={0.1} position={[0, 0.65, 0]} castShadow>
          <meshStandardMaterial
            color="#ff8fb1"
            emissive="#ff6fa5"
            emissiveIntensity={giftOpened ? 0.15 : 0.45}
          />
        </RoundedBox>
        <RoundedBox args={[1.76, 0.35, 1.76]} radius={0.08} position={[0, 1.38, 0]}>
          <meshStandardMaterial color="#ffd86b" />
        </RoundedBox>
        <Text
          position={[0, 2.2, 0]}
          fontSize={0.22}
          color="#fff8ef"
          outlineWidth={0.02}
          outlineColor="#4b295e"
        >
          {giftOpened ? '✓ Gift Opened' : 'Birthday Gift (E)'}
        </Text>
      </group>

      {/* Photo Spot Arch */}
      <group
        position={[FUNFAIR_SPOTS.photoSpot.x, 0, FUNFAIR_SPOTS.photoSpot.z]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPhotoSpot();
        }}
      >
        <mesh position={[-1.4, 1.5, 0]}>
          <cylinderGeometry args={[0.14, 0.16, 3.0, 8]} />
          <meshStandardMaterial color="#a9dcff" />
        </mesh>
        <mesh position={[1.4, 1.5, 0]}>
          <cylinderGeometry args={[0.14, 0.16, 3.0, 8]} />
          <meshStandardMaterial color="#a9dcff" />
        </mesh>
        <RoundedBox args={[3.2, 0.35, 0.3]} radius={0.08} position={[0, 3.0, 0]}>
          <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.4} />
        </RoundedBox>
        <Text
          position={[0, 3.55, 0]}
          fontSize={0.22}
          color="#fff8ef"
          outlineWidth={0.02}
          outlineColor="#4b295e"
        >
          Photo Spot (E)
        </Text>
      </group>

      {/* Colorful Balloons */}
      {BALLOONS.map((b, i) => (
        <group key={i} position={b.pos}>
          <mesh>
            <sphereGeometry args={[0.55, 12, 12]} />
            <meshStandardMaterial color={b.color} emissive={b.color} emissiveIntensity={0.2} />
          </mesh>
          <mesh position={[0, -1.6, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 2.8, 4]} />
            <meshBasicMaterial color="#fff8ef" />
          </mesh>
        </group>
      ))}

      {/* 5 Collectible Hearts */}
      <group ref={heartsRef}>
        {HEART_COLLECTIBLES.map((heart) => {
          if (collectedHearts?.[heart.id]) return null;
          return (
            <group key={heart.id} position={[heart.position.x, 0, heart.position.z]}>
              <mesh position={[0, heart.position.y, 0]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[0.56, 0.56, 0.36]} />
                <meshStandardMaterial
                  color="#ff6fa5"
                  emissive="#ff4f93"
                  emissiveIntensity={0.9}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Bridge to Birthday Kingdom */}
      <RoundedBox args={[6.4, 0.35, 13]} radius={0.1} position={[0, -0.15, -146.5]} receiveShadow>
        <meshStandardMaterial color="#ffe4f2" roughness={0.7} />
      </RoundedBox>

      {/* Walk-In Carnival Tents */}
      <WalkInBuilding
        id="funfair-candy"
        label="Candy Tent"
        center={[-5.8, 0, -110.5]}
        size={[5.0, 4.6]}
        doorSide="east"
        wallColor="#ffe6f2"
        roofColor="#ff8fb1"
      />
      <WalkInBuilding
        id="funfair-starlight"
        label="Starlight Tent"
        center={[5.8, 0, -110.5]}
        size={[5.0, 4.6]}
        doorSide="west"
        wallColor="#efe8ff"
        roofColor="#9b7ede"
        trimColor="#a9dcff"
      />

      {/* Funfair Hiding Bushes */}
      <HidingBush position={[-14.5, 0, -116]} color="#f5b8d9" />
      <HidingBush position={[14.5, 0, -114]} color="#b4e7c8" />
      <HidingBush position={[-14.2, 0, -135]} color="#d8c7ff" />
      <HidingBush position={[14.2, 0, -135]} color="#f5b8d9" />
    </group>
  );
}
