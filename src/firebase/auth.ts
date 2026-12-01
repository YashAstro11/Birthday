import { onAuthStateChanged, signInAnonymously, User } from 'firebase/auth';
import { getFirebaseServices } from './config';

export async function ensureAnonymousAuth(): Promise<User> {
  const services = getFirebaseServices();
  if (!services) {
    throw new Error(
      'Firebase is not configured. Add your NEXT_PUBLIC_FIREBASE_* keys to .env.local.'
    );
  }

  const { auth } = services;
  if (auth.currentUser) {
    return auth.currentUser;
  }

  // Wait briefly for existing persisted auth session before signing in anonymously
  const existing = await new Promise<User | null>((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });

  if (existing) {
    return existing;
  }

  const credential = await signInAnonymously(auth);
  return credential.user;
}
