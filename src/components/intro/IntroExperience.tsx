'use client';

import dynamic from 'next/dynamic';
import { Suspense, useState } from 'react';
import { IntroOverlay } from './IntroOverlay';

const IntroScene = dynamic(() => import('./IntroScene'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-gradient-to-b from-[#231942] via-[#3c2b6e] to-[#684688]" />
  ),
});

export function IntroExperience() {
  const [cinematicZoom, setCinematicZoom] = useState(false);

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-[#231942]">
      <IntroScene cinematicZoom={cinematicZoom} />
      <Suspense fallback={null}>
        <IntroOverlay onStartCinematic={setCinematicZoom} />
      </Suspense>
    </div>
  );
}
