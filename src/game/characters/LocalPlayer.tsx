'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { MEMORY_STONES } from '@/config/memories';
import {
  BEACH_SPOTS,
  BENCHES,
  CAKE_SPOT,
  DOWNTOWN_SPOTS,
  FOREST_SKY_SPOTS,
  FUNFAIR_SPOTS,
  HEART_COLLECTIBLES,
  HOME_SPOT,
  LANTERN_DOCK_SPOT,
  NEW_YEAR_ARCH_SPOT,
  RIDES_CONFIG,
  SCOOTER_DEFAULT_POS,
  SPAWN_POSITIONS,
  STAR_COLLECTIBLES,
  WELCOME_SIGN,
} from '@/config/world';
import { soundManager } from '@/game/audio/soundManager';
import {
  inputState,
  liveScooterTransform,
  localPlayerTransform,
  subscribeInputActions,
} from '@/game/controls/inputState';
import {
  getAreaForZ,
  getGroundHeight,
  getInsideBuildingId,
  resolveWorldMovement,
} from '@/game/world/WorldColliders';
import { useGameStore } from '@/store/gameStore';
import { AnimationState, AreaId, HeartId, PlayerPosition, PlayerRole, StarId } from '@/types/game';
import { AvatarModel } from './AvatarModel';

interface LocalPlayerProps {
  role: PlayerRole;
  syncTransform: (payload: {
    position: PlayerPosition;
    rotation: number;
    animation: AnimationState;
    area: AreaId;
  }) => void;
  onCollectStar: (starId: StarId) => Promise<boolean>;
  onCollectHeart: (heartId: HeartId) => Promise<boolean>;
  onInteractMemory: (memoryId: string) => void;
  onOpenGift: () => void;
  onOpenPhotoSpot: () => void;
  onDanceTogether: () => void;
  onStartCountdown: () => void;
  onHideAndSeekFound: () => void;
  syncScooterTransform: (position: PlayerPosition, rotation: number) => void;
  onBoardScooter: (seat: 'driver' | 'passenger') => Promise<'driver' | 'passenger' | null>;
  onLeaveScooter: () => Promise<void>;
}

const WALK_SPEED = 5.4;
const RUN_SPEED = 8.6;
const SCOOTER_SPEED = 13.4;
const SCOOTER_BOOST_SPEED = 16.0;
const GRAVITY = -22;
const JUMP_VELOCITY = 7.6;

export function LocalPlayer({
  role,
  syncTransform,
  onCollectStar,
  onCollectHeart,
  onInteractMemory,
  onOpenGift,
  onOpenPhotoSpot,
  onDanceTogether,
  onStartCountdown,
  onHideAndSeekFound,
  syncScooterTransform,
  onBoardScooter,
  onLeaveScooter,
}: LocalPlayerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const posRef = useRef<THREE.Vector3>(
    new THREE.Vector3(
      SPAWN_POSITIONS[role].x,
      SPAWN_POSITIONS[role].y,
      SPAWN_POSITIONS[role].z
    )
  );
  const velYRef = useRef(0);
  const groundedRef = useRef(true);
  const rotYRef = useRef(Math.PI);
  const stepSoundCooldownRef = useRef(0);
  const dustCooldownRef = useRef(0);
  const wasGroundedRef = useRef(true);
  const sittingBenchIdRef = useRef<string | null>(null);
  const ridingRideRef = useRef<'ferris' | 'carousel' | null>(null);
  const blockedToastCooldownRef = useRef(0);
  const cakeWaitToastCooldownRef = useRef(0);
  const interactActionRef = useRef<(() => void) | null>(null);
  const collectingIdsRef = useRef<Set<string>>(new Set());
  const danceTriggeredRef = useRef(false);
  const countdownTriggeredRef = useRef(false);
  const foundRoundRef = useRef<number>(0);
  const wasScooterDriverRef = useRef(false);
  const scooterActionCooldownRef = useRef(0);

  const [animState, setAnimState] = useState<AnimationState>('idle');
  const animRef = useRef<AnimationState>('idle');

  const setCurrentArea = useGameStore((s) => s.setCurrentArea);
  const setInteractPrompt = useGameStore((s) => s.setInteractPrompt);
  const showToast = useGameStore((s) => s.showToast);
  const addFloatingEffect = useGameStore((s) => s.addFloatingEffect);
  const localChatBubble = useGameStore(
    (s) => s.room?.interactions?.chat?.[role] ?? null
  );
  const localAvatarStyle = useGameStore(
    (s) => s.room?.players?.[role]?.style ?? null
  );
  const weather = useGameStore((s) => s.room?.atmosphere?.weather ?? 'clear');
  const isUnderground = useGameStore((s) => s.isUnderground);
  const insideBuildingId = useGameStore((s) => s.insideBuildingId);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  // Restore saved position if rejoining an active room
  useEffect(() => {
    const existing = useGameStore.getState().room?.players?.[role];
    if (existing?.position) {
      posRef.current.set(existing.position.x, existing.position.y, existing.position.z);
      rotYRef.current = existing.rotation ?? Math.PI;
      localPlayerTransform.position = { ...existing.position };
      localPlayerTransform.rotation = rotYRef.current;
      setCurrentArea(getAreaForZ(existing.position.z));
    } else {
      localPlayerTransform.position = { ...SPAWN_POSITIONS[role] };
    }
  }, [role, setCurrentArea]);

  // Listen for E / Mobile Interact button presses
  useEffect(() => {
    return subscribeInputActions({
      onInteract: () => {
        interactActionRef.current?.();
      },
    });
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const store = useGameStore.getState();
    const room = store.room;
    if (!room) return;

    const pos = posRef.current;
    const scooter = room.scooter ?? {
      position: SCOOTER_DEFAULT_POS,
      rotation: 0.4,
      driver: 'none' as const,
      passenger: 'none' as const,
    };
    const hs = room.hideAndSeek;
    const hsActive = hs?.phase === 'hiding' || hs?.phase === 'seeking';
    const isScooterDriver = Boolean(!hsActive && scooter?.driver === role);
    const isScooterPassenger = Boolean(!hsActive && scooter?.passenger === role);
    const onScooter = isScooterDriver || isScooterPassenger;

    if (
      hsActive &&
      (scooter?.driver === role || scooter?.passenger === role) &&
      performance.now() - scooterActionCooldownRef.current > 600
    ) {
      scooterActionCooldownRef.current = performance.now();
      void onLeaveScooter();
    }

    const teleportTarget = store.teleportTarget;
    if (teleportTarget) {
      sittingBenchIdRef.current = null;
      ridingRideRef.current = null;
      if (onScooter) {
        void onLeaveScooter();
      }
      pos.set(teleportTarget.x, teleportTarget.y, teleportTarget.z);
      velYRef.current = 0;
      groundedRef.current = true;
      store.setTeleportTarget(null);
    }

    const hugTarget = store.hugTargetPosition;

    let nextAnim: AnimationState = 'idle';

    const isSeekerBlindfolded = Boolean(hs?.phase === 'hiding' && role === hs.seeker);

    if (hugTarget) {
      sittingBenchIdRef.current = null;
      ridingRideRef.current = null;
      if (onScooter) {
        void onLeaveScooter();
      }
      // Glide smoothly into hugging position
      pos.x = THREE.MathUtils.lerp(pos.x, hugTarget.x, 0.14);
      pos.z = THREE.MathUtils.lerp(pos.z, hugTarget.z, 0.14);
      pos.y = THREE.MathUtils.lerp(pos.y, hugTarget.y, 0.2);
      const facePartner = role === 'yash' ? Math.PI / 2 : -Math.PI / 2;
      rotYRef.current = facePartner;
      nextAnim = 'hug';
    } else if (!store.activeModal && !isSeekerBlindfolded) {
      // Combine keyboard and mobile joystick input
      let moveX = (inputState.right ? 1 : 0) - (inputState.left ? 1 : 0);
      let moveZ = (inputState.backward ? 1 : 0) - (inputState.forward ? 1 : 0);

      if (
        Math.abs(inputState.joystickX) > 0.08 ||
        Math.abs(inputState.joystickY) > 0.08
      ) {
        moveX = inputState.joystickX;
        moveZ = -inputState.joystickY;
      }

      const mag = Math.hypot(moveX, moveZ);
      const isMoving = mag > 0.08;

      if (sittingBenchIdRef.current && (isMoving || inputState.jumpPressed)) {
        sittingBenchIdRef.current = null;
      }

      if (ridingRideRef.current && inputState.jumpPressed) {
        const exitPos =
          ridingRideRef.current === 'ferris'
            ? RIDES_CONFIG.ferris.exitPos
            : RIDES_CONFIG.carousel.exitPos;
        ridingRideRef.current = null;
        pos.set(exitPos.x, exitPos.y, exitPos.z);
      }

      const activeBench = sittingBenchIdRef.current
        ? BENCHES.find((b) => b.id === sittingBenchIdRef.current) ?? null
        : null;

      if (isScooterDriver && scooter) {
        if (!wasScooterDriverRef.current) {
          wasScooterDriverRef.current = true;
          liveScooterTransform.position = { ...scooter.position };
          liveScooterTransform.rotation = scooter.rotation;
        }

        if (
          inputState.jumpPressed &&
          performance.now() - scooterActionCooldownRef.current > 500
        ) {
          scooterActionCooldownRef.current = performance.now();
          wasScooterDriverRef.current = false;
          const exitX =
            liveScooterTransform.position.x +
            Math.cos(liveScooterTransform.rotation) * 1.15;
          const exitZ =
            liveScooterTransform.position.z -
            Math.sin(liveScooterTransform.rotation) * 1.15;
          pos.set(exitX, liveScooterTransform.position.y, exitZ);
          velYRef.current = 0;
          groundedRef.current = true;
          soundManager.play('click');
          void onLeaveScooter();
        } else {
          const isBoost = inputState.run || mag > 0.92;
          const driveSpeed = isBoost ? SCOOTER_BOOST_SPEED : SCOOTER_SPEED;
          let candX = liveScooterTransform.position.x;
          let candZ = liveScooterTransform.position.z;

          if (isMoving) {
            const nx = moveX / Math.max(1, mag);
            const nz = moveZ / Math.max(1, mag);
            const cos = Math.cos(inputState.cameraYaw);
            const sin = Math.sin(inputState.cameraYaw);
            const worldDirX = nx * cos + nz * sin;
            const worldDirZ = -nx * sin + nz * cos;

            candX += worldDirX * driveSpeed * dt;
            candZ += worldDirZ * driveSpeed * dt;

            const targetRot = Math.atan2(worldDirX, worldDirZ);
            let diff = targetRot - liveScooterTransform.rotation;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            liveScooterTransform.rotation += diff * Math.min(1, dt * 8.5);
            while (liveScooterTransform.rotation > Math.PI) {
              liveScooterTransform.rotation -= Math.PI * 2;
            }
            while (liveScooterTransform.rotation < -Math.PI) {
              liveScooterTransform.rotation += Math.PI * 2;
            }
          }

          const resolved = resolveWorldMovement(
            {
              x: liveScooterTransform.position.x,
              y: liveScooterTransform.position.y,
              z: liveScooterTransform.position.z,
            },
            candX,
            candZ,
            room.world
          );

          const candGround = getGroundHeight(
            resolved.x,
            resolved.z,
            liveScooterTransform.position.y
          );
          const entersBuilding = getInsideBuildingId(
            resolved.x,
            candGround ?? 0,
            resolved.z
          );

          if (
            candGround !== null &&
            candGround >= -0.15 &&
            candGround <= 1.2 &&
            entersBuilding === null
          ) {
            liveScooterTransform.position.x = resolved.x;
            liveScooterTransform.position.y = candGround;
            liveScooterTransform.position.z = resolved.z;
          }

          if (
            resolved.blockedReason &&
            performance.now() - blockedToastCooldownRef.current > 2800
          ) {
            blockedToastCooldownRef.current = performance.now();
            showToast(resolved.blockedReason, 'magic');
          }

          if (
            isMoving &&
            performance.now() - dustCooldownRef.current > (isBoost ? 160 : 260)
          ) {
            dustCooldownRef.current = performance.now();
            addFloatingEffect('dust', {
              x:
                liveScooterTransform.position.x -
                Math.sin(liveScooterTransform.rotation) * 0.9,
              y: liveScooterTransform.position.y + 0.14,
              z:
                liveScooterTransform.position.z -
                Math.cos(liveScooterTransform.rotation) * 0.9,
            });
          }

          pos.set(
            liveScooterTransform.position.x +
              Math.sin(liveScooterTransform.rotation) * 0.16,
            liveScooterTransform.position.y + 0.54,
            liveScooterTransform.position.z +
              Math.cos(liveScooterTransform.rotation) * 0.16
          );
          rotYRef.current = liveScooterTransform.rotation;
          velYRef.current = 0;
          groundedRef.current = true;
          nextAnim = 'sit';

          syncScooterTransform(
            liveScooterTransform.position,
            liveScooterTransform.rotation
          );
        }
      } else if (isScooterPassenger) {
        wasScooterDriverRef.current = false;
        if (
          inputState.jumpPressed &&
          performance.now() - scooterActionCooldownRef.current > 500
        ) {
          scooterActionCooldownRef.current = performance.now();
          const exitX =
            liveScooterTransform.position.x +
            Math.cos(liveScooterTransform.rotation) * 1.15;
          const exitZ =
            liveScooterTransform.position.z -
            Math.sin(liveScooterTransform.rotation) * 1.15;
          pos.set(exitX, liveScooterTransform.position.y, exitZ);
          velYRef.current = 0;
          groundedRef.current = true;
          soundManager.play('click');
          void onLeaveScooter();
        } else {
          pos.set(
            liveScooterTransform.position.x -
              Math.sin(liveScooterTransform.rotation) * 0.44,
            liveScooterTransform.position.y + 0.62,
            liveScooterTransform.position.z -
              Math.cos(liveScooterTransform.rotation) * 0.44
          );
          rotYRef.current = liveScooterTransform.rotation;
          velYRef.current = 0;
          groundedRef.current = true;
          nextAnim = 'sit';
        }
      } else if (ridingRideRef.current === 'ferris') {
        const syncSec = Date.now() / 1000;
        const gondolaIdx = role === 'yash' ? 0 : 1;
        const angle =
          syncSec * RIDES_CONFIG.ferris.speed + (gondolaIdx / 6) * Math.PI * 2;
        const gx = RIDES_CONFIG.ferris.cx + Math.cos(angle) * RIDES_CONFIG.ferris.radius;
        const gy =
          RIDES_CONFIG.ferris.cy + Math.sin(angle) * RIDES_CONFIG.ferris.radius - 0.35;
        pos.set(gx, gy, RIDES_CONFIG.ferris.cz);
        rotYRef.current = 0;
        velYRef.current = 0;
        groundedRef.current = true;
        nextAnim = 'sit';
      } else if (ridingRideRef.current === 'carousel') {
        const syncSec = Date.now() / 1000;
        const slotIdx = role === 'yash' ? 0 : 2;
        const baseA = (slotIdx / 4) * Math.PI * 2;
        const carouselRot = syncSec * RIDES_CONFIG.carousel.speed;
        const worldAngle = baseA - carouselRot;
        const cx =
          RIDES_CONFIG.carousel.cx + Math.cos(worldAngle) * RIDES_CONFIG.carousel.radius;
        const cz =
          RIDES_CONFIG.carousel.cz + Math.sin(worldAngle) * RIDES_CONFIG.carousel.radius;
        pos.set(cx, RIDES_CONFIG.carousel.seatY, cz);
        rotYRef.current = -worldAngle;
        velYRef.current = 0;
        groundedRef.current = true;
        nextAnim = 'sit';
      } else if (activeBench) {
        const seatOffset = role === 'yash' ? -0.52 : 0.52;
        const seatX =
          activeBench.position.x + Math.cos(activeBench.rotationY) * seatOffset;
        const seatZ =
          activeBench.position.z - Math.sin(activeBench.rotationY) * seatOffset;
        pos.x = THREE.MathUtils.lerp(pos.x, seatX, 0.24);
        pos.z = THREE.MathUtils.lerp(pos.z, seatZ, 0.24);
        pos.y = THREE.MathUtils.lerp(pos.y, activeBench.seatY, 0.28);
        rotYRef.current = activeBench.rotationY;
        velYRef.current = 0;
        groundedRef.current = true;
        nextAnim = 'sit';
      // Normal walking fallback resets driver flag
      } else {
        wasScooterDriverRef.current = false;
        const isRunning = inputState.run || mag > 0.92;
        const speed = isRunning ? RUN_SPEED : WALK_SPEED;

        let candidateX = pos.x;
        let candidateZ = pos.z;

        if (isMoving) {
          const nx = moveX / Math.max(1, mag);
          const nz = moveZ / Math.max(1, mag);
          // Rotate movement relative to camera yaw (yaw=0 looks along -Z)
          const cos = Math.cos(inputState.cameraYaw);
          const sin = Math.sin(inputState.cameraYaw);
          const worldDirX = nx * cos + nz * sin;
          const worldDirZ = -nx * sin + nz * cos;

          candidateX += worldDirX * speed * dt;
          candidateZ += worldDirZ * speed * dt;

          const targetRot = Math.atan2(worldDirX, worldDirZ);
          let diff = targetRot - rotYRef.current;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          rotYRef.current += diff * Math.min(1, dt * 12);
          while (rotYRef.current > Math.PI) rotYRef.current -= Math.PI * 2;
          while (rotYRef.current < -Math.PI) rotYRef.current += Math.PI * 2;

          if (
            groundedRef.current &&
            performance.now() - stepSoundCooldownRef.current > (isRunning ? 260 : 380)
          ) {
            stepSoundCooldownRef.current = performance.now();
            soundManager.play('footstep');
          }

          if (
            groundedRef.current &&
            performance.now() - dustCooldownRef.current > (isRunning ? 280 : 480)
          ) {
            dustCooldownRef.current = performance.now();
            addFloatingEffect('dust', { x: pos.x, y: pos.y + 0.05, z: pos.z });
          }
        }

        const resolved = resolveWorldMovement(
          { x: pos.x, y: pos.y, z: pos.z },
          candidateX,
          candidateZ,
          room.world
        );

        pos.x = resolved.x;
        pos.z = resolved.z;

        if (resolved.blockedReason && performance.now() - blockedToastCooldownRef.current > 2800) {
          blockedToastCooldownRef.current = performance.now();
          showToast(resolved.blockedReason, 'magic');
        }

        // Vertical jump & gravity
        if (inputState.jumpPressed && groundedRef.current) {
          velYRef.current = JUMP_VELOCITY;
          groundedRef.current = false;
        }
        velYRef.current += GRAVITY * dt;
        pos.y += velYRef.current * dt;

        if (pos.y <= resolved.groundY) {
          pos.y = resolved.groundY;
          velYRef.current = 0;
          groundedRef.current = true;
          if (!wasGroundedRef.current) {
            addFloatingEffect('dust', { x: pos.x, y: pos.y + 0.08, z: pos.z });
          }
        } else {
          groundedRef.current = false;
        }
        wasGroundedRef.current = groundedRef.current;

        const activeEmote =
          store.localEmote && store.localEmote.until > Date.now()
            ? store.localEmote.animation
            : null;

        if (!groundedRef.current) {
          nextAnim = 'jump';
        } else if (isMoving) {
          nextAnim = isRunning ? 'run' : 'walk';
        } else if (activeEmote) {
          nextAnim = activeEmote;
        } else {
          nextAnim = 'idle';
        }
      }
    }

    if (animRef.current !== nextAnim) {
      animRef.current = nextAnim;
      setAnimState(nextAnim);
    }

    if (groupRef.current) {
      groupRef.current.position.copy(pos);
      groupRef.current.rotation.y = rotYRef.current;
    }

    localPlayerTransform.position = { x: pos.x, y: pos.y, z: pos.z };
    localPlayerTransform.rotation = rotYRef.current;

    const area = getAreaForZ(pos.z);
    if (area !== store.currentArea) {
      setCurrentArea(area);
    }

    const undergroundNow = pos.y < -1.6;
    if (undergroundNow !== store.isUnderground) {
      store.setIsUnderground(undergroundNow);
    }

    const insideId = getInsideBuildingId(pos.x, pos.y, pos.z);
    if (insideId !== store.insideBuildingId) {
      store.setInsideBuildingId(insideId);
    }

    // Collectibles proximity check (Stars — surface only)
    if (!undergroundNow) {
      for (const star of STAR_COLLECTIBLES) {
        if (room.world.collectedStars?.[star.id] || collectingIdsRef.current.has(star.id)) {
          continue;
        }
        const d = Math.hypot(pos.x - star.position.x, pos.z - star.position.z);
        if (d < 1.85) {
          collectingIdsRef.current.add(star.id);
          onCollectStar(star.id).then((newly) => {
            if (newly) {
              soundManager.play('collect');
              addFloatingEffect('star', star.position);
              showToast(`Collected ${star.label}!`, 'magic');
            }
            collectingIdsRef.current.delete(star.id);
          });
        }
      }
    }

    // Collectibles proximity check (Hearts — surface only)
    if (!undergroundNow) {
      for (const heart of HEART_COLLECTIBLES) {
        if (room.world.collectedHearts?.[heart.id] || collectingIdsRef.current.has(heart.id)) {
          continue;
        }
        const d = Math.hypot(pos.x - heart.position.x, pos.z - heart.position.z);
        if (d < 1.85) {
          collectingIdsRef.current.add(heart.id);
          onCollectHeart(heart.id).then((newly) => {
            if (newly) {
              soundManager.play('heart');
              addFloatingEffect('heart', heart.position);
              showToast(`Collected ${heart.label}!`, 'love');
            }
            collectingIdsRef.current.delete(heart.id);
          });
        }
      }
    }

    // Nearby interactive prompt check (surface only)
    let nearestPrompt: { id: string; label: string } | null = null;
    let nearestAction: (() => void) | null = null;
    let bestDist = 3.2;

    if (!undergroundNow && !isSeekerBlindfolded) {
      // Welcome sign
      const signDist = Math.hypot(
        pos.x - WELCOME_SIGN.position.x,
        pos.z - WELCOME_SIGN.position.z
      );
      if (signDist < bestDist) {
        bestDist = signDist;
        nearestPrompt = { id: 'welcome-sign', label: 'Read Welcome Sign' };
        nearestAction = () => {
          soundManager.play('click');
          showToast(WELCOME_SIGN.text, 'magic');
        };
      }

      // 2027 New Year Celebration Arch
      const nyArchDist = Math.hypot(
        pos.x - NEW_YEAR_ARCH_SPOT.x,
        pos.z - NEW_YEAR_ARCH_SPOT.z
      );
      if (nyArchDist < bestDist) {
        bestDist = nyArchDist;
        nearestPrompt = { id: 'new-year-2027', label: 'Open 2027 New Year Surprise 🎆' };
        nearestAction = () => {
          soundManager.play('collect');
          store.setActiveModal({ type: 'newYear' });
        };
      }

      // Memory Stones
      for (const mem of MEMORY_STONES) {
        const d = Math.hypot(pos.x - mem.position.x, pos.z - mem.position.z);
        if (d < bestDist) {
          bestDist = d;
          nearestPrompt = { id: mem.id, label: `Inspect ${mem.title}` };
          nearestAction = () => onInteractMemory(mem.id);
        }
      }

      // Funfair Gift Box
      const giftDist = Math.hypot(
        pos.x - FUNFAIR_SPOTS.giftBox.x,
        pos.z - FUNFAIR_SPOTS.giftBox.z
      );
      if (giftDist < bestDist) {
        bestDist = giftDist;
        nearestPrompt = { id: 'gift-box', label: 'Open Birthday Gift Box' };
        nearestAction = onOpenGift;
      }

      // Funfair Photo Spot
      const photoDist = Math.hypot(
        pos.x - FUNFAIR_SPOTS.photoSpot.x,
        pos.z - FUNFAIR_SPOTS.photoSpot.z
      );
      if (photoDist < bestDist) {
        bestDist = photoDist;
        nearestPrompt = { id: 'photo-spot', label: 'Take Funfair Snapshot' };
        nearestAction = onOpenPhotoSpot;
      }

      // Open-Air Starlight Cinema & Photo Album
      const cinemaDist = Math.hypot(
        pos.x - FUNFAIR_SPOTS.cinemaSpot.x,
        pos.z - FUNFAIR_SPOTS.cinemaSpot.z
      );
      if (cinemaDist < Math.min(bestDist, 4.2)) {
        bestDist = cinemaDist;
        nearestPrompt = { id: 'starlight-cinema', label: 'Open Starlight Cinema & Album 🎬' };
        nearestAction = () => {
          soundManager.play('memory');
          store.setActiveModal({ type: 'cinema' });
        };
      }

      // Our Home Decorate Easel
      const homeDecorDist = Math.hypot(
        pos.x - HOME_SPOT.decorPanel.x,
        pos.z - HOME_SPOT.decorPanel.z
      );
      if (homeDecorDist < bestDist) {
        bestDist = homeDecorDist;
        nearestPrompt = { id: 'decorate-home', label: 'Decorate Our Home' };
        nearestAction = () => {
          soundManager.play('click');
          store.setActiveModal({ type: 'decorateHome' });
        };
      }

      // Sky Tower Rooftop Elevator (Downstairs <-> Rooftop y=7.5)
      const elevDownDist = Math.hypot(
        pos.x - DOWNTOWN_SPOTS.elevatorDown.x,
        pos.z - DOWNTOWN_SPOTS.elevatorDown.z
      );
      if (pos.y < 3 && elevDownDist < 2.2) {
        nearestPrompt = { id: 'elev-up', label: 'Ride Elevator to Rooftop' };
        nearestAction = () => {
          soundManager.play('collect');
          pos.set(
            DOWNTOWN_SPOTS.rooftopSpawn.x,
            DOWNTOWN_SPOTS.rooftopSpawn.y,
            DOWNTOWN_SPOTS.rooftopSpawn.z
          );
          velYRef.current = 0;
          showToast('Skyline Rooftop Observatory!', 'magic');
        };
      }

      const elevUpDist = Math.hypot(
        pos.x - DOWNTOWN_SPOTS.elevatorUp.x,
        pos.z - DOWNTOWN_SPOTS.elevatorUp.z
      );
      if (pos.y > 4.5 && elevUpDist < 2.2) {
        nearestPrompt = { id: 'elev-down', label: 'Elevator Down to Street' };
        nearestAction = () => {
          soundManager.play('click');
          pos.set(
            DOWNTOWN_SPOTS.skyTowerLobby.x - 1.5,
            0,
            DOWNTOWN_SPOTS.skyTowerLobby.z
          );
          velYRef.current = 0;
        };
      }

      // Hot Air Balloon Launch Pad (Whispering Forest <-> Cloud Sky Island y=14)
      const balloonUpDist = Math.hypot(
        pos.x - FOREST_SKY_SPOTS.balloonLaunch.x,
        pos.z - FOREST_SKY_SPOTS.balloonLaunch.z
      );
      if (!onScooter && pos.y < 3 && balloonUpDist < 2.6) {
        nearestPrompt = { id: 'balloon-up', label: 'Float to Cloud Sky Island 🎈' };
        nearestAction = () => {
          soundManager.play('collect');
          pos.set(
            FOREST_SKY_SPOTS.cloudSpawn.x,
            FOREST_SKY_SPOTS.cloudSpawn.y,
            FOREST_SKY_SPOTS.cloudSpawn.z
          );
          velYRef.current = 0;
          addFloatingEffect('sparkle', { ...FOREST_SKY_SPOTS.cloudSpawn });
          showToast('Welcome to Cloud Stargazing Island above the city!', 'magic');
        };
      }

      const balloonDownDist = Math.hypot(
        pos.x - FOREST_SKY_SPOTS.cloudReturn.x,
        pos.z - FOREST_SKY_SPOTS.cloudReturn.z
      );
      if (pos.y > 10 && balloonDownDist < 2.6) {
        nearestPrompt = { id: 'balloon-down', label: 'Float Down to Forest 🎈' };
        nearestAction = () => {
          soundManager.play('click');
          pos.set(
            FOREST_SKY_SPOTS.balloonLaunch.x,
            0,
            FOREST_SKY_SPOTS.balloonLaunch.z
          );
          velYRef.current = 0;
        };
      }

      const telescopeDist = Math.hypot(
        pos.x - FOREST_SKY_SPOTS.cloudTelescope.x,
        pos.z - FOREST_SKY_SPOTS.cloudTelescope.z
      );
      if (pos.y > 10 && telescopeDist < 2.5) {
        nearestPrompt = { id: 'cloud-telescope', label: 'Gaze Through Telescope 🔭' };
        nearestAction = () => {
          soundManager.play('memory');
          addFloatingEffect('star', {
            x: FOREST_SKY_SPOTS.cloudTelescope.x,
            y: 15.5,
            z: FOREST_SKY_SPOTS.cloudTelescope.z,
          });
          showToast('Looking over the whole Mukku World together from the clouds!', 'love');
        };
      }

      // Rideable Ferris Wheel & Carousel
      if (ridingRideRef.current) {
        nearestPrompt = {
          id: 'exit-ride',
          label:
            ridingRideRef.current === 'ferris'
              ? 'Exit Ferris Wheel'
              : 'Exit Carousel',
        };
        nearestAction = () => {
          const exitPos =
            ridingRideRef.current === 'ferris'
              ? RIDES_CONFIG.ferris.exitPos
              : RIDES_CONFIG.carousel.exitPos;
          ridingRideRef.current = null;
          pos.set(exitPos.x, exitPos.y, exitPos.z);
          soundManager.play('click');
        };
      } else {
        const ferrisDist = Math.hypot(
          pos.x - RIDES_CONFIG.ferris.cx,
          pos.z - RIDES_CONFIG.ferris.cz
        );
        if (ferrisDist < 4.5) {
          nearestPrompt = { id: 'ride-ferris', label: 'Ride Ferris Wheel' };
          nearestAction = () => {
            ridingRideRef.current = 'ferris';
            soundManager.play('collect');
            showToast('Enjoy the skyline view from the Ferris Wheel!', 'love');
          };
        }

        const carouselDist = Math.hypot(
          pos.x - RIDES_CONFIG.carousel.cx,
          pos.z - RIDES_CONFIG.carousel.cz
        );
        if (carouselDist < 4.5) {
          nearestPrompt = { id: 'ride-carousel', label: 'Ride Carousel' };
          nearestAction = () => {
            ridingRideRef.current = 'carousel';
            soundManager.play('collect');
            showToast('Wheee! Spinning on the Carousel!', 'love');
          };
        }
      }

      // Memory Garden Wish Lantern Dock
      const lanternDockDist = Math.hypot(
        pos.x - LANTERN_DOCK_SPOT.x,
        pos.z - LANTERN_DOCK_SPOT.z
      );
      if (lanternDockDist < bestDist) {
        bestDist = lanternDockDist;
        nearestPrompt = { id: 'lantern-dock', label: 'Release Wish Lantern ✨' };
        nearestAction = () => {
          soundManager.play('click');
          setActiveModal({ type: 'lanterns' });
        };
      }

      // Sunset Beach Juice Bar & Bonfire
      const juiceDist = Math.hypot(
        pos.x - BEACH_SPOTS.juiceCounter.x,
        pos.z - (BEACH_SPOTS.juiceCounter.z + 1.2)
      );
      if (juiceDist < Math.min(bestDist, 2.5)) {
        bestDist = juiceDist;
        nearestPrompt = { id: 'beach-drink', label: 'Sip Sunset Mocktail 🍹' };
        nearestAction = () => {
          soundManager.play('heart');
          addFloatingEffect('heart', {
            x: BEACH_SPOTS.juiceCounter.x,
            y: 1.4,
            z: BEACH_SPOTS.juiceCounter.z + 1.0,
          });
          showToast('Cheers! Sharing a chilled mango sunset drink!', 'love');
        };
      }

      const bonfireDist = Math.hypot(
        pos.x - BEACH_SPOTS.bonfire.x,
        pos.z - BEACH_SPOTS.bonfire.z
      );
      if (bonfireDist < Math.min(bestDist, 2.7)) {
        bestDist = bonfireDist;
        nearestPrompt = { id: 'beach-bonfire', label: 'Warm Up by Bonfire 🔥' };
        nearestAction = () => {
          soundManager.play('collect');
          addFloatingEffect('sparkle', {
            x: BEACH_SPOTS.bonfire.x,
            y: 1.1,
            z: BEACH_SPOTS.bonfire.z,
          });
          showToast('Cozy sunset bonfire vibes with your favorite person!', 'love');
        };
      }

      // Moonlight Café Counter & Bloom Flower Stall (Downtown East Market)
      const cafeDist = Math.hypot(
        pos.x - DOWNTOWN_SPOTS.cafeCounter.x,
        pos.z - (DOWNTOWN_SPOTS.cafeCounter.z + 1.0)
      );
      if (cafeDist < Math.min(bestDist, 2.8)) {
        bestDist = cafeDist;
        nearestPrompt = { id: 'cafe-treat', label: 'Order Hot Cocoa & Cake ☕' };
        nearestAction = () => {
          soundManager.play('heart');
          addFloatingEffect('heart', {
            x: DOWNTOWN_SPOTS.cafeCounter.x,
            y: 1.5,
            z: DOWNTOWN_SPOTS.cafeCounter.z + 0.6,
          });
          showToast('Warm caramel cocoa & strawberry pastry served for two!', 'love');
        };
      }

      const flowerDist = Math.hypot(
        pos.x - DOWNTOWN_SPOTS.flowerStall.x,
        pos.z - DOWNTOWN_SPOTS.flowerStall.z
      );
      if (flowerDist < Math.min(bestDist, 2.8)) {
        bestDist = flowerDist;
        nearestPrompt = { id: 'flower-bouquet', label: 'Pick Fresh Rose Bouquet 💐' };
        nearestAction = () => {
          soundManager.play('collect');
          addFloatingEffect('sparkle', {
            x: DOWNTOWN_SPOTS.flowerStall.x,
            y: 1.5,
            z: DOWNTOWN_SPOTS.flowerStall.z,
          });
          showToast('Picked the prettiest pink roses for Mukku!', 'love');
        };
      }

      // Our Home Cute Pet Companion interaction
      const homePet = room.home?.pet ?? { type: 'puppy' as const, name: 'Mochi' };
      if (homePet && homePet.type !== 'none') {
        const petDist = Math.hypot(
          pos.x - HOME_SPOT.petSpot.x,
          pos.z - HOME_SPOT.petSpot.z
        );
        if (petDist < Math.min(bestDist, 2.6)) {
          bestDist = petDist;
          nearestPrompt = { id: 'pet-home', label: `Pet ${homePet.name} ♥` };
          nearestAction = () => {
            soundManager.play('heart');
            addFloatingEffect('heart', {
              x: HOME_SPOT.petSpot.x,
              y: 1.0,
              z: HOME_SPOT.petSpot.z,
            });
            showToast(`${homePet.name} is so happy to see you!`, 'love');
          };
        }
      }

      // Benches (Sit Together / Stand Up)
      if (!ridingRideRef.current && !onScooter) {
        if (sittingBenchIdRef.current) {
          nearestPrompt = { id: 'stand-up', label: 'Stand Up' };
          nearestAction = () => {
            sittingBenchIdRef.current = null;
            soundManager.play('click');
          };
        } else {
          for (const bench of BENCHES) {
            if (
              bench.id === 'bench-home-sofa' &&
              room.home?.decor?.coupleSofa === false
            ) {
              continue;
            }
            const d = Math.hypot(pos.x - bench.position.x, pos.z - bench.position.z);
            if (d < Math.min(bestDist, 2.8)) {
              bestDist = d;
              nearestPrompt = { id: bench.id, label: `Sit on ${bench.label}` };
              nearestAction = () => {
                sittingBenchIdRef.current = bench.id;
                soundManager.play('click');
                showToast('Sitting together — enjoy the view!', 'love');
              };
            }
          }
        }
      }

      // Two-Seater Pastel Scooter (hidden during Hide & Seek)
      if (!hsActive && !ridingRideRef.current && !sittingBenchIdRef.current) {
        if (onScooter) {
          nearestPrompt = { id: 'leave-scooter', label: 'Hop Off Scooter (E / Space)' };
          nearestAction = () => {
            if (performance.now() - scooterActionCooldownRef.current < 400) return;
            scooterActionCooldownRef.current = performance.now();
            wasScooterDriverRef.current = false;
            const exitX =
              liveScooterTransform.position.x +
              Math.cos(liveScooterTransform.rotation) * 1.15;
            const exitZ =
              liveScooterTransform.position.z -
              Math.sin(liveScooterTransform.rotation) * 1.15;
            pos.set(exitX, liveScooterTransform.position.y, exitZ);
            soundManager.play('click');
            void onLeaveScooter();
          };
        } else if (scooter) {
          const scooterDist = Math.hypot(
            pos.x - liveScooterTransform.position.x,
            pos.z - liveScooterTransform.position.z
          );
          if (scooterDist < Math.min(bestDist, 2.8)) {
            if (scooter.driver === 'none') {
              bestDist = scooterDist;
              nearestPrompt = { id: 'board-scooter-driver', label: 'Drive Pastel Scooter' };
              nearestAction = () => {
                if (performance.now() - scooterActionCooldownRef.current < 400) return;
                scooterActionCooldownRef.current = performance.now();
                void onBoardScooter('driver').then((assigned) => {
                  if (assigned) {
                    showToast('Zooming across the city on your Pastel Vespa!', 'love');
                  }
                });
              };
            } else if (scooter.driver !== role && scooter.passenger === 'none') {
              bestDist = scooterDist;
              nearestPrompt = {
                id: 'board-scooter-passenger',
                label: 'Hop On Pillion Seat',
              };
              nearestAction = () => {
                if (performance.now() - scooterActionCooldownRef.current < 400) return;
                scooterActionCooldownRef.current = performance.now();
                void onBoardScooter('passenger').then((assigned) => {
                  if (assigned) {
                    showToast('Hold tight! Riding pillion together!', 'love');
                  }
                });
              };
            }
          }
        }
      }
    }

    interactActionRef.current = nearestAction;
    const prevPrompt = store.interactPrompt;
    if (prevPrompt?.id !== nearestPrompt?.id) {
      setInteractPrompt(nearestPrompt);
    }

    // Funfair Dance Together check
    const partnerRole: PlayerRole = role === 'yash' ? 'mukku' : 'yash';
    const partner = room.players?.[partnerRole];

    if (!room.world.dancedTogether && !danceTriggeredRef.current && partner?.connected) {
      const localOnStage =
        Math.hypot(pos.x - FUNFAIR_SPOTS.danceStage.x, pos.z - FUNFAIR_SPOTS.danceStage.z) <
        FUNFAIR_SPOTS.danceStage.radius;
      const partnerOnStage =
        Math.hypot(
          partner.position.x - FUNFAIR_SPOTS.danceStage.x,
          partner.position.z - FUNFAIR_SPOTS.danceStage.z
        ) < FUNFAIR_SPOTS.danceStage.radius;

      if (
        localOnStage &&
        partnerOnStage &&
        nextAnim === 'dance' &&
        partner.animation === 'dance'
      ) {
        danceTriggeredRef.current = true;
        addFloatingEffect('heart', { x: 0, y: 2, z: FUNFAIR_SPOTS.danceStage.z });
        onDanceTogether();
      }
    }

    // Birthday Cake proximity check (requires both Yash & Mukku connected near cake, or demoMode)
    if (
      room.world.birthdayUnlocked &&
      !room.world.countdownStartedAt &&
      !room.world.finaleTriggered &&
      !countdownTriggeredRef.current
    ) {
      const localNearCake =
        Math.hypot(pos.x - CAKE_SPOT.position.x, pos.z - CAKE_SPOT.position.z) <
        CAKE_SPOT.triggerRadius;
      const partnerNearCake = store.demoMode
        ? true
        : Boolean(
            partner?.connected &&
              Math.hypot(
                partner.position.x - CAKE_SPOT.position.x,
                partner.position.z - CAKE_SPOT.position.z
              ) < CAKE_SPOT.triggerRadius
          );

      if (localNearCake && partnerNearCake) {
        countdownTriggeredRef.current = true;
        onStartCountdown();
      } else if (
        localNearCake &&
        !partnerNearCake &&
        performance.now() - cakeWaitToastCooldownRef.current > 6000
      ) {
        cakeWaitToastCooldownRef.current = performance.now();
        const partnerLabel = partnerRole === 'yash' ? 'Yash' : 'Mukku';
        showToast(`Waiting for ${partnerLabel} at the birthday cake!`, 'love');
      }
    }

    // Hide & Seek catch detection (Seeker gets within 2.2 units of Hider)
    if (
      hs?.phase === 'seeking' &&
      role === hs.seeker &&
      partner?.connected &&
      partner.position &&
      foundRoundRef.current !== hs.round
    ) {
      const distToHider = Math.hypot(
        pos.x - partner.position.x,
        pos.y - partner.position.y,
        pos.z - partner.position.z
      );
      if (distToHider < 2.2) {
        foundRoundRef.current = hs.round;
        addFloatingEffect('heart', { x: pos.x, y: pos.y + 1.8, z: pos.z });
        onHideAndSeekFound();
      }
    }

    syncTransform({
      position: { x: pos.x, y: pos.y, z: pos.z },
      rotation: rotYRef.current,
      animation: nextAnim,
      area,
    });
  });

  return (
    <group
      ref={groupRef}
      position={[SPAWN_POSITIONS[role].x, SPAWN_POSITIONS[role].y, SPAWN_POSITIONS[role].z]}
    >
      <AvatarModel
        role={role}
        name={role === 'yash' ? 'Yash' : 'Mukku'}
        animation={animState}
        connected
        chatBubble={localChatBubble}
        avatarStyle={localAvatarStyle}
        hasUmbrella={
          weather === 'rain' &&
          !isUnderground &&
          insideBuildingId !== 'our-home' &&
          insideBuildingId !== 'sky-tower'
        }
      />
    </group>
  );
}
