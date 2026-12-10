'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Grid, Sparkles } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Mascot } from './Mascot';
import { TaskCards } from './TaskCards';
import { ActivationButton, EnergyWave } from './ActivationButton';
import { Infographics } from './Infographics';
import { lerp, scrollState, smoothstep } from '@/lib/scrollState';

type CamKey = { p: number; pos: [number, number, number]; target: [number, number, number] };

const CAM_KEYS: CamKey[] = [
  { p: 0.0, pos: [2.7, 2.05, 8.7], target: [2.0, 1.35, 0.2] },
  { p: 0.18, pos: [2.62, 1.98, 8.2], target: [1.9, 1.4, 0.25] },
  { p: 0.34, pos: [2.2, 1.85, 7.2], target: [1.2, 1.45, 0.35] },
  { p: 0.46, pos: [1.0, 1.8, 5.6], target: [0.5, 1.5, 0.5] },
  { p: 0.552, pos: [0.42, 1.78, 4.5], target: [0.32, 1.55, 0.62] },
  { p: 0.6, pos: [0.28, 1.72, 4.15], target: [0.3, 1.5, 0.62] },
  { p: 0.68, pos: [0.3, 2.0, 8.0], target: [0.3, 1.5, 0.1] },
  { p: 0.8, pos: [0.26, 2.2, 9.6], target: [0.25, 1.6, 0.0] },
  { p: 1.0, pos: [0.2, 2.3, 10.4], target: [0.2, 1.6, 0.0] },
];

function sampleCamera(p: number) {
  let a = CAM_KEYS[0];
  let b = CAM_KEYS[CAM_KEYS.length - 1];
  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    if (p >= CAM_KEYS[i].p && p <= CAM_KEYS[i + 1].p) {
      a = CAM_KEYS[i];
      b = CAM_KEYS[i + 1];
      break;
    }
  }
  const span = b.p - a.p || 1;
  const t = Math.min(1, Math.max(0, (p - a.p) / span));
  const s = t * t * (3 - 2 * t);
  return {
    pos: [
      lerp(a.pos[0], b.pos[0], s),
      lerp(a.pos[1], b.pos[1], s),
      lerp(a.pos[2], b.pos[2], s),
    ] as [number, number, number],
    target: [
      lerp(a.target[0], b.target[0], s),
      lerp(a.target[1], b.target[1], s),
      lerp(a.target[2], b.target[2], s),
    ] as [number, number, number],
  };
}

function ProgressDriver() {
  useFrame((_, delta) => {
    const target = scrollState.raw;
    const lambda = 9;
    const next = lerp(scrollState.p, target, 1 - Math.exp(-lambda * delta));
    scrollState.velocity = (next - scrollState.p) / Math.max(delta, 0.0001);
    scrollState.p = next;
  });
  return null;
}

function Rig({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const { camera } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  const desired = useMemo(() => new THREE.Vector3(), []);
  const shake = useRef(0);

  useFrame((state, delta) => {
    const p = scrollState.p;
    const cam = sampleCamera(p);
    desired.set(cam.pos[0], cam.pos[1], cam.pos[2]);
    if (mobile) {
      desired.x = cam.pos[0] * 0.1;
      desired.y = cam.pos[1] * 0.92;
      desired.z = cam.pos[2] * 0.92;
    }

    // impact shake right after activation
    const impact = smoothstep(0.55, 0.575, p) * (1 - smoothstep(0.575, 0.64, p));
    if (!reduced) {
      shake.current = impact;
      const s = shake.current * 0.035;
      desired.x += Math.sin(state.clock.elapsedTime * 60) * s;
      desired.y += Math.cos(state.clock.elapsedTime * 52) * s;
    }

    camera.position.lerp(desired, 1 - Math.exp(-8 * delta));
    target.set(mobile ? 0 : cam.target[0], cam.target[1], cam.target[2]);
    camera.lookAt(target);
  });
  return null;
}

function Lighting({ reduced }: { reduced: boolean }) {
  const ambient = useRef<THREE.AmbientLight>(null!);
  const key = useRef<THREE.SpotLight>(null!);
  const rim = useRef<THREE.SpotLight>(null!);
  const warn = useRef<THREE.PointLight>(null!);
  const calm = useRef<THREE.PointLight>(null!);

  useFrame((state) => {
    const p = scrollState.p;
    const t = state.clock.elapsedTime;
    const chaos = 1 - smoothstep(0.4, 0.62, p);
    const order = smoothstep(0.68, 0.85, p);

    ambient.current.intensity = lerp(0.9, 1.15, order);
    key.current.intensity = 42 + order * 18 + (reduced ? 0 : Math.sin(t * 1.6) * 2);
    key.current.color.setHSL(lerp(0.75, 0.66, order), 0.55, 0.72);
    rim.current.intensity = 40 + order * 26;
    rim.current.color.setHSL(lerp(0.55, 0.44, order), 0.9, 0.6);

    warn.current.intensity = chaos * (7 + (reduced ? 0 : Math.sin(t * 3.4) * 3));
    warn.current.position.set(
      -1.6 + Math.sin(t * 0.7) * 0.6,
      1.4 + Math.cos(t * 0.9) * 0.4,
      1.6,
    );
    calm.current.intensity = order * 22;
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={0.9} color="#6b5aa8" />
      <hemisphereLight args={['#8f7fd6', '#0a0b16', 1.1]} />
      <directionalLight position={[2.5, 5, 5]} intensity={1.1} color="#dfe8ff" />
      <spotLight
        ref={key}
        position={[3.2, 6.5, 4.2]}
        angle={0.62}
        penumbra={0.85}
        intensity={42}
        color="#c4b5fd"
        distance={30}
        decay={1.4}
      />
      <spotLight
        ref={rim}
        position={[-3.6, 4.2, -4.6]}
        angle={0.8}
        penumbra={1}
        intensity={40}
        color="#38bdf8"
        distance={32}
        decay={1.5}
      />
      <pointLight ref={warn} position={[-1.6, 1.4, 1.6]} intensity={16} color="#f43f5e" distance={9} decay={2} />
      <pointLight ref={calm} position={[1.4, 2.6, 1.2]} intensity={0} color="#4ade80" distance={12} decay={2} />
    </>
  );
}

function Desk({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null!);
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);
  const glow = useRef<THREE.MeshStandardMaterial>(null!);

  useFrame((state) => {
    const p = scrollState.p;
    const a = (1 - smoothstep(0.32, 0.46, p)) * smoothstep(0.0, 0.08, p);
    group.current.visible = a > 0.01;
    mats.current.forEach((m) => {
      if (m) m.opacity = a;
    });
    glow.current.opacity = a * 0.85;
    const t = state.clock.elapsedTime;
    if (!reduced) {
      glow.current.emissiveIntensity = 0.8 + Math.sin(t * 2.2) * 0.35 + (1 - smoothstep(0.1, 0.35, p)) * 0.8;
    }
  });

  return (
    <group ref={group} position={[0, 0, 1.0]}>
      {/* desk top */}
      <mesh position={[0, 0.74, 0]}>
        <boxGeometry args={[2.5, 0.08, 1.05]} />
        <meshStandardMaterial
          ref={(m) => {
            if (m) mats.current[0] = m;
          }}
          color="#0d1226"
          roughness={0.25}
          metalness={0.7}
          transparent
          opacity={0}
        />
      </mesh>
      {/* desk edge light */}
      <mesh position={[0, 0.705, 0.53]}>
        <boxGeometry args={[2.5, 0.02, 0.02]} />
        <meshStandardMaterial
          ref={glow}
          color="#0b1024"
          emissive="#38bdf8"
          emissiveIntensity={1}
          transparent
          opacity={0}
          toneMapped={false}
        />
      </mesh>
      {/* legs */}
      {[-1.05, 1.05].map((x) => (
        <mesh key={x} position={[x, 0.37, 0]}>
          <boxGeometry args={[0.08, 0.74, 0.08]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) mats.current[1] = m;
            }}
            color="#0b1024"
            roughness={0.3}
            metalness={0.7}
            transparent
            opacity={0}
          />
        </mesh>
      ))}
      {/* small monitor */}
      <mesh position={[-0.55, 1.06, -0.12]} rotation={[-0.22, 0.3, 0]}>
        <boxGeometry args={[0.8, 0.5, 0.04]} />
        <meshStandardMaterial
          ref={(m) => {
            if (m) mats.current[2] = m;
          }}
          color="#070a18"
          roughness={0.15}
          metalness={0.6}
          emissive="#1e3a8a"
          emissiveIntensity={0.8}
          transparent
          opacity={0}
        />
      </mesh>
    </group>
  );
}

export function Scene({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const progress = useMemo(() => ({ get current() { return scrollState.p; } }), []);

  return (
    <>
      <ProgressDriver />
      <Rig reduced={reduced} mobile={mobile} />
      <Lighting reduced={reduced} />

      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
        <circleGeometry args={[26, 64]} />
        <meshStandardMaterial color="#05060f" roughness={0.22} metalness={0.75} />
      </mesh>
      <Grid
        position={[0, 0.005, 0]}
        args={[60, 60]}
        cellSize={0.9}
        cellThickness={0.5}
        cellColor="#241a55"
        sectionSize={4.5}
        sectionThickness={1.1}
        sectionColor="#4c1d95"
        fadeDistance={28}
        fadeStrength={1.4}
        infiniteGrid
      />

      <Desk reduced={reduced} />

      <Mascot progress={progress} reduced={reduced} />
      <TaskCards progress={progress} reduced={reduced} compact={mobile} />
      <ActivationButton progress={progress} reduced={reduced} />
      <EnergyWave progress={progress} reduced={reduced} />
      <Infographics progress={progress} />

      {!reduced && <Sparkles count={40} scale={[16, 8, 12]} size={1.1} speed={0.18} color="#93c5fd" opacity={0.18} />}
    </>
  );
}
