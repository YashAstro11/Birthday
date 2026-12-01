import { Howl, Howler } from 'howler';

/**
 * Generates a lightweight mono WAV data URI from a procedural synth callback.
 * Ensures every game sound works offline/online with zero missing external audio files,
 * played through Howler.js after user interaction.
 */
function createWavDataUri(
  durationSec: number,
  sampleRate: number,
  renderSample: (t: number, progress: number) => number
): string {
  const numSamples = Math.floor(durationSec * sampleRate);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const progress = i / numSamples;
    const sample = Math.max(-1, Math.min(1, renderSample(t, progress)));
    view.setInt16(44 + i * 2, Math.floor(sample * 32767), true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function buildDreamyMusicUri(): string {
  // Warm music-box arpeggio loop (8 seconds, Cmaj7 -> Am7 -> Fmaj7 -> G6)
  const chords = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 329.63], // G6
  ];
  return createWavDataUri(8, 16000, (t) => {
    const chordIdx = Math.floor(t / 2) % chords.length;
    const localT = t % 2;
    const noteIdx = Math.floor(localT / 0.5) % 4;
    const noteT = localT % 0.5;
    const freq = chords[chordIdx][noteIdx];

    const pluckEnv = Math.exp(-noteT * 4.2) * Math.min(1, noteT * 40);
    const padEnv = 0.35 + 0.15 * Math.sin((localT / 2) * Math.PI);
    const padFreq = chords[chordIdx][0] * 0.5;

    const pluck =
      (Math.sin(2 * Math.PI * freq * t) * 0.7 +
        Math.sin(4 * Math.PI * freq * t) * 0.2) *
      pluckEnv;
    const pad = Math.sin(2 * Math.PI * padFreq * t) * padEnv * 0.35;

    return (pluck * 0.28 + pad) * 0.45;
  });
}

function buildCelebrationMusicUri(): string {
  // Joyful birthday melody motif loop (8 seconds)
  const notes = [
    261.63, 261.63, 293.66, 261.63, 349.23, 329.63,
    261.63, 261.63, 293.66, 261.63, 392.0, 349.23,
    261.63, 523.25, 440.0, 349.23, 329.63, 293.66,
    466.16, 466.16, 440.0, 349.23, 392.0, 349.23,
  ];
  const stepDur = 8 / notes.length;
  return createWavDataUri(8, 16000, (t) => {
    const idx = Math.min(notes.length - 1, Math.floor(t / stepDur));
    const nt = t % stepDur;
    const freq = notes[idx];
    const env = Math.exp(-nt * 4.5) * Math.min(1, nt * 50);
    const tone =
      Math.sin(2 * Math.PI * freq * t) * 0.65 +
      Math.sin(4 * Math.PI * freq * t) * 0.22;
    return tone * env * 0.42;
  });
}

function buildNatureAmbienceUri(): string {
  // Soft filtered breeze / waterfall shimmer (4 seconds seamless-ish)
  let prev = 0;
  return createWavDataUri(4, 12000, (t, p) => {
    const white = Math.sin(t * 9871.3) * 43758.5453;
    const noise = (white - Math.floor(white)) * 2 - 1;
    prev = prev * 0.92 + noise * 0.08;
    const swell = 0.6 + 0.4 * Math.sin(p * Math.PI * 2);
    return prev * swell * 0.32;
  });
}

class SoundManager {
  private initialized = false;
  private muted = false;
  private bgm: Howl | null = null;
  private celebrationBgm: Howl | null = null;
  private ambience: Howl | null = null;
  private sfx: Record<string, Howl> = {};
  private currentTrack: 'dreamy' | 'celebration' | null = null;

  initAndUnlock(): void {
    if (typeof window === 'undefined') return;
    if (this.initialized) {
      if (!this.muted && this.bgm && !this.bgm.playing() && this.currentTrack === 'dreamy') {
        this.bgm.play();
      }
      return;
    }

    this.initialized = true;

    this.bgm = new Howl({
      src: [buildDreamyMusicUri()],
      loop: true,
      volume: 0.28,
    });

    this.celebrationBgm = new Howl({
      src: [buildCelebrationMusicUri()],
      loop: true,
      volume: 0.34,
    });

    this.ambience = new Howl({
      src: [buildNatureAmbienceUri()],
      loop: true,
      volume: 0.14,
    });

    this.sfx = {
      click: new Howl({
        src: [
          createWavDataUri(0.12, 16000, (t, p) =>
            Math.sin(2 * Math.PI * (620 + p * 180) * t) * Math.exp(-t * 28) * 0.35
          ),
        ],
        volume: 0.4,
      }),
      footstep: new Howl({
        src: [
          createWavDataUri(0.08, 12000, (t) =>
            Math.sin(2 * Math.PI * 140 * Math.exp(-t * 24) * t) *
            Math.exp(-t * 36) *
            0.25
          ),
        ],
        volume: 0.25,
      }),
      collect: new Howl({
        src: [
          createWavDataUri(0.45, 16000, (t) => {
            const f = t < 0.15 ? 523.25 : t < 0.3 ? 659.25 : 783.99;
            return Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 6) * 0.4;
          }),
        ],
        volume: 0.45,
      }),
      memory: new Howl({
        src: [
          createWavDataUri(0.7, 16000, (t) => {
            const f = t < 0.22 ? 440 : t < 0.44 ? 554.37 : 659.25;
            return (
              (Math.sin(2 * Math.PI * f * t) +
                0.3 * Math.sin(4 * Math.PI * f * t)) *
              Math.exp(-t * 3.8) *
              0.35
            );
          }),
        ],
        volume: 0.42,
      }),
      heart: new Howl({
        src: [
          createWavDataUri(0.35, 16000, (t) => {
            const f = 587.33 + t * 440;
            return Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 8) * 0.35;
          }),
        ],
        volume: 0.4,
      }),
      firework: new Howl({
        src: [
          createWavDataUri(0.55, 14000, (t) => {
            const sparkle = Math.sin(2 * Math.PI * (880 + Math.sin(t * 40) * 260) * t);
            const pop = Math.sin(2 * Math.PI * 110 * t) * Math.exp(-t * 14);
            return (pop * 0.5 + sparkle * Math.exp(-t * 5) * 0.35) * 0.5;
          }),
        ],
        volume: 0.4,
      }),
    };

    this.currentTrack = 'dreamy';
    if (!this.muted) {
      this.bgm.play();
      this.ambience.play();
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
  }

  switchToCelebration(): void {
    if (!this.initialized) return;
    if (this.currentTrack === 'celebration') return;
    this.currentTrack = 'celebration';
    this.bgm?.fade(0.28, 0, 600);
    window.setTimeout(() => {
      this.bgm?.stop();
      if (!this.muted) {
        this.celebrationBgm?.play();
      }
    }, 620);
  }

  play(name: 'click' | 'footstep' | 'collect' | 'memory' | 'heart' | 'firework'): void {
    if (!this.initialized || this.muted) return;
    this.sfx[name]?.play();
  }
}

export const soundManager = new SoundManager();
