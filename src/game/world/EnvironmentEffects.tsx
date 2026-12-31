'use client';

import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { AREAS } from '@/config/world';
import { localPlayerTransform } from '@/game/controls/inputState';
import { useGameStore } from '@/store/gameStore';

const CLOUDS = [
  { pos: [-22, 10, -10] as [number, number, number], scale: 1.4, speed: 0.18 },
  { pos: [24, 12, -28] as [number, number, number], scale: 1.7, speed: 0.14 },
  { pos: [-26, 11, -55] as [number, number, number], scale: 1.2, speed: 0.2 },
  { pos: [22, 13, -95] as [number, number, number], scale: 1.5, speed: 0.16 },
  { pos: [-24, 14, -135] as [number, number, number], scale: 1.6, speed: 0.15 },
  { pos: [26, 15, -170] as [number, number, number], scale: 1.8, speed: 0.12 },
];

const SKY_KEYFRAMES = [
  { t: 0.0, sky: '#a8c4ff', fog: '#f5d8ed', sun: 0.75, amb: 0.78, label: 'Morning' },
  { t: 0.28, sky: '#8ec8ff', fog: '#e3f3ff', sun: 1.2, amb: 0.92, label: 'Day' },
  { t: 0.56, sky: '#8d6ad4', fog: '#ffbedb', sun: 0.9, amb: 0.78, label: 'Sunset' },
  { t: 0.78, sky: '#120f2c', fog: '#271d52', sun: 0.35, amb: 0.52, label: 'Night' },
  { t: 1.0, sky: '#a8c4ff', fog: '#f5d8ed', sun: 0.75, amb: 0.78, label: 'Morning' },
];

function sampleCycle(cycle: number) {
  const c = ((cycle % 1) + 1) % 1;
  for (let i = 0; i < SKY_KEYFRAMES.length - 1; i++) {
    const a = SKY_KEYFRAMES[i];
    const b = SKY_KEYFRAMES[i + 1];
    if (c >= a.t && c <= b.t) {
      const alpha = (c - a.t) / Math.max(0.0001, b.t - a.t);
      return { a, b, alpha };
    }
  }
  return { a: SKY_KEYFRAMES[0], b: SKY_KEYFRAMES[1], alpha: 0 };
}

const SKY_DOME_VERT = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_DOME_FRAG = `
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;
  varying vec3 vWorldPos;
  void main() {
    float h = clamp(vWorldPos.y * 0.5 + 0.5, 0.0, 1.0);
    float curve = pow(clamp((vWorldPos.y + 0.12) / 0.92, 0.0, 1.0), 0.72);
    vec3 col = mix(uHorizonColor, uTopColor, curve);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function EnvironmentEffects() {
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const bgRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const skyDomeRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Group>(null);
  const sunMeshRef = useRef<THREE.Mesh>(null);
  const moonMeshRef = useRef<THREE.Group>(null);
  const nightStarsRef = useRef<THREE.Group>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const dirTarget = useMemo(() => new THREE.Object3D(), []);
  const skyUniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color('#9fc9ff') },
      uHorizonColor: { value: new THREE.Color('#ffe0f0') },
    }),
    []
  );

  const colorA = useMemo(() => new THREE.Color(), []);
  const colorB = useMemo(() => new THREE.Color(), []);
  const targetBg = useMemo(() => new THREE.Color('#9fc9ff'), []);
  const targetFog = useMemo(() => new THREE.Color('#e8dcff'), []);
  const bridgeBg = useMemo(() => new THREE.Color(AREAS.bridge.skyTop), []);
  const bridgeFog = useMemo(() => new THREE.Color(AREAS.bridge.fogColor), []);

  const floatingEffects = useGameStore((s) => s.floatingEffects);
  const pruneFloatingEffects = useGameStore((s) => s.pruneFloatingEffects);
  const lastPruneRef = useRef(0);
  const lastLabelRef = useRef('');

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const store = useGameStore.getState();
    const areaId = store.currentArea;

    let cycle = ((Date.now() / 1000) % 240) / 240;
    if (store.dayNightMode === 'morning') cycle = 0.08;
    else if (store.dayNightMode === 'sunset') cycle = 0.58;
    else if (store.dayNightMode === 'night') cycle = 0.82;

    const { a, b, alpha } = sampleCycle(cycle);
    colorA.set(a.sky);
    colorB.set(b.sky);
    targetBg.copy(colorA).lerp(colorB, alpha);

    colorA.set(a.fog);
    colorB.set(b.fog);
    targetFog.copy(colorA).lerp(colorB, alpha);

    if (areaId === 'bridge') {
      targetBg.lerp(bridgeBg, 0.72);
      targetFog.lerp(bridgeFog, 0.72);
    }
    if (store.room?.atmosphere?.weather === 'rain') {
      colorA.set('#626d96');
      targetBg.lerp(colorA, 0.35);
      targetFog.lerp(colorA, 0.28);
    }

    bgRef.current?.lerp(targetBg, Math.min(1, delta * 1.8));
    fogRef.current?.color.lerp(targetFog, Math.min(1, delta * 1.8));
    skyUniforms.uTopColor.value.lerp(targetBg, Math.min(1, delta * 1.8));
    skyUniforms.uHorizonColor.value.lerp(targetFog, Math.min(1, delta * 1.8));

    const px = localPlayerTransform.position.x;
    const pz = localPlayerTransform.position.z;
    if (skyDomeRef.current) {
      skyDomeRef.current.position.set(px, 0, pz);
    }

    const sunIntensity = THREE.MathUtils.lerp(a.sun, b.sun, alpha);
    const ambIntensity = THREE.MathUtils.lerp(a.amb, b.amb, alpha);
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = ambIntensity * 0.78;
    }
    if (dirLightRef.current) {
      dirLightRef.current.intensity = sunIntensity * 1.15;
      dirLightRef.current.position.set(px + 20, 30, pz + 16);
      dirTarget.position.set(px, 0, pz);
      dirTarget.updateMatrixWorld();
      dirLightRef.current.target = dirTarget;
    }

    const label = a.label;
    if (label !== lastLabelRef.current) {
      lastLabelRef.current = label;
      store.setTimeOfDayLabel(label);
    }

    // Arc Sun & Moon across city skyline
    const angle = cycle * Math.PI * 2;
    const baseZ = localPlayerTransform.position.z - 28;
    if (sunMeshRef.current) {
      const sunY = Math.sin(angle) * 42;
      sunMeshRef.current.position.set(Math.cos(angle) * 52, sunY, baseZ);
      sunMeshRef.current.visible = sunY > -6;
    }
    if (moonMeshRef.current) {
      const moonY = Math.sin(angle + Math.PI) * 42;
      moonMeshRef.current.position.set(Math.cos(angle + Math.PI) * 52, moonY, baseZ);
      moonMeshRef.current.visible = moonY > -6;
    }
    if (nightStarsRef.current) {
      nightStarsRef.current.visible =
        cycle > 0.66 || cycle < 0.08 || areaId === 'bridge';
      nightStarsRef.current.position.z = localPlayerTransform.position.z - 12;
    }

    // Gentle cloud drift
    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((child, idx) => {
        const cfg = CLOUDS[idx];
        if (!cfg) return;
        child.position.y = cfg.pos[1] + Math.sin(t * 0.45 + idx) * 0.45;
        child.position.x = cfg.pos[0] + Math.sin(t * cfg.speed + idx * 2) * 2.2;
      });
    }

    if (t - lastPruneRef.current > 0.6) {
      lastPruneRef.current = t;
      pruneFloatingEffects();
    }
  });

  return (
    <>
      <color ref={bgRef} attach="background" args={['#9fc9ff']} />
      <fog ref={fogRef} attach="fog" args={['#e8dcff', 36, 138]} />
      <Environment resolution={128} frames={1} environmentIntensity={0.58}>
        <Lightformer
          form="ring"
          intensity={1.6}
          color="#ffe6c7"
          scale={[18, 18, 1]}
          position={[0, 12, -10]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#ffd1eb"
          scale={[30, 8, 1]}
          position={[0, 4, -22]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#a9dcff"
          scale={[30, 8, 1]}
          position={[0, 4, 22]}
        />
      </Environment>

      {/* Atmospheric Gradient Sky Dome */}
      <mesh ref={skyDomeRef} scale={[195, 195, 195]} frustumCulled={false}>
        <sphereGeometry args={[1, 24, 16]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          uniforms={skyUniforms}
          vertexShader={SKY_DOME_VERT}
          fragmentShader={SKY_DOME_FRAG}
        />
      </mesh>

      <ambientLight ref={ambientLightRef} intensity={0.72} color="#fff5fa" />
      <hemisphereLight args={['#ffd6eb', '#6e56ad', 0.58]} />
      <primitive object={dirTarget} />
      <directionalLight
        ref={dirLightRef}
        position={[20, 30, 16]}
        intensity={1.25}
        color="#fff6e6"
        castShadow
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
        shadow-mapSize-width={graphicsQuality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={graphicsQuality === 'high' ? 2048 : 1024}
        shadow-camera-far={105}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
      />

      <group>
      {/* Celestial Sun & Moon */}
      <mesh ref={sunMeshRef} position={[35, 25, -28]}>
        <sphereGeometry args={[3.4, 16, 16]} />
        <meshBasicMaterial color="#ffe58f" />
      </mesh>
      <group ref={moonMeshRef} position={[-35, 25, -28]}>
        <mesh>
          <sphereGeometry args={[2.8, 16, 16]} />
          <meshBasicMaterial color="#fff7d6" />
        </mesh>
      </group>

      {/* City Night Sky Stars */}
      <group ref={nightStarsRef}>
        <Sparkles
          count={75}
          scale={[65, 24, 65]}
          position={[0, 18, 0]}
          size={3.2}
          speed={0.18}
          color="#fff8ef"
        />
      </group>

      {/* Dreamy Pastel Clouds */}
      <group ref={cloudsRef}>
        {CLOUDS.map((cloud, i) => (
          <group key={i} position={cloud.pos} scale={cloud.scale}>
            <mesh position={[0, 0, 0]}>
              <dodecahedronGeometry args={[1.6, 0]} />
              <meshStandardMaterial color="#fff8ef" roughness={0.95} />
            </mesh>
            <mesh position={[1.4, -0.2, 0.2]}>
              <dodecahedronGeometry args={[1.2, 0]} />
              <meshStandardMaterial color="#ffeef6" roughness={0.95} />
            </mesh>
            <mesh position={[-1.3, -0.25, -0.1]}>
              <dodecahedronGeometry args={[1.15, 0]} />
              <meshStandardMaterial color="#f2ecff" roughness={0.95} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Lightweight Ambient Fireflies & Magical Sparkles */}
      <Sparkles
        count={40}
        scale={[34, 10, 34]}
        position={[0, 3, -36]}
        size={3}
        speed={0.35}
        color="#ffd86b"
      />
      <Sparkles
        count={65}
        scale={[28, 14, 58]}
        position={[0, 5, -78]}
        size={3.2}
        speed={0.25}
        color="#fff8ef"
      />
      <Sparkles
        count={45}
        scale={[38, 12, 42]}
        position={[0, 4, -172]}
        size={3.5}
        speed={0.4}
        color="#ffb8d9"
      />

      {/* Ephemeral 3D Emote / Collectible Particle Bursts */}
      {floatingEffects.map((fx) => (
        <FloatingBurst key={fx.id} kind={fx.kind} position={fx.position} createdAt={fx.createdAt} />
      ))}
      </group>
    </>
  );
}

function FloatingBurst({
  kind,
  position,
  createdAt,
}: {
  kind: 'heart' | 'star' | 'sparkle' | 'hug' | 'dust';
  position: { x: number; y: number; z: number };
  createdAt: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const isDust = kind === 'dust';
  const color =
    kind === 'heart' || kind === 'hug'
      ? '#ff6fa5'
      : kind === 'star'
        ? '#ffd86b'
        : isDust
          ? '#fff3e6'
          : '#d8c7ff';

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    const elapsed = (Date.now() - createdAt) / 1000;
    if (isDust) {
      g.position.y = position.y + elapsed * 0.45;
      const expand = 0.65 + elapsed * 1.1;
      const fade = Math.max(0.01, 1 - elapsed / 0.9);
      g.scale.set(expand * fade, fade * 0.85, expand * fade);
      return;
    }
    g.position.y = position.y + elapsed * 1.15;
    g.rotation.y = elapsed * 2.5;
    const scale = Math.max(0.01, 1 - elapsed / 2.6);
    g.scale.setScalar(scale);
  });

  if (isDust) {
    return (
      <group ref={groupRef} position={[position.x, position.y, position.z]}>
        {[0, 1, 2].map((i) => {
          const angle = (i / 3) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.24, i * 0.04, Math.sin(angle) * 0.24]}
            >
              <dodecahedronGeometry args={[0.1, 0]} />
              <meshBasicMaterial color={color} transparent opacity={0.55} />
            </mesh>
          );
        })}
      </group>
    );
  }

  return (
    <group ref={groupRef} position={[position.x, position.y, position.z]}>
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i / 5) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.55, (i % 2) * 0.28, Math.sin(angle) * 0.55]}
          >
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.85}
            />
          </mesh>
        );
      })}
    </group>
  );
}
