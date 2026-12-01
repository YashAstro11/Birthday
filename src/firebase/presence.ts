import { onDisconnect, onValue, ref, serverTimestamp, update } from 'firebase/database';
import { PlayerRole } from '@/types/game';
import { getFirebaseServices } from './config';

export function setupPlayerPresence(
  roomId: string,
  role: PlayerRole,
  onConnectionChange?: (connected: boolean) => void
): () => void {
  const services = getFirebaseServices();
  if (!services) {
    onConnectionChange?.(false);
    return () => {};
  }

  const { db } = services;
  const connectedRef = ref(db, '.info/connected');
  const playerRef = ref(db, `rooms/${roomId}/players/${role}`);

  let activeDisconnect: ReturnType<typeof onDisconnect> | null = null;

  const unsubscribe = onValue(connectedRef, (snap) => {
    const isConnected = Boolean(snap.val());
    onConnectionChange?.(isConnected);

    if (!isConnected) return;

    activeDisconnect = onDisconnect(playerRef);
    activeDisconnect
      .update({
        connected: false,
        animation: 'idle',
        lastSeen: serverTimestamp(),
      })
      .catch(() => {
        // Ignore transient disconnect registration failures
      });

    update(playerRef, {
      connected: true,
      lastSeen: serverTimestamp(),
    }).catch(() => {
      // Ignore transient write failures during reconnect
    });
  });

  const heartbeat = window.setInterval(() => {
    update(playerRef, {
      lastSeen: serverTimestamp(),
    }).catch(() => {
      // Heartbeat failure handled by .info/connected listener
    });
  }, 15000);

  return () => {
    window.clearInterval(heartbeat);
    unsubscribe();
    if (activeDisconnect) {
      activeDisconnect.cancel().catch(() => {});
    }
    update(playerRef, {
      connected: false,
      animation: 'idle',
      lastSeen: serverTimestamp(),
    }).catch(() => {});
  };
}
