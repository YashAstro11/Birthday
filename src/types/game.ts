export type PlayerRole = 'yash' | 'mukku';

export type AnimationState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'wave'
  | 'dance'
  | 'hug'
  | 'celebrate'
  | 'sit';

export type EmoteType = 'wave' | 'heart' | 'dance' | 'celebrate' | 'hug';

export type AreaId = 'welcome' | 'garden' | 'bridge' | 'funfair' | 'kingdom';

export type StarId = 'star-1' | 'star-2' | 'star-3';
export type HeartId = 'heart-1' | 'heart-2' | 'heart-3' | 'heart-4' | 'heart-5';

export interface PlayerPosition {
  x: number;
  y: number;
  z: number;
}

export interface Player {
  uid: string;
  role: PlayerRole;
  name: string;
  position: PlayerPosition;
  rotation: number;
  animation: AnimationState;
  area: AreaId;
  lastSeen: number;
  connected: boolean;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  progress: number;
  target: number;
}

export interface MemoryItem {
  id: string;
  title: string;
  dateLabel: string;
  message: string;
  position: PlayerPosition;
  accentColor: string;
}

export interface GiftItem {
  title: string;
  subtitle: string;
  message: string;
}

export type ActiveModal =
  | { type: 'memory'; memory: MemoryItem }
  | { type: 'gift'; gift: GiftItem }
  | { type: 'photo' }
  | { type: 'letter' }
  | { type: 'invite' }
  | { type: 'settings' }
  | { type: 'hideAndSeek' }
  | { type: 'decorateHome' }
  | { type: 'wardrobe' }
  | { type: 'arcade' }
  | { type: 'lanterns' }
  | { type: 'cinema' }
  | { type: 'newYear' }
  | { type: 'cityMap' }
  | null;

export interface FloatingEffectItem {
  id: string;
  kind: 'heart' | 'star' | 'sparkle' | 'hug' | 'dust';
  position: PlayerPosition;
  createdAt: number;
}

export interface InteractablePrompt {
  id: string;
  label: string;
  action: () => void;
}
