'use client';

import { Sparkles } from 'lucide-react';

export function LoadingScreen({
  message = 'Preparing your little universe...',
}: {
  message?: string;
}) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#231942] via-[#4a3573] to-[#ffb8d9]/60 text-[#fff8ef] px-6 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white/15 border border-white/30 backdrop-blur-md animate-pulse shadow-lg shadow-pink-300/20">
        <Sparkles className="h-8 w-8 text-[#ffd86b]" />
      </div>
      <h2 className="text-2xl sm:text-3xl font-semibold tracking-wide mb-2">
        THE MUKKU WORLD
      </h2>
      <p className="text-sm sm:text-base text-[#ffe8f3]/90 max-w-md">{message}</p>
      <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-white/20">
        <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#ffd86b] via-[#ffb8d9] to-[#a9dcff] animate-[loadingSlide_1.4s_ease-in-out_infinite]" />
      </div>
    </div>
  );
}
