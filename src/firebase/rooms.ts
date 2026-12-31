import {
  get,
  onValue,
  ref,
  runTransaction,
  serverTimestamp,
  set,
  update,
} from 'firebase/database';
import { DEFAULT_BUCKET_LIST } from '@/config/newYear';
import { SCOOTER_DEFAULT_POS, SPAWN_POSITIONS } from '@/config/world';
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
  AtmosphereSyncData,
  AvatarStyleConfig,
  BucketListItemData,
  GamesSyncData,
  HideAndSeekState,
  HomeSyncData,
  HugRequestData,
  NewYearSyncData,
  PlayerSyncData,
  Room,
  ScooterSyncData,
  WeatherMode,
  WorldSyncData,
} from '@/types/multiplayer';
import { getFirebaseServices } from './config';

const ROOM_CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRoomId(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += ROOM_CHARSET[Math.floor(Math.random() * ROOM_CHARSET.length)];
  }
  return `MUKKU-${code}`;
}

export function normalizeRoomId(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
}

export function createDefaultWorld(): WorldSyncData {
  return {
    collectedStars: {
      'star-1': false,
      'star-2': false,
      'star-3': false,
    },
    collectedHearts: {
      'heart-1': false,
      'heart-2': false,
      'heart-3': false,
      'heart-4': false,
      'heart-5': false,
    },
    discoveredMemories: {},
    unlockedAreas: {
      welcome: true,
      garden: true,
      bridge: true,
      funfair: false,
      kingdom: false,
    },
    birthdayUnlocked: false,
    giftOpened: false,
    dancedTogether: false,
    currentEvent: 'none',
    countdownStartedAt: null,
    finaleTriggered: false,
  };
}

export function createDefaultAvatarStyle(role: PlayerRole): AvatarStyleConfig {
  return {
    outfit: 'classic',
    headwear: role === 'mukku' ? 'birthday-crown' : 'none',
    glasses: 'none',
    aura: 'none',
  };
}

export function createDefaultHome(): HomeSyncData {
  return {
    wallTheme: 'cream-blush',
    rugStyle: 'heart-plush',
    decor: {
      fairyLights: true,
      coupleSofa: true,
      indoorTree: true,
      bookshelf: false,
      teaTable: true,
      starLamp: true,
      heartWallArt: true,
      musicCorner: false,
    },
    pet: {
      type: 'puppy',
      name: 'Mochi',
    },
  };
}

export function createDefaultScooter(): ScooterSyncData {
  return {
    position: { ...SCOOTER_DEFAULT_POS },
    rotation: 0.4,
    driver: 'none',
    passenger: 'none',
  };
}

export function createDefaultAtmosphere(): AtmosphereSyncData {
  return {
    weather: 'clear',
    lanterns: {},
  };
}

export function createDefaultNewYear(): NewYearSyncData {
  return {
    fireworksActive: false,
    fireworksTriggeredAt: null,
    bucketList: { ...DEFAULT_BUCKET_LIST },
  };
}

export function createInitialPlayerData(role: PlayerRole, uid: string): PlayerSyncData {
  return {
    uid,
    name: role === 'yash' ? 'Yash' : 'Mukku',
    position: { ...SPAWN_POSITIONS[role] },
    rotation: Math.PI, // Facing north (-Z) toward Welcome Sign & Memory Garden
    animation: 'idle',
    area: 'welcome',
    lastSeen: Date.now(),
    connected: true,
    style: createDefaultAvatarStyle(role),
  };
}

function areAllStarsCollected(stars: Record<StarId, boolean> | undefined): boolean {
  if (!stars) return false;
  return Boolean(stars['star-1'] && stars['star-2'] && stars['star-3']);
}

function areAllHeartsCollected(hearts: Record<HeartId, boolean> | undefined): boolean {
  if (!hearts) return false;
  return Boolean(
    hearts['heart-1'] &&
      hearts['heart-2'] &&
      hearts['heart-3'] &&
      hearts['heart-4'] &&
      hearts['heart-5']
  );
}

export async function createRoom(
  role: PlayerRole,
  uid: string,
  customRoomId?: string
): Promise<string> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');

  let roomId = generateRoomId();
  if (customRoomId && customRoomId.trim()) {
    const clean = normalizeRoomId(customRoomId);
    if (!/^[A-Z0-9-]{4,24}$/.test(clean)) {
      throw new Error('Custom code must be 4-24 letters, numbers, or hyphens (e.g. YASH-MUKKU).');
    }
    const existing = await get(ref(services.db, `rooms/${clean}`));
    if (existing.exists()) {
      throw new Error(`Room "${clean}" already exists — click Join instead!`);
    }
    roomId = clean;
  }

  const roomRef = ref(services.db, `rooms/${roomId}`);
  const initialPlayer = {
    ...createInitialPlayerData(role, uid),
    lastSeen: serverTimestamp(),
  };

  await update(roomRef, {
    createdAt: serverTimestamp(),
    status: 'waiting',
    [`players/${role}`]: initialPlayer,
    world: createDefaultWorld(),
    home: createDefaultHome(),
    scooter: createDefaultScooter(),
    atmosphere: createDefaultAtmosphere(),
    newYear: createDefaultNewYear(),
  });

  return roomId;
}

export async function inspectRoom(roomId: string): Promise<{
  exists: boolean;
  yashOccupied: boolean;
  mukkuOccupied: boolean;
  yashConnected: boolean;
  mukkuConnected: boolean;
}> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');

  const cleanId = normalizeRoomId(roomId);
  const snapshot = await get(ref(services.db, `rooms/${cleanId}`));
  if (!snapshot.exists()) {
    return {
      exists: false,
      yashOccupied: false,
      mukkuOccupied: false,
      yashConnected: false,
      mukkuConnected: false,
    };
  }

  const data = snapshot.val() as Partial<Room>;
  const yash = data.players?.yash;
  const mukku = data.players?.mukku;

  return {
    exists: true,
    yashOccupied: Boolean(yash?.uid && yash.connected),
    mukkuOccupied: Boolean(mukku?.uid && mukku.connected),
    yashConnected: Boolean(yash?.connected),
    mukkuConnected: Boolean(mukku?.connected),
  };
}

export async function joinRoom(
  roomId: string,
  role: PlayerRole,
  uid: string
): Promise<Room> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');

  const cleanId = normalizeRoomId(roomId);
  if (!cleanId) throw new Error('Invalid room code.');

  const roomRef = ref(services.db, `rooms/${cleanId}`);
  const snap = await get(roomRef);
  if (!snap.exists()) {
    throw new Error(`Room "${cleanId}" was not found. Ask your partner for a fresh invite link.`);
  }

  const playerRef = ref(services.db, `rooms/${cleanId}/players/${role}`);
  const tx = await runTransaction(playerRef, (current: PlayerSyncData | null) => {
    if (current && current.uid && current.uid !== uid && current.connected) {
      // Abort transaction by returning undefined when slot is actively held by another session
      return undefined;
    }

    const preservePosition =
      current && current.position
        ? current.position
        : { ...SPAWN_POSITIONS[role] };

    return {
      uid,
      name: role === 'yash' ? 'Yash' : 'Mukku',
      position: preservePosition,
      rotation: typeof current?.rotation === 'number' ? current.rotation : Math.PI,
      animation: 'idle' as AnimationState,
      area: current?.area ?? 'welcome',
      lastSeen: serverTimestamp(),
      connected: true,
    };
  });

  if (!tx.committed) {
    const label = role === 'yash' ? 'Yash' : 'Mukku';
    throw new Error(`${label} is already connected in this room from another device.`);
  }

  const updatedSnap = await get(roomRef);
  const roomData = updatedSnap.val() as Omit<Room, 'roomId'>;

  if (roomData.players?.yash && roomData.players?.mukku && roomData.status === 'waiting') {
    await update(roomRef, { status: 'active' });
    roomData.status = 'active';
  }

  return {
    roomId: cleanId,
    ...roomData,
  };
}

export async function updatePlayerTransform(
  roomId: string,
  role: PlayerRole,
  payload: {
    position: PlayerPosition;
    rotation: number;
    animation: AnimationState;
    area: AreaId;
  }
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  const playerRef = ref(services.db, `rooms/${roomId}/players/${role}`);
  await update(playerRef, {
    position: {
      x: Math.round(payload.position.x * 100) / 100,
      y: Math.round(payload.position.y * 100) / 100,
      z: Math.round(payload.position.z * 100) / 100,
    },
    rotation: Math.round(payload.rotation * 1000) / 1000,
    animation: payload.animation,
    area: payload.area,
    lastSeen: serverTimestamp(),
    connected: true,
  });
}

export async function collectStar(roomId: string, starId: StarId): Promise<boolean> {
  const services = getFirebaseServices();
  if (!services) return false;

  const worldRef = ref(services.db, `rooms/${roomId}/world`);
  let newlyCollected = false;

  await runTransaction(worldRef, (current: WorldSyncData | null) => {
    const world = current ?? createDefaultWorld();
    const collectedStars = {
      ...(world.collectedStars ?? { 'star-1': false, 'star-2': false, 'star-3': false }),
    };

    if (collectedStars[starId]) {
      return world;
    }

    newlyCollected = true;
    collectedStars[starId] = true;

    const allStars = areAllStarsCollected(collectedStars);
    const allHearts = areAllHeartsCollected(world.collectedHearts);

    const unlockedAreas = {
      ...(world.unlockedAreas ?? createDefaultWorld().unlockedAreas),
      funfair: world.unlockedAreas?.funfair || allStars,
      kingdom: world.unlockedAreas?.kingdom || (allStars && allHearts),
    };

    const birthdayUnlocked = Boolean(world.birthdayUnlocked || (allStars && allHearts));

    return {
      ...world,
      collectedStars,
      unlockedAreas,
      birthdayUnlocked,
      currentEvent:
        allStars && allHearts
          ? 'kingdom_unlocked'
          : allStars
            ? 'stars_complete'
            : world.currentEvent,
    };
  });

  return newlyCollected;
}

export async function collectHeart(roomId: string, heartId: HeartId): Promise<boolean> {
  const services = getFirebaseServices();
  if (!services) return false;

  const worldRef = ref(services.db, `rooms/${roomId}/world`);
  let newlyCollected = false;

  await runTransaction(worldRef, (current: WorldSyncData | null) => {
    const world = current ?? createDefaultWorld();
    const collectedHearts = {
      ...(world.collectedHearts ?? createDefaultWorld().collectedHearts),
    };

    if (collectedHearts[heartId]) {
      return world;
    }

    newlyCollected = true;
    collectedHearts[heartId] = true;

    const allStars = areAllStarsCollected(world.collectedStars);
    const allHearts = areAllHeartsCollected(collectedHearts);

    const unlockedAreas = {
      ...(world.unlockedAreas ?? createDefaultWorld().unlockedAreas),
      funfair: world.unlockedAreas?.funfair || allStars,
      kingdom: world.unlockedAreas?.kingdom || (allStars && allHearts),
    };

    const birthdayUnlocked = Boolean(world.birthdayUnlocked || (allStars && allHearts));

    return {
      ...world,
      collectedHearts,
      unlockedAreas,
      birthdayUnlocked,
      currentEvent:
        allStars && allHearts
          ? 'kingdom_unlocked'
          : allHearts
            ? 'hearts_complete'
            : world.currentEvent,
    };
  });

  return newlyCollected;
}

export async function discoverMemory(roomId: string, memoryId: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  await update(ref(services.db, `rooms/${roomId}/world/discoveredMemories`), {
    [memoryId]: true,
  });
}

export async function markGiftOpened(roomId: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  await update(ref(services.db, `rooms/${roomId}/world`), {
    giftOpened: true,
    currentEvent: 'gift_opened',
  });
}

export async function markDancedTogether(roomId: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  await update(ref(services.db, `rooms/${roomId}/world`), {
    dancedTogether: true,
    currentEvent: 'danced_together',
  });
}

export async function startCakeCountdown(roomId: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  const worldRef = ref(services.db, `rooms/${roomId}/world`);
  await runTransaction(worldRef, (current: WorldSyncData | null) => {
    if (!current || !current.birthdayUnlocked) return current;
    if (current.countdownStartedAt || current.finaleTriggered) return current;

    return {
      ...current,
      countdownStartedAt: Date.now(),
      currentEvent: 'cake_countdown',
    };
  });
}

export async function triggerBirthdayFinale(roomId: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  const worldRef = ref(services.db, `rooms/${roomId}/world`);
  await runTransaction(worldRef, (current: WorldSyncData | null) => {
    if (!current || !current.birthdayUnlocked) return current;
    if (current.finaleTriggered) return current;

    return {
      ...current,
      finaleTriggered: true,
      currentEvent: 'birthday_finale',
    };
  });

  await update(ref(services.db, `rooms/${roomId}`), {
    status: 'celebrating',
  });
}

export async function sendEmoteEvent(
  roomId: string,
  from: PlayerRole,
  type: EmoteType,
  position: PlayerPosition
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  await set(ref(services.db, `rooms/${roomId}/interactions/lastEmote`), {
    from,
    type,
    timestamp: serverTimestamp(),
    position: {
      x: Math.round(position.x * 100) / 100,
      y: Math.round(position.y * 100) / 100,
      z: Math.round(position.z * 100) / 100,
    },
  });
}

export async function sendHugRequest(
  roomId: string,
  from: PlayerRole,
  to: PlayerRole
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  await set(ref(services.db, `rooms/${roomId}/interactions/hugRequest`), {
    from,
    to,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
}

export async function respondToHugRequest(
  roomId: string,
  status: HugRequestData['status']
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  await update(ref(services.db, `rooms/${roomId}/interactions/hugRequest`), {
    status,
  });
}

export async function startHideAndSeek(
  roomId: string,
  seeker: PlayerRole,
  hider: PlayerRole,
  round: number
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  const payload: HideAndSeekState = {
    phase: 'hiding',
    seeker,
    hider,
    startedAt: Date.now(),
    hideDurationSec: 20,
    seekDurationSec: 90,
    round,
  };

  await set(ref(services.db, `rooms/${roomId}/hideAndSeek`), payload);
}

export async function advanceHideAndSeekToSeeking(roomId: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  const hsRef = ref(services.db, `rooms/${roomId}/hideAndSeek`);
  await runTransaction(hsRef, (current: HideAndSeekState | null) => {
    if (!current || current.phase !== 'hiding') return current;
    return {
      ...current,
      phase: 'seeking',
      startedAt: Date.now(),
    };
  });
}

export async function markHideAndSeekFound(roomId: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  const hsRef = ref(services.db, `rooms/${roomId}/hideAndSeek`);
  await runTransaction(hsRef, (current: HideAndSeekState | null) => {
    if (!current || current.phase !== 'seeking') return current;
    return {
      ...current,
      phase: 'found',
      startedAt: Date.now(),
    };
  });
}

export async function markHideAndSeekEscaped(roomId: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  const hsRef = ref(services.db, `rooms/${roomId}/hideAndSeek`);
  await runTransaction(hsRef, (current: HideAndSeekState | null) => {
    if (!current || current.phase !== 'seeking') return current;
    return {
      ...current,
      phase: 'escaped',
      startedAt: Date.now(),
    };
  });
}

export async function endHideAndSeek(roomId: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  await update(ref(services.db, `rooms/${roomId}/hideAndSeek`), {
    phase: 'idle',
  });
}

export async function updateHomeDecor(
  roomId: string,
  home: HomeSyncData
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  await set(ref(services.db, `rooms/${roomId}/home`), home);
}

export async function updatePlayerStyle(
  roomId: string,
  role: PlayerRole,
  style: AvatarStyleConfig
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  await set(ref(services.db, `rooms/${roomId}/players/${role}/style`), style);
}

export async function updateArcadeGame<K extends keyof GamesSyncData>(
  roomId: string,
  gameKey: K,
  data: GamesSyncData[K]
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  await set(ref(services.db, `rooms/${roomId}/games/${String(gameKey)}`), data);
}

export async function setWeatherMode(
  roomId: string,
  weather: WeatherMode
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  await set(ref(services.db, `rooms/${roomId}/atmosphere/weather`), weather);
}

export async function launchSkyLantern(
  roomId: string,
  from: PlayerRole,
  wish: string,
  color: string,
  x: number,
  z: number
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  const trimmed = wish.trim().slice(0, 120);
  if (!trimmed) return;

  const lanternId = `lantern-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await set(ref(services.db, `rooms/${roomId}/atmosphere/lanterns/${lanternId}`), {
    from,
    wish: trimmed,
    color,
    x: Number(x.toFixed(2)),
    z: Number(z.toFixed(2)),
    createdAt: serverTimestamp(),
  });
}

export async function toggleNewYearFireworks(
  roomId: string,
  active: boolean
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  await update(ref(services.db, `rooms/${roomId}/newYear`), {
    fireworksActive: active,
    fireworksTriggeredAt: active ? serverTimestamp() : null,
  });
}

export async function updateNewYearBucketList(
  roomId: string,
  bucketList: Record<string, BucketListItemData>
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  await set(ref(services.db, `rooms/${roomId}/newYear/bucketList`), bucketList);
}

export async function sendChatBubble(
  roomId: string,
  role: PlayerRole,
  text: string
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  const trimmed = text.trim().slice(0, 120);
  if (!trimmed) return;

  await set(ref(services.db, `rooms/${roomId}/interactions/chat/${role}`), {
    text: trimmed,
    timestamp: serverTimestamp(),
  });
}

export async function addHomeLoveNote(
  roomId: string,
  from: PlayerRole,
  text: string
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  const trimmed = text.trim().slice(0, 200);
  if (!trimmed) return;

  const noteId = `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await set(ref(services.db, `rooms/${roomId}/home/loveNotes/${noteId}`), {
    from,
    text: trimmed,
    createdAt: serverTimestamp(),
  });
}

export async function claimScooterSeat(
  roomId: string,
  role: PlayerRole,
  seat: 'driver' | 'passenger'
): Promise<'driver' | 'passenger' | null> {
  const services = getFirebaseServices();
  if (!services) return null;

  let assignedSeat: 'driver' | 'passenger' | null = null;
  const scooterRef = ref(services.db, `rooms/${roomId}/scooter`);

  await runTransaction(scooterRef, (current: ScooterSyncData | null) => {
    const base = current ?? createDefaultScooter();
    if (seat === 'driver') {
      if (base.driver !== 'none' && base.driver !== role) {
        return current;
      }
      assignedSeat = 'driver';
      return {
        ...base,
        driver: role,
        passenger: base.passenger === role ? 'none' : base.passenger,
      };
    }

    if (base.passenger !== 'none' && base.passenger !== role) {
      return current;
    }
    assignedSeat = 'passenger';
    return {
      ...base,
      passenger: role,
      driver: base.driver === role ? 'none' : base.driver,
    };
  });

  return assignedSeat;
}

export async function leaveScooterSeat(
  roomId: string,
  role: PlayerRole
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  const scooterRef = ref(services.db, `rooms/${roomId}/scooter`);
  await runTransaction(scooterRef, (current: ScooterSyncData | null) => {
    if (!current) return current;
    return {
      ...current,
      driver: current.driver === role ? 'none' : current.driver,
      passenger: current.passenger === role ? 'none' : current.passenger,
    };
  });
}

export async function updateScooterTransform(
  roomId: string,
  position: PlayerPosition,
  rotation: number
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;

  await update(ref(services.db, `rooms/${roomId}/scooter`), {
    position: {
      x: Number(position.x.toFixed(3)),
      y: Number(position.y.toFixed(3)),
      z: Number(position.z.toFixed(3)),
    },
    rotation: Number(rotation.toFixed(3)),
  });
}

export function subscribeToRoom(
  roomId: string,
  onUpdate: (room: Room | null) => void,
  onError: (err: Error) => void
): () => void {
  const services = getFirebaseServices();
  if (!services) {
    onError(new Error('Firebase is not configured.'));
    return () => {};
  }

  const cleanId = normalizeRoomId(roomId);
  const roomRef = ref(services.db, `rooms/${cleanId}`);
  const unsubscribe = onValue(
    roomRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onUpdate(null);
        return;
      }
      const val = snapshot.val() as Omit<Room, 'roomId'>;
      onUpdate({
        roomId: cleanId,
        ...val,
      });
    },
    (error) => {
      onError(error);
    }
  );

  return unsubscribe;
}
