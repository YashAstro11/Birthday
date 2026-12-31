'use client';

import { RoundedBox, Text } from '@react-three/drei';
import { useMemo } from 'react';
import { HOME_SPOT } from '@/config/world';
import { createDefaultHome } from '@/firebase/rooms';
import { useGameStore } from '@/store/gameStore';
import { HomeRugStyle, HomeWallTheme } from '@/types/multiplayer';
import { HomePet } from './HomePet';
import { createTiledTexture } from './proceduralTextures';
import { PathwayLantern } from './WorldProps';

const WALL_THEMES: Record<
  HomeWallTheme,
  { wall: string; roof: string; accent: string }
> = {
  'cream-blush': { wall: '#fff6ee', roof: '#ffb8d9', accent: '#ff8fb1' },
  'lavender-dream': { wall: '#f0e7ff', roof: '#9b7ede', accent: '#d8c7ff' },
  'sky-mint': { wall: '#e5f8f2', roof: '#8fb8ff', accent: '#b8f2e6' },
  'midnight-cozy': { wall: '#483b75', roof: '#ffd86b', accent: '#ffd86b' },
};

const RUG_COLORS: Record<HomeRugStyle, { base: string; border: string }> = {
  'heart-plush': { base: '#ffb8d9', border: '#fff8ef' },
  'starry-wool': { base: '#a9dcff', border: '#ffd86b' },
  'pastel-stripes': { base: '#d8c7ff', border: '#b8f2e6' },
};

export function OurHome({
  onOpenDecorate,
}: {
  onOpenDecorate: () => void;
}) {
  const home = useGameStore((s) => s.room?.home) ?? createDefaultHome();
  const isUnderground = useGameStore((s) => s.isUnderground);
  const insideBuildingId = useGameStore((s) => s.insideBuildingId);
  const woodFloorTex = useMemo(() => createTiledTexture('wood', 4, 4), []);
  const grassTex = useMemo(() => createTiledTexture('grass', 5, 4), []);

  const isInside = insideBuildingId === 'our-home';
  const theme = WALL_THEMES[home.wallTheme] ?? WALL_THEMES['cream-blush'];
  const rug = RUG_COLORS[home.rugStyle] ?? RUG_COLORS['heart-plush'];
  const decor = home.decor;

  const [cx, , cz] = [HOME_SPOT.center.x, HOME_SPOT.center.y, HOME_SPOT.center.z];
  const w = 9.4;
  const d = 8.4;
  const wallH = 3.1;
  const wallT = 0.3;
  const halfW = w / 2;
  const halfD = d / 2;
  const doorGap = 2.5;
  const jambDepth = (d - doorGap) / 2;

  return (
    <group>
      {/* Home Residential Terrace & Yard */}
      <group visible={!isUnderground}>
        <RoundedBox
          args={[18.2, 1.0, 13.8]}
          radius={0.18}
          position={[-21.8, -0.5, 4.7]}
          receiveShadow
        >
          <meshStandardMaterial
            color="#bce8cc"
            map={grassTex}
            bumpMap={grassTex}
            bumpScale={0.04}
            roughness={0.88}
          />
        </RoundedBox>
        <mesh position={[-22.5, -2.6, 4.7]}>
          <cylinderGeometry args={[8.5, 4.5, 3.4, 8]} />
          <meshStandardMaterial color="#b79ced" roughness={0.9} />
        </mesh>
      </group>

      {/* Cobblestone Path connecting Welcome Island to Front Door */}
      <mesh position={[-15.8, 0.025, 4.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.4, 2.4]} />
        <meshStandardMaterial color="#fff3e6" roughness={0.9} />
      </mesh>

      {/* Mailbox & Porch Lanterns */}
      <group position={[-17.2, 0, 6.6]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.08, 1.1, 6]} />
          <meshStandardMaterial color="#8f6b56" />
        </mesh>
        <RoundedBox args={[0.45, 0.32, 0.6]} radius={0.08} position={[0, 1.15, 0]} castShadow>
          <meshStandardMaterial color="#ff8fb1" />
        </RoundedBox>
        <Text
          position={[0, 1.6, 0]}
          fontSize={0.18}
          color="#fff8ef"
          outlineWidth={0.015}
          outlineColor="#3b215e"
        >
          Yash &amp; Mukku
        </Text>
      </group>

      <PathwayLantern position={[-17.6, 0, 2.8]} glowColor="#ffd86b" />
      <PathwayLantern position={[-17.6, 0, 6.2]} glowColor="#ffd86b" />

      {/* === OUR HOME STRUCTURE === */}
      <group position={[cx, 0, cz]}>
        {/* Interior Hardwood Floor */}
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[w - 0.3, d - 0.3]} />
          <meshStandardMaterial
            color="#ecd1b4"
            map={woodFloorTex}
            bumpMap={woodFloorTex}
            bumpScale={0.03}
            roughness={0.78}
          />
        </mesh>

        {/* Customizable Living Room Rug */}
        <mesh position={[0.2, 0.045, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[4.4, 3.2]} />
          <meshStandardMaterial color={rug.border} roughness={0.9} />
        </mesh>
        <mesh position={[0.2, 0.055, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.9, 2.7]} />
          <meshStandardMaterial color={rug.base} roughness={0.9} />
        </mesh>

        {/* Exterior/Interior Walls */}
        {/* Back (West) */}
        <RoundedBox
          args={[wallT, wallH, d]}
          radius={0.06}
          position={[-halfW, wallH / 2, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={theme.wall} roughness={0.82} />
        </RoundedBox>
        {/* North */}
        <RoundedBox
          args={[w, wallH, wallT]}
          radius={0.06}
          position={[0, wallH / 2, -halfD]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={theme.wall} roughness={0.82} />
        </RoundedBox>
        {/* South */}
        <RoundedBox
          args={[w, wallH, wallT]}
          radius={0.06}
          position={[0, wallH / 2, halfD]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={theme.wall} roughness={0.82} />
        </RoundedBox>
        {/* Front (East) Jambs + Header */}
        <RoundedBox
          args={[wallT, wallH, jambDepth]}
          radius={0.06}
          position={[halfW, wallH / 2, -(doorGap / 2 + jambDepth / 2)]}
          castShadow
        >
          <meshStandardMaterial color={theme.wall} roughness={0.82} />
        </RoundedBox>
        <RoundedBox
          args={[wallT, wallH, jambDepth]}
          radius={0.06}
          position={[halfW, wallH / 2, doorGap / 2 + jambDepth / 2]}
          castShadow
        >
          <meshStandardMaterial color={theme.wall} roughness={0.82} />
        </RoundedBox>
        <RoundedBox
          args={[wallT + 0.1, 0.65, doorGap + 0.3]}
          radius={0.06}
          position={[halfW, wallH - 0.3, 0]}
        >
          <meshStandardMaterial color={theme.roof} roughness={0.75} />
        </RoundedBox>

        {/* Glowing Windows */}
        {[-halfD - 0.16, halfD + 0.16].map((wz, idx) => (
          <mesh key={idx} position={[0, 1.65, wz]}>
            <boxGeometry args={[1.8, 0.9, 0.06]} />
            <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.6} />
          </mesh>
        ))}

        {/* Permanent Cozy Bed (North-West Corner) */}
        <group position={[-2.8, 0, -2.3]}>
          <RoundedBox args={[2.3, 0.45, 1.7]} radius={0.08} position={[0, 0.23, 0]} castShadow>
            <meshStandardMaterial color="#b98b70" roughness={0.85} />
          </RoundedBox>
          <RoundedBox args={[2.1, 0.25, 1.5]} radius={0.06} position={[0, 0.55, 0]}>
            <meshStandardMaterial color="#fff8ef" roughness={0.8} />
          </RoundedBox>
          <RoundedBox args={[1.35, 0.28, 1.52]} radius={0.06} position={[0.36, 0.58, 0]}>
            <meshStandardMaterial color={theme.accent} roughness={0.8} />
          </RoundedBox>
          <RoundedBox args={[0.45, 0.18, 0.6]} radius={0.06} position={[-0.75, 0.72, -0.35]}>
            <meshStandardMaterial color="#d8c7ff" />
          </RoundedBox>
          <RoundedBox args={[0.45, 0.18, 0.6]} radius={0.06} position={[-0.75, 0.72, 0.35]}>
            <meshStandardMaterial color="#ffb8d9" />
          </RoundedBox>
        </group>

        {/* Permanent Decorate Easel (North-East inside doorway) */}
        <group
          position={[3.4, 0, -2.5]}
          onClick={(e) => {
            e.stopPropagation();
            onOpenDecorate();
          }}
        >
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 1.2, 6]} />
            <meshStandardMaterial color="#8f6b56" />
          </mesh>
          <RoundedBox args={[0.95, 0.75, 0.1]} radius={0.05} position={[0, 1.25, 0]}>
            <meshStandardMaterial
              color="#ffd86b"
              emissive="#ffd86b"
              emissiveIntensity={0.45}
            />
          </RoundedBox>
          <Text
            position={[0, 1.9, 0]}
            fontSize={0.2}
            color="#fff8ef"
            outlineWidth={0.018}
            outlineColor="#3b215e"
          >
            Decorate (E)
          </Text>
        </group>

        {/* === 8 TOGGLEABLE SYNCED HOME DECOR ITEMS === */}
        {/* 1. Fairy Lights */}
        {decor.fairyLights && (
          <group>
            {[-3.4, -2.0, -0.6, 0.8, 2.2, 3.4].map((xPos, i) => (
              <mesh key={`fl-${i}`} position={[xPos, 2.75, -halfD + 0.25]}>
                <sphereGeometry args={[0.09, 8, 8]} />
                <meshStandardMaterial
                  color="#ffd86b"
                  emissive="#ffcf40"
                  emissiveIntensity={1.2}
                />
              </mesh>
            ))}
          </group>
        )}

        {/* 2. Couple Sofa (South Living Area — matches bench-home-sofa) */}
        {decor.coupleSofa && (
          <group position={[0, 0, 2.7]}>
            <RoundedBox args={[2.5, 0.48, 0.92]} radius={0.08} position={[0, 0.26, 0]} castShadow>
              <meshStandardMaterial color={theme.accent} roughness={0.78} />
            </RoundedBox>
            <RoundedBox args={[2.5, 0.52, 0.22]} radius={0.06} position={[0, 0.7, 0.35]} castShadow>
              <meshStandardMaterial color={theme.accent} roughness={0.78} />
            </RoundedBox>
            <RoundedBox args={[0.32, 0.32, 0.32]} radius={0.06} position={[-0.7, 0.6, 0.08]}>
              <meshStandardMaterial color="#fff8ef" />
            </RoundedBox>
            <RoundedBox args={[0.32, 0.32, 0.32]} radius={0.06} position={[0.7, 0.6, 0.08]}>
              <meshStandardMaterial color="#d8c7ff" />
            </RoundedBox>
          </group>
        )}

        {/* 3. Indoor Cherry-Blossom Bonsai */}
        {decor.indoorTree && (
          <group position={[-3.3, 0, 2.7]}>
            <mesh position={[0, 0.3, 0]} castShadow>
              <cylinderGeometry args={[0.34, 0.26, 0.6, 8]} />
              <meshStandardMaterial color="#fff8ef" />
            </mesh>
            <mesh position={[0, 0.85, 0]}>
              <cylinderGeometry args={[0.09, 0.12, 0.65, 6]} />
              <meshStandardMaterial color="#8f6b56" />
            </mesh>
            <mesh position={[0, 1.35, 0]}>
              <dodecahedronGeometry args={[0.62, 0]} />
              <meshStandardMaterial color="#ffb8d9" emissive="#ff8fb1" emissiveIntensity={0.22} />
            </mesh>
          </group>
        )}

        {/* 4. Cozy Bookshelf */}
        {decor.bookshelf && (
          <group position={[0.5, 0, -3.55]}>
            <RoundedBox args={[1.9, 1.9, 0.55]} radius={0.05} position={[0, 0.95, 0]} castShadow>
              <meshStandardMaterial color="#b98b70" roughness={0.85} />
            </RoundedBox>
            <RoundedBox args={[1.6, 0.22, 0.42]} radius={0.03} position={[0, 1.35, 0.08]}>
              <meshStandardMaterial color="#a9dcff" />
            </RoundedBox>
            <RoundedBox args={[1.6, 0.22, 0.42]} radius={0.03} position={[0, 0.8, 0.08]}>
              <meshStandardMaterial color="#ffb8d9" />
            </RoundedBox>
          </group>
        )}

        {/* 5. Mini Cake & Tea Table */}
        {decor.teaTable && (
          <group position={[0, 0, 0.8]}>
            <mesh position={[0, 0.25, 0]}>
              <cylinderGeometry args={[0.12, 0.16, 0.5, 8]} />
              <meshStandardMaterial color="#fff8ef" />
            </mesh>
            <mesh position={[0, 0.52, 0]} castShadow>
              <cylinderGeometry args={[0.85, 0.85, 0.1, 16]} />
              <meshStandardMaterial color="#f5e6ff" />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <cylinderGeometry args={[0.25, 0.25, 0.22, 12]} />
              <meshStandardMaterial color="#ffb8d9" />
            </mesh>
          </group>
        )}

        {/* 6. Star & Moon Floor Lamp */}
        {decor.starLamp && (
          <group position={[3.3, 0, 2.7]}>
            <mesh position={[0, 0.85, 0]}>
              <cylinderGeometry args={[0.06, 0.18, 1.7, 8]} />
              <meshStandardMaterial color="#ffd86b" />
            </mesh>
            <mesh position={[0, 1.85, 0]}>
              <octahedronGeometry args={[0.32, 0]} />
              <meshStandardMaterial color="#ffd86b" emissive="#ffcf40" emissiveIntensity={1.2} />
            </mesh>
          </group>
        )}

        {/* 7. Glowing "Y ♥ M" Wall Art */}
        {decor.heartWallArt && (
          <group position={[-halfW + 0.24, 1.85, 0]} rotation={[0, Math.PI / 2, 0]}>
            <RoundedBox args={[2.2, 0.85, 0.1]} radius={0.06}>
              <meshStandardMaterial color="#2c1d4a" />
            </RoundedBox>
            <Text
              position={[0, 0, 0.07]}
              fontSize={0.34}
              color="#ffb8d9"
              outlineWidth={0.02}
              outlineColor="#ff4f93"
            >
              Y ♥ M
            </Text>
          </group>
        )}

        {/* 8. Music & Vinyl Corner */}
        {decor.musicCorner && (
          <group position={[-3.3, 0, 0.3]}>
            <RoundedBox args={[0.8, 0.75, 0.8]} radius={0.06} position={[0, 0.38, 0]} castShadow>
              <meshStandardMaterial color="#9b7ede" />
            </RoundedBox>
            <mesh position={[0, 0.8, 0]}>
              <cylinderGeometry args={[0.28, 0.28, 0.05, 16]} />
              <meshStandardMaterial color="#231942" />
            </mesh>
          </group>
        )}

        {/* House Roof (automatically hides when local player walks inside!) */}
        <HomePet
          pet={home.pet ?? { type: 'puppy', name: 'Mochi' }}
          position={[-1.3, 0, 1.8]}
        />

        {!isInside && (
          <group position={[0, wallH, 0]}>
            <mesh position={[0, 1.4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[7.4, 2.8, 4]} />
              <meshStandardMaterial color={theme.roof} roughness={0.75} />
            </mesh>
            <Text
              position={[halfW + 0.15, 0.45, 0]}
              rotation={[0, Math.PI / 2, 0]}
              fontSize={0.32}
              color="#fff8ef"
              outlineWidth={0.022}
              outlineColor="#3b215e"
            >
              Our Home ♥
            </Text>
          </group>
        )}
      </group>
    </group>
  );
}
