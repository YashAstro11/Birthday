'use client';

import { CheckSquare, Flame, Heart, PartyPopper, Square, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  createBucketGoalItem,
  DEFAULT_BUCKET_LIST,
  NEW_YEAR_CONFIG,
} from '@/config/newYear';
import { soundManager } from '@/game/audio/soundManager';
import { useGameStore } from '@/store/gameStore';
import { PlayerRole } from '@/types/game';
import { BucketListItemData } from '@/types/multiplayer';

type NewYearTab = 'celebrate' | 'letter' | 'bucket';

function formatCountdown(msLeft: number): string {
  if (msLeft <= 0) return 'HAPPY NEW YEAR 2027!';
  const totalSec = Math.floor(msLeft / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}h : ${String(m).padStart(2, '0')}m : ${String(s).padStart(2, '0')}s`;
}

export function NewYear2027Modal({
  headingId,
  onClose,
  onToggleFireworks,
  onUpdateBucketList,
}: {
  headingId: string;
  onClose: () => void;
  onToggleFireworks?: (active: boolean) => Promise<void>;
  onUpdateBucketList?: (bucketList: Record<string, BucketListItemData>) => Promise<void>;
}) {
  const localRole: PlayerRole = useGameStore((s) => s.localRole) ?? 'yash';
  const room = useGameStore((s) => s.room);
  const showToast = useGameStore((s) => s.showToast);

  const [tab, setTab] = useState<NewYearTab>('celebrate');
  const [goalInput, setGoalInput] = useState('');
  const [nowMs, setNowMs] = useState<number>(0);

  useEffect(() => {
    const t0 = window.setTimeout(() => setNowMs(Date.now()), 0);
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      window.clearTimeout(t0);
      window.clearInterval(id);
    };
  }, []);

  const targetMs = new Date(NEW_YEAR_CONFIG.targetIso).getTime();
  const msLeft = nowMs > 0 ? Math.max(0, targetMs - nowMs) : 0;
  const isNewYearYet = nowMs > 0 && nowMs >= targetMs;

  const fireworksActive = Boolean(room?.newYear?.fireworksActive);
  const bucketMap = room?.newYear?.bucketList ?? DEFAULT_BUCKET_LIST;
  const sortedGoals = Object.entries(bucketMap).sort(
    ([, a], [, b]) => a.createdAt - b.createdAt
  );

  const handleToggleGoal = (id: string) => {
    const cur = bucketMap[id];
    if (!cur) return;
    onUpdateBucketList?.({
      ...bucketMap,
      [id]: {
        ...cur,
        done: !cur.done,
      },
    });
  };

  const handleAddGoal = (text: string) => {
    const { id, item } = createBucketGoalItem(localRole, text);
    onUpdateBucketList?.({
      ...bucketMap,
      [id]: item,
    });
    showToast('Added to our 2027 Bucket List!', 'love');
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h1 id={headingId} className="text-lg font-semibold flex items-center gap-2">
          <PartyPopper className="h-5 w-5 text-[#ffd86b]" />
          New Year 2027 Special
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close New Year modal"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="mb-3 grid grid-cols-3 gap-1.5">
        {(
          [
            ['celebrate', '🎆 Fireworks'],
            ['letter', '💌 2027 Letter'],
            ['bucket', '📝 Bucket List'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-xl px-2 py-2 text-xs font-semibold border transition ${
              tab === id
                ? 'border-[#ffd86b] bg-[#ffd86b]/25 text-[#fff8ef]'
                : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/15'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'celebrate' && (
        <div className="space-y-3.5 text-center">
          <div className="rounded-2xl border border-[#ffd86b]/40 bg-gradient-to-b from-[#3b2569]/90 to-[#221542]/90 p-5 space-y-2.5">
            <div className="text-[11px] uppercase tracking-widest font-bold text-[#ffb8d9]">
              {isNewYearYet ? '✨ Midnight Arrived ✨' : '⏳ Countdown to 2027'}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold tracking-wide text-[#ffd86b]">
              {nowMs === 0 ? '...' : formatCountdown(msLeft)}
            </div>
            <h2 className="text-base font-bold text-[#fff8ef] pt-1">
              {NEW_YEAR_CONFIG.headline}
            </h2>
            <p className="text-xs sm:text-sm text-[#ffeaf4]/85">
              {NEW_YEAR_CONFIG.subheadline}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleFireworks?.(!fireworksActive)}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold shadow-lg transition ${
              fireworksActive
                ? 'border border-white/30 bg-white/15 text-white hover:bg-white/25'
                : 'bg-gradient-to-r from-[#ffd86b] via-[#ffb8d9] to-[#a9dcff] text-[#291845] hover:brightness-105'
            }`}
          >
            <Flame className="h-4 w-4" />
            {fireworksActive
              ? 'Pause 2027 Sky Fireworks'
              : 'Launch 2027 Sky Fireworks Together! 🎆'}
          </button>

          <p className="text-[11px] text-[#ffeaf4]/70">
            Pro tip: Switch Weather to <strong>Night</strong> or{' '}
            <strong>Starfall</strong> and watch the fireworks from Sunset Pier or Cloud Island!
          </p>
        </div>
      )}

      {tab === 'letter' && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-[#ffb8d9]/35 bg-white/5 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#ffd86b]">
              <Heart className="h-4 w-4 text-[#ff8fb1] fill-current" />
              {NEW_YEAR_CONFIG.capsuleTitle}
            </div>
            <div className="max-h-64 overflow-y-auto pr-1 whitespace-pre-line text-xs sm:text-sm leading-relaxed text-[#fff8ef]/90">
              {NEW_YEAR_CONFIG.capsuleContent}
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                soundManager.play('heart');
                onClose();
              }}
              className="rounded-xl bg-[#ffb8d9] px-4 py-2 text-xs font-bold text-[#291845]"
            >
              Love You Too ♥
            </button>
          </div>
        </div>
      )}

      {tab === 'bucket' && (
        <div className="space-y-3">
          <div className="text-xs text-[#ffeaf4]/80">
            Check off promises &amp; add dreams for us to achieve together in 2027 (synced live!):
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
            {sortedGoals.map(([id, g]) => (
              <button
                key={id}
                type="button"
                onClick={() => handleToggleGoal(id)}
                className={`w-full flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition ${
                  g.done
                    ? 'border-emerald-300/45 bg-emerald-400/15 text-emerald-100 line-through opacity-80'
                    : 'border-white/15 bg-white/10 text-[#fff8ef] hover:bg-white/20'
                }`}
              >
                {g.done ? (
                  <CheckSquare className="h-4 w-4 shrink-0 text-emerald-300" />
                ) : (
                  <Square className="h-4 w-4 shrink-0 text-[#ffd86b]" />
                )}
                <span className="flex-1">{g.text}</span>
                <span className="text-[10px] text-white/55">
                  {g.addedBy === 'yash' ? 'Yash' : 'Mukku'}
                </span>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = goalInput.trim();
              if (!clean) return;
              setGoalInput('');
              handleAddGoal(clean);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              maxLength={140}
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              placeholder="Add a 2027 dream / date idea..."
              className="w-full rounded-xl border border-white/25 bg-black/25 px-3 py-2 text-xs text-white placeholder:text-white/45 outline-none focus:border-[#ffd86b]"
            />
            <button
              type="submit"
              disabled={!goalInput.trim()}
              className="shrink-0 rounded-xl bg-[#ffd86b] px-4 py-2 text-xs font-bold text-[#291845] disabled:opacity-40"
            >
              Add
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
