'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { AFTER_CARDS, BEFORE_CARDS, drawCardTexture } from './cardTexture';
import { lerp, smoothstep } from '@/lib/scrollState';

type Vec3 = [number, number, number];

const CHAOS: { pos: Vec3; rot: Vec3 }[] = [
  { pos: [-1.75, 2.15, -1.1], rot: [0.18, 0.42, -0.14] },
  { pos: [1.35, 2.55, -1.6], rot: [-0.12, -0.38, 0.16] },
  { pos: [-1.95, 0.95, 0.35], rot: [0.08, 0.3, 0.1] },
  { pos: [1.55, 1.05, 0.45], rot: [-0.2, -0.28, -0.12] },
  { pos: [0.15, 3.15, 0.55], rot: [0.24, -0.16, 0.2] },
  { pos: [-0.85, 3.25, -1.9], rot: [-0.16, 0.5, -0.1] },
];

const GRID: { pos: Vec3; rot: Vec3 }[] = [
  { pos: [-0.05, 2.42, -1.8], rot: [0, 0, 0] },
  { pos: [1.4, 2.42, -1.8], rot: [0, 0, 0] },
  { pos: [2.85, 2.42, -1.8], rot: [0, 0, 0] },
  { pos: [-0.05, 1.32, -1.8], rot: [0, 0, 0] },
  { pos: [1.4, 1.32, -1.8], rot: [0, 0, 0] },
  { pos: [2.85, 1.32, -1.8], rot: [0, 0, 0] },
];

const CARD_W = 1.5;
const CARD_H = 0.85;

function TaskCard({
  index,
  progress,
  reduced,
  compact,
}: {
  index: number;
  progress: { current: number };
  reduced: boolean;
  compact: boolean;
}) {
  const group = useRef<THREE.Group>(null!);
  const beforeMat = useRef<THREE.MeshBasicMaterial>(null!);
  const afterMat = useRef<THREE.MeshBasicMaterial>(null!);
  const glowMat = useRef<THREE.MeshStandardMaterial>(null!);

  const beforeTex = useMemo(() => drawCardTexture(BEFORE_CARDS[index]), [index]);
  const afterTex = useMemo(() => drawCardTexture(AFTER_CARDS[index]), [index]);

  useEffect(() => {
    return () => {
      beforeTex.dispose();
      afterTex.dispose();
    };
  }, [beforeTex, afterTex]);

  const appearStart = 0.015 + index * 0.05;
  const transformStart = 0.665 + index * 0.022;
  const transformEnd = transformStart + 0.075;

  useFrame((state) => {
    const p = progress.current;
    const t = state.clock.elapsedTime;

    const appear = smoothstep(appearStart, appearStart + 0.07, p);
    const transform = smoothstep(transformStart, transformEnd, p);
    const chaosPush = smoothstep(0.34, 0.56, p); // cards scatter outward during push in
    const freeze = smoothstep(0.545, 0.56, p) * (1 - smoothstep(0.6, 0.68, p));

    const c = CHAOS[index];
    const g = GRID[index];

    // interpolated position between chaos layout and organised grid
    const spread = 1 + chaosPush * 0.85;
    const cx = c.pos[0] * spread;
    const cy = c.pos[1] + chaosPush * 0.25;
    const cz = c.pos[2] - chaosPush * 1.6;

    const px = lerp(cx, g.pos[0], transform) * (compact ? 0.42 : 1);
    const py = lerp(cy, g.pos[1], transform) * (compact ? 0.72 : 1);
    const pz = lerp(cz, g.pos[2], transform);

    const idle = reduced ? 0 : 1;
    const floatY = Math.sin(t * 1.1 + index * 1.7) * 0.06 * idle * (1 - transform);
    const floatX = Math.cos(t * 0.85 + index * 2.1) * 0.05 * idle * (1 - transform);

    group.current.position.set(px + floatX, py + floatY, pz);
    group.current.rotation.set(
      lerp(c.rot[0], g.rot[0], transform),
      lerp(c.rot[1], g.rot[1], transform),
      lerp(c.rot[2], g.rot[2], transform),
    );
    const wobble = reduced ? 0 : Math.sin(t * 0.7 + index) * 0.03 * (1 - transform);
    group.current.rotation.z += wobble;

    const s = appear * (1 - freeze * 0.12);
    group.current.scale.setScalar(Math.max(0.001, s));

    beforeMat.current.opacity = (1 - transform) * appear;
    afterMat.current.opacity = transform * appear;
    beforeMat.current.transparent = true;
    afterMat.current.transparent = true;

    const okMix = transform;
    glowMat.current.emissive.setRGB(
      lerp(0.95, 0.13, okMix),
      lerp(0.25, 0.87, okMix),
      lerp(0.39, 0.5, okMix),
    );
    glowMat.current.emissiveIntensity = 0.6 + (reduced ? 0 : Math.sin(t * 2.4 + index) * 0.25) + freeze * 0.8;
  });

  return (
    <group ref={group}>
      {/* glass slab */}
      <RoundedBox args={[CARD_W, CARD_H, 0.07]} radius={0.09} smoothness={4}>
        <meshPhysicalMaterial
          color="#0b1024"
          transparent
          opacity={0.42}
          roughness={0.08}
          metalness={0.55}
          clearcoat={1}
          side={THREE.DoubleSide}
        />
      </RoundedBox>
      {/* edge glow */}
      <RoundedBox args={[CARD_W * 1.005, CARD_H * 1.005, 0.075]} radius={0.09} smoothness={4}>
        <meshStandardMaterial
          ref={glowMat}
          color="#0a0f22"
          emissive="#f43f5e"
          emissiveIntensity={0.7}
          transparent
          opacity={0.5}
          side={THREE.BackSide}
        />
      </RoundedBox>
      {/* before content */}
      <mesh position={[0, 0, 0.042]}>
        <planeGeometry args={[CARD_W * 0.985, CARD_H * 0.985]} />
        <meshBasicMaterial ref={beforeMat} map={beforeTex} transparent toneMapped={false} />
      </mesh>
      {/* after content */}
      <mesh position={[0, 0, 0.048]}>
        <planeGeometry args={[CARD_W * 0.985, CARD_H * 0.985]} />
        <meshBasicMaterial ref={afterMat} map={afterTex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

export function TaskCards({
  progress,
  reduced,
  compact,
}: {
  progress: { current: number };
  reduced: boolean;
  compact: boolean;
}) {
  return (
    <group>
      {BEFORE_CARDS.map((_, i) => (
        <TaskCard key={i} index={i} progress={progress} reduced={reduced} compact={compact} />
      ))}
    </group>
  );
}
