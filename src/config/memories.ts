import { GiftItem, MemoryItem } from '@/types/game';

/**
 * Editable placeholder memories for Area 2 (Memory Garden).
 * Replace the titles, dates, and messages with your real personal memories!
 */
export const MEMORY_STONES: MemoryItem[] = [
  {
    id: 'memory-1',
    title: 'Memory I — The First Hello',
    dateLabel: 'Editable Memory #1',
    message:
      'Add a favorite memory here about how everything started, a silly joke you both still laugh about, or a moment you never want to forget.',
    position: { x: -7.5, y: 0, z: -30 },
    accentColor: '#ffb8d9',
  },
  {
    id: 'memory-2',
    title: 'Memory II — Late Night Talks',
    dateLabel: 'Editable Memory #2',
    message:
      'Write about a long call or late-night conversation where hours disappeared in minutes and distance felt a little smaller.',
    position: { x: 7.5, y: 0, z: -30 },
    accentColor: '#a9dcff',
  },
  {
    id: 'memory-3',
    title: 'Memory III — Little Things',
    dateLabel: 'Editable Memory #3',
    message:
      'Share a small everyday detail you adore — a smile, a habit, a song, or a photo that always brightens your day.',
    position: { x: -8, y: 0, z: -42 },
    accentColor: '#d8c7ff',
  },
  {
    id: 'memory-4',
    title: 'Memory IV — Looking Ahead',
    dateLabel: 'Editable Memory #4',
    message:
      'Leave a promise or wish for all the birthdays, adventures, and quiet days you are going to celebrate side by side.',
    position: { x: 8, y: 0, z: -42 },
    accentColor: '#ffd86b',
  },
];

/**
 * Editable gift box message for Area 4 (Love Funfair).
 */
export const FUNFAIR_GIFT: GiftItem = {
  title: 'A Little Birthday Surprise',
  subtitle: 'Wrapped in stardust & warm wishes',
  message:
    'Even when miles sit between our screens, you are always my favorite place to be. Keep collecting the final hearts and meet me at the Birthday Kingdom!',
};

/**
 * Editable photo spot caption for Area 4 (Love Funfair).
 */
export const PHOTO_SPOT_CONTENT = {
  title: 'The Mukku World Snapshot',
  caption:
    'Right here, in our little pastel universe, we stood side by side under the funfair lights.',
};
