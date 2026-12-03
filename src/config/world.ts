import { AreaId, HeartId, PlayerPosition, PlayerRole, StarId } from '@/types/game';

export const PALETTE = {
  lavender: '#d8c7ff',
  babyPink: '#ffb8d9',
  skyBlue: '#a9dcff',
  cream: '#fff8ef',
  softPurple: '#9b7ede',
  goldenYellow: '#ffd86b',
  mint: '#b8f2e6',
  coral: '#ff8fb1',
  nightSky: '#1c1842',
  sunsetTop: '#a389f4',
  sunsetBottom: '#ffd6e8',
} as const;

export interface AreaMetadata {
  id: AreaId;
  name: string;
  subtitle: string;
  center: PlayerPosition;
  zRange: [number, number];
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  ambientIntensity: number;
}

export const AREAS: Record<AreaId, AreaMetadata> = {
  welcome: {
    id: 'welcome',
    name: 'Welcome Island',
    subtitle: 'Where our little universe begins',
    center: { x: 0, y: 0, z: 0 },
    zRange: [-18, 18],
    skyTop: '#9fc9ff',
    skyBottom: '#ffe0f0',
    fogColor: '#e8dcff',
    ambientIntensity: 0.9,
  },
  garden: {
    id: 'garden',
    name: 'Memory Garden',
    subtitle: 'Lanterns, blossoms & quiet moments',
    center: { x: 0, y: 0, z: -36 },
    zRange: [-51, -18],
    skyTop: '#b79ced',
    skyBottom: '#ffd8e8',
    fogColor: '#ebd4f5',
    ambientIntensity: 0.85,
  },
  bridge: {
    id: 'bridge',
    name: 'Starry Bridge',
    subtitle: 'Every little star brought us closer',
    center: { x: 0, y: 0.5, z: -76 },
    zRange: [-103, -51],
    skyTop: '#151238',
    skyBottom: '#3e2d7a',
    fogColor: '#271e59',
    ambientIntensity: 0.65,
  },
  funfair: {
    id: 'funfair',
    name: 'Love Funfair',
    subtitle: 'Lights, laughter & dancing under balloons',
    center: { x: 0, y: 0, z: -122 },
    zRange: [-144, -103],
    skyTop: '#6e5bd2',
    skyBottom: '#ffc4df',
    fogColor: '#c9a9ef',
    ambientIntensity: 0.85,
  },
  kingdom: {
    id: 'kingdom',
    name: 'Birthday Kingdom',
    subtitle: 'A castle built just for Mukku',
    center: { x: 0, y: 0, z: -172 },
    zRange: [-200, -144],
    skyTop: '#261b5c',
    skyBottom: '#f9b7d6',
    fogColor: '#6f4c9c',
    ambientIntensity: 0.82,
  },
};

export const SPAWN_POSITIONS: Record<PlayerRole, PlayerPosition> = {
  yash: { x: -2.2, y: 0, z: 5.5 },
  mukku: { x: 2.2, y: 0, z: 5.5 },
};

export const WELCOME_SIGN = {
  position: { x: 0, y: 0, z: -2.5 } as PlayerPosition,
  text: 'Somewhere between two distant places, there is a little world where we meet.',
};

export const PORTAL_POSITIONS = {
  welcomeToGarden: { x: 0, y: 0, z: -13.5 } as PlayerPosition,
  gardenToWelcome: { x: 0, y: 0, z: -22.5 } as PlayerPosition,
  bridgeGate: { x: 0, y: 0.5, z: -100.5 } as PlayerPosition,
  castleGate: { x: 0, y: 0, z: -149.5 } as PlayerPosition,
};

export interface StarConfig {
  id: StarId;
  label: string;
  position: PlayerPosition;
}

export const STAR_COLLECTIBLES: StarConfig[] = [
  { id: 'star-1', label: 'Star of Patience', position: { x: -7, y: 1.7, z: -64 } },
  { id: 'star-2', label: 'Star of Laughter', position: { x: 7, y: 1.7, z: -78 } },
  { id: 'star-3', label: 'Star of Togetherness', position: { x: 0, y: 1.8, z: -92 } },
];

export interface HeartConfig {
  id: HeartId;
  label: string;
  position: PlayerPosition;
}

export const HEART_COLLECTIBLES: HeartConfig[] = [
  { id: 'heart-1', label: 'Sweet Heart', position: { x: -9.5, y: 1.4, z: -112 } },
  { id: 'heart-2', label: 'Joyful Heart', position: { x: 9.5, y: 1.4, z: -112 } },
  { id: 'heart-3', label: 'Dreamy Heart', position: { x: -12.5, y: 1.4, z: -130 } },
  { id: 'heart-4', label: 'Warm Heart', position: { x: 12.5, y: 1.4, z: -130 } },
  { id: 'heart-5', label: 'Dancing Heart', position: { x: 0, y: 1.7, z: -120 } },
];

export const FUNFAIR_SPOTS = {
  danceStage: { x: 0, y: 0.15, z: -120, radius: 4.0 },
  giftBox: { x: -6.5, y: 0, z: -131.5 } as PlayerPosition,
  photoSpot: { x: 6.5, y: 0, z: -131.5 } as PlayerPosition,
};

export const CAKE_SPOT = {
  position: { x: 0, y: 0, z: -170 } as PlayerPosition,
  triggerRadius: 5.5,
  countdownSeconds: 3,
};

export interface BenchConfig {
  id: string;
  label: string;
  position: PlayerPosition;
  rotationY: number;
  seatY: number;
}

export const BENCHES: BenchConfig[] = [
  {
    id: 'bench-welcome',
    label: 'Sunset Lookout Bench',
    position: { x: -5.4, y: 0, z: 9.8 },
    rotationY: 0.25,
    seatY: 0.26,
  },
  {
    id: 'bench-garden',
    label: 'Pondside Memory Bench',
    position: { x: 0, y: 0, z: -31.2 },
    rotationY: Math.PI,
    seatY: 0.26,
  },
  {
    id: 'bench-home-sofa',
    label: 'Living Room Sofa',
    position: { x: -23.0, y: 0, z: 7.2 },
    rotationY: Math.PI,
    seatY: 0.28,
  },
  {
    id: 'bench-home-bed',
    label: 'Cozy Home Bed',
    position: { x: -25.8, y: 0, z: 2.2 },
    rotationY: Math.PI / 2,
    seatY: 0.34,
  },
];

export const HOME_SPOT = {
  center: { x: -23.0, y: 0, z: 4.5 } as PlayerPosition,
  decorPanel: { x: -19.6, y: 0, z: 2.0 } as PlayerPosition,
  signSpot: { x: -16.8, y: 0, z: 2.0 } as PlayerPosition,
};

export const STARRY_BRIDGE_COMPLETE_MESSAGE = 'Every little star brought us closer.';
