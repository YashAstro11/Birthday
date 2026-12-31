import { create } from 'zustand';
import {
  createDefaultAtmosphere,
  createDefaultAvatarStyle,
  createDefaultHome,
  createDefaultNewYear,
  createDefaultScooter,
  createDefaultWorld,
} from '@/firebase/rooms';
import {
  ActiveModal,
  AnimationState,
  AreaId,
  FloatingEffectItem,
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
  Room,
  WeatherMode,
} from '@/types/multiplayer';

export interface ToastNotification {
  id: string;
  text: string;
  tone: 'info' | 'magic' | 'love';
}

interface GameStoreState {
  roomId: string | null;
  localRole: PlayerRole | null;
  localUid: string | null;
  demoMode: boolean;
  firebaseConnected: boolean;
  connectionError: string | null;
  room: Room | null;
  currentArea: AreaId;
  activeModal: ActiveModal;
  interactPrompt: { id: string; label: string } | null;
  toast: ToastNotification | null;
  floatingEffects: FloatingEffectItem[];
  localEmote: { animation: AnimationState; until: number } | null;
  hugTargetPosition: PlayerPosition | null;
  teleportTarget: PlayerPosition | null;
  capturedPhotoUrl: string | null;
  graphicsQuality: 'balanced' | 'high';
  isUnderground: boolean;
  insideBuildingId: string | null;
  dayNightMode: 'auto' | 'morning' | 'sunset' | 'night';
  timeOfDayLabel: string;
  isMuted: boolean;
  audioUnlocked: boolean;
  sceneReady: boolean;

  setSession: (params: {
    roomId: string;
    localRole: PlayerRole;
    localUid: string;
    demoMode?: boolean;
  }) => void;
  setRoom: (room: Room | null) => void;
  setFirebaseConnected: (connected: boolean) => void;
  setConnectionError: (error: string | null) => void;
  setCurrentArea: (area: AreaId) => void;
  setActiveModal: (modal: ActiveModal) => void;
  setInteractPrompt: (prompt: { id: string; label: string } | null) => void;
  showToast: (text: string, tone?: 'info' | 'magic' | 'love') => void;
  clearToast: () => void;
  addFloatingEffect: (
    kind: FloatingEffectItem['kind'],
    position: PlayerPosition
  ) => void;
  pruneFloatingEffects: () => void;
  triggerLocalEmote: (animation: AnimationState, durationMs?: number) => void;
  setHugTargetPosition: (pos: PlayerPosition | null) => void;
  setTeleportTarget: (pos: PlayerPosition | null) => void;
  setCapturedPhotoUrl: (url: string | null) => void;
  setGraphicsQuality: (quality: 'balanced' | 'high') => void;
  setIsUnderground: (underground: boolean) => void;
  setInsideBuildingId: (id: string | null) => void;
  setDayNightMode: (mode: 'auto' | 'morning' | 'sunset' | 'night') => void;
  setTimeOfDayLabel: (label: string) => void;
  setMuted: (muted: boolean) => void;
  setAudioUnlocked: (unlocked: boolean) => void;
  setSceneReady: (ready: boolean) => void;

  // Demo mode local mutations (used only when Firebase is not configured)
  demoCollectStar: (starId: StarId) => boolean;
  demoCollectHeart: (heartId: HeartId) => boolean;
  demoDiscoverMemory: (memoryId: string) => void;
  demoMarkGiftOpened: () => void;
  demoMarkDancedTogether: () => void;
  demoStartCountdown: () => void;
  demoTriggerFinale: () => void;
  demoStartHideAndSeek: (seeker: PlayerRole, hider: PlayerRole, round: number) => void;
  demoAdvanceHideAndSeek: () => void;
  demoFoundHideAndSeek: () => void;
  demoEscapedHideAndSeek: () => void;
  demoEndHideAndSeek: () => void;
  demoUpdateHome: (home: HomeSyncData) => void;
  demoUpdateStyle: (role: PlayerRole, style: AvatarStyleConfig) => void;
  demoUpdateArcadeGame: <K extends keyof GamesSyncData>(
    gameKey: K,
    data: GamesSyncData[K]
  ) => void;
  demoSetWeather: (weather: WeatherMode) => void;
  demoLaunchLantern: (
    from: PlayerRole,
    wish: string,
    color: string,
    x: number,
    z: number
  ) => void;
  demoToggleNewYearFireworks: (active: boolean) => void;
  demoUpdateBucketList: (bucketList: Record<string, BucketListItemData>) => void;
  demoSendChat: (role: PlayerRole, text: string) => void;
  demoAddLoveNote: (from: PlayerRole, text: string) => void;
  demoBoardScooter: (role: PlayerRole, seat: 'driver' | 'passenger') => 'driver' | 'passenger' | null;
  demoLeaveScooter: (role: PlayerRole) => void;
  demoUpdateScooterTransform: (position: PlayerPosition, rotation: number) => void;
  resetSession: () => void;
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  roomId: null,
  localRole: null,
  localUid: null,
  demoMode: false,
  firebaseConnected: false,
  connectionError: null,
  room: null,
  currentArea: 'welcome',
  activeModal: null,
  interactPrompt: null,
  toast: null,
  floatingEffects: [],
  localEmote: null,
  hugTargetPosition: null,
  teleportTarget: null,
  capturedPhotoUrl: null,
  graphicsQuality: 'balanced',
  isUnderground: false,
  insideBuildingId: null,
  dayNightMode: 'auto',
  timeOfDayLabel: 'Day',
  isMuted: false,
  audioUnlocked: false,
  sceneReady: false,

  setSession: ({ roomId, localRole, localUid, demoMode = false }) =>
    set({
      roomId,
      localRole,
      localUid,
      demoMode,
      connectionError: null,
      room: demoMode
        ? {
            roomId,
            createdAt: Date.now(),
            status: 'active',
            players: {
              [localRole]: {
                uid: localUid,
                name: localRole === 'yash' ? 'Yash' : 'Mukku',
                position: {
                  x: localRole === 'yash' ? -2.2 : 2.2,
                  y: 0,
                  z: 5.5,
                },
                rotation: Math.PI,
                animation: 'idle',
                area: 'welcome',
                lastSeen: Date.now(),
                connected: true,
                style: createDefaultAvatarStyle(localRole),
              },
            },
            world: createDefaultWorld(),
            interactions: {},
            home: createDefaultHome(),
            scooter: createDefaultScooter(),
            atmosphere: createDefaultAtmosphere(),
            newYear: createDefaultNewYear(),
          }
        : get().room,
    }),

  setRoom: (room) => set({ room }),
  setFirebaseConnected: (firebaseConnected) => set({ firebaseConnected }),
  setConnectionError: (connectionError) => set({ connectionError }),
  setCurrentArea: (currentArea) => set({ currentArea }),
  setActiveModal: (activeModal) => set({ activeModal }),
  setInteractPrompt: (interactPrompt) => set({ interactPrompt }),

  showToast: (text, tone = 'magic') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set({ toast: { id, text, tone } });
  },

  clearToast: () => set({ toast: null }),

  addFloatingEffect: (kind, position) => {
    const item: FloatingEffectItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kind,
      position: { ...position },
      createdAt: Date.now(),
    };
    set((state) => ({
      floatingEffects: [...state.floatingEffects.slice(-18), item],
    }));
  },

  pruneFloatingEffects: () => {
    const now = Date.now();
    set((state) => ({
      floatingEffects: state.floatingEffects.filter((e) => now - e.createdAt < 2600),
    }));
  },

  triggerLocalEmote: (animation, durationMs = 2400) => {
    set({
      localEmote: {
        animation,
        until: Date.now() + durationMs,
      },
    });
  },

  setHugTargetPosition: (hugTargetPosition) => set({ hugTargetPosition }),
  setTeleportTarget: (teleportTarget) => set({ teleportTarget }),
  setCapturedPhotoUrl: (capturedPhotoUrl) => set({ capturedPhotoUrl }),
  setGraphicsQuality: (graphicsQuality) => set({ graphicsQuality }),
  setIsUnderground: (isUnderground) => set({ isUnderground }),
  setInsideBuildingId: (insideBuildingId) => set({ insideBuildingId }),
  setDayNightMode: (dayNightMode) => set({ dayNightMode }),
  setTimeOfDayLabel: (timeOfDayLabel) => set({ timeOfDayLabel }),
  setMuted: (isMuted) => set({ isMuted }),
  setAudioUnlocked: (audioUnlocked) => set({ audioUnlocked }),
  setSceneReady: (sceneReady) => set({ sceneReady }),

  demoCollectStar: (starId) => {
    const room = get().room;
    if (!room || room.world.collectedStars[starId]) return false;
    const collectedStars = { ...room.world.collectedStars, [starId]: true };
    const allStars = Boolean(
      collectedStars['star-1'] && collectedStars['star-2'] && collectedStars['star-3']
    );
    const allHearts = Boolean(
      room.world.collectedHearts['heart-1'] &&
        room.world.collectedHearts['heart-2'] &&
        room.world.collectedHearts['heart-3'] &&
        room.world.collectedHearts['heart-4'] &&
        room.world.collectedHearts['heart-5']
    );
    set({
      room: {
        ...room,
        world: {
          ...room.world,
          collectedStars,
          unlockedAreas: {
            ...room.world.unlockedAreas,
            funfair: room.world.unlockedAreas.funfair || allStars,
            kingdom: room.world.unlockedAreas.kingdom || (allStars && allHearts),
          },
          birthdayUnlocked: room.world.birthdayUnlocked || (allStars && allHearts),
        },
      },
    });
    return true;
  },

  demoCollectHeart: (heartId) => {
    const room = get().room;
    if (!room || room.world.collectedHearts[heartId]) return false;
    const collectedHearts = { ...room.world.collectedHearts, [heartId]: true };
    const allStars = Boolean(
      room.world.collectedStars['star-1'] &&
        room.world.collectedStars['star-2'] &&
        room.world.collectedStars['star-3']
    );
    const allHearts = Boolean(
      collectedHearts['heart-1'] &&
        collectedHearts['heart-2'] &&
        collectedHearts['heart-3'] &&
        collectedHearts['heart-4'] &&
        collectedHearts['heart-5']
    );
    set({
      room: {
        ...room,
        world: {
          ...room.world,
          collectedHearts,
          unlockedAreas: {
            ...room.world.unlockedAreas,
            kingdom: room.world.unlockedAreas.kingdom || (allStars && allHearts),
          },
          birthdayUnlocked: room.world.birthdayUnlocked || (allStars && allHearts),
        },
      },
    });
    return true;
  },

  demoDiscoverMemory: (memoryId) => {
    const room = get().room;
    if (!room) return;
    set({
      room: {
        ...room,
        world: {
          ...room.world,
          discoveredMemories: {
            ...room.world.discoveredMemories,
            [memoryId]: true,
          },
        },
      },
    });
  },

  demoMarkGiftOpened: () => {
    const room = get().room;
    if (!room) return;
    set({
      room: {
        ...room,
        world: { ...room.world, giftOpened: true },
      },
    });
  },

  demoMarkDancedTogether: () => {
    const room = get().room;
    if (!room) return;
    set({
      room: {
        ...room,
        world: { ...room.world, dancedTogether: true },
      },
    });
  },

  demoStartCountdown: () => {
    const room = get().room;
    if (!room || !room.world.birthdayUnlocked || room.world.countdownStartedAt) return;
    set({
      room: {
        ...room,
        world: { ...room.world, countdownStartedAt: Date.now() },
      },
    });
  },

  demoTriggerFinale: () => {
    const room = get().room;
    if (!room || !room.world.birthdayUnlocked) return;
    set({
      room: {
        ...room,
        status: 'celebrating',
        world: { ...room.world, finaleTriggered: true },
      },
    });
  },

  demoStartHideAndSeek: (seeker, hider, round) => {
    const room = get().room;
    if (!room) return;
    set({
      room: {
        ...room,
        hideAndSeek: {
          phase: 'hiding',
          seeker,
          hider,
          startedAt: Date.now(),
          hideDurationSec: 20,
          seekDurationSec: 90,
          round,
        },
      },
    });
  },

  demoAdvanceHideAndSeek: () => {
    const room = get().room;
    if (!room?.hideAndSeek || room.hideAndSeek.phase !== 'hiding') return;
    set({
      room: {
        ...room,
        hideAndSeek: {
          ...room.hideAndSeek,
          phase: 'seeking',
          startedAt: Date.now(),
        },
      },
    });
  },

  demoFoundHideAndSeek: () => {
    const room = get().room;
    if (!room?.hideAndSeek || room.hideAndSeek.phase !== 'seeking') return;
    set({
      room: {
        ...room,
        hideAndSeek: {
          ...room.hideAndSeek,
          phase: 'found',
          startedAt: Date.now(),
        },
      },
    });
  },

  demoEscapedHideAndSeek: () => {
    const room = get().room;
    if (!room?.hideAndSeek || room.hideAndSeek.phase !== 'seeking') return;
    set({
      room: {
        ...room,
        hideAndSeek: {
          ...room.hideAndSeek,
          phase: 'escaped',
          startedAt: Date.now(),
        },
      },
    });
  },

  demoEndHideAndSeek: () => {
    const room = get().room;
    if (!room?.hideAndSeek) return;
    set({
      room: {
        ...room,
        hideAndSeek: {
          ...room.hideAndSeek,
          phase: 'idle',
        },
      },
    });
  },

  demoUpdateHome: (home) => {
    const room = get().room;
    if (!room) return;
    set({
      room: {
        ...room,
        home,
      },
    });
  },

  demoSendChat: (role, text) => {
    const room = get().room;
    if (!room) return;
    set({
      room: {
        ...room,
        interactions: {
          ...room.interactions,
          chat: {
            ...room.interactions?.chat,
            [role]: {
              text: text.trim().slice(0, 120),
              timestamp: Date.now(),
            },
          },
        },
      },
    });
  },

  demoAddLoveNote: (from, text) => {
    const room = get().room;
    if (!room) return;
    const baseHome = room.home ?? createDefaultHome();
    const noteId = `note-${Date.now()}`;
    set({
      room: {
        ...room,
        home: {
          ...baseHome,
          loveNotes: {
            ...baseHome.loveNotes,
            [noteId]: {
              from,
              text: text.trim().slice(0, 200),
              createdAt: Date.now(),
            },
          },
        },
      },
    });
  },

  demoBoardScooter: (role, seat) => {
    const room = get().room;
    if (!room) return null;
    const base = room.scooter ?? createDefaultScooter();
    if (seat === 'driver') {
      if (base.driver !== 'none' && base.driver !== role) return null;
      set({
        room: {
          ...room,
          scooter: {
            ...base,
            driver: role,
            passenger: base.passenger === role ? 'none' : base.passenger,
          },
        },
      });
      return 'driver';
    }
    if (base.passenger !== 'none' && base.passenger !== role) return null;
    set({
      room: {
        ...room,
        scooter: {
          ...base,
          passenger: role,
          driver: base.driver === role ? 'none' : base.driver,
        },
      },
    });
    return 'passenger';
  },

  demoLeaveScooter: (role) => {
    const room = get().room;
    if (!room || !room.scooter) return;
    set({
      room: {
        ...room,
        scooter: {
          ...room.scooter,
          driver: room.scooter.driver === role ? 'none' : room.scooter.driver,
          passenger: room.scooter.passenger === role ? 'none' : room.scooter.passenger,
        },
      },
    });
  },

  demoUpdateStyle: (role, style) => {
    const room = get().room;
    if (!room) return;
    const player = room.players[role];
    if (!player) return;
    set({
      room: {
        ...room,
        players: {
          ...room.players,
          [role]: {
            ...player,
            style,
          },
        },
      },
    });
  },

  demoUpdateArcadeGame: (gameKey, data) => {
    const room = get().room;
    if (!room) return;
    set({
      room: {
        ...room,
        games: {
          ...room.games,
          [gameKey]: data,
        },
      },
    });
  },

  demoSetWeather: (weather) => {
    const room = get().room;
    if (!room) return;
    const base = room.atmosphere ?? createDefaultAtmosphere();
    set({
      room: {
        ...room,
        atmosphere: {
          ...base,
          weather,
        },
      },
    });
  },

  demoLaunchLantern: (from, wish, color, x, z) => {
    const room = get().room;
    if (!room) return;
    const base = room.atmosphere ?? createDefaultAtmosphere();
    const id = `lantern-${Date.now()}`;
    set({
      room: {
        ...room,
        atmosphere: {
          ...base,
          lanterns: {
            ...base.lanterns,
            [id]: {
              from,
              wish: wish.trim().slice(0, 120),
              color,
              x,
              z,
              createdAt: Date.now(),
            },
          },
        },
      },
    });
  },

  demoToggleNewYearFireworks: (active) => {
    const room = get().room;
    if (!room) return;
    const base = room.newYear ?? createDefaultNewYear();
    set({
      room: {
        ...room,
        newYear: {
          ...base,
          fireworksActive: active,
          fireworksTriggeredAt: active ? Date.now() : null,
        },
      },
    });
  },

  demoUpdateBucketList: (bucketList) => {
    const room = get().room;
    if (!room) return;
    const base = room.newYear ?? createDefaultNewYear();
    set({
      room: {
        ...room,
        newYear: {
          ...base,
          bucketList,
        },
      },
    });
  },

  demoUpdateScooterTransform: (position, rotation) => {
    const room = get().room;
    if (!room) return;
    const base = room.scooter ?? createDefaultScooter();
    set({
      room: {
        ...room,
        scooter: {
          ...base,
          position: { ...position },
          rotation,
        },
      },
    });
  },

  resetSession: () =>
    set({
      roomId: null,
      localRole: null,
      localUid: null,
      demoMode: false,
      firebaseConnected: false,
      connectionError: null,
      room: null,
      currentArea: 'welcome',
      activeModal: null,
      interactPrompt: null,
      toast: null,
      floatingEffects: [],
      localEmote: null,
      hugTargetPosition: null,
      sceneReady: false,
    }),
}));
