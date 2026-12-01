# The Mukku World

**A Multiplayer 3D Birthday Adventure for Two** — built with Next.js (App Router), TypeScript, React Three Fiber, Three.js, Tailwind CSS, Zustand, Howler.js, and Firebase Realtime Database.

---

## Features

- **Real-time 2-Player Multiplayer** via Firebase Anonymous Auth + Firebase Realtime Database (`rooms/{roomId}`), invite links (`/?room=MUKKU-XXXXXX`), presence tracking (`onDisconnect`), throttled position updates, and smooth remote avatar interpolation.
- **5 Connected Low-Poly Floating Areas**:
  1. **Welcome Island** — Spawn area, cozy cottages, waterfall, welcome sign, and glowing portal.
  2. **Memory Garden** — Glowing pastel trees, reflective pond, floating hearts, and 4 interactive memory stones.
  3. **Starry Bridge** — Night sky bridge with crescent moon and 3 synchronized collectible stars.
  4. **Love Funfair** — Ferris wheel, carousel, balloons, dance stage (dance together!), birthday gift box, photo spot, and 5 collectible hearts.
  5. **Birthday Kingdom** — Pastel castle unlocked after collecting all 3 stars and 5 hearts, giant birthday cake, synchronized `3... 2... 1...` countdown when both players arrive, candle lighting, sky fireworks, celebration music, and **"Read My Letter"** modal.
- **Consent-Based Multiplayer Interactions**: Wave, Dance, Send Floating Hearts, Celebrate, and Hug Request / Accept flow with cooldowns.
- **Desktop & Android Mobile Controls**: `WASD`/Arrows + `Shift` + `Space` + `E` + `1-4` on desktop, and a responsive virtual joystick + action buttons on mobile.

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication → Sign-in method → Anonymous**.
3. Create a **Realtime Database** (in test mode initially or deploy `database.rules.json`).
4. Copy `.env.example` to `.env.local` and fill in your Firebase Web App config keys:

```bash
cp .env.example .env.local
```

5. Deploy the Realtime Database security rules from `database.rules.json` (in Firebase Console → Realtime Database → Rules, or via Firebase CLI):

```bash
npx firebase-tools deploy --only database
```

> **Note:** If `.env.local` is not configured, the app still runs in **Solo Preview Mode** so you can explore the 3D world locally before connecting two devices.

### 3. Customize Personal Content

- Edit **Memory Garden** stones, **Funfair Gift**, and **Photo Spot** text in `src/config/memories.ts`.
- Edit the **Birthday Headline**, **Secondary Message**, and **"Read My Letter"** text in `src/config/birthday.ts`.

### 4. Run Locally

```bash
npm run dev
```

Open `http://localhost:3000`, click **Start Adventure**, choose **Join as Yash**, create a private world, copy the invite URL, and open it in a second browser/incognito window (or on another device) to **Join as Mukku**.

---

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com/).
3. Add all `NEXT_PUBLIC_FIREBASE_*` environment variables from `.env.example` in **Project Settings → Environment Variables**.
4. Deploy!
