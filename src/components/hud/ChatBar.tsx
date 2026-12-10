'use client';

import { MessageCircle, Send, X } from 'lucide-react';
import { useState } from 'react';
import { useGameStore } from '@/store/gameStore';

const QUICK_PHRASES = [
  'Come here ❤️',
  'Wait for me!',
  'Look! ✨',
  'Miss you 🥺',
  'Haha 😂',
];

export function ChatBar({
  onSendChat,
}: {
  onSendChat: (text: string) => Promise<void>;
}) {
  const activeModal = useGameStore((s) => s.activeModal);
  const room = useGameStore((s) => s.room);
  const showToast = useGameStore((s) => s.showToast);

  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');

  if (activeModal) return null;

  const hsActive =
    room?.hideAndSeek?.phase === 'hiding' ||
    room?.hideAndSeek?.phase === 'seeking';

  const handleSend = async (msg: string) => {
    if (hsActive) {
      showToast('Speech bubbles are muted during Hide & Seek!', 'info');
      return;
    }
    const clean = msg.trim();
    if (!clean) return;
    setText('');
    await onSendChat(clean);
  };

  return (
    <div className="fixed right-3 bottom-36 md:right-5 md:bottom-5 z-20 flex flex-col items-end gap-2">
      {open && (
        <div className="w-72 sm:w-80 rounded-2xl border border-white/30 bg-[#231942]/85 p-3 text-[#fff8ef] backdrop-blur-xl shadow-2xl">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#ffd86b]">
              Speak in 3D Bubble
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mb-2 flex flex-wrap gap-1.5">
            {QUICK_PHRASES.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => handleSend(phrase)}
                className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] hover:bg-[#ffb8d9]/30 transition"
              >
                {phrase}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(text);
            }}
            className="flex gap-1.5"
          >
            <input
              type="text"
              maxLength={120}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={hsActive ? 'Muted in Hide & Seek' : 'Say something sweet...'}
              disabled={hsActive}
              className="w-full rounded-xl border border-white/25 bg-black/30 px-3 py-1.5 text-xs text-white placeholder:text-white/45 outline-none focus:border-[#ffb8d9]"
            />
            <button
              type="submit"
              disabled={hsActive || !text.trim()}
              aria-label="Send message"
              className="flex shrink-0 items-center justify-center rounded-xl bg-[#ffb8d9] px-3 text-[#291845] disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle 3D speech chat"
        title="Speak in 3D Bubble"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-white/35 bg-[#231942]/75 text-[#fff8ef] backdrop-blur-md shadow-lg transition hover:border-[#ffb8d9] hover:scale-105"
      >
        <MessageCircle className="h-5 w-5 text-[#ffb8d9]" />
      </button>
    </div>
  );
}
