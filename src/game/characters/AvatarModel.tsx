'use client';

import { Billboard, RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { localPlayerTransform } from '@/game/controls/inputState';
import { useGameStore } from '@/store/gameStore';
import { AnimationState, PlayerRole } from '@/types/game';
import { AvatarOutfitStyle, AvatarStyleConfig, ChatBubbleData } from '@/types/multiplayer';

interface AvatarModelProps {
  role: PlayerRole;
  name: string;
  animation: AnimationState;
  connected?: boolean;
  showLabel?: boolean;
  chatBubble?: ChatBubbleData | null;
  avatarStyle?: AvatarStyleConfig | null;
  hasUmbrella?: boolean;
}

const OUTFIT_PALETTES: Record<
  AvatarOutfitStyle,
  {
    yash: { primary: string; secondary: string; accent: string };
    mukku: { primary: string; secondary: string; accent: string };
  }
> = {
  classic: {
    yash: { primary: '#8fb8ff', secondary: '#9b7ede', accent: '#ffd86b' },
    mukku: { primary: '#ffb3d6', secondary: '#d8c7ff', accent: '#ff8fb1' },
  },
  'cozy-hoodie': {
    yash: { primary: '#9de8d4', secondary: '#5e6b9c', accent: '#ffd86b' },
    mukku: { primary: '#ffc9e3', secondary: '#b497ff', accent: '#fff4b8' },
  },
  'party-tux': {
    yash: { primary: '#2d355b', secondary: '#1c213d', accent: '#ffd86b' },
    mukku: { primary: '#392859', secondary: '#ff8fb1', accent: '#ffd86b' },
  },
  'princess-gown': {
    yash: { primary: '#a696ff', secondary: '#7058c4', accent: '#ffd86b' },
    mukku: { primary: '#ff9ec7', secondary: '#f4c7ff', accent: '#ffd86b' },
  },
  'sunset-casual': {
    yash: { primary: '#ffaf87', secondary: '#6b9cff', accent: '#ffe68c' },
    mukku: { primary: '#ffd1a9', secondary: '#ff85b3', accent: '#fff3b8' },
  },
};

export function AvatarModel({
  role,
  name,
  animation,
  connected = true,
  showLabel = true,
  chatBubble = null,
  avatarStyle = null,
  hasUmbrella = false,
}: AvatarModelProps) {
  const [expiredChatTs, setExpiredChatTs] = useState<number | null>(null);
  const chatTs = chatBubble?.timestamp ?? null;

  useEffect(() => {
    if (!chatBubble || chatTs === null) return;
    const msLeft = Math.max(0, chatTs + 6500 - Date.now());
    const timer = window.setTimeout(() => setExpiredChatTs(chatTs), msLeft);
    return () => window.clearTimeout(timer);
  }, [chatBubble, chatTs]);

  const activeChatText =
    chatBubble && chatTs !== null && expiredChatTs !== chatTs
      ? chatBubble.text
      : null;
  const bodyGroupRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const auraGroupRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);

  const isYash = role === 'yash';

  const outfitKey = avatarStyle?.outfit ?? 'classic';
  const palette = OUTFIT_PALETTES[outfitKey]?.[role] ?? OUTFIT_PALETTES.classic[role];
  const outfitPrimary = palette.primary;
  const outfitSecondary = palette.secondary;
  const accentColor = palette.accent;
  const headwear =
    avatarStyle?.headwear ?? (role === 'mukku' ? 'birthday-crown' : 'none');
  const glasses = avatarStyle?.glasses ?? 'none';
  const aura = avatarStyle?.aura ?? 'none';
  const skinColor = '#ffe4d2';
  const hairColor = isYash ? '#342c4a' : '#3d2c42';
  const shoeColor = '#fff8ef';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const body = bodyGroupRef.current;
    const head = headGroupRef.current;
    const lArm = leftArmRef.current;
    const rArm = rightArmRef.current;
    const lLeg = leftLegRef.current;
    const rLeg = rightLegRef.current;
    if (!body || !head || !lArm || !rArm || !lLeg || !rLeg) return;

    if (auraGroupRef.current) {
      auraGroupRef.current.rotation.y = t * 1.3;
    }
    if (leftWingRef.current && rightWingRef.current) {
      const flap = Math.sin(t * 5.2) * 0.22;
      leftWingRef.current.rotation.y = -0.35 + flap;
      rightWingRef.current.rotation.y = 0.35 - flap;
    }

    // Reset base transforms smoothly
    let bodyY = 0;
    let bodyTiltX = 0;
    let bodyRotY = 0;
    let headTiltZ = 0;
    let headTiltX = 0;
    let lArmX = 0;
    let lArmZ = 0.14;
    let rArmX = 0;
    let rArmZ = -0.14;
    let lLegX = 0;
    let rLegX = 0;

    switch (animation) {
      case 'walk': {
        const s = Math.sin(t * 8);
        bodyY = Math.abs(Math.cos(t * 8)) * 0.06;
        bodyTiltX = 0.05;
        lLegX = s * 0.55;
        rLegX = -s * 0.55;
        lArmX = -s * 0.45;
        rArmX = s * 0.45;
        break;
      }
      case 'run': {
        const s = Math.sin(t * 13);
        bodyY = Math.abs(Math.cos(t * 13)) * 0.1;
        bodyTiltX = 0.16;
        lLegX = s * 0.88;
        rLegX = -s * 0.88;
        lArmX = -s * 0.8;
        rArmX = s * 0.8;
        break;
      }
      case 'jump': {
        bodyY = 0.08;
        lArmZ = 0.75;
        rArmZ = -0.75;
        lArmX = -0.35;
        rArmX = -0.35;
        lLegX = 0.35;
        rLegX = -0.25;
        break;
      }
      case 'wave': {
        bodyY = Math.sin(t * 3) * 0.03;
        headTiltZ = 0.12;
        rArmZ = -2.45 + Math.sin(t * 10) * 0.35;
        rArmX = -0.25;
        lArmZ = 0.2;
        break;
      }
      case 'dance': {
        bodyY = Math.abs(Math.sin(t * 7)) * 0.14;
        bodyRotY = Math.sin(t * 3.5) * 0.45;
        headTiltZ = Math.sin(t * 7) * 0.16;
        lArmZ = 1.4 + Math.sin(t * 7) * 0.5;
        rArmZ = -1.4 + Math.sin(t * 7) * 0.5;
        lLegX = Math.sin(t * 7) * 0.32;
        rLegX = -Math.sin(t * 7) * 0.32;
        break;
      }
      case 'hug': {
        bodyTiltX = 0.12;
        bodyY = Math.sin(t * 4) * 0.03;
        lArmX = -1.25;
        rArmX = -1.25;
        lArmZ = -0.35;
        rArmZ = 0.35;
        headTiltZ = isYash ? -0.1 : 0.1;
        break;
      }
      case 'celebrate': {
        bodyY = Math.abs(Math.sin(t * 9)) * 0.22;
        lArmZ = 2.4 + Math.sin(t * 12) * 0.25;
        rArmZ = -2.4 - Math.sin(t * 12) * 0.25;
        headTiltX = -0.12;
        lLegX = Math.sin(t * 9) * 0.25;
        rLegX = -Math.sin(t * 9) * 0.25;
        break;
      }
      case 'sit': {
        bodyY = -0.26 + Math.sin(t * 1.8) * 0.015;
        bodyTiltX = -0.04;
        headTiltZ = Math.sin(t * 1.1) * 0.04;
        lLegX = -1.35;
        rLegX = -1.35;
        lArmX = -0.55;
        rArmX = -0.55;
        lArmZ = 0.12;
        rArmZ = -0.12;
        break;
      }
      case 'idle':
      default: {
        bodyY = Math.sin(t * 2.2) * 0.03;
        headTiltZ = Math.sin(t * 1.1) * 0.04;
        lArmZ = 0.15 + Math.sin(t * 2.2) * 0.04;
        rArmZ = -0.15 - Math.sin(t * 2.2) * 0.04;
        break;
      }
    }

    // Gentle head turn toward partner when standing or sitting close together
    let headTurnY = 0;
    if (showLabel && (animation === 'idle' || animation === 'wave' || animation === 'sit')) {
      const store = useGameStore.getState();
      const partnerRole: PlayerRole = role === 'yash' ? 'mukku' : 'yash';
      const partner = store.room?.players?.[partnerRole];
      if (partner?.connected && partner.position) {
        const isLocal = store.localRole === role;
        const selfPos = isLocal
          ? localPlayerTransform.position
          : store.room?.players?.[role]?.position;
        const selfRot = isLocal
          ? localPlayerTransform.rotation
          : store.room?.players?.[role]?.rotation ?? 0;

        if (selfPos) {
          const dx = partner.position.x - selfPos.x;
          const dz = partner.position.z - selfPos.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.25 && dist < 6.0) {
            const worldAngle = Math.atan2(dx, dz);
            let relAngle = worldAngle - selfRot;
            while (relAngle > Math.PI) relAngle -= Math.PI * 2;
            while (relAngle < -Math.PI) relAngle += Math.PI * 2;
            headTurnY = THREE.MathUtils.clamp(relAngle, -0.65, 0.65);
          }
        }
      }
    }

    const lerpRate = 0.22;
    body.position.y = THREE.MathUtils.lerp(body.position.y, bodyY, lerpRate);
    body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, bodyTiltX, lerpRate);
    body.rotation.y = THREE.MathUtils.lerp(body.rotation.y, bodyRotY, lerpRate);
    head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, headTurnY, 0.12);
    head.rotation.z = THREE.MathUtils.lerp(head.rotation.z, headTiltZ, lerpRate);
    head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, headTiltX, lerpRate);
    lArm.rotation.x = THREE.MathUtils.lerp(lArm.rotation.x, lArmX, lerpRate);
    lArm.rotation.z = THREE.MathUtils.lerp(lArm.rotation.z, lArmZ, lerpRate);
    rArm.rotation.x = THREE.MathUtils.lerp(rArm.rotation.x, rArmX, lerpRate);
    rArm.rotation.z = THREE.MathUtils.lerp(rArm.rotation.z, rArmZ, lerpRate);
    lLeg.rotation.x = THREE.MathUtils.lerp(lLeg.rotation.x, lLegX, lerpRate);
    rLeg.rotation.x = THREE.MathUtils.lerp(rLeg.rotation.x, rLegX, lerpRate);
  });

  return (
    <group>
      {/* Ground soft shadow disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.45, 20]} />
        <meshBasicMaterial color="#402c66" transparent opacity={0.22} />
      </mesh>

      <group ref={bodyGroupRef}>
        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.16, 0.45, 0]}>
          <RoundedBox args={[0.19, 0.42, 0.2]} radius={0.06} position={[0, -0.2, 0]} castShadow>
            <meshStandardMaterial color={outfitSecondary} roughness={0.7} />
          </RoundedBox>
          <RoundedBox args={[0.22, 0.14, 0.28]} radius={0.05} position={[0, -0.39, 0.04]} castShadow>
            <meshStandardMaterial color={shoeColor} roughness={0.6} />
          </RoundedBox>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.16, 0.45, 0]}>
          <RoundedBox args={[0.19, 0.42, 0.2]} radius={0.06} position={[0, -0.2, 0]} castShadow>
            <meshStandardMaterial color={outfitSecondary} roughness={0.7} />
          </RoundedBox>
          <RoundedBox args={[0.22, 0.14, 0.28]} radius={0.05} position={[0, -0.39, 0.04]} castShadow>
            <meshStandardMaterial color={shoeColor} roughness={0.6} />
          </RoundedBox>
        </group>

        {/* Torso */}
        <RoundedBox args={[0.58, 0.62, 0.36]} radius={0.12} position={[0, 0.76, 0]} castShadow>
          <meshStandardMaterial color={outfitPrimary} roughness={0.65} />
        </RoundedBox>

        {/* Cozy scarf / skirt flare / collar / princess dress */}
        {outfitKey === 'princess-gown' || (!isYash && outfitKey !== 'party-tux') ? (
          <mesh
            position={[0, outfitKey === 'princess-gown' ? 0.46 : 0.55, 0]}
            castShadow
          >
            <cylinderGeometry
              args={[
                0.28,
                outfitKey === 'princess-gown' ? 0.52 : 0.4,
                outfitKey === 'princess-gown' ? 0.38 : 0.26,
                14,
              ]}
            />
            <meshStandardMaterial color={outfitSecondary} roughness={0.65} />
          </mesh>
        ) : (
          <RoundedBox args={[0.62, 0.13, 0.4]} radius={0.05} position={[0, 1.03, 0.02]} castShadow>
            <meshStandardMaterial color={outfitSecondary} roughness={0.6} />
          </RoundedBox>
        )}

        {/* Party Tux Bowtie */}
        {outfitKey === 'party-tux' && (
          <mesh position={[0, 0.99, 0.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.09, 0.22, 6]} />
            <meshStandardMaterial color="#ff6b9d" roughness={0.5} />
          </mesh>
        )}

        {/* Fairy/Angel Wings Aura */}
        {aura === 'wings' && (
          <group position={[0, 0.88, -0.2]}>
            <mesh ref={leftWingRef} position={[-0.36, 0.04, -0.06]} rotation={[0.15, -0.35, 0.2]}>
              <boxGeometry args={[0.58, 0.42, 0.04]} />
              <meshStandardMaterial
                color="#fff3ff"
                emissive="#ffb8d9"
                emissiveIntensity={0.65}
                transparent
                opacity={0.78}
              />
            </mesh>
            <mesh ref={rightWingRef} position={[0.36, 0.04, -0.06]} rotation={[0.15, 0.35, -0.2]}>
              <boxGeometry args={[0.58, 0.42, 0.04]} />
              <meshStandardMaterial
                color="#fff3ff"
                emissive="#ffb8d9"
                emissiveIntensity={0.65}
                transparent
                opacity={0.78}
              />
            </mesh>
          </group>
        )}

        {/* Orbiting Sparkles or Hearts Aura */}
        {(aura === 'sparkles' || aura === 'hearts') && (
          <group ref={auraGroupRef} position={[0, 0.9, 0]}>
            {[0, 1, 2].map((idx) => {
              const ang = (idx / 3) * Math.PI * 2;
              const col = aura === 'sparkles' ? '#ffd86b' : '#ff6fa5';
              return (
                <mesh
                  key={idx}
                  position={[Math.cos(ang) * 0.62, (idx - 1) * 0.16, Math.sin(ang) * 0.62]}
                >
                  <octahedronGeometry args={[0.075, 0]} />
                  <meshStandardMaterial
                    color={col}
                    emissive={col}
                    emissiveIntensity={1.2}
                  />
                </mesh>
              );
            })}
          </group>
        )}

        {/* Chest star / heart badge */}
        <mesh position={[0.12, 0.84, 0.19]}>
          <octahedronGeometry args={[0.065, 0]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.45}
          />
        </mesh>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.38, 0.96, 0]}>
          <RoundedBox args={[0.17, 0.44, 0.17]} radius={0.07} position={[0, -0.18, 0]} castShadow>
            <meshStandardMaterial color={outfitPrimary} roughness={0.65} />
          </RoundedBox>
          <mesh position={[0, -0.4, 0]}>
            <sphereGeometry args={[0.085, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.6} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.38, 0.96, 0]}>
          <RoundedBox args={[0.17, 0.44, 0.17]} radius={0.07} position={[0, -0.18, 0]} castShadow>
            <meshStandardMaterial color={outfitPrimary} roughness={0.65} />
          </RoundedBox>
          <mesh position={[0, -0.4, 0]}>
            <sphereGeometry args={[0.085, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.6} />
          </mesh>
        </group>

        {/* Cute Pastel Rain Umbrella */}
        {hasUmbrella && (
          <group position={[0.28, 1.44, 0.04]} rotation={[0.04, 0, -0.06]}>
            <mesh position={[0.1, -0.2, 0]} castShadow>
              <cylinderGeometry args={[0.02, 0.02, 1.25, 8]} />
              <meshStandardMaterial color="#fff8ef" roughness={0.4} />
            </mesh>
            <mesh position={[-0.08, 0.44, 0]} castShadow>
              <coneGeometry args={[0.88, 0.32, 10]} />
              <meshStandardMaterial
                color={isYash ? '#8fb8ff' : '#ffb8d9'}
                roughness={0.5}
              />
            </mesh>
            <mesh position={[-0.08, 0.62, 0]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.4} />
            </mesh>
          </group>
        )}

        {/* Head */}
        <group ref={headGroupRef} position={[0, 1.38, 0]}>
          <RoundedBox args={[0.56, 0.52, 0.5]} radius={0.2} castShadow>
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </RoundedBox>

          {/* Hair cap */}
          <RoundedBox args={[0.6, 0.28, 0.54]} radius={0.14} position={[0, 0.18, -0.02]} castShadow>
            <meshStandardMaterial color={hairColor} roughness={0.7} />
          </RoundedBox>

          {isYash ? (
            /* Cute adventurous hair tuft */
            <mesh position={[0.08, 0.34, 0.1]} rotation={[0.3, 0, -0.3]} castShadow>
              <coneGeometry args={[0.1, 0.2, 6]} />
              <meshStandardMaterial color={hairColor} roughness={0.7} />
            </mesh>
          ) : (
            /* Mukku's hair side strands & glowing pastel bow */
            <>
              <RoundedBox args={[0.12, 0.38, 0.2]} radius={0.05} position={[-0.28, 0.0, -0.05]}>
                <meshStandardMaterial color={hairColor} roughness={0.7} />
              </RoundedBox>
              <RoundedBox args={[0.12, 0.38, 0.2]} radius={0.05} position={[0.28, 0.0, -0.05]}>
                <meshStandardMaterial color={hairColor} roughness={0.7} />
              </RoundedBox>
              <mesh position={[0.2, 0.31, 0.08]} rotation={[0, 0, -0.25]}>
                <octahedronGeometry args={[0.09, 0]} />
                <meshStandardMaterial
                  color="#ff8fb1"
                  emissive="#ff8fb1"
                  emissiveIntensity={0.4}
                />
              </mesh>
            </>
          )}

          {/* Eyes */}
          <mesh position={[-0.12, 0.02, 0.25]}>
            <sphereGeometry args={[0.042, 8, 8]} />
            <meshBasicMaterial color="#2a2139" />
          </mesh>
          <mesh position={[0.12, 0.02, 0.25]}>
            <sphereGeometry args={[0.042, 8, 8]} />
            <meshBasicMaterial color="#2a2139" />
          </mesh>
          {/* Eye sparkle */}
          <mesh position={[-0.105, 0.035, 0.285]}>
            <sphereGeometry args={[0.015, 6, 6]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.135, 0.035, 0.285]}>
            <sphereGeometry args={[0.015, 6, 6]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          {/* Soft rosy cheeks */}
          <mesh position={[-0.18, -0.06, 0.235]} rotation={[0, 0, 0]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshBasicMaterial color="#ff9bb8" transparent opacity={0.65} />
          </mesh>
          <mesh position={[0.18, -0.06, 0.235]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshBasicMaterial color="#ff9bb8" transparent opacity={0.65} />
          </mesh>

          {/* Glasses Accessory */}
          {glasses === 'cool-shades' && (
            <group position={[0, 0.02, 0.27]}>
              <RoundedBox args={[0.19, 0.11, 0.03]} radius={0.02} position={[-0.12, 0, 0]}>
                <meshStandardMaterial color="#18122b" metalness={0.5} roughness={0.2} />
              </RoundedBox>
              <RoundedBox args={[0.19, 0.11, 0.03]} radius={0.02} position={[0.12, 0, 0]}>
                <meshStandardMaterial color="#18122b" metalness={0.5} roughness={0.2} />
              </RoundedBox>
              <mesh position={[0, 0.02, 0]}>
                <boxGeometry args={[0.08, 0.02, 0.02]} />
                <meshStandardMaterial color="#ffd86b" />
              </mesh>
            </group>
          )}
          {glasses === 'heart-glasses' && (
            <group position={[0, 0.02, 0.27]}>
              <mesh position={[-0.12, 0, 0]}>
                <torusGeometry args={[0.075, 0.018, 8, 16]} />
                <meshStandardMaterial color="#ff5c9e" emissive="#ff5c9e" emissiveIntensity={0.4} />
              </mesh>
              <mesh position={[0.12, 0, 0]}>
                <torusGeometry args={[0.075, 0.018, 8, 16]} />
                <meshStandardMaterial color="#ff5c9e" emissive="#ff5c9e" emissiveIntensity={0.4} />
              </mesh>
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[0.08, 0.02, 0.02]} />
                <meshStandardMaterial color="#ffd86b" />
              </mesh>
            </group>
          )}

          {/* Headwear Accessories */}
          {headwear === 'birthday-crown' && (
            <group position={[0, 0.37, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.17, 0.14, 0.14, 8]} />
                <meshStandardMaterial
                  color="#ffd86b"
                  emissive="#ffbf33"
                  emissiveIntensity={0.45}
                  metalness={0.4}
                  roughness={0.3}
                />
              </mesh>
              <mesh position={[0, 0.1, 0.12]}>
                <octahedronGeometry args={[0.045, 0]} />
                <meshStandardMaterial color="#ff6fa5" emissive="#ff6fa5" emissiveIntensity={0.8} />
              </mesh>
            </group>
          )}
          {headwear === 'flower-clip' && (
            <group position={[-0.24, 0.24, 0.18]}>
              <mesh>
                <sphereGeometry args={[0.065, 8, 8]} />
                <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.4} />
              </mesh>
              <mesh position={[0.06, 0.04, 0]}>
                <sphereGeometry args={[0.045, 8, 8]} />
                <meshStandardMaterial color="#ff8fb1" />
              </mesh>
              <mesh position={[-0.06, 0.04, 0]}>
                <sphereGeometry args={[0.045, 8, 8]} />
                <meshStandardMaterial color="#ffb8d9" />
              </mesh>
            </group>
          )}
          {headwear === 'party-cap' && (
            <group position={[0, 0.44, 0]} rotation={[0, 0, -0.1]}>
              <mesh castShadow>
                <coneGeometry args={[0.16, 0.36, 10]} />
                <meshStandardMaterial color="#9b7ede" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.2, 0]}>
                <sphereGeometry args={[0.055, 8, 8]} />
                <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.6} />
              </mesh>
            </group>
          )}
          {headwear === 'cat-ears' && (
            <group position={[0, 0.35, 0]}>
              <mesh position={[-0.17, 0, 0.02]} rotation={[0, 0, 0.22]}>
                <coneGeometry args={[0.085, 0.2, 4]} />
                <meshStandardMaterial color="#ffb8d9" roughness={0.6} />
              </mesh>
              <mesh position={[0.17, 0, 0.02]} rotation={[0, 0, -0.22]}>
                <coneGeometry args={[0.085, 0.2, 4]} />
                <meshStandardMaterial color="#ffb8d9" roughness={0.6} />
              </mesh>
            </group>
          )}
        </group>
      </group>

      {/* Floating Speech Bubble */}
      {showLabel && activeChatText && (
        <Billboard position={[0, 2.66, 0]} follow>
          <RoundedBox args={[Math.min(3.4, Math.max(1.5, activeChatText.length * 0.11 + 0.6)), 0.56, 0.04]} radius={0.14} position={[0, 0, -0.02]}>
            <meshBasicMaterial color="#fff8ef" />
          </RoundedBox>
          <Text
            fontSize={0.15}
            maxWidth={3.1}
            color="#352052"
            anchorX="center"
            anchorY="middle"
            textAlign="center"
          >
            {activeChatText}
          </Text>
        </Billboard>
      )}

      {/* Floating Nametag */}
      {showLabel && (
        <Billboard position={[0, 2.08, 0]} follow>
          <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[1.15, 0.34]} />
            <meshBasicMaterial
              color={isYash ? '#2c365e' : '#5e2c4e'}
              transparent
              opacity={connected ? 0.72 : 0.45}
            />
          </mesh>
          <Text
            fontSize={0.18}
            color="#fff8ef"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.012}
            outlineColor="#201638"
          >
            {connected ? name : `${name} (away)`}
          </Text>
        </Billboard>
      )}
    </group>
  );
}
