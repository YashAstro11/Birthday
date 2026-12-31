'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useGameStore } from '@/store/gameStore';

interface GrassSeed {
  x: number;
  z: number;
  scaleY: number;
  rotY: number;
  phase: number;
}

function buildSeeds(): GrassSeed[] {
  const frac = (s: number) => {
    const x = Math.sin(s * 91.345) * 47453.5453;
    return x - Math.floor(x);
  };

  const clusters: Array<{ cx: number; cz: number; rx: number; rz: number; count: number }> = [
    // Welcome Island perimeter grass (avoiding center avenue)
    { cx: -7.5, cz: 4.5, rx: 5.5, rz: 7.5, count: 45 },
    { cx: 7.5, cz: 4.5, rx: 5.5, rz: 7.5, count: 45 },
    // Memory Garden meadows
    { cx: -6.5, cz: -36.0, rx: 5.8, rz: 9.5, count: 55 },
    { cx: 6.5, cz: -36.0, rx: 4.5, rz: 9.5, count: 45 },
    // Whispering Pine Forest glade
    { cx: -33.0, cz: -41.5, rx: 8.5, rz: 5.5, count: 50 },
  ];

  const seeds: GrassSeed[] = [];
  let idx = 1;
  for (const cl of clusters) {
    for (let i = 0; i < cl.count; i++) {
      idx++;
      const x = cl.cx + (frac(idx * 3.1) - 0.5) * 2 * cl.rx;
      const z = cl.cz + (frac(idx * 7.7) - 0.5) * 2 * cl.rz;
      seeds.push({
        x,
        z,
        scaleY: 0.7 + frac(idx * 11.3) * 0.65,
        rotY: frac(idx * 5.9) * Math.PI * 2,
        phase: frac(idx * 13.7) * Math.PI * 2,
      });
    }
  }
  return seeds;
}

export function RealisticFoliage() {
  const isUnderground = useGameStore((s) => s.isUnderground);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => buildSeeds(), []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh || isUnderground) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      dummy.position.set(s.x, 0.14 * s.scaleY, s.z);
      dummy.rotation.set(
        Math.sin(t * 2.1 + s.phase) * 0.14,
        s.rotY,
        Math.cos(t * 1.7 + s.phase) * 0.1
      );
      dummy.scale.set(1, s.scaleY, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (isUnderground) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, seeds.length]}>
      <coneGeometry args={[0.08, 0.34, 4]} />
      <meshStandardMaterial color="#83d499" roughness={0.85} />
    </instancedMesh>
  );
}
