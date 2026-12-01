'use client';

import { useMemo } from 'react';
import { AREAS, HEART_COLLECTIBLES, STAR_COLLECTIBLES } from '@/config/world';
import { useGameStore } from '@/store/gameStore';
import { PlayerRole } from '@/types/game';

export function useGameState() {
  const room = useGameStore((s) => s.room);
  const localRole = useGameStore((s) => s.localRole);
  const currentArea = useGameStore((s) => s.currentArea);
  const firebaseConnected = useGameStore((s) => s.firebaseConnected);
  const demoMode = useGameStore((s) => s.demoMode);

  return useMemo(() => {
    const partnerRole: PlayerRole = localRole === 'yash' ? 'mukku' : 'yash';
    const localPlayer = localRole ? room?.players?.[localRole] ?? null : null;
    const partnerPlayer = room?.players?.[partnerRole] ?? null;

    const collectedStars = room?.world?.collectedStars;
    const collectedHearts = room?.world?.collectedHearts;
    const discoveredMemories = room?.world?.discoveredMemories;

    const starsCount = STAR_COLLECTIBLES.filter(
      (s) => collectedStars?.[s.id]
    ).length;
    const heartsCount = HEART_COLLECTIBLES.filter(
      (h) => collectedHearts?.[h.id]
    ).length;
    const memoriesCount = discoveredMemories
      ? Object.values(discoveredMemories).filter(Boolean).length
      : 0;

    const allStarsCollected = starsCount === STAR_COLLECTIBLES.length;
    const allHeartsCollected = heartsCount === HEART_COLLECTIBLES.length;
    const birthdayUnlocked = Boolean(room?.world?.birthdayUnlocked);
    const finaleTriggered = Boolean(room?.world?.finaleTriggered);

    const areaMeta = AREAS[currentArea];

    let currentMissionText = 'Explore Welcome Island & cross to Memory Garden';
    if (!allStarsCollected) {
      if (currentArea === 'welcome') {
        currentMissionText = 'Walk north across the bridge into Memory Garden';
      } else if (currentArea === 'garden') {
        currentMissionText = `Discover Memory Stones (${memoriesCount}/4) & cross Starry Bridge`;
      } else {
        currentMissionText = `Collect all 3 glowing stars (${starsCount}/3)`;
      }
    } else if (!allHeartsCollected) {
      currentMissionText = `Collect 5 hearts in Love Funfair (${heartsCount}/5)`;
    } else if (!finaleTriggered) {
      currentMissionText = 'Enter Birthday Kingdom & meet at the birthday cake!';
    } else {
      currentMissionText = 'Happy Birthday, Mukku!';
    }

    return {
      localRole,
      partnerRole,
      localName: localRole === 'yash' ? 'Yash' : 'Mukku',
      partnerName: partnerRole === 'yash' ? 'Yash' : 'Mukku',
      localPlayer,
      partnerPlayer,
      partnerConnected: Boolean(partnerPlayer?.connected),
      starsCount,
      starsTotal: STAR_COLLECTIBLES.length,
      heartsCount,
      heartsTotal: HEART_COLLECTIBLES.length,
      memoriesCount,
      allStarsCollected,
      allHeartsCollected,
      birthdayUnlocked,
      finaleTriggered,
      areaMeta,
      currentMissionText,
      firebaseConnected,
      demoMode,
    };
  }, [room, localRole, currentArea, firebaseConnected, demoMode]);
}
