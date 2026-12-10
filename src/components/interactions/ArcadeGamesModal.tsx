'use client';

import { Dices, RefreshCw, Sparkles, Trophy, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  applyLudoTokenMove,
  buildNextCharadesState,
  buildNextTruthDareState,
  CHARADES_DECK,
  checkTttWinner,
  createInitialCharadesState,
  createInitialLudoState,
  createInitialTruthDareState,
  createInitialTttState,
  getLudoTokenCoord,
  getValidLudoTokenIndices,
  LUDO_HOME_COORDS,
  LUDO_SAFE_INDICES,
  LUDO_TRACK_COORDS,
  normalizeLudoTokens,
  rollLudoTurnState,
} from '@/config/gamesData';
import { soundManager } from '@/game/audio/soundManager';
import { useGameStore } from '@/store/gameStore';
import { PlayerRole } from '@/types/game';
import { GamesSyncData } from '@/types/multiplayer';

type ArcadeTab = 'ludo' | 'charades' | 'ttt' | 'truthDare';

const EMOJI_BANK = ['❤️', '🎬', '💃', '🚂', '🚗', '🌧️', '🏔️', '👻', '🍦', '🎉', '😂', '👑'];

function normalizeGuess(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function ArcadeGamesModal({
  headingId,
  onClose,
  onUpdateGame,
}: {
  headingId: string;
  onClose: () => void;
  onUpdateGame?: <K extends keyof GamesSyncData>(
    gameKey: K,
    data: GamesSyncData[K]
  ) => Promise<void>;
}) {
  const localRole: PlayerRole = useGameStore((s) => s.localRole) ?? 'yash';
  const room = useGameStore((s) => s.room);
  const showToast = useGameStore((s) => s.showToast);

  const [tab, setTab] = useState<ArcadeTab>('ludo');
  const [guessInput, setGuessInput] = useState('');
  const [charadesTickMs, setCharadesTickMs] = useState<number>(0);

  const games = room?.games;
  const ludo = games?.ludo ?? createInitialLudoState();
  const charades = games?.charades ?? createInitialCharadesState();
  const ttt = games?.ttt ?? createInitialTttState();
  const truthDare = games?.truthDare ?? createInitialTruthDareState();

  useEffect(() => {
    if (tab !== 'charades') return;
    const initTimer = window.setTimeout(() => setCharadesTickMs(Date.now()), 0);
    const interval = window.setInterval(() => setCharadesTickMs(Date.now()), 1000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, [tab]);

  // === LUDO HANDLERS ===
  const yashTokens = normalizeLudoTokens(ludo.yashTokens);
  const mukkuTokens = normalizeLudoTokens(ludo.mukkuTokens);
  const activeTokens = localRole === 'yash' ? yashTokens : mukkuTokens;
  const isMyLudoTurn = ludo.turn === localRole && !ludo.winner;
  const validLudoMoves =
    isMyLudoTurn && ludo.hasRolled && ludo.dice
      ? getValidLudoTokenIndices(activeTokens, ludo.dice)
      : [];

  const handleLudoRoll = () => {
    if (!isMyLudoTurn || ludo.hasRolled) return;
    soundManager.play('click');
    onUpdateGame?.('ludo', rollLudoTurnState(ludo, localRole));
  };

  const handleLudoTokenClick = (owner: PlayerRole, idx: number) => {
    if (owner !== localRole || !isMyLudoTurn || !ludo.hasRolled) return;
    if (!validLudoMoves.includes(idx)) return;
    soundManager.play('collect');
    const nextState = applyLudoTokenMove(ludo, localRole, idx);
    if (nextState.winner) {
      soundManager.play('firework');
      showToast(`${nextState.statusText}`, 'love');
    }
    onUpdateGame?.('ludo', nextState);
  };

  // === CHARADES HANDLERS ===
  const charadesElapsed =
    charadesTickMs > 0 && charades.roundStartedAt > 0
      ? Math.max(0, Math.floor((charadesTickMs - charades.roundStartedAt) / 1000))
      : 0;
  const charadesRemaining = Math.max(0, 60 - charadesElapsed);
  const isActor = charades.actor === localRole;
  const currentDeckEntry =
    CHARADES_DECK.find((c) => c.word === charades.word) ?? CHARADES_DECK[0];

  const pickNextCharadesRound = (nextActor: PlayerRole, nextScores: { yash: number; mukku: number }) => {
    soundManager.play('click');
    onUpdateGame?.('charades', buildNextCharadesState(charades.word, nextActor, nextScores));
  };

  const handleCharadesWon = () => {
    const guesser: PlayerRole = charades.actor === 'yash' ? 'mukku' : 'yash';
    const nextScores = {
      ...charades.scores,
      [guesser]: (charades.scores?.[guesser] ?? 0) + 1,
    };
    soundManager.play('collect');
    showToast(
      `${guesser === 'yash' ? 'Yash' : 'Mukku'} guessed "${charades.word}"! +1 point`,
      'love'
    );
    pickNextCharadesRound(guesser, nextScores);
  };

  // === TIC-TAC-TOE HANDLERS ===
  const tttBoard =
    Array.isArray(ttt.board) && ttt.board.length === 9
      ? ttt.board
      : ['', '', '', '', '', '', '', '', ''];

  const handleTttMove = (cellIdx: number) => {
    if (ttt.winner || ttt.turn !== localRole || tttBoard[cellIdx]) return;
    soundManager.play('click');
    const nextBoard = [...tttBoard];
    nextBoard[cellIdx] = localRole;
    const winner = checkTttWinner(nextBoard);
    const nextScores = { ...(ttt.scores ?? { yash: 0, mukku: 0 }) };
    if (winner === 'yash' || winner === 'mukku') {
      nextScores[winner] += 1;
      soundManager.play('collect');
    }
    onUpdateGame?.('ttt', {
      board: nextBoard,
      turn: localRole === 'yash' ? 'mukku' : 'yash',
      winner,
      scores: nextScores,
    });
  };

  // === TRUTH OR DARE HANDLERS ===
  const handleSpinTruthDare = (mode: 'truth' | 'dare' | 'deep') => {
    soundManager.play('collect');
    onUpdateGame?.('truthDare', buildNextTruthDareState(truthDare, mode));
  };

  // Build lookup map of tokens per cell (row-col) for 11x11 Ludo board
  const tokensByCell = new Map<
    string,
    Array<{ owner: PlayerRole; idx: number; valid: boolean }>
  >();
  yashTokens.forEach((prog, idx) => {
    const [r, c] = getLudoTokenCoord('yash', idx, prog);
    const key = `${r}-${c}`;
    const list = tokensByCell.get(key) ?? [];
    list.push({
      owner: 'yash',
      idx,
      valid: localRole === 'yash' && validLudoMoves.includes(idx),
    });
    tokensByCell.set(key, list);
  });
  mukkuTokens.forEach((prog, idx) => {
    const [r, c] = getLudoTokenCoord('mukku', idx, prog);
    const key = `${r}-${c}`;
    const list = tokensByCell.get(key) ?? [];
    list.push({
      owner: 'mukku',
      idx,
      valid: localRole === 'mukku' && validLudoMoves.includes(idx),
    });
    tokensByCell.set(key, list);
  });

  const trackIndexByKey = new Map<string, number>();
  LUDO_TRACK_COORDS.forEach(([r, c], idx) => {
    trackIndexByKey.set(`${r}-${c}`, idx);
  });
  const yashHomeKeys = new Set(LUDO_HOME_COORDS.yash.map(([r, c]) => `${r}-${c}`));
  const mukkuHomeKeys = new Set(LUDO_HOME_COORDS.mukku.map(([r, c]) => `${r}-${c}`));

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h1 id={headingId} className="text-lg font-semibold flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#ffd86b]" />
          Couple&apos;s Game Arcade
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close arcade"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Game Tabs */}
      <div className="mb-3 grid grid-cols-4 gap-1.5">
        {(
          [
            ['ludo', '🎲 Ludo'],
            ['charades', '🎭 Charades'],
            ['ttt', '⭕ TicTacToe'],
            ['truthDare', '💖 Truth/Dare'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-xl px-1.5 py-2 text-[11px] font-semibold transition border ${
              tab === id
                ? 'border-[#ffd86b] bg-[#ffd86b]/25 text-[#fff8ef]'
                : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/15'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* === TAB 1: PASTEL LUDO === */}
      {tab === 'ludo' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-white/5 px-3 py-2 text-xs">
            <div className="font-medium text-[#ffeaf4]">{ludo.statusText}</div>
            <button
              type="button"
              onClick={() => onUpdateGame?.('ludo', createInitialLudoState())}
              title="Reset Ludo match"
              className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[10px] font-semibold text-white/80 hover:bg-white/20 shrink-0"
            >
              <RefreshCw className="h-3 w-3" />
              New
            </button>
          </div>

          {/* 11x11 Ludo Grid */}
          <div className="mx-auto aspect-square w-full max-w-[330px] rounded-2xl border-2 border-white/25 bg-[#1b1236] p-1.5 shadow-inner">
            <div className="grid grid-cols-11 grid-rows-11 gap-0.5 h-full w-full">
              {Array.from({ length: 121 }).map((_, cellIdx) => {
                const r = Math.floor(cellIdx / 11);
                const c = cellIdx % 11;
                const key = `${r}-${c}`;
                const tokensHere = tokensByCell.get(key) ?? [];

                const inYashYard = r <= 3 && c <= 3;
                const inMukkuYard = r >= 7 && c >= 7;
                const inTopRight = r <= 3 && c >= 7;
                const inBotLeft = r >= 7 && c <= 3;
                const isCenter = r === 5 && c === 5;
                const trackIdx = trackIndexByKey.get(key);
                const isTrack = trackIdx !== undefined;
                const isSafe = trackIdx !== undefined && LUDO_SAFE_INDICES.has(trackIdx);

                let bg = 'bg-transparent';
                if (inYashYard) bg = 'bg-[#8fb8ff]/25 border border-[#8fb8ff]/35';
                else if (inMukkuYard) bg = 'bg-[#ffb3d6]/25 border border-[#ffb3d6]/35';
                else if (inTopRight) bg = 'bg-[#9b7ede]/15';
                else if (inBotLeft) bg = 'bg-[#ffd86b]/10';
                else if (isCenter) bg = 'bg-gradient-to-br from-[#ffd86b]/80 to-[#ff8fb1]/80';
                else if (yashHomeKeys.has(key)) bg = 'bg-[#8fb8ff]/55 border border-white/30';
                else if (mukkuHomeKeys.has(key)) bg = 'bg-[#ffb3d6]/55 border border-white/30';
                else if (trackIdx === 1) bg = 'bg-[#8fb8ff]/70 border border-white/50';
                else if (trackIdx === 19) bg = 'bg-[#ffb3d6]/70 border border-white/50';
                else if (isTrack) bg = 'bg-[#fff8ef]/85 border border-[#d8c7ff]/50';

                return (
                  <div
                    key={key}
                    className={`relative flex items-center justify-center rounded-[3px] ${bg}`}
                  >
                    {isCenter && tokensHere.length === 0 && (
                      <span className="text-[11px] leading-none">👑</span>
                    )}
                    {isSafe && trackIdx !== 1 && trackIdx !== 19 && tokensHere.length === 0 && (
                      <span className="text-[8px] text-[#9b7ede] leading-none">★</span>
                    )}
                    {tokensHere.length > 0 && (
                      <div className="flex flex-wrap items-center justify-center gap-0.5 z-10">
                        {tokensHere.map((tok) => (
                          <button
                            key={`${tok.owner}-${tok.idx}`}
                            type="button"
                            disabled={!tok.valid}
                            onClick={() => handleLudoTokenClick(tok.owner, tok.idx)}
                            className={`h-3.5 w-3.5 sm:h-4 sm:w-4 rounded-full border text-[7px] font-bold flex items-center justify-center transition ${
                              tok.owner === 'yash'
                                ? 'bg-[#3b82f6] border-white text-white'
                                : 'bg-[#ec4899] border-white text-white'
                            } ${
                              tok.valid
                                ? 'ring-2 ring-[#ffd86b] scale-125 animate-bounce cursor-pointer'
                                : 'cursor-default'
                            }`}
                          >
                            {tok.idx + 1}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-[#8fb8ff]">
                <span className="h-3 w-3 rounded-full bg-[#3b82f6] border border-white inline-block" />
                Yash ({yashTokens.filter((p) => p === 39).length}/4)
              </span>
              <span className="flex items-center gap-1.5 font-semibold text-[#ffb3d6]">
                <span className="h-3 w-3 rounded-full bg-[#ec4899] border border-white inline-block" />
                Mukku ({mukkuTokens.filter((p) => p === 39).length}/4)
              </span>
            </div>

            <button
              type="button"
              disabled={!isMyLudoTurn || ludo.hasRolled}
              onClick={handleLudoRoll}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold shadow transition ${
                isMyLudoTurn && !ludo.hasRolled
                  ? 'bg-gradient-to-r from-[#ffd86b] to-[#ffb8d9] text-[#291845] hover:brightness-105'
                  : 'bg-white/10 text-white/45 cursor-not-allowed'
              }`}
            >
              <Dices className="h-4 w-4" />
              {ludo.winner
                ? 'Game Over!'
                : ludo.hasRolled
                  ? `Rolled: ${ludo.dice}`
                  : isMyLudoTurn
                    ? 'Roll Dice'
                    : `${ludo.turn === 'yash' ? 'Yash' : 'Mukku'}'s Turn`}
            </button>
          </div>
        </div>
      )}

      {/* === TAB 2: DUMB CHARADES === */}
      {tab === 'charades' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/5 px-3 py-2 text-xs">
            <div className="flex items-center gap-3 font-semibold">
              <span className="text-[#8fb8ff]">Yash: {charades.scores?.yash ?? 0}</span>
              <span className="text-white/30">|</span>
              <span className="text-[#ffb3d6]">Mukku: {charades.scores?.mukku ?? 0}</span>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                charadesRemaining <= 10
                  ? 'bg-rose-500/30 text-rose-200'
                  : 'bg-white/15 text-[#ffd86b]'
              }`}
            >
              ⏱ {charadesRemaining}s
            </span>
          </div>

          {isActor ? (
            <div className="space-y-3 rounded-2xl border border-[#ffd86b]/35 bg-white/5 p-3.5 text-center">
              <div className="text-[11px] uppercase tracking-widest text-[#ffd86b] font-semibold">
                You Are Acting! ({charades.category})
              </div>
              <div className="text-xl font-bold text-[#fff8ef]">{charades.word}</div>
              <p className="text-[11px] text-white/75">
                Act it out on call OR tap emojis below to send clues to{' '}
                {localRole === 'yash' ? 'Mukku' : 'Yash'}!
              </p>

              <div className="flex flex-wrap justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateGame?.('charades', {
                      ...charades,
                      emojiClues: currentDeckEntry.suggestedEmojis,
                    })
                  }
                  className="rounded-lg bg-[#ffd86b]/25 border border-[#ffd86b]/40 px-2.5 py-1 text-xs font-semibold text-[#ffd86b]"
                >
                  Auto Clues: {currentDeckEntry.suggestedEmojis}
                </button>
                {EMOJI_BANK.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() =>
                      onUpdateGame?.('charades', {
                        ...charades,
                        emojiClues: `${charades.emojiClues}${em}`.slice(0, 40),
                      })
                    }
                    className="rounded-lg bg-white/10 px-2 py-1 text-sm hover:bg-white/25"
                  >
                    {em}
                  </button>
                ))}
              </div>

              {charades.lastGuess && (
                <div className="rounded-xl bg-white/10 px-3 py-1.5 text-xs text-[#a9dcff]">
                  Partner guessed: <strong>&ldquo;{charades.lastGuess}&rdquo;</strong>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCharadesWon}
                  className="rounded-xl bg-emerald-400/90 px-2 py-2 text-xs font-bold text-[#142a1d]"
                >
                  Guessed It!
                </button>
                <button
                  type="button"
                  onClick={() =>
                    pickNextCharadesRound(charades.actor, charades.scores ?? { yash: 0, mukku: 0 })
                  }
                  className="rounded-xl bg-white/15 px-2 py-2 text-xs font-semibold text-white"
                >
                  New Movie
                </button>
                <button
                  type="button"
                  onClick={() =>
                    pickNextCharadesRound(
                      charades.actor === 'yash' ? 'mukku' : 'yash',
                      charades.scores ?? { yash: 0, mukku: 0 }
                    )
                  }
                  className="rounded-xl bg-[#ffb8d9]/25 px-2 py-2 text-xs font-semibold text-[#ffb8d9]"
                >
                  Swap Actor
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border border-[#ffb8d9]/35 bg-white/5 p-3.5 text-center">
              <div className="text-[11px] uppercase tracking-widest text-[#ffb8d9] font-semibold">
                Guess {charades.actor === 'yash' ? "Yash's" : "Mukku's"} Act! ({charades.category})
              </div>

              <div className="min-h-12 flex items-center justify-center rounded-xl bg-black/25 px-3 py-2 text-2xl tracking-widest">
                {charades.emojiClues || '🤫 Watch camera or wait for emoji clues...'}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = guessInput.trim();
                  if (!clean) return;
                  setGuessInput('');
                  if (normalizeGuess(clean) === normalizeGuess(charades.word)) {
                    handleCharadesWon();
                  } else {
                    soundManager.play('click');
                    onUpdateGame?.('charades', {
                      ...charades,
                      lastGuess: clean.slice(0, 75),
                    });
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  maxLength={75}
                  value={guessInput}
                  onChange={(e) => setGuessInput(e.target.value)}
                  placeholder="Type your guess..."
                  className="w-full rounded-xl border border-white/25 bg-black/25 px-3 py-2 text-xs text-white placeholder:text-white/45 outline-none focus:border-[#ffb8d9]"
                />
                <button
                  type="submit"
                  disabled={!guessInput.trim()}
                  className="shrink-0 rounded-xl bg-[#ffd86b] px-4 py-2 text-xs font-bold text-[#291845] disabled:opacity-40"
                >
                  Guess
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* === TAB 3: HEARTS vs STARS (TIC-TAC-TOE) === */}
      {tab === 'ttt' && (
        <div className="space-y-3 text-center">
          <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/5 px-3 py-2 text-xs">
            <span className="font-semibold text-[#8fb8ff]">
              ★ Yash: {ttt.scores?.yash ?? 0}
            </span>
            <span className="font-bold text-[#ffd86b]">
              {ttt.winner === 'draw'
                ? "It's a Draw!"
                : ttt.winner
                  ? `${ttt.winner === 'yash' ? 'Yash ★' : 'Mukku ♥'} Wins!`
                  : `${ttt.turn === 'yash' ? 'Yash ★' : 'Mukku ♥'}'s Turn`}
            </span>
            <span className="font-semibold text-[#ffb3d6]">
              ♥ Mukku: {ttt.scores?.mukku ?? 0}
            </span>
          </div>

          <div className="mx-auto grid max-w-[240px] grid-cols-3 gap-2">
            {tttBoard.map((cell, idx) => (
              <button
                key={idx}
                type="button"
                disabled={Boolean(cell || ttt.winner || ttt.turn !== localRole)}
                onClick={() => handleTttMove(idx)}
                className={`aspect-square rounded-2xl border text-3xl flex items-center justify-center transition ${
                  cell === 'yash'
                    ? 'border-[#8fb8ff]/60 bg-[#8fb8ff]/20 text-[#ffd86b]'
                    : cell === 'mukku'
                      ? 'border-[#ffb3d6]/60 bg-[#ffb3d6]/20 text-[#ff8fb1]'
                      : 'border-white/20 bg-white/10 hover:bg-white/20'
                }`}
              >
                {cell === 'yash' ? '★' : cell === 'mukku' ? '♥' : ''}
              </button>
            ))}
          </div>

          {ttt.winner && (
            <button
              type="button"
              onClick={() =>
                onUpdateGame?.('ttt', {
                  ...createInitialTttState(),
                  scores: ttt.scores ?? { yash: 0, mukku: 0 },
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#ffd86b] px-4 py-2 text-xs font-bold text-[#291845]"
            >
              <Trophy className="h-3.5 w-3.5" />
              Play Again
            </button>
          )}
        </div>
      )}

      {/* === TAB 4: TRUTH, DARE & DEEP QUESTIONS === */}
      {tab === 'truthDare' && (
        <div className="space-y-3 text-center">
          <div className="rounded-2xl border border-[#ffb8d9]/30 bg-white/5 p-4 space-y-2">
            <div className="text-[11px] uppercase tracking-widest text-[#ffd86b] font-semibold">
              Round {truthDare.round} • For{' '}
              {truthDare.targetRole === 'yash' ? 'Yash' : 'Mukku'} ({truthDare.mode})
            </div>
            <p className="text-sm sm:text-base font-medium leading-relaxed text-[#fff8ef]">
              &ldquo;{truthDare.prompt}&rdquo;
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleSpinTruthDare('truth')}
              className="rounded-xl border border-[#a9dcff]/40 bg-[#a9dcff]/20 px-3 py-2.5 text-xs font-bold text-[#a9dcff] hover:bg-[#a9dcff]/30"
            >
              Ask Truth
            </button>
            <button
              type="button"
              onClick={() => handleSpinTruthDare('dare')}
              className="rounded-xl border border-[#ffb8d9]/40 bg-[#ffb8d9]/20 px-3 py-2.5 text-xs font-bold text-[#ffb8d9] hover:bg-[#ffb8d9]/30"
            >
              Give Dare
            </button>
            <button
              type="button"
              onClick={() => handleSpinTruthDare('deep')}
              className="rounded-xl border border-[#ffd86b]/40 bg-[#ffd86b]/20 px-3 py-2.5 text-xs font-bold text-[#ffd86b] hover:bg-[#ffd86b]/30"
            >
              Deep Q
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
