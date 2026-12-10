import { EmoteType, PlayerPosition } from '@/types/game';

/**
 * Mutable input state read directly inside R3F useFrame at 60fps
 * without triggering React re-renders.
 */
export interface PlayerInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  run: boolean;
  jumpPressed: boolean;
  joystickX: number; // -1..1
  joystickY: number; // -1..1 (positive = forward)
  cameraYaw: number;
  cameraPitch: number;
  captureScreenshotRequested: boolean;
}

export const inputState: PlayerInputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  run: false,
  jumpPressed: false,
  joystickX: 0,
  joystickY: 0,
  cameraYaw: 0, // 0 looks toward -Z
  cameraPitch: 0.36,
  captureScreenshotRequested: false,
};

/**
 * Live local player position ref shared between LocalPlayer, ThirdPersonCamera,
 * and proximity checks without React state churn.
 */
export const localPlayerTransform = {
  position: { x: 0, y: 0, z: 5.5 } as PlayerPosition,
  rotation: Math.PI,
};

export const liveScooterTransform = {
  position: { x: -13.5, y: 0, z: 7.5 } as PlayerPosition,
  rotation: 0.4,
  moving: false,
};

/**
 * Action event bus so keyboard shortcuts (E, 1-4) and mobile HUD buttons
 * share the exact same interaction pipeline.
 */
type ActionListener = {
  onInteract?: () => void;
  onEmote?: (emote: EmoteType) => void;
};

const listeners: Set<ActionListener> = new Set();

export function subscribeInputActions(listener: ActionListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitInteractAction(): void {
  listeners.forEach((l) => l.onInteract?.());
}

export function emitEmoteAction(emote: EmoteType): void {
  listeners.forEach((l) => l.onEmote?.(emote));
}
