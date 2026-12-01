'use client';

import { Float, Sparkles } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';
import { AvatarModel } from '@/game/characters/AvatarModel';

function IntroIslandDiorama({ cinematicZoom }: { cinematicZoom: boolean }) {
  const islandRef = useRef<THREE.Group>(null);
  const camTargetZ = cinematicZoom ? 5.6 : 8.8;
  const camTargetY = cinematicZoom ? 2.1 : 2.9;

  useFrame(({ camera, clock }) => {
    const t = clock.getElapsedTime();
    if (islandRef.current) {
      islandRef.current.rotation.y = Math.sin(t * 0.25) * 0.22;
      islandRef.current.position.y = Math.sin(t * 0.8) * 0.14;
    }
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camTargetZ, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camTargetY, 0.04);
    camera.lookAt(0, 1.15, 0);
  });

  return (
    <>
      <color attach="background" args={['#241945']} />
      <fog attach="fog" args={['#241945', 14, 38]} />
      <ambientLight intensity={0.95} color="#fff2fa" />
      <hemisphereLight args={['#ffb8d9', '#5a4396', 0.7]} />
      <directionalLight position={[6, 10, 8]} intensity={1.2} color="#fff4dc" castShadow />

      <Sparkles count={75} scale={[18, 10, 14]} size={3.2} speed={0.35} color="#ffd86b" />
      <Sparkles count={40} scale={[14, 8, 12]} size={3.8} speed={0.3} color="#ffb8d9" />

      <group ref={islandRef} position={[0, -0.35, 0]}>
        {/* Floating Island */}
        <mesh position={[0, -0.35, 0]} receiveShadow>
          <cylinderGeometry args={[4.6, 3.8, 0.7, 20]} />
          <meshStandardMaterial color="#b7e4c7" roughness={0.85} />
        </mesh>
        <mesh position={[0, -1.95, 0]}>
          <coneGeometry args={[3.7, 2.5, 12]} />
          <meshStandardMaterial color="#9b7ede" roughness={0.9} />
        </mesh>

        {/* Pastel Tree */}
        <group position={[-2.6, 0, -1.4]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.16, 0.22, 1.6, 7]} />
            <meshStandardMaterial color="#9e7b66" />
          </mesh>
          <mesh position={[0, 2.0, 0]}>
            <dodecahedronGeometry args={[1.05, 0]} />
            <meshStandardMaterial color="#ffb8d9" emissive="#ff8fb1" emissiveIntensity={0.2} />
          </mesh>
        </group>

        {/* Yash & Mukku standing together */}
        <group position={[-0.78, 0, 0.4]} rotation={[0, 0.22, 0]}>
          <AvatarModel role="yash" name="Yash" animation="wave" showLabel={false} />
        </group>
        <group position={[0.78, 0, 0.4]} rotation={[0, -0.22, 0]}>
          <AvatarModel role="mukku" name="Mukku" animation="idle" showLabel={false} />
        </group>

        {/* Floating Hearts & Stars above them */}
        <Float speed={2.2} rotationIntensity={0.6} floatIntensity={0.7}>
          <mesh position={[0, 2.55, 0.35]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.38, 0.38, 0.22]} />
            <meshStandardMaterial color="#ff6fa5" emissive="#ff4f93" emissiveIntensity={0.9} />
          </mesh>
        </Float>
        <Float speed={1.8} rotationIntensity={0.8} floatIntensity={0.6}>
          <mesh position={[-1.9, 2.4, 0.8]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.95} />
          </mesh>
        </Float>
        <Float speed={2.0} rotationIntensity={0.8} floatIntensity={0.6}>
          <mesh position={[2.1, 2.2, 0.6]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color="#a9dcff" emissive="#83c9ff" emissiveIntensity={0.85} />
          </mesh>
        </Float>
      </group>
    </>
  );
}

export default function IntroScene({ cinematicZoom }: { cinematicZoom: boolean }) {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ fov: 48, near: 0.1, far: 80, position: [0, 2.9, 8.8] }}
      >
        <Suspense fallback={null}>
          <IntroIslandDiorama cinematicZoom={cinematicZoom} />
        </Suspense>
      </Canvas>
    </div>
  );
}
