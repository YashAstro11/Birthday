import { PlayerRole } from '@/types/game';
import {
  CharadesGameState,
  LudoGameState,
  TicTacToeGameState,
  TruthDareGameState,
} from '@/types/multiplayer';

// 11x11 Ludo outer ring: 36 cells clockwise starting from (row 4, col 0)
export const LUDO_TRACK_COORDS: ReadonlyArray<[number, number]> = [
  [4, 0], [4, 1], [4, 2], [4, 3],
  [3, 4], [2, 4], [1, 4], [0, 4],
  [0, 5],
  [0, 6], [1, 6], [2, 6], [3, 6],
  [4, 7], [4, 8], [4, 9], [4, 10],
  [5, 10],
  [6, 10], [6, 9], [6, 8], [6, 7],
  [7, 6], [8, 6], [9, 6], [10, 6],
  [10, 5],
  [10, 4], [9, 4], [8, 4], [7, 4],
  [6, 3], [6, 2], [6, 1], [6, 0],
  [5, 0],
];

export const LUDO_START_INDEX: Record<PlayerRole, number> = {
  yash: 1, // (4, 1)
  mukku: 19, // (6, 9)
};

export const LUDO_SAFE_INDICES = new Set<number>([1, 6, 10, 15, 19, 24, 28, 33]);

export const LUDO_HOME_COORDS: Record<PlayerRole, ReadonlyArray<[number, number]>> = {
  yash: [
    [5, 1],
    [5, 2],
    [5, 3],
    [5, 4],
  ],
  mukku: [
    [5, 9],
    [5, 8],
    [5, 7],
    [5, 6],
  ],
};

export const LUDO_YARD_COORDS: Record<PlayerRole, ReadonlyArray<[number, number]>> = {
  yash: [
    [1, 1],
    [1, 2],
    [2, 1],
    [2, 2],
  ],
  mukku: [
    [8, 8],
    [8, 9],
    [9, 8],
    [9, 9],
  ],
};

export function createInitialLudoState(): LudoGameState {
  return {
    turn: 'yash',
    dice: null,
    hasRolled: false,
    yashTokens: [-1, -1, -1, -1],
    mukkuTokens: [-1, -1, -1, -1],
    winner: null,
    statusText: "Yash's turn — tap Roll Dice!",
    updatedAt: Date.now(),
  };
}

export function normalizeLudoTokens(tokens: number[] | Record<string, number> | undefined): number[] {
  if (Array.isArray(tokens) && tokens.length === 4) {
    return tokens.map((v) => (typeof v === 'number' ? v : -1));
  }
  if (tokens && typeof tokens === 'object') {
    return [0, 1, 2, 3].map((i) => {
      const val = (tokens as Record<string, number>)[String(i)];
      return typeof val === 'number' ? val : -1;
    });
  }
  return [-1, -1, -1, -1];
}

export function getLudoTokenCoord(
  role: PlayerRole,
  tokenIdx: number,
  progress: number
): [number, number] {
  if (progress < 0) return LUDO_YARD_COORDS[role][tokenIdx] ?? [1, 1];
  if (progress <= 34) {
    const trackIdx = (LUDO_START_INDEX[role] + progress) % 36;
    return LUDO_TRACK_COORDS[trackIdx];
  }
  if (progress <= 38) {
    return LUDO_HOME_COORDS[role][progress - 35];
  }
  return [5, 5];
}

export function getValidLudoTokenIndices(tokens: number[], dice: number): number[] {
  const valid: number[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const p = tokens[i];
    if (p === 39) continue;
    if (p === -1) {
      if (dice === 6) valid.push(i);
    } else if (p + dice <= 39) {
      valid.push(i);
    }
  }
  return valid;
}

export function applyLudoTokenMove(
  state: LudoGameState,
  mover: PlayerRole,
  tokenIdx: number
): LudoGameState {
  const dice = state.dice;
  if (!dice) return state;

  const yashTokens = normalizeLudoTokens(state.yashTokens);
  const mukkuTokens = normalizeLudoTokens(state.mukkuTokens);
  const myTokens = mover === 'yash' ? [...yashTokens] : [...mukkuTokens];
  const oppTokens = mover === 'yash' ? [...mukkuTokens] : [...yashTokens];
  const oppRole: PlayerRole = mover === 'yash' ? 'mukku' : 'yash';
  const moverName = mover === 'yash' ? 'Yash' : 'Mukku';
  const oppName = oppRole === 'yash' ? 'Yash' : 'Mukku';

  const cur = myTokens[tokenIdx];
  const next = cur === -1 ? 0 : cur + dice;
  if (next > 39) return state;

  myTokens[tokenIdx] = next;

  let captured = false;
  if (next >= 0 && next <= 34) {
    const landedTrackIdx = (LUDO_START_INDEX[mover] + next) % 36;
    if (!LUDO_SAFE_INDICES.has(landedTrackIdx)) {
      for (let i = 0; i < oppTokens.length; i++) {
        const opP = oppTokens[i];
        if (opP >= 0 && opP <= 34) {
          const opTrackIdx = (LUDO_START_INDEX[oppRole] + opP) % 36;
          if (opTrackIdx === landedTrackIdx) {
            oppTokens[i] = -1;
            captured = true;
          }
        }
      }
    }
  }

  const nextYash = mover === 'yash' ? myTokens : oppTokens;
  const nextMukku = mover === 'mukku' ? myTokens : oppTokens;

  const won = myTokens.every((p) => p === 39);
  if (won) {
    return {
      turn: mover,
      dice,
      hasRolled: false,
      yashTokens: nextYash,
      mukkuTokens: nextMukku,
      winner: mover,
      statusText: `${moverName} wins the Ludo match!!`,
      updatedAt: Date.now(),
    };
  }

  const extraTurn = dice === 6 || captured || next === 39;
  const nextTurn = extraTurn ? mover : oppRole;
  const nextTurnName = nextTurn === 'yash' ? 'Yash' : 'Mukku';

  let statusText = `${nextTurnName}'s turn!`;
  if (captured) {
    statusText = `${moverName} sent ${oppName} home — Bonus roll!`;
  } else if (next === 39) {
    statusText = `${moverName} reached Home Crown — Bonus roll!`;
  } else if (dice === 6) {
    statusText = `${moverName} rolled a 6 — Bonus roll!`;
  }

  return {
    turn: nextTurn,
    dice: null,
    hasRolled: false,
    yashTokens: nextYash,
    mukkuTokens: nextMukku,
    winner: null,
    statusText,
    updatedAt: Date.now(),
  };
}

export interface CharadesPrompt {
  word: string;
  category: string;
  suggestedEmojis: string;
}

export const CHARADES_DECK: CharadesPrompt[] = [
  { word: 'Yeh Jawaani Hai Deewani', category: 'Bollywood', suggestedEmojis: '🏔️🚂💃❤️' },
  { word: 'Jab We Met', category: 'Bollywood', suggestedEmojis: '🚂💬💖🌄' },
  { word: 'Dilwale Dulhania Le Jayenge', category: 'Bollywood', suggestedEmojis: '🌾🚂🎻💛' },
  { word: '3 Idiots', category: 'Bollywood', suggestedEmojis: '🎓📸3️⃣😂' },
  { word: 'Kuch Kuch Hota Hai', category: 'Bollywood', suggestedEmojis: '🏀☔❤️🎀' },
  { word: 'Zindagi Na Milegi Dobara', category: 'Bollywood', suggestedEmojis: '🇪🇸🤿🍅🚗' },
  { word: 'Tamasha', category: 'Bollywood', suggestedEmojis: '🎭✨🏝️💔' },
  { word: 'Chennai Express', category: 'Bollywood', suggestedEmojis: '🚂🌴👒🥊' },
  { word: 'Stree', category: 'Bollywood', suggestedEmojis: '👻🏮😱🌙' },
  { word: 'Barfi', category: 'Bollywood', suggestedEmojis: '🚲🤫🍦💛' },
  { word: 'Titanic', category: 'Movie', suggestedEmojis: '🚢🧊💎❤️' },
  { word: 'Frozen', category: 'Movie', suggestedEmojis: '❄️👸⛄🎵' },
  { word: 'Spider-Man', category: 'Movie', suggestedEmojis: '🕷️🕸️🏙️🦸' },
  { word: 'Harry Potter', category: 'Movie', suggestedEmojis: '⚡🦉🪄🏰' },
  { word: 'Pani Puri', category: 'Food Fun', suggestedEmojis: '🥣🌶️🥔😋' },
  { word: 'Ice Cream Date', category: 'Romantic', suggestedEmojis: '🍦🌙👫💕' },
  { word: 'Long Drive in Rain', category: 'Romantic', suggestedEmojis: '🚗🌧️🎶☕' },
  { word: 'Secret Midnight Call', category: 'Cute Couple', suggestedEmojis: '🌙📱🤫💤' },
  { word: 'Dancing at Wedding', category: 'Action', suggestedEmojis: '💃🕺🥁🎊' },
  { word: 'Cooking Maggi Together', category: 'Cute Couple', suggestedEmojis: '🍜👩‍🍳🔥😋' },
];

export function createInitialCharadesState(): CharadesGameState {
  const first = CHARADES_DECK[0];
  return {
    actor: 'yash',
    word: first.word,
    category: first.category,
    emojiClues: '',
    lastGuess: '',
    phase: 'acting',
    roundStartedAt: Date.now(),
    scores: { yash: 0, mukku: 0 },
  };
}

export function createInitialTttState(): TicTacToeGameState {
  return {
    board: ['', '', '', '', '', '', '', '', ''],
    turn: 'yash',
    winner: null,
    scores: { yash: 0, mukku: 0 },
  };
}

export function checkTttWinner(board: string[]): PlayerRole | 'draw' | null {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a] as PlayerRole;
    }
  }
  if (board.every((cell) => cell !== '')) return 'draw';
  return null;
}

export const TRUTH_PROMPTS: string[] = [
  'Humari sabse pehli baat kaunsi line tumhe abhi bhi yaad hai?',
  'Sabse pehle jab hum video call pe mile, tumhare mann me kya chal raha tha?',
  'Meri kaunsi chhoti si aadat tumhe sabse zyada cute lagti hai?',
  'Agar hum dono abhi ek saath trip pe jaa sakein, toh sabse pehle kahan jaogi?',
  'Mere baare me koi aisi baat jo tumne aaj tak khul ke nahi boli?',
  'Tumhare hisaab se humari ab tak ki sabse best memory kaunsi hai?',
  'Jab tumhe gussa aata hai, main tumhe 10 seconds me kaise mana sakta hoon?',
  'Mera kaunsa outfit ya look tumhe sabse zyada pasand hai?',
];

export const DARE_PROMPTS: string[] = [
  'Camera / mic on karke 10 seconds ke liye apni sabse cute smile dikhao!',
  'Partner ke liye ek romantic ya funny 2-line shayari abhi bolkar ya chat me likho!',
  'Game me dance emote ON karke partner ke charo taraf 2 chakkar lagao!',
  'Partner ka ek naya pyaara nickname rakho aur Love Notes board pe pin karo!',
  '20 seconds ke liye apni aankhein band karke sirf Partner ki tarif karo!',
  'Voice pe partner ko sabse pyaare andaaz me "Happy Birthday / I Love You" bolo!',
  'Pastel Scooter leke partner ko poore Welcome Plaza se Birthday Castle tak ride karao!',
];

export const DEEP_PROMPTS: string[] = [
  'Agle 5 saal baad tum hum dono ki zindagi ko kaise dekhti ho?',
  'Aisi kaunsi ek cheez hai jo hum dono milkar zaroor achieve karna chahte hain?',
  'Humari relationship ne tumhare andar kaunsa sabse achha badlaav laaya hai?',
  'Aaj se 10 saal baad jab hum yeh birthday yaad karenge, tum kya mehsoos karogi?',
  'Distance ke bawajood hum dono ke beech kya cheez sabse strong hai?',
];

export function createInitialTruthDareState(): TruthDareGameState {
  return {
    targetRole: 'mukku',
    mode: 'truth',
    prompt: TRUTH_PROMPTS[0],
    round: 1,
  };
}

export function rollLudoTurnState(
  ludo: LudoGameState,
  roller: PlayerRole
): LudoGameState {
  const rolled = Math.floor(Math.random() * 6) + 1;
  const activeTokens = normalizeLudoTokens(
    roller === 'yash' ? ludo.yashTokens : ludo.mukkuTokens
  );
  const valid = getValidLudoTokenIndices(activeTokens, rolled);
  const myName = roller === 'yash' ? 'Yash' : 'Mukku';
  const oppRole: PlayerRole = roller === 'yash' ? 'mukku' : 'yash';
  const oppName = oppRole === 'yash' ? 'Yash' : 'Mukku';

  if (valid.length === 0) {
    return {
      ...ludo,
      turn: oppRole,
      dice: rolled,
      hasRolled: false,
      statusText: `${myName} rolled ${rolled} (no legal move) — ${oppName}'s turn!`,
      updatedAt: Date.now(),
    };
  }

  return {
    ...ludo,
    dice: rolled,
    hasRolled: true,
    statusText: `${myName} rolled ${rolled}! Tap a glowing token to move.`,
    updatedAt: Date.now(),
  };
}

export function buildNextCharadesState(
  currentWord: string,
  nextActor: PlayerRole,
  nextScores: { yash: number; mukku: number }
): CharadesGameState {
  const others = CHARADES_DECK.filter((c) => c.word !== currentWord);
  const pick = others[Math.floor(Math.random() * others.length)] ?? CHARADES_DECK[0];
  return {
    actor: nextActor,
    word: pick.word,
    category: pick.category,
    emojiClues: '',
    lastGuess: '',
    phase: 'acting',
    roundStartedAt: Date.now(),
    scores: nextScores,
  };
}

export function buildNextTruthDareState(
  current: TruthDareGameState,
  mode: 'truth' | 'dare' | 'deep'
): TruthDareGameState {
  const pool =
    mode === 'truth'
      ? TRUTH_PROMPTS
      : mode === 'dare'
        ? DARE_PROMPTS
        : DEEP_PROMPTS;
  const others = pool.filter((p) => p !== current.prompt);
  const nextPrompt = others[Math.floor(Math.random() * others.length)] ?? pool[0];
  const nextTarget: PlayerRole = current.targetRole === 'yash' ? 'mukku' : 'yash';
  return {
    mode,
    targetRole: nextTarget,
    prompt: nextPrompt,
    round: (current.round ?? 0) + 1,
  };
}
