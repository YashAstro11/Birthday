import { AREAS } from '@/config/world';
import { AreaId, PlayerPosition } from '@/types/game';
import { WorldSyncData } from '@/types/multiplayer';

interface WalkableCircle {
  type: 'circle';
  cx: number;
  cz: number;
  radius: number;
  y: number;
}

interface WalkableBox {
  type: 'box';
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  y: number;
}

type WalkableSurface = WalkableCircle | WalkableBox;

const SURFACES: WalkableSurface[] = [
  // Area 1: Welcome Island
  { type: 'circle', cx: 0, cz: 0, radius: 15.2, y: 0 },
  // Bridge Welcome -> Memory Garden
  { type: 'box', minX: -3.2, maxX: 3.2, minZ: -22.5, maxZ: -13.0, y: 0 },
  // Area 2: Memory Garden
  { type: 'circle', cx: 0, cz: -36, radius: 15.2, y: 0 },
  // Ramp/Entrance Garden -> Starry Bridge
  { type: 'box', minX: -3.2, maxX: 3.2, minZ: -54.0, maxZ: -49.0, y: 0.25 },
  // Area 3: Starry Bridge main walkway
  { type: 'box', minX: -3.3, maxX: 3.3, minZ: -104.5, maxZ: -52.5, y: 0.5 },
  // Star 1 left side path + pad
  { type: 'box', minX: -7.5, maxX: -2.0, minZ: -66.0, maxZ: -62.0, y: 0.5 },
  { type: 'circle', cx: -7, cz: -64, radius: 3.6, y: 0.5 },
  // Star 2 right side path + pad
  { type: 'box', minX: 2.0, maxX: 7.5, minZ: -80.0, maxZ: -76.0, y: 0.5 },
  { type: 'circle', cx: 7, cz: -78, radius: 3.6, y: 0.5 },
  // Area 4: Love Funfair
  { type: 'box', minX: -17.5, maxX: 17.5, minZ: -140.5, maxZ: -103.5, y: 0 },
  // Bridge Funfair -> Birthday Kingdom
  { type: 'box', minX: -3.4, maxX: 3.4, minZ: -153.5, maxZ: -139.5, y: 0 },
  // Area 5: Birthday Kingdom
  { type: 'circle', cx: 0, cz: -172, radius: 19.2, y: 0 },
];

interface ObstacleCircle {
  cx: number;
  cz: number;
  radius: number;
}

// Solid props (cottages, giant cake, ferris wheel base, carousel base, pond center)
const SOLID_OBSTACLES: ObstacleCircle[] = [
  // Welcome Island cottages
  { cx: -8.5, cz: -4.5, radius: 2.4 },
  { cx: 8.5, cz: -3.5, radius: 2.4 },
  // Memory Garden pond (walk around the rim)
  { cx: 0, cz: -36, radius: 3.4 },
  // Love Funfair Ferris Wheel & Carousel pillars
  { cx: -11.5, cz: -122, radius: 2.6 },
  { cx: 11.5, cz: -120, radius: 3.0 },
  // Birthday Cake core
  { cx: 0, cz: -170, radius: 2.3 },
];

function isPointOnSurface(x: number, z: number, s: WalkableSurface): boolean {
  if (s.type === 'circle') {
    const dx = x - s.cx;
    const dz = z - s.cz;
    return dx * dx + dz * dz <= s.radius * s.radius;
  }
  return x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ;
}

export function getGroundHeight(x: number, z: number): number | null {
  let highest: number | null = null;
  for (const s of SURFACES) {
    if (isPointOnSurface(x, z, s)) {
      if (highest === null || s.y > highest) {
        highest = s.y;
      }
    }
  }
  return highest;
}

export function resolveWorldMovement(
  prev: PlayerPosition,
  nextX: number,
  nextZ: number,
  world: WorldSyncData
): { x: number; z: number; groundY: number; blockedReason?: string } {
  let x = nextX;
  let z = nextZ;
  let blockedReason: string | undefined;

  // Enforce Starry Bridge -> Love Funfair barrier until 3 stars collected
  const allStars = Boolean(
    world.collectedStars['star-1'] &&
      world.collectedStars['star-2'] &&
      world.collectedStars['star-3']
  );
  if (!allStars && !world.unlockedAreas?.funfair && z < -99.8) {
    z = -99.8;
    blockedReason = 'Collect all 3 glowing stars on the bridge to enter Love Funfair!';
  }

  // Enforce Birthday Kingdom Castle Gate until birthdayUnlocked (3 stars + 5 hearts)
  if (!world.birthdayUnlocked && z < -148.5) {
    z = -148.5;
    blockedReason =
      'Collect all 3 stars and 5 hearts to unlock the Birthday Kingdom gate!';
  }

  // Push out of solid prop obstacles
  for (const obs of SOLID_OBSTACLES) {
    const dx = x - obs.cx;
    const dz = z - obs.cz;
    const distSq = dx * dx + dz * dz;
    const minDist = obs.radius;
    if (distSq < minDist * minDist) {
      const dist = Math.sqrt(distSq) || 0.001;
      x = obs.cx + (dx / dist) * minDist;
      z = obs.cz + (dz / dist) * minDist;
    }
  }

  // Keep player on walkable platforms
  let groundY = getGroundHeight(x, z);
  if (groundY !== null) {
    return { x, z, groundY, blockedReason };
  }

  // Try sliding along X or Z independently so walls feel smooth
  const tryX = getGroundHeight(x, prev.z);
  if (tryX !== null) {
    return { x, z: prev.z, groundY: tryX, blockedReason };
  }
  const tryZ = getGroundHeight(prev.x, z);
  if (tryZ !== null) {
    return { x: prev.x, z, groundY: tryZ, blockedReason };
  }

  // Fallback to previous safe position
  groundY = getGroundHeight(prev.x, prev.z) ?? 0;
  return { x: prev.x, z: prev.z, groundY, blockedReason };
}

export function getAreaForZ(z: number): AreaId {
  const ordered: AreaId[] = ['welcome', 'garden', 'bridge', 'funfair', 'kingdom'];
  for (const id of ordered) {
    const [minZ, maxZ] = AREAS[id].zRange;
    if (z >= minZ && z <= maxZ) {
      return id;
    }
  }
  if (z > 18) return 'welcome';
  return 'kingdom';
}
