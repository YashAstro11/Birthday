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
  cinemaSpot: { x: 25.5, y: 0, z: -124.0 } as PlayerPosition,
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
  {
    id: 'bench-beach-bonfire',
    label: 'Bonfire Beach Log',
    position: { x: -41.5, y: 0, z: 11.5 },
    rotationY: -Math.PI / 2,
    seatY: 0.28,
  },
  {
    id: 'bench-pier-sunset',
    label: 'Ocean Pier Sunset Bench',
    position: { x: -67.2, y: 0, z: 3.5 },
    rotationY: -Math.PI / 2,
    seatY: 0.28,
  },
  {
    id: 'bench-cafe-booth',
    label: 'Moonlight Café Booth',
    position: { x: 49.8, y: 0, z: -6.0 },
    rotationY: 0,
    seatY: 0.3,
  },
  {
    id: 'bench-forest-swing',
    label: 'Flower Forest Swing',
    position: { x: -38.0, y: 0, z: -42.5 },
    rotationY: 0.4,
    seatY: 0.42,
  },
  {
    id: 'bench-cloud-island',
    label: 'Cloud Horizon Bench',
    position: { x: -36.0, y: 14.0, z: -67.5 },
    rotationY: 0,
    seatY: 14.28,
  },
  {
    id: 'bench-castle-throne',
    label: 'Royal Couple Throne',
    position: { x: 0, y: 0, z: -187.0 },
    rotationY: 0,
    seatY: 0.36,
  },
  {
    id: 'bench-cinema',
    label: 'Starlight Cinema Couch',
    position: { x: 25.5, y: 0, z: -120.5 },
    rotationY: Math.PI,
    seatY: 0.32,
  },
];

export const HOME_SPOT = {
  center: { x: -23.0, y: 0, z: 4.5 } as PlayerPosition,
  decorPanel: { x: -19.6, y: 0, z: 2.0 } as PlayerPosition,
  signSpot: { x: -16.8, y: 0, z: 2.0 } as PlayerPosition,
  petSpot: { x: -24.3, y: 0, z: 6.3 } as PlayerPosition,
};

export const SCOOTER_DEFAULT_POS: PlayerPosition = { x: -13.5, y: 0, z: 7.5 };

export const LANTERN_DOCK_SPOT: PlayerPosition = { x: -4.2, y: 0, z: -31.0 };

export const NEW_YEAR_ARCH_SPOT: PlayerPosition = { x: 0, y: 0, z: 10.8 };

export const BEACH_SPOTS = {
  center: { x: -45.0, y: 0, z: 3.5 } as PlayerPosition,
  bonfire: { x: -44.0, y: 0, z: 11.5 } as PlayerPosition,
  juiceCounter: { x: -43.5, y: 0, z: -7.6 } as PlayerPosition,
  lighthouse: { x: -72.0, y: 0, z: 3.5 } as PlayerPosition,
};

export const FOREST_SKY_SPOTS = {
  balloonLaunch: { x: -26.5, y: 0, z: -44.5 } as PlayerPosition,
  cloudReturn: { x: -30.5, y: 14.0, z: -60.0 } as PlayerPosition,
  cloudSpawn: { x: -35.5, y: 14.0, z: -61.5 } as PlayerPosition,
  cloudTelescope: { x: -40.5, y: 14.0, z: -66.5 } as PlayerPosition,
};

export const DOWNTOWN_SPOTS = {
  skyTowerLobby: { x: 26.0, y: 0, z: -6.0 } as PlayerPosition,
  elevatorDown: { x: 28.2, y: 0, z: -6.0 } as PlayerPosition,
  elevatorUp: { x: 28.2, y: 7.5, z: -6.0 } as PlayerPosition,
  rooftopSpawn: { x: 25.5, y: 7.5, z: -6.0 } as PlayerPosition,
  fountain: { x: 23.5, y: 0, z: 7.5 } as PlayerPosition,
  cafeCounter: { x: 52.0, y: 0, z: -8.3 } as PlayerPosition,
  flowerStall: { x: 52.5, y: 0, z: 7.5 } as PlayerPosition,
};

export const RIDES_CONFIG = {
  ferris: {
    cx: -11.5,
    cy: 6.8,
    cz: -122,
    radius: 4.4,
    speed: 0.28,
    exitPos: { x: -11.5, y: 0, z: -117.2 } as PlayerPosition,
  },
  carousel: {
    cx: 11.5,
    cz: -120,
    radius: 2.2,
    speed: 0.65,
    seatY: 1.35,
    exitPos: { x: 11.5, y: 0, z: -115.6 } as PlayerPosition,
  },
};

export interface CityLandmark {
  id: string;
  label: string;
  areaId: AreaId;
  position: PlayerPosition;
  color: string;
}

export const CITY_LANDMARKS: CityLandmark[] = [
  { id: 'beach', label: 'Sunset Beach & Pier', areaId: 'welcome', position: { x: -45.0, y: 0, z: 3.5 }, color: '#ffc896' },
  { id: 'home', label: 'Our Home ♥', areaId: 'welcome', position: { x: -17.0, y: 0, z: 4.5 }, color: '#ffb8d9' },
  { id: 'welcome', label: 'Welcome Plaza', areaId: 'welcome', position: { x: 0, y: 0, z: 5.5 }, color: '#a9dcff' },
  { id: 'downtown', label: 'Downtown Sky Tower', areaId: 'welcome', position: { x: 20.5, y: 0, z: 2.0 }, color: '#ffd86b' },
  { id: 'cafe', label: 'Moonlight Date Café', areaId: 'welcome', position: { x: 48.0, y: 0, z: 0 }, color: '#ff9fc7' },
  { id: 'garden', label: 'Memory Park', areaId: 'garden', position: { x: 0, y: 0, z: -29.0 }, color: '#b8f2e6' },
  { id: 'forest', label: 'Whispering Forest', areaId: 'garden', position: { x: -29.0, y: 0, z: -37.0 }, color: '#87d9a7' },
  { id: 'cloud', label: 'Cloud Sky Island 🎈', areaId: 'bridge', position: { x: -35.5, y: 14.0, z: -61.5 }, color: '#fff3ff' },
  { id: 'bridge', label: 'Starry Skyway', areaId: 'bridge', position: { x: 0, y: 0.5, z: -58.0 }, color: '#9b7ede' },
  { id: 'funfair', label: 'Love Funfair', areaId: 'funfair', position: { x: 0, y: 0, z: -116.0 }, color: '#ff8fb1' },
  { id: 'cinema', label: 'Starlight Cinema 🎬', areaId: 'funfair', position: { x: 21.5, y: 0, z: -120.5 }, color: '#ffd86b' },
  { id: 'kingdom', label: 'Birthday Castle', areaId: 'kingdom', position: { x: 0, y: 0, z: -162.0 }, color: '#ffd86b' },
  { id: 'throne', label: 'Castle Throne Hall 👑', areaId: 'kingdom', position: { x: 0, y: 0, z: -180.5 }, color: '#ffd86b' },
];

export const STARRY_BRIDGE_COMPLETE_MESSAGE = 'Every little star brought us closer.';
