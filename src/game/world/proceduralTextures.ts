import * as THREE from 'three';

type TextureKind = 'grass' | 'sand' | 'wood' | 'cobble' | 'waterBump';

const canvasCache = new Map<TextureKind, HTMLCanvasElement>();

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildCanvas(kind: TextureKind): HTMLCanvasElement {
  const cached = canvasCache.get(kind);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const rand = seededRand(
    kind === 'grass'
      ? 101
      : kind === 'sand'
        ? 202
        : kind === 'wood'
          ? 303
          : kind === 'cobble'
            ? 404
            : 505
  );

  if (kind === 'grass') {
    ctx.fillStyle = '#d7f2dc';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const g = 212 + Math.floor(rand() * 34);
      const r = 165 + Math.floor(rand() * 30);
      const b = 180 + Math.floor(rand() * 25);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, y, 2 + rand() * 3, 5 + rand() * 7);
    }
    // Tiny soft clover specks
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,248,239,0.28)' : 'rgba(130,210,160,0.35)';
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, 1.5 + rand() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'sand') {
    ctx.fillStyle = '#f6dfb9';
    ctx.fillRect(0, 0, size, size);
    // Gentle diagonal beach ripples
    for (let y = 0; y < size; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(255,248,232,0.25)' : 'rgba(222,188,140,0.18)';
      ctx.fillRect(0, y, size, 3);
    }
    for (let i = 0; i < 1800; i++) {
      const shade = rand() > 0.5 ? 'rgba(255,250,240,0.32)' : 'rgba(205,168,122,0.22)';
      ctx.fillStyle = shade;
      ctx.fillRect(rand() * size, rand() * size, 2, 2);
    }
  } else if (kind === 'wood') {
    ctx.fillStyle = '#dfbd98';
    ctx.fillRect(0, 0, size, size);
    const plankCount = 8;
    const plankH = size / plankCount;
    for (let p = 0; p < plankCount; p++) {
      const tone = 196 + Math.floor(rand() * 26);
      ctx.fillStyle = `rgb(${tone}, ${Math.floor(tone * 0.82)}, ${Math.floor(tone * 0.64)})`;
      ctx.fillRect(0, p * plankH, size, plankH - 2);
      ctx.fillStyle = 'rgba(110,75,45,0.35)';
      ctx.fillRect(0, (p + 1) * plankH - 2, size, 2);
      // Grain lines
      for (let g = 0; g < 18; g++) {
        ctx.fillStyle = 'rgba(130,90,55,0.12)';
        ctx.fillRect(0, p * plankH + rand() * (plankH - 3), size, 1.5);
      }
    }
  } else if (kind === 'cobble') {
    ctx.fillStyle = '#e7dff2';
    ctx.fillRect(0, 0, size, size);
    const step = 32;
    for (let row = 0; row < size / step; row++) {
      const offset = row % 2 === 0 ? 0 : step / 2;
      for (let col = -1; col < size / step + 1; col++) {
        const shade = 232 + Math.floor(rand() * 22);
        ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${Math.min(255, shade + 6)})`;
        ctx.fillRect(col * step + offset + 2, row * step + 2, step - 4, step - 4);
      }
    }
  } else {
    // Smooth rippling water normal/bump heightmap
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 4) {
        const v =
          128 +
          Math.sin((x / size) * Math.PI * 6) * 28 +
          Math.cos((y / size) * Math.PI * 8) * 24 +
          (rand() - 0.5) * 14;
        const c = Math.max(0, Math.min(255, Math.floor(v)));
        ctx.fillStyle = `rgb(${c},${c},${c})`;
        ctx.fillRect(x, y, 4, 2);
      }
    }
  }

  canvasCache.set(kind, canvas);
  return canvas;
}

export function createTiledTexture(
  kind: TextureKind,
  repeatX: number,
  repeatY: number,
  isColor = true
): THREE.CanvasTexture | undefined {
  if (typeof document === 'undefined') return undefined;
  const canvas = buildCanvas(kind);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}
