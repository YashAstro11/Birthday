'use client';

import { useCallback, useEffect, useRef } from 'react';
import { STARRY_BRIDGE_COMPLETE_MESSAGE } from '@/config/world';
import { ensureAnonymousAuth } from '@/firebase/auth';
import { isFirebaseConfigured } from '@/firebase/config';
import { setupPlayerPresence } from '@/firebase/presence';
import {
  addHomeLoveNote,
  advanceHideAndSeekToSeeking,
  claimScooterSeat,
  collectHeart,
  collectStar,
  discoverMemory,
  endHideAndSeek,
  joinRoom,
  launchSkyLantern,
  leaveScooterSeat,
  markDancedTogether,
  markGiftOpened,
  markHideAndSeekEscaped,
  markHideAndSeekFound,
  respondToHugRequest,
  sendChatBubble,
  sendEmoteEvent,
  sendHugRequest,
  setWeatherMode,
  startCakeCountdown,
  startHideAndSeek,
  subscribeToRoom,
  toggleNewYearFireworks,
  triggerBirthdayFinale,
  updateArcadeGame,
  updateHomeDecor,
  updateNewYearBucketList,
  updatePlayerStyle,
  updatePlayerTransform,
  updateScooterTransform,
} from '@/firebase/rooms';
import { soundManager } from '@/game/audio/soundManager';
import { localPlayerTransform } from '@/game/controls/inputState';
import { useGameStore } from '@/store/gameStore';
import {
  AnimationState,
  AreaId,
  EmoteType,
  HeartId,
  PlayerPosition,
  PlayerRole,
  StarId,
} from '@/types/game';
import {
  AvatarStyleConfig,
  BucketListItemData,
  GamesSyncData,
  HomeSyncData,
  WeatherMode,
} from '@/types/multiplayer';

const EMOTE_COOLDOWN_MS = 1800;
const HUG_COOLDOWN_MS = 4000;

export function useMultiplayer(roomId: string | null, role: PlayerRole | null) {
  const demoMode = useGameStore((s) => s.demoMode);
  const setSession = useGameStore((s) => s.setSession);
  const setRoom = useGameStore((s) => s.setRoom);
  const setFirebaseConnected = useGameStore((s) => s.setFirebaseConnected);
  const setConnectionError = useGameStore((s) => s.setConnectionError);
  const showToast = useGameStore((s) => s.showToast);
  const addFloatingEffect = useGameStore((s) => s.addFloatingEffect);
  const triggerLocalEmote = useGameStore((s) => s.triggerLocalEmote);
  const setHugTargetPosition = useGameStore((s) => s.setHugTargetPosition);

  const lastWriteAtRef = useRef<number>(0);
  const lastSentSignatureRef = useRef<string>('');
  const lastScooterWriteAtRef = useRef<number>(0);
  const lastScooterSigRef = useRef<string>('');
  const lastEmoteAtRef = useRef<number>(0);
  const lastHugAtRef = useRef<number>(0);
  const joinedAtRef = useRef<number>(0);
  const seenEmoteTsRef = useRef<number>(0);
  const seenHugTsRef = useRef<number>(0);
  const seenEventRef = useRef<string>('none');
  const seenNewYearFwRef = useRef<boolean>(false);

  useEffect(() => {
    joinedAtRef.current = Date.now();
    seenEmoteTsRef.current = joinedAtRef.current - 4000;
    seenHugTsRef.current = joinedAtRef.current - 4000;
  }, [roomId]);

  useEffect(() => {
    if (!roomId || !role) return;

    if (demoMode || !isFirebaseConfigured()) {
      setSession({
        roomId,
        localRole: role,
        localUid: `local-${role}`,
        demoMode: true,
      });
      setFirebaseConnected(false);
      return;
    }

    let cancelled = false;
    let cleanupRoom = () => {};
    let cleanupPresence = () => {};

    (async () => {
      try {
        const user = await ensureAnonymousAuth();
        if (cancelled) return;

        const joinedRoom = await joinRoom(roomId, role, user.uid);
        if (cancelled) return;

        setSession({
          roomId,
          localRole: role,
          localUid: user.uid,
          demoMode: false,
        });
        setRoom(joinedRoom);

        cleanupPresence = setupPlayerPresence(roomId, role, (connected) => {
          setFirebaseConnected(connected);
        });

        cleanupRoom = subscribeToRoom(
          roomId,
          (updatedRoom) => {
            if (!updatedRoom) {
              setConnectionError('This room no longer exists.');
              return;
            }
            setRoom(updatedRoom);
          },
          (err) => {
            setConnectionError(err.message || 'Realtime connection interrupted.');
          }
        );
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error ? err.message : 'Unable to connect to multiplayer room.';
          setConnectionError(message);
        }
      }
    })();

    return () => {
      cancelled = true;
      cleanupPresence();
      cleanupRoom();
    };
  }, [
    roomId,
    role,
    demoMode,
    setSession,
    setRoom,
    setFirebaseConnected,
    setConnectionError,
  ]);

  // React to incoming partner emotes, hug acceptances, and world events
  const room = useGameStore((s) => s.room);
  useEffect(() => {
    if (!room || !role) return;

    const partnerRole: PlayerRole = role === 'yash' ? 'mukku' : 'yash';
    const partnerName = partnerRole === 'yash' ? 'Yash' : 'Mukku';

    const hsActive =
      room.hideAndSeek?.phase === 'hiding' || room.hideAndSeek?.phase === 'seeking';

    const lastEmote = room.interactions?.lastEmote;
    if (
      lastEmote &&
      lastEmote.from === partnerRole &&
      typeof lastEmote.timestamp === 'number' &&
      lastEmote.timestamp > seenEmoteTsRef.current
    ) {
      seenEmoteTsRef.current = lastEmote.timestamp;
      if (!hsActive) {
        const fxKind =
          lastEmote.type === 'heart'
            ? 'heart'
            : lastEmote.type === 'hug'
              ? 'hug'
              : 'sparkle';
        addFloatingEffect(fxKind, lastEmote.position);
        soundManager.play(lastEmote.type === 'heart' ? 'heart' : 'collect');

        if (lastEmote.type === 'heart') {
          showToast(`${partnerName} sent you a floating heart!`, 'love');
        } else if (lastEmote.type === 'wave') {
          showToast(`${partnerName} is waving at you!`, 'info');
        } else if (lastEmote.type === 'dance') {
          showToast(`${partnerName} started dancing!`, 'magic');
        } else if (lastEmote.type === 'celebrate') {
          showToast(`${partnerName} is celebrating!`, 'magic');
        }
      }
    }

    const hug = room.interactions?.hugRequest;
    if (hug && typeof hug.createdAt === 'number') {
      if (hug.status === 'accepted' && hug.createdAt > seenHugTsRef.current) {
        seenHugTsRef.current = hug.createdAt;
        const me = room.players?.[role];
        const partner = room.players?.[partnerRole];
        if (me && partner) {
          const midX = (me.position.x + partner.position.x) / 2;
          const midZ = (me.position.z + partner.position.z) / 2;
          const offset = role === 'yash' ? -0.42 : 0.42;
          setHugTargetPosition({ x: midX + offset, y: me.position.y, z: midZ });
          addFloatingEffect('hug', { x: midX, y: me.position.y + 1.5, z: midZ });
          triggerLocalEmote('hug', 3000);
          soundManager.play('heart');
          showToast('Warmest hug across the miles!', 'love');
          window.setTimeout(() => setHugTargetPosition(null), 3000);
        }
      } else if (
        hug.status === 'declined' &&
        hug.from === role &&
        hug.createdAt > seenHugTsRef.current
      ) {
        seenHugTsRef.current = hug.createdAt;
        showToast(`${partnerName} is exploring right now — try again in a moment!`, 'info');
      }
    }

    const evt = room.world?.currentEvent;
    if (evt && evt !== seenEventRef.current) {
      seenEventRef.current = evt;
      if (evt === 'stars_complete') {
        showToast(STARRY_BRIDGE_COMPLETE_MESSAGE, 'magic');
        soundManager.play('collect');
      } else if (evt === 'kingdom_unlocked') {
        showToast('All stars & hearts collected! Birthday Kingdom is unlocked!', 'love');
        soundManager.play('collect');
      } else if (evt === 'danced_together') {
        showToast('You danced together on the Funfair stage!', 'love');
        soundManager.play('heart');
      } else if (evt === 'gift_opened') {
        showToast('The Birthday Gift Box was opened!', 'magic');
        soundManager.play('collect');
      }
    }

    const nyFwActive = Boolean(room.newYear?.fireworksActive);
    if (nyFwActive && !seenNewYearFwRef.current) {
      seenNewYearFwRef.current = true;
      soundManager.play('firework');
      showToast('Happy New Year 2027! Fireworks lit up the sky! 🎆', 'love');
    } else if (!nyFwActive) {
      seenNewYearFwRef.current = false;
    }
  }, [
    room,
    role,
    addFloatingEffect,
    setHugTargetPosition,
    showToast,
    triggerLocalEmote,
  ]);

  const syncLocalTransform = useCallback(
    (payload: {
      position: PlayerPosition;
      rotation: number;
      animation: AnimationState;
      area: AreaId;
    }) => {
      if (!roomId || !role) return;

      const store = useGameStore.getState();
      if (store.demoMode || !isFirebaseConfigured()) {
        const curRoom = store.room;
        if (curRoom) {
          const existing = curRoom.players[role];
          if (existing) {
            curRoom.players[role] = {
              ...existing,
              position: payload.position,
              rotation: payload.rotation,
              animation: payload.animation,
              area: payload.area,
              lastSeen: Date.now(),
            };
          }
        }
        return;
      }

      const now = performance.now();
      // Throttle RTDB writes to ~12.5 Hz (every 80ms)
      if (now - lastWriteAtRef.current < 80) return;

      const sig = `${payload.position.x.toFixed(2)},${payload.position.y.toFixed(2)},${payload.position.z.toFixed(2)},${payload.rotation.toFixed(2)},${payload.animation},${payload.area}`;
      if (sig === lastSentSignatureRef.current && now - lastWriteAtRef.current < 1000) {
        return;
      }

      lastWriteAtRef.current = now;
      lastSentSignatureRef.current = sig;
      updatePlayerTransform(roomId, role, payload).catch(() => {});
    },
    [roomId, role]
  );

  const triggerEmote = useCallback(
    async (type: EmoteType) => {
      if (!roomId || !role) return;

      if (type === 'hug') {
        const curHs = useGameStore.getState().room?.hideAndSeek;
        if (curHs?.phase === 'hiding' || curHs?.phase === 'seeking') {
          showToast('Wait until the Hide & Seek round finishes to hug!', 'info');
          return;
        }
        const now = Date.now();
        if (now - lastHugAtRef.current < HUG_COOLDOWN_MS) {
          showToast('Take a breath before sending another hug request!', 'info');
          return;
        }
        const partnerRole: PlayerRole = role === 'yash' ? 'mukku' : 'yash';
        const partner = useGameStore.getState().room?.players?.[partnerRole];
        if (!partner || !partner.connected) {
          showToast(
            `${partnerRole === 'yash' ? 'Yash' : 'Mukku'} needs to be connected to hug together!`,
            'info'
          );
          return;
        }
        lastHugAtRef.current = now;
        soundManager.play('heart');
        if (!useGameStore.getState().demoMode) {
          await sendHugRequest(roomId, role, partnerRole);
        }
        showToast(
          `Hug request sent to ${partnerRole === 'yash' ? 'Yash' : 'Mukku'}!`,
          'love'
        );
        return;
      }

      const now = Date.now();
      if (now - lastEmoteAtRef.current < EMOTE_COOLDOWN_MS) return;
      lastEmoteAtRef.current = now;

      const anim: AnimationState = type === 'heart' ? 'celebrate' : type;
      const dur = type === 'dance' ? 4000 : 2200;
      triggerLocalEmote(anim, dur);

      const pos = localPlayerTransform.position;
      addFloatingEffect(type === 'heart' ? 'heart' : 'sparkle', {
        x: pos.x,
        y: pos.y + 1.6,
        z: pos.z,
      });
      soundManager.play(type === 'heart' ? 'heart' : 'click');

      if (!useGameStore.getState().demoMode) {
        await sendEmoteEvent(roomId, role, type, pos);
      }
    },
    [roomId, role, addFloatingEffect, showToast, triggerLocalEmote]
  );

  const respondHug = useCallback(
    async (accept: boolean) => {
      if (!roomId) return;
      if (!useGameStore.getState().demoMode) {
        await respondToHugRequest(roomId, accept ? 'accepted' : 'declined');
      }
    },
    [roomId]
  );

  const collectStarAction = useCallback(
    async (starId: StarId) => {
      if (!roomId) return false;
      if (useGameStore.getState().demoMode) {
        return useGameStore.getState().demoCollectStar(starId);
      }
      return collectStar(roomId, starId);
    },
    [roomId]
  );

  const collectHeartAction = useCallback(
    async (heartId: HeartId) => {
      if (!roomId) return false;
      if (useGameStore.getState().demoMode) {
        return useGameStore.getState().demoCollectHeart(heartId);
      }
      return collectHeart(roomId, heartId);
    },
    [roomId]
  );

  const discoverMemoryAction = useCallback(
    async (memoryId: string) => {
      if (!roomId) return;
      if (useGameStore.getState().demoMode) {
        useGameStore.getState().demoDiscoverMemory(memoryId);
        return;
      }
      await discoverMemory(roomId, memoryId);
    },
    [roomId]
  );

  const openGiftAction = useCallback(async () => {
    if (!roomId) return;
    if (useGameStore.getState().demoMode) {
      useGameStore.getState().demoMarkGiftOpened();
      return;
    }
    await markGiftOpened(roomId);
  }, [roomId]);

  const danceTogetherAction = useCallback(async () => {
    if (!roomId) return;
    if (useGameStore.getState().demoMode) {
      useGameStore.getState().demoMarkDancedTogether();
      return;
    }
    await markDancedTogether(roomId);
  }, [roomId]);

  const startCountdownAction = useCallback(async () => {
    if (!roomId) return;
    if (useGameStore.getState().demoMode) {
      useGameStore.getState().demoStartCountdown();
      return;
    }
    await startCakeCountdown(roomId);
  }, [roomId]);

  const triggerFinaleAction = useCallback(async () => {
    if (!roomId) return;
    if (useGameStore.getState().demoMode) {
      useGameStore.getState().demoTriggerFinale();
      return;
    }
    await triggerBirthdayFinale(roomId);
  }, [roomId]);

  const startHideAndSeekAction = useCallback(
    async (seeker: PlayerRole, hider: PlayerRole, round: number) => {
      if (!roomId) return;
      if (useGameStore.getState().demoMode) {
        useGameStore.getState().demoStartHideAndSeek(seeker, hider, round);
        return;
      }
      await startHideAndSeek(roomId, seeker, hider, round);
    },
    [roomId]
  );

  const advanceToSeekingAction = useCallback(async () => {
    if (!roomId) return;
    if (useGameStore.getState().demoMode) {
      useGameStore.getState().demoAdvanceHideAndSeek();
      return;
    }
    await advanceHideAndSeekToSeeking(roomId);
  }, [roomId]);

  const markFoundAction = useCallback(async () => {
    if (!roomId) return;
    soundManager.play('collect');
    if (useGameStore.getState().demoMode) {
      useGameStore.getState().demoFoundHideAndSeek();
      return;
    }
    await markHideAndSeekFound(roomId);
  }, [roomId]);

  const markEscapedAction = useCallback(async () => {
    if (!roomId) return;
    soundManager.play('collect');
    if (useGameStore.getState().demoMode) {
      useGameStore.getState().demoEscapedHideAndSeek();
      return;
    }
    await markHideAndSeekEscaped(roomId);
  }, [roomId]);

  const endHideAndSeekAction = useCallback(async () => {
    if (!roomId) return;
    if (useGameStore.getState().demoMode) {
      useGameStore.getState().demoEndHideAndSeek();
      return;
    }
    await endHideAndSeek(roomId);
  }, [roomId]);

  const updateHomeAction = useCallback(
    async (home: HomeSyncData) => {
      if (!roomId) return;
      if (useGameStore.getState().demoMode) {
        useGameStore.getState().demoUpdateHome(home);
        return;
      }
      await updateHomeDecor(roomId, home);
    },
    [roomId]
  );

  const updateStyleAction = useCallback(
    async (style: AvatarStyleConfig) => {
      if (!roomId || !role) return;
      soundManager.play('collect');
      if (useGameStore.getState().demoMode) {
        useGameStore.getState().demoUpdateStyle(role, style);
        return;
      }
      await updatePlayerStyle(roomId, role, style);
    },
    [roomId, role]
  );

  const sendChatAction = useCallback(
    async (text: string) => {
      if (!roomId || !role) return;
      const trimmed = text.trim();
      if (!trimmed) return;
      soundManager.play('click');
      if (useGameStore.getState().demoMode) {
        useGameStore.getState().demoSendChat(role, trimmed);
        return;
      }
      await sendChatBubble(roomId, role, trimmed);
    },
    [roomId, role]
  );

  const addLoveNoteAction = useCallback(
    async (text: string) => {
      if (!roomId || !role) return;
      const trimmed = text.trim();
      if (!trimmed) return;
      soundManager.play('heart');
      if (useGameStore.getState().demoMode) {
        useGameStore.getState().demoAddLoveNote(role, trimmed);
        return;
      }
      await addHomeLoveNote(roomId, role, trimmed);
    },
    [roomId, role]
  );

  const boardScooterAction = useCallback(
    async (seat: 'driver' | 'passenger'): Promise<'driver' | 'passenger' | null> => {
      if (!roomId || !role) return null;
      soundManager.play('click');
      if (useGameStore.getState().demoMode) {
        return useGameStore.getState().demoBoardScooter(role, seat);
      }
      return claimScooterSeat(roomId, role, seat);
    },
    [roomId, role]
  );

  const leaveScooterAction = useCallback(async () => {
    if (!roomId || !role) return;
    if (useGameStore.getState().demoMode) {
      useGameStore.getState().demoLeaveScooter(role);
      return;
    }
    await leaveScooterSeat(roomId, role);
  }, [roomId, role]);

  const syncScooterTransform = useCallback(
    (position: PlayerPosition, rotation: number) => {
      if (!roomId) return;
      const store = useGameStore.getState();
      if (store.demoMode || !isFirebaseConfigured()) {
        const curScooter = store.room?.scooter;
        if (curScooter) {
          curScooter.position = { ...position };
          curScooter.rotation = rotation;
        }
        return;
      }

      const now = performance.now();
      if (now - lastScooterWriteAtRef.current < 80) return;

      const sig = `${position.x.toFixed(2)},${position.y.toFixed(2)},${position.z.toFixed(2)},${rotation.toFixed(2)}`;
      if (sig === lastScooterSigRef.current && now - lastScooterWriteAtRef.current < 1000) {
        return;
      }

      lastScooterWriteAtRef.current = now;
      lastScooterSigRef.current = sig;
      updateScooterTransform(roomId, position, rotation).catch(() => {});
    },
    [roomId]
  );

  const updateGameAction = useCallback(
    async <K extends keyof GamesSyncData>(gameKey: K, data: GamesSyncData[K]) => {
      if (!roomId) return;
      if (useGameStore.getState().demoMode) {
        useGameStore.getState().demoUpdateArcadeGame(gameKey, data);
        return;
      }
      await updateArcadeGame(roomId, gameKey, data);
    },
    [roomId]
  );

  const setWeatherAction = useCallback(
    async (weather: WeatherMode) => {
      if (!roomId) return;
      soundManager.play('click');
      if (useGameStore.getState().demoMode) {
        useGameStore.getState().demoSetWeather(weather);
        return;
      }
      await setWeatherMode(roomId, weather);
    },
    [roomId]
  );

  const launchLanternAction = useCallback(
    async (wish: string, color: string, x: number, z: number) => {
      if (!roomId || !role) return;
      const clean = wish.trim();
      if (!clean) return;
      soundManager.play('collect');
      if (useGameStore.getState().demoMode) {
        useGameStore.getState().demoLaunchLantern(role, clean, color, x, z);
        return;
      }
      await launchSkyLantern(roomId, role, clean, color, x, z);
    },
    [roomId, role]
  );

  const toggleNewYearFireworksAction = useCallback(
    async (active: boolean) => {
      if (!roomId) return;
      if (active) soundManager.play('firework');
      else soundManager.play('click');
      if (useGameStore.getState().demoMode) {
        useGameStore.getState().demoToggleNewYearFireworks(active);
        return;
      }
      await toggleNewYearFireworks(roomId, active);
    },
    [roomId]
  );

  const updateBucketListAction = useCallback(
    async (bucketList: Record<string, BucketListItemData>) => {
      if (!roomId) return;
      soundManager.play('heart');
      if (useGameStore.getState().demoMode) {
        useGameStore.getState().demoUpdateBucketList(bucketList);
        return;
      }
      await updateNewYearBucketList(roomId, bucketList);
    },
    [roomId]
  );

  return {
    syncLocalTransform,
    triggerEmote,
    respondHug,
    collectStarAction,
    collectHeartAction,
    discoverMemoryAction,
    openGiftAction,
    danceTogetherAction,
    startCountdownAction,
    triggerFinaleAction,
    startHideAndSeekAction,
    advanceToSeekingAction,
    markFoundAction,
    markEscapedAction,
    endHideAndSeekAction,
    updateHomeAction,
    updateStyleAction,
    updateGameAction,
    setWeatherAction,
    launchLanternAction,
    toggleNewYearFireworksAction,
    updateBucketListAction,
    sendChatAction,
    addLoveNoteAction,
    boardScooterAction,
    leaveScooterAction,
    syncScooterTransform,
  };
}
