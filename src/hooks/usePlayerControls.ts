'use client';

import { useEffect } from 'react';
import {
  emitEmoteAction,
  emitInteractAction,
  inputState,
} from '@/game/controls/inputState';
import { useGameStore } from '@/store/gameStore';

function resetMovementKeys() {
  inputState.forward = false;
  inputState.backward = false;
  inputState.left = false;
  inputState.right = false;
  inputState.run = false;
  inputState.jumpPressed = false;
}

export function usePlayerControls() {
  const activeModal = useGameStore((s) => s.activeModal);

  useEffect(() => {
    if (activeModal) {
      resetMovementKeys();
    }
  }, [activeModal]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'KeyM' && !e.repeat) {
        const store = useGameStore.getState();
        const hsPhase = store.room?.hideAndSeek?.phase;
        if (hsPhase === 'hiding' || hsPhase === 'seeking') {
          store.showToast('Map is hidden during Hide & Seek!', 'info');
          return;
        }
        const cur = store.activeModal;
        store.setActiveModal(cur?.type === 'cityMap' ? null : { type: 'cityMap' });
        return;
      }

      if (useGameStore.getState().activeModal) return;

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          inputState.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          inputState.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          inputState.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          inputState.right = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          inputState.run = true;
          break;
        case 'Space':
          e.preventDefault();
          inputState.jumpPressed = true;
          break;
        case 'KeyE':
          if (!e.repeat) emitInteractAction();
          break;
        case 'Digit1':
          if (!e.repeat) emitEmoteAction('wave');
          break;
        case 'Digit2':
          if (!e.repeat) emitEmoteAction('dance');
          break;
        case 'Digit3':
          if (!e.repeat) emitEmoteAction('heart');
          break;
        case 'Digit4':
          if (!e.repeat) emitEmoteAction('hug');
          break;
        case 'Digit5':
          if (!e.repeat) emitEmoteAction('celebrate');
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          inputState.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          inputState.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          inputState.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          inputState.right = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          inputState.run = false;
          break;
        case 'Space':
          inputState.jumpPressed = false;
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', resetMovementKeys);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', resetMovementKeys);
      resetMovementKeys();
    };
  }, []);
}
