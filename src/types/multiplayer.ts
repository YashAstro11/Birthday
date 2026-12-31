import {
  AnimationState,
  AreaId,
  EmoteType,
  HeartId,
  PlayerPosition,
  PlayerRole,
  StarId,
} from './game';

export type RoomStatus = 'waiting' | 'active' | 'celebrating';

export type AvatarOutfitStyle =
  | 'classic'
  | 'cozy-hoodie'
  | 'party-tux'
  | 'princess-gown'
  | 'sunset-casual';

export type AvatarHeadwearStyle =
  | 'none'
  | 'birthday-crown'
  | 'flower-clip'
  | 'party-cap'
  | 'cat-ears';

export type AvatarGlassesStyle = 'none' | 'cool-shades' | 'heart-glasses';

export type AvatarAuraStyle = 'none' | 'sparkles' | 'hearts' | 'wings';

export interface AvatarStyleConfig {
  outfit: AvatarOutfitStyle;
  headwear: AvatarHeadwearStyle;
  glasses: AvatarGlassesStyle;
  aura: AvatarAuraStyle;
}

export interface PlayerSyncData {
  uid: string;
  name: string;
  position: PlayerPosition;
  rotation: number;
  animation: AnimationState;
  area: AreaId;
  lastSeen: number;
  connected: boolean;
  style?: AvatarStyleConfig | null;
}

export type WorldEvent =
  | 'none'
  | 'stars_complete'
  | 'hearts_complete'
  | 'danced_together'
  | 'gift_opened'
  | 'kingdom_unlocked'
  | 'cake_countdown'
  | 'birthday_finale';

export interface WorldSyncData {
  collectedStars: Record<StarId, boolean>;
  collectedHearts: Record<HeartId, boolean>;
  discoveredMemories: Record<string, boolean>;
  unlockedAreas: Record<AreaId, boolean>;
  birthdayUnlocked: boolean;
  giftOpened: boolean;
  dancedTogether: boolean;
  currentEvent: WorldEvent;
  countdownStartedAt: number | null;
  finaleTriggered: boolean;
}

export interface HugRequestData {
  from: PlayerRole;
  to: PlayerRole;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  createdAt: number;
}

export interface EmoteEventData {
  from: PlayerRole;
  type: EmoteType;
  timestamp: number;
  position: PlayerPosition;
}

export interface ChatBubbleData {
  text: string;
  timestamp: number;
}

export interface InteractionSyncData {
  hugRequest?: HugRequestData | null;
  lastEmote?: EmoteEventData | null;
  chat?: Partial<Record<PlayerRole, ChatBubbleData>> | null;
}

export type HideAndSeekPhase = 'idle' | 'hiding' | 'seeking' | 'found' | 'escaped';

export interface HideAndSeekState {
  phase: HideAndSeekPhase;
  seeker: PlayerRole;
  hider: PlayerRole;
  startedAt: number;
  hideDurationSec: number;
  seekDurationSec: number;
  round: number;
}

export type HomeWallTheme =
  | 'cream-blush'
  | 'lavender-dream'
  | 'sky-mint'
  | 'midnight-cozy';

export type HomeRugStyle = 'heart-plush' | 'starry-wool' | 'pastel-stripes';

export interface HomeDecorItems {
  fairyLights: boolean;
  coupleSofa: boolean;
  indoorTree: boolean;
  bookshelf: boolean;
  teaTable: boolean;
  starLamp: boolean;
  heartWallArt: boolean;
  musicCorner: boolean;
}

export interface LoveNoteData {
  from: PlayerRole;
  text: string;
  createdAt: number;
}

export type HomePetType = 'none' | 'puppy' | 'kitty' | 'bunny';

export interface HomePetConfig {
  type: HomePetType;
  name: string;
}

export interface HomeSyncData {
  wallTheme: HomeWallTheme;
  rugStyle: HomeRugStyle;
  decor: HomeDecorItems;
  loveNotes?: Record<string, LoveNoteData> | null;
  pet?: HomePetConfig | null;
}

export type ScooterSeatOccupant = PlayerRole | 'none';

export interface ScooterSyncData {
  position: PlayerPosition;
  rotation: number;
  driver: ScooterSeatOccupant;
  passenger: ScooterSeatOccupant;
}

export interface LudoGameState {
  turn: PlayerRole;
  dice: number | null;
  hasRolled: boolean;
  yashTokens: number[];
  mukkuTokens: number[];
  winner: PlayerRole | null;
  statusText: string;
  updatedAt: number;
}

export interface CharadesGameState {
  actor: PlayerRole;
  word: string;
  category: string;
  emojiClues: string;
  lastGuess: string;
  phase: 'picking' | 'acting' | 'won' | 'skipped';
  roundStartedAt: number;
  scores: {
    yash: number;
    mukku: number;
  };
}

export interface TicTacToeGameState {
  board: string[]; // 9 cells: '' | 'yash' | 'mukku'
  turn: PlayerRole;
  winner: PlayerRole | 'draw' | null;
  scores: {
    yash: number;
    mukku: number;
  };
}

export interface TruthDareGameState {
  targetRole: PlayerRole;
  mode: 'truth' | 'dare' | 'deep';
  prompt: string;
  round: number;
}

export interface GamesSyncData {
  ludo?: LudoGameState | null;
  charades?: CharadesGameState | null;
  ttt?: TicTacToeGameState | null;
  truthDare?: TruthDareGameState | null;
}

export type WeatherMode = 'clear' | 'rain' | 'starfall';

export interface SkyLanternData {
  from: PlayerRole;
  wish: string;
  color: string;
  x: number;
  z: number;
  createdAt: number;
}

export interface AtmosphereSyncData {
  weather: WeatherMode;
  lanterns?: Record<string, SkyLanternData> | null;
}

export interface BucketListItemData {
  text: string;
  done: boolean;
  addedBy: PlayerRole;
  createdAt: number;
}

export interface NewYearSyncData {
  fireworksActive: boolean;
  fireworksTriggeredAt?: number | null;
  bucketList?: Record<string, BucketListItemData> | null;
}

export interface Room {
  roomId: string;
  createdAt: number;
  status: RoomStatus;
  players: Partial<Record<PlayerRole, PlayerSyncData>>;
  world: WorldSyncData;
  interactions?: InteractionSyncData;
  hideAndSeek?: HideAndSeekState | null;
  home?: HomeSyncData | null;
  scooter?: ScooterSyncData | null;
  games?: GamesSyncData | null;
  atmosphere?: AtmosphereSyncData | null;
  newYear?: NewYearSyncData | null;
}
