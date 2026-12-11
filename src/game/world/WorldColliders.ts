import { AREAS } from '@/config/world';
import { AreaId, PlayerPosition } from '@/types/game';
import { WorldSyncData } from '@/types/multiplayer';

interface WalkableCircle {
  type: 'circle';
  cx: number;
  cz: number;
  radius: number;
  y: number;
  layer: 'surface' | 'underground' | 'rooftop';
}

interface WalkableBox {
  type: 'box';
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  y: number;
  layer: 'surface' | 'underground' | 'rooftop';
}

interface StairRamp {
  type: 'ramp';
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  zStart: number; // y = 0 end
  zEnd: number; // y = -4.2 end
  yStart: number;
  yEnd: number;
}

type WalkableSurface = WalkableCircle | WalkableBox | StairRamp;

export const UNDERGROUND_Y = -4.2;

const SURFACES: WalkableSurface[] = [
  // --- SURFACE LAYER ---
  // Area 1: Welcome Island
  { type: 'circle', cx: 0, cz: 0, radius: 15.2, y: 0, layer: 'surface' },
  // Home Terrace (West of Welcome Island for Yash & Mukku's Home)
  { type: 'box', minX: -30.5, maxX: -12.8, minZ: -2.0, maxZ: 11.5, y: 0, layer: 'surface' },
  // Coastal Boardwalk connecting Our Home Terrace -> Sunset Beach
  { type: 'box', minX: -34.2, maxX: -29.5, minZ: 1.8, maxZ: 7.4, y: 0, layer: 'surface' },
  // Sunset Beach Sand Cove (West Expansion)
  { type: 'box', minX: -56.2, maxX: -33.2, minZ: -14.2, maxZ: 20.2, y: 0, layer: 'surface' },
  // Sunset Ocean Pier extending West over pastel water
  { type: 'box', minX: -74.2, maxX: -55.0, minZ: 1.2, maxZ: 5.8, y: 0, layer: 'surface' },
  // Downtown East District (Tall City Towers, Skyscraper & Fountain Plaza)
  { type: 'box', minX: 12.8, maxX: 42.5, minZ: -15.0, maxZ: 16.0, y: 0, layer: 'surface' },
  // Downtown Market & Moonlight Date Café Plaza (Further East)
  { type: 'box', minX: 42.0, maxX: 66.5, minZ: -15.0, maxZ: 16.0, y: 0, layer: 'surface' },
  // North-East Scenic Boulevard Road Loop (Downtown <-> Memory Garden East)
  { type: 'box', minX: 21.5, maxX: 27.5, minZ: -43.0, maxZ: -14.2, y: 0, layer: 'surface' },
  { type: 'box', minX: 12.2, maxX: 27.5, minZ: -43.5, maxZ: -38.4, y: 0, layer: 'surface' },
  // Sky Tower Rooftop Observatory Deck (y = 7.5)
  { type: 'box', minX: 22.4, maxX: 29.6, minZ: -9.6, maxZ: -2.4, y: 7.5, layer: 'rooftop' },
  // Bridge Welcome -> Memory Garden
  { type: 'box', minX: -3.2, maxX: 3.2, minZ: -22.5, maxZ: -13.0, y: 0, layer: 'surface' },
  // Area 2: Memory Garden
  { type: 'circle', cx: 0, cz: -36, radius: 15.2, y: 0, layer: 'surface' },
  // Mossy Trail Bridge West of Memory Garden -> Whispering Pine Forest
  { type: 'box', minX: -22.5, maxX: -14.0, minZ: -40.5, maxZ: -33.5, y: 0, layer: 'surface' },
  // Whispering Pine Forest Terrace (West of Memory Garden)
  { type: 'box', minX: -44.5, maxX: -21.5, minZ: -49.0, maxZ: -25.0, y: 0, layer: 'surface' },
  // Cloud Stargazing Island Floating High in the Sky (y = 14.0)
  { type: 'box', minX: -44.0, maxX: -28.0, minZ: -72.0, maxZ: -56.0, y: 14.0, layer: 'rooftop' },
  // Ramp/Entrance Garden -> Starry Bridge
  { type: 'box', minX: -3.2, maxX: 3.2, minZ: -54.0, maxZ: -49.0, y: 0.25, layer: 'surface' },
  // Area 3: Starry Bridge main walkway
  { type: 'box', minX: -3.3, maxX: 3.3, minZ: -104.5, maxZ: -52.5, y: 0.5, layer: 'surface' },
  // Star 1 left side path + pad
  { type: 'box', minX: -7.5, maxX: -2.0, minZ: -66.0, maxZ: -62.0, y: 0.5, layer: 'surface' },
  { type: 'circle', cx: -7, cz: -64, radius: 3.6, y: 0.5, layer: 'surface' },
  // Star 2 right side path + pad
  { type: 'box', minX: 2.0, maxX: 7.5, minZ: -80.0, maxZ: -76.0, y: 0.5, layer: 'surface' },
  { type: 'circle', cx: 7, cz: -78, radius: 3.6, y: 0.5, layer: 'surface' },
  // Area 4: Love Funfair
  { type: 'box', minX: -17.5, maxX: 17.5, minZ: -140.5, maxZ: -103.5, y: 0, layer: 'surface' },
  // Open-Air Starlight Cinema Terrace East of Love Funfair
  { type: 'box', minX: 17.2, maxX: 33.8, minZ: -135.0, maxZ: -111.0, y: 0, layer: 'surface' },
  // Bridge Funfair -> Birthday Kingdom
  { type: 'box', minX: -3.4, maxX: 3.4, minZ: -153.5, maxZ: -139.5, y: 0, layer: 'surface' },
  // Area 5: Birthday Kingdom
  { type: 'circle', cx: 0, cz: -172, radius: 19.2, y: 0, layer: 'surface' },

  // --- STAIRCASE RAMPS (Connect Surface <-> Underground) ---
  // Welcome Island Stairwell (enter from z=4.2 walking +Z down to z=10.2)
  {
    type: 'ramp',
    minX: 5.4,
    maxX: 7.6,
    minZ: 4.2,
    maxZ: 10.2,
    zStart: 4.2,
    zEnd: 10.2,
    yStart: 0,
    yEnd: UNDERGROUND_Y,
  },
  // Memory Garden Stairwell (enter from z=-31.8 walking -Z down to z=-37.8)
  {
    type: 'ramp',
    minX: -10.6,
    maxX: -8.4,
    minZ: -37.8,
    maxZ: -31.8,
    zStart: -31.8,
    zEnd: -37.8,
    yStart: 0,
    yEnd: UNDERGROUND_Y,
  },
  // Downtown Plaza Metro Stairwell (enter from z=5.5 walking +Z down to z=11.5)
  {
    type: 'ramp',
    minX: 15.8,
    maxX: 18.2,
    minZ: 5.5,
    maxZ: 11.5,
    zStart: 5.5,
    zEnd: 11.5,
    yStart: 0,
    yEnd: UNDERGROUND_Y,
  },

  // --- UNDERGROUND LAYER (y = -4.2) ---
  // Welcome Secret Cellar Lounge
  { type: 'box', minX: 1.4, maxX: 9.6, minZ: 9.2, maxZ: 14.2, y: UNDERGROUND_Y, layer: 'underground' },
  // Long Secret Tunnel connecting Welcome Cellar <-> Memory Vault
  { type: 'box', minX: 1.4, maxX: 4.6, minZ: -41.5, maxZ: 10.5, y: UNDERGROUND_Y, layer: 'underground' },
  // Tunnel Hideout Alcove 1 (Midway West)
  { type: 'box', minX: -2.6, maxX: 2.0, minZ: -18.8, maxZ: -13.2, y: UNDERGROUND_Y, layer: 'underground' },
  // Tunnel Hideout Alcove 2 (Crystal Niche East)
  { type: 'box', minX: 4.0, maxX: 8.6, minZ: -28.5, maxZ: -22.5, y: UNDERGROUND_Y, layer: 'underground' },
  // Memory Garden Crystal Cavern (Underground Vault)
  { type: 'box', minX: -11.4, maxX: 2.2, minZ: -43.2, maxZ: -37.0, y: UNDERGROUND_Y, layer: 'underground' },
  // Downtown Branch Metro Tunnel & Downtown Metro Lounge
  { type: 'box', minX: 8.6, maxX: 22.0, minZ: 10.2, maxZ: 14.2, y: UNDERGROUND_Y, layer: 'underground' },
  { type: 'box', minX: 15.2, maxX: 22.5, minZ: 10.2, maxZ: 16.2, y: UNDERGROUND_Y, layer: 'underground' },
  // Deep North Crystal Tunnel & Starry Subterranean Vault
  { type: 'box', minX: -5.5, maxX: -2.3, minZ: -92.5, maxZ: -42.0, y: UNDERGROUND_Y, layer: 'underground' },
  { type: 'box', minX: -10.5, maxX: 2.5, minZ: -99.5, maxZ: -91.5, y: UNDERGROUND_Y, layer: 'underground' },
];

interface ObstacleCircle {
  cx: number;
  cz: number;
  radius: number;
  layer?: 'surface' | 'underground';
}

const SOLID_OBSTACLES: ObstacleCircle[] = [
  // Memory Garden pond (walk around the rim)
  { cx: 0, cz: -36, radius: 3.4, layer: 'surface' },
  // Love Funfair Ferris Wheel & Carousel pillars
  { cx: -11.5, cz: -122, radius: 2.6, layer: 'surface' },
  { cx: 11.5, cz: -120, radius: 3.0, layer: 'surface' },
  // Birthday Cake core
  { cx: 0, cz: -170, radius: 2.3, layer: 'surface' },
  // Downtown Fountain
  { cx: 23.5, cz: 7.5, radius: 2.3, layer: 'surface' },
  // Sunset Beach Bonfire & Pier Lighthouse
  { cx: -44.0, cz: 11.5, radius: 1.15, layer: 'surface' },
  { cx: -72.0, cz: 3.5, radius: 1.7, layer: 'surface' },
  // Downtown Flower Stall core
  { cx: 52.5, cz: 7.5, radius: 1.65, layer: 'surface' },
  // Underground crystal pillars (great to peek/hide behind!)
  { cx: 5.5, cz: 11.8, radius: 0.75, layer: 'underground' },
  { cx: -5.5, cz: -40.2, radius: 0.85, layer: 'underground' },
];

interface WallBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  layer: 'surface' | 'underground' | 'stairGuard';
}

// Walk-in building walls + stairwell side guards (with wide doorways!)
const WALL_BOXES: WallBox[] = [
  // --- Welcome Library (-9.0, -4.5), size 5.2 x 5.0, door on East (+X) z:-5.7..-3.3 ---
  { minX: -11.8, maxX: -11.3, minZ: -7.1, maxZ: -1.9, layer: 'surface' }, // Back (West)
  { minX: -11.8, maxX: -6.3, minZ: -7.1, maxZ: -6.6, layer: 'surface' }, // North wall
  { minX: -11.8, maxX: -6.3, minZ: -2.4, maxZ: -1.9, layer: 'surface' }, // South wall
  { minX: -6.8, maxX: -6.3, minZ: -7.1, maxZ: -5.6, layer: 'surface' }, // East-North jamb
  { minX: -6.8, maxX: -6.3, minZ: -3.4, maxZ: -1.9, layer: 'surface' }, // East-South jamb
  { minX: -10.8, maxX: -9.8, minZ: -5.4, maxZ: -3.6, layer: 'surface' }, // Interior bookshelf divider!

  // --- Pastel Bakery (+9.0, -3.5), size 5.2 x 5.0, door on West (-X) z:-4.7..-2.3 ---
  { minX: 11.3, maxX: 11.8, minZ: -6.1, maxZ: -0.9, layer: 'surface' }, // Back (East)
  { minX: 6.3, maxX: 11.8, minZ: -6.1, maxZ: -5.6, layer: 'surface' }, // North wall
  { minX: 6.3, maxX: 11.8, minZ: -1.4, maxZ: -0.9, layer: 'surface' }, // South wall
  { minX: 6.3, maxX: 6.8, minZ: -6.1, maxZ: -4.6, layer: 'surface' }, // West-North jamb
  { minX: 6.3, maxX: 6.8, minZ: -2.4, maxZ: -0.9, layer: 'surface' }, // West-South jamb
  { minX: 9.6, maxX: 10.6, minZ: -4.4, maxZ: -2.6, layer: 'surface' }, // Interior bakery counter!

  // --- Garden Greenhouse (+10.2, -36.0), size 4.8 x 4.8, door on West (-X) z:-37.1..-34.9 ---
  { minX: 12.3, maxX: 12.8, minZ: -38.5, maxZ: -33.5, layer: 'surface' }, // Back (East)
  { minX: 7.7, maxX: 12.8, minZ: -38.5, maxZ: -38.0, layer: 'surface' }, // North
  { minX: 7.7, maxX: 12.8, minZ: -34.0, maxZ: -33.5, layer: 'surface' }, // South
  { minX: 7.7, maxX: 8.2, minZ: -38.5, maxZ: -37.0, layer: 'surface' }, // West-North jamb
  { minX: 7.7, maxX: 8.2, minZ: -35.0, maxZ: -33.5, layer: 'surface' }, // West-South jamb

  // --- Funfair Candy Tent (-5.8, -110.5), size 4.8 x 4.4, door on East (+X) z:-111.6..-109.4 ---
  { minX: -8.3, maxX: -7.8, minZ: -112.8, maxZ: -108.2, layer: 'surface' },
  { minX: -8.3, maxX: -3.3, minZ: -112.8, maxZ: -112.3, layer: 'surface' },
  { minX: -8.3, maxX: -3.3, minZ: -108.7, maxZ: -108.2, layer: 'surface' },
  { minX: -3.8, maxX: -3.3, minZ: -112.8, maxZ: -111.5, layer: 'surface' },
  { minX: -3.8, maxX: -3.3, minZ: -109.5, maxZ: -108.2, layer: 'surface' },

  // --- Funfair Starlight Tent (+5.8, -110.5), size 4.8 x 4.4, door on West (-X) z:-111.6..-109.4 ---
  { minX: 7.8, maxX: 8.3, minZ: -112.8, maxZ: -108.2, layer: 'surface' },
  { minX: 3.3, maxX: 8.3, minZ: -112.8, maxZ: -112.3, layer: 'surface' },
  { minX: 3.3, maxX: 8.3, minZ: -108.7, maxZ: -108.2, layer: 'surface' },
  { minX: 3.3, maxX: 3.8, minZ: -112.8, maxZ: -111.5, layer: 'surface' },
  { minX: 3.3, maxX: 3.8, minZ: -109.5, maxZ: -108.2, layer: 'surface' },

  // --- Our Home (-23.0, 4.5), size 9.4 x 8.4, doorway on East (+X) z: 3.2..5.8 ---
  { minX: -27.9, maxX: -27.4, minZ: 0.1, maxZ: 8.9, layer: 'surface' }, // Back (West)
  { minX: -27.9, maxX: -18.1, minZ: 0.1, maxZ: 0.6, layer: 'surface' }, // North wall
  { minX: -27.9, maxX: -18.1, minZ: 8.4, maxZ: 8.9, layer: 'surface' }, // South wall
  { minX: -18.6, maxX: -18.1, minZ: 0.1, maxZ: 3.3, layer: 'surface' }, // East-North jamb
  { minX: -18.6, maxX: -18.1, minZ: 5.7, maxZ: 8.9, layer: 'surface' }, // East-South jamb

  // --- Downtown Sky Tower Lobby (26.0, -6.0), size 8.0 x 8.0, door on West (-X) z:-7.2..-4.8 ---
  { minX: 29.7, maxX: 30.2, minZ: -10.1, maxZ: -1.9, layer: 'surface' }, // Back (East)
  { minX: 21.9, maxX: 30.2, minZ: -10.1, maxZ: -9.6, layer: 'surface' }, // North wall
  { minX: 21.9, maxX: 30.2, minZ: -2.4, maxZ: -1.9, layer: 'surface' }, // South wall
  { minX: 21.9, maxX: 22.4, minZ: -10.1, maxZ: -7.2, layer: 'surface' }, // West-North jamb
  { minX: 21.9, maxX: 22.4, minZ: -4.8, maxZ: -1.9, layer: 'surface' }, // West-South jamb

  // --- Downtown Skyline Towers (solid exteriors) ---
  { minX: 33.4, maxX: 40.4, minZ: -12.2, maxZ: -3.8, layer: 'surface' },
  { minX: 33.4, maxX: 40.4, minZ: 3.2, maxZ: 12.2, layer: 'surface' },

  // --- Moonlight Date Café (52.0, -7.0), size 7.6 x 6.4, doorway South (+Z) x: 50.6..53.4 ---
  { minX: 48.0, maxX: 48.5, minZ: -10.3, maxZ: -3.7, layer: 'surface' }, // West wall
  { minX: 55.5, maxX: 56.0, minZ: -10.3, maxZ: -3.7, layer: 'surface' }, // East wall
  { minX: 48.0, maxX: 56.0, minZ: -10.3, maxZ: -9.8, layer: 'surface' }, // North wall
  { minX: 48.0, maxX: 50.6, minZ: -4.2, maxZ: -3.7, layer: 'surface' }, // South-West jamb
  { minX: 53.4, maxX: 56.0, minZ: -4.2, maxZ: -3.7, layer: 'surface' }, // South-East jamb
  { minX: 51.0, maxX: 55.0, minZ: -9.2, maxZ: -8.3, layer: 'surface' }, // Espresso Bar Counter inside

  // --- Whispering Forest Treehouse Cabin (-32.5, -34.0), size 7.0 x 6.4, doorway East (+X) z:-35.2..-32.8 ---
  { minX: -36.2, maxX: -35.7, minZ: -37.2, maxZ: -30.8, layer: 'surface' }, // West wall
  { minX: -36.2, maxX: -28.8, minZ: -37.2, maxZ: -36.7, layer: 'surface' }, // North wall
  { minX: -36.2, maxX: -28.8, minZ: -31.3, maxZ: -30.8, layer: 'surface' }, // South wall
  { minX: -29.3, maxX: -28.8, minZ: -37.2, maxZ: -35.2, layer: 'surface' }, // East-North jamb
  { minX: -29.3, maxX: -28.8, minZ: -32.8, maxZ: -30.8, layer: 'surface' }, // East-South jamb

  // --- Sunset Beach Juice Shack (-43.5, -7.5), size 6.0 x 5.0, door South (+Z) x:-44.8..-42.2 ---
  { minX: -46.7, maxX: -46.2, minZ: -10.1, maxZ: -4.9, layer: 'surface' }, // West wall
  { minX: -40.8, maxX: -40.3, minZ: -10.1, maxZ: -4.9, layer: 'surface' }, // East wall
  { minX: -46.7, maxX: -40.3, minZ: -10.1, maxZ: -9.6, layer: 'surface' }, // Back North wall
  { minX: -46.7, maxX: -44.8, minZ: -5.4, maxZ: -4.9, layer: 'surface' }, // South-West jamb
  { minX: -42.2, maxX: -40.3, minZ: -5.4, maxZ: -4.9, layer: 'surface' }, // South-East jamb
  { minX: -45.2, maxX: -41.8, minZ: -8.6, maxZ: -7.7, layer: 'surface' }, // Juice bar counter inside

  // --- Birthday Castle Walk-in Throne Hall (0, -185.5), size 11.0 x 7.4, doorway South (+Z) x: -1.8..1.8 ---
  { minX: -5.7, maxX: -5.2, minZ: -189.3, maxZ: -181.7, layer: 'surface' }, // West wall
  { minX: 5.2, maxX: 5.7, minZ: -189.3, maxZ: -181.7, layer: 'surface' }, // East wall
  { minX: -5.7, maxX: 5.7, minZ: -189.3, maxZ: -188.8, layer: 'surface' }, // Back North wall
  { minX: -5.7, maxX: -1.8, minZ: -182.2, maxZ: -181.7, layer: 'surface' }, // South-West jamb
  { minX: 1.8, maxX: 5.7, minZ: -182.2, maxZ: -181.7, layer: 'surface' }, // South-East jamb
  // Starlight Cinema Giant Screen Support
  { minX: 20.6, maxX: 30.4, minZ: -132.4, maxZ: -131.2, layer: 'surface' },

  // --- Surface Stairwell Side Guards (prevent falling through grass sideways) ---
  { minX: 5.0, maxX: 5.45, minZ: 4.3, maxZ: 10.6, layer: 'stairGuard' },
  { minX: 7.55, maxX: 8.0, minZ: 4.3, maxZ: 10.6, layer: 'stairGuard' },
  { minX: 5.0, maxX: 8.0, minZ: 10.2, maxZ: 10.7, layer: 'stairGuard' },

  { minX: -11.0, maxX: -10.55, minZ: -38.2, maxZ: -31.9, layer: 'stairGuard' },
  { minX: -8.45, maxX: -8.0, minZ: -38.2, maxZ: -31.9, layer: 'stairGuard' },
  { minX: -11.0, maxX: -8.0, minZ: -38.3, maxZ: -37.8, layer: 'stairGuard' },

  { minX: 15.35, maxX: 15.8, minZ: 5.5, maxZ: 11.9, layer: 'stairGuard' },
  { minX: 18.2, maxX: 18.65, minZ: 5.5, maxZ: 11.9, layer: 'stairGuard' },
  { minX: 15.35, maxX: 18.65, minZ: 11.5, maxZ: 12.0, layer: 'stairGuard' },
];

export interface BuildingZone {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const BUILDING_ZONES: BuildingZone[] = [
  { id: 'welcome-library', minX: -11.8, maxX: -6.3, minZ: -7.1, maxZ: -1.9 },
  { id: 'welcome-bakery', minX: 6.3, maxX: 11.8, minZ: -6.1, maxZ: -0.9 },
  { id: 'our-home', minX: -27.9, maxX: -18.1, minZ: 0.1, maxZ: 8.9 },
  { id: 'downtown-skytower', minX: 21.9, maxX: 30.2, minZ: -10.1, maxZ: -1.9 },
  { id: 'garden-greenhouse', minX: 7.7, maxX: 12.8, minZ: -38.5, maxZ: -33.5 },
  { id: 'funfair-candy', minX: -8.3, maxX: -3.3, minZ: -112.8, maxZ: -108.2 },
  { id: 'funfair-starlight', minX: 3.3, maxX: 8.3, minZ: -112.8, maxZ: -108.2 },
  { id: 'beach-shack', minX: -46.7, maxX: -40.3, minZ: -10.1, maxZ: -4.9 },
  { id: 'downtown-cafe', minX: 48.0, maxX: 56.0, minZ: -10.3, maxZ: -3.7 },
  { id: 'forest-treehouse', minX: -36.2, maxX: -28.8, minZ: -37.2, maxZ: -30.8 },
  { id: 'castle-hall', minX: -5.7, maxX: 5.7, minZ: -189.3, maxZ: -181.7 },
];

export function getInsideBuildingId(x: number, y: number, z: number): string | null {
  if (y < -1.5 || y > 4.5) return null;
  for (const b of BUILDING_ZONES) {
    if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
      return b.id;
    }
  }
  return null;
}

function getSurfaceHeight(s: WalkableSurface, x: number, z: number): number | null {
  if (s.type === 'circle') {
    const dx = x - s.cx;
    const dz = z - s.cz;
    return dx * dx + dz * dz <= s.radius * s.radius ? s.y : null;
  }
  if (s.type === 'box') {
    return x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ ? s.y : null;
  }
  if (x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ) {
    const t = Math.max(0, Math.min(1, (z - s.zStart) / (s.zEnd - s.zStart)));
    return s.yStart + (s.yEnd - s.yStart) * t;
  }
  return null;
}

export function getGroundHeight(x: number, z: number, currentY = 0): number | null {
  const preferUnderground = currentY < -1.8;
  const preferRooftop = currentY > 4.5;

  // Check staircase ramps first so transitions between layers are seamless
  for (const s of SURFACES) {
    if (s.type === 'ramp') {
      const h = getSurfaceHeight(s, x, z);
      if (h !== null && Math.abs(currentY - h) < 2.2) {
        return h;
      }
    }
  }

  let best: number | null = null;
  for (const s of SURFACES) {
    if (s.type === 'ramp') continue;
    if (preferUnderground && s.layer !== 'underground') continue;
    if (preferRooftop && s.layer !== 'rooftop') continue;
    if (!preferUnderground && !preferRooftop && s.layer !== 'surface') continue;

    const h = getSurfaceHeight(s, x, z);
    if (h !== null && (best === null || h > best)) {
      best = h;
    }
  }

  // Fallback to ramp entry if right at top/bottom edge
  if (best === null) {
    for (const s of SURFACES) {
      if (s.type === 'ramp') {
        const h = getSurfaceHeight(s, x, z);
        if (h !== null) return h;
      }
    }
  }

  return best;
}

function pushOutOfWallBoxes(
  x: number,
  z: number,
  y: number,
  pad = 0.34
): { x: number; z: number } {
  const rx0 = x;
  const rz0 = z;
  if (y > 4.5) {
    return { x: rx0, z: rz0 };
  }
  let rx = rx0;
  let rz = rz0;
  const isUnderground = y < -1.8;

  for (const w of WALL_BOXES) {
    if (w.layer === 'surface' && isUnderground) continue;
    if (w.layer === 'underground' && !isUnderground) continue;
    if (w.layer === 'stairGuard' && y < -2.6) continue;

    const minX = w.minX - pad;
    const maxX = w.maxX + pad;
    const minZ = w.minZ - pad;
    const maxZ = w.maxZ + pad;

    if (rx > minX && rx < maxX && rz > minZ && rz < maxZ) {
      const dLeft = rx - minX;
      const dRight = maxX - rx;
      const dTop = rz - minZ;
      const dBottom = maxZ - rz;
      const minD = Math.min(dLeft, dRight, dTop, dBottom);
      if (minD === dLeft) rx = minX;
      else if (minD === dRight) rx = maxX;
      else if (minD === dTop) rz = minZ;
      else rz = maxZ;
    }
  }
  return { x: rx, z: rz };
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

  const isUnderground = prev.y < -1.8;
  const isRooftop = prev.y > 4.5;

  // Enforce Starry Bridge -> Love Funfair barrier until 3 stars collected
  const allStars = Boolean(
    world.collectedStars['star-1'] &&
      world.collectedStars['star-2'] &&
      world.collectedStars['star-3']
  );
  if (!isUnderground && !isRooftop && !allStars && !world.unlockedAreas?.funfair && z < -99.8) {
    z = -99.8;
    blockedReason = 'Collect all 3 glowing stars on the bridge to enter Love Funfair!';
  }

  // Enforce Birthday Kingdom Castle Gate until birthdayUnlocked (3 stars + 5 hearts)
  if (!isUnderground && !isRooftop && !world.birthdayUnlocked && z < -148.5) {
    z = -148.5;
    blockedReason =
      'Collect all 3 stars and 5 hearts to unlock the Birthday Kingdom gate!';
  }

  // Push out of solid circular obstacles on the active layer
  for (const obs of SOLID_OBSTACLES) {
    if (isRooftop) continue;
    if (obs.layer === 'surface' && isUnderground) continue;
    if (obs.layer === 'underground' && !isUnderground) continue;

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

  // Push out of building walls & stairwell guards
  const pushed = pushOutOfWallBoxes(x, z, prev.y);
  x = pushed.x;
  z = pushed.z;

  // Keep player on walkable platforms
  let groundY = getGroundHeight(x, z, prev.y);
  if (groundY !== null) {
    return { x, z, groundY, blockedReason };
  }

  // Try sliding along X or Z independently so walls feel smooth
  const tryX = getGroundHeight(x, prev.z, prev.y);
  if (tryX !== null) {
    return { x, z: prev.z, groundY: tryX, blockedReason };
  }
  const tryZ = getGroundHeight(prev.x, z, prev.y);
  if (tryZ !== null) {
    return { x: prev.x, z, groundY: tryZ, blockedReason };
  }

  groundY = getGroundHeight(prev.x, prev.z, prev.y) ?? prev.y;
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
