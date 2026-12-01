import { Suspense } from 'react';
import { GameClient } from '@/components/game/GameClient';
import { LoadingScreen } from '@/components/game/LoadingScreen';

export default function GamePage() {
  return (
    <Suspense fallback={<LoadingScreen message="Entering The Mukku World..." />}>
      <GameClient />
    </Suspense>
  );
}
