import { PlayerRole } from '@/types/game';
import { BucketListItemData } from '@/types/multiplayer';

/**
 * Editable New Year 2027 surprise letter, midnight message, and couple goals.
 */
export const NEW_YEAR_CONFIG = {
  targetIso: '2027-01-01T00:00:00',
  headline: 'HAPPY NEW YEAR 2027, MUKKU!',
  subheadline:
    'Naya saal, naye sapne — par haath wahi purana, hamesha tumhara.',
  capsuleTitle: 'Our 2027 Time Capsule Letter',
  capsuleContent: `Meri pyaari Mukku,

2026 ne mujhe meri zindagi ka sabse khoobsurat tohfa diya — TUM. Woh pehla "Go for it" wala message, raat bhar ki boondi-raita baatein, humari pehli meet, mandir ki chhatt aur stairs ke woh pal... yeh saal hamesha mere dil ke sabse kareeb rahega.

Ab hum ek saath 2027 me kadam rakh rahe hain, aur bas itna kehna chahta hoon ki aane wala har saal, har subah, aur har chhoti si muskaan main sirf tumhare saath baantna chahta hoon.

2027 me hum bahut ghumenge, dher saari nayi jagah explore karenge, har street food saath khayenge, aur woh har wada poora karenge jo humne door rehkar dekha hai.

Happy New Year 2027, meri jaan, meri bacchi!
Hamesha saath rehne ka wada,
Tumhara Yash ♥`,
} as const;

export const DEFAULT_BUCKET_LIST: Record<string, BucketListItemData> = {
  goal1: {
    text: 'Go on our first big trip together ✈️',
    done: false,
    addedBy: 'yash',
    createdAt: 1,
  },
  goal2: {
    text: 'Late-night ice cream & street food date 🍦',
    done: false,
    addedBy: 'yash',
    createdAt: 2,
  },
  goal3: {
    text: 'Celebrate our next birthday right beside each other 🎂',
    done: false,
    addedBy: 'yash',
    createdAt: 3,
  },
  goal4: {
    text: 'Watch a real sunrise holding hands 🌅',
    done: false,
    addedBy: 'mukku',
    createdAt: 4,
  },
  goal5: {
    text: 'Click 100+ crazy cute photos together 📸',
    done: false,
    addedBy: 'mukku',
    createdAt: 5,
  },
};

export function createBucketGoalItem(
  addedBy: PlayerRole,
  text: string
): { id: string; item: BucketListItemData } {
  const id = `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    id,
    item: {
      text: text.trim().slice(0, 140),
      done: false,
      addedBy,
      createdAt: Date.now(),
    },
  };
}
