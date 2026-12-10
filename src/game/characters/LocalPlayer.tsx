'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { MEMORY_STONES } from '@/config/memories';
import {
  BENCHES,
  CAKE_SPOT,
  DOWNTOWN_SPOTS,
  FUNFAIR_SPOTS,
  HEART_COLLECTIBLES,
  HOME_SPOT,
  RIDES_CONFIG,
  SPAWN_POSITIONS,
  STAR_COLLECTIBLES,
  WELCOME_SIGN,
} from '@/config/world';
import { soundManager } from '@/game/audio/soundManager';
import {
  inputState,
  localPlayerTransform,
  subscribeInputActions,
} from '@/game/controls/inputState';
import {
  getAreaForZ,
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
}

const WALK_SPEED = 5.4;
const RUN_SPEED = 8.6;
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

  const [animState, setAnimState] = useState<AnimationState>('idle');
  const animRef = useRef<AnimationState>('idle');

  const setCurrentArea = useGameStore((s) => s.setCurrentArea);
  const setInteractPrompt = useGameStore((s) => s.setInteractPrompt);
  const showToast = useGameStore((s) => s.showToast);
  const addFloatingEffect = useGameStore((s) => s.addFloatingEffect);
  const localChatBubble = useGameStore(
    (s) => s.room?.interactions?.chat?.[role] ?? null
  );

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
    const teleportTarget = store.teleportTarget;
    if (teleportTarget) {
      sittingBenchIdRef.current = null;
      ridingRideRef.current = null;
      pos.set(teleportTarget.x, teleportTarget.y, teleportTarget.z);
      velYRef.current = 0;
      groundedRef.current = true;
      store.setTeleportTarget(null);
    }

    const hugTarget = store.hugTargetPosition;

    let nextAnim: AnimationState = 'idle';

    const hs = room.hideAndSeek;
    const isSeekerBlindfolded = Boolean(hs?.phase === 'hiding' && role === hs.seeker);

    if (hugTarget) {
      sittingBenchIdRef.current = null;
      ridingRideRef.current = null;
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

      if (ridingRideRef.current === 'ferris') {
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
      } else {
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

      // Benches (Sit Together / Stand Up)
      if (!ridingRideRef.current) {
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
      />
    </group>
  );
}
