'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { inputState, localPlayerTransform } from '@/game/controls/inputState';
import { getGroundHeight } from '@/game/world/WorldColliders';
import { useGameStore } from '@/store/gameStore';

const CAMERA_DISTANCE = 7.4;
const LOOK_HEIGHT = 1.45;

export function ThirdPersonCamera() {
  const { camera, gl } = useThree();
  const initializedRef = useRef(false);
  const currentLookAt = useRef(new THREE.Vector3(0, 1.4, 5));
  const dragPointerId = useRef<number | null>(null);
  const lastPointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (useGameStore.getState().activeModal) return;
      if (dragPointerId.current !== null) return;
      dragPointerId.current = e.pointerId;
      lastPointer.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragPointerId.current !== e.pointerId) return;
      const dx = e.clientX - lastPointer.current.x;
      const dy = e.clientY - lastPointer.current.y;
      lastPointer.current = { x: e.clientX, y: e.clientY };

      inputState.cameraYaw -= dx * 0.0055;
      // Limit camera rotation pitch to keep view cozy and grounded
      inputState.cameraPitch = THREE.MathUtils.clamp(
        inputState.cameraPitch + dy * 0.004,
        0.14,
        0.82
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragPointerId.current === e.pointerId) {
        dragPointerId.current = null;
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const store = useGameStore.getState();
    const targetPos = localPlayerTransform.position;
    const lookTarget = new THREE.Vector3(
      targetPos.x,
      targetPos.y + LOOK_HEIGHT,
      targetPos.z
    );

    const yaw = inputState.cameraYaw;
    const pitch = inputState.cameraPitch;

    const camDist =
      store.isUnderground || store.insideBuildingId ? 4.9 : CAMERA_DISTANCE;
    const horizDist = Math.cos(pitch) * camDist;
    const vertOffset = Math.sin(pitch) * camDist;

    const desiredCamX = targetPos.x + Math.sin(yaw) * horizDist;
    let desiredCamZ = targetPos.z + Math.cos(yaw) * horizDist;
    let desiredCamY = targetPos.y + LOOK_HEIGHT + vertOffset;

    // Prevent camera from passing beneath current layer's ground
    const groundAtCam = getGroundHeight(desiredCamX, desiredCamZ, targetPos.y);
    const minCamY = (groundAtCam ?? targetPos.y) + 1.05;
    if (desiredCamY < minCamY) {
      desiredCamY = minCamY;
    }

    // Clamp camera away from solid castle wall behind cake (z < -189)
    if (desiredCamZ < -189) {
      desiredCamZ = -189;
    }

    const desiredPos = new THREE.Vector3(desiredCamX, desiredCamY, desiredCamZ);

    if (!initializedRef.current) {
      camera.position.copy(desiredPos);
      currentLookAt.current.copy(lookTarget);
      camera.lookAt(currentLookAt.current);
      initializedRef.current = true;
      return;
    }

    const smooth = Math.min(1, delta * 7.5);
    camera.position.lerp(desiredPos, smooth);
    currentLookAt.current.lerp(lookTarget, smooth);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}
