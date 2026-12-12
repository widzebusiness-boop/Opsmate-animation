'use client';

import { useEffect, useMemo, useRef } from 'react';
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
  { p: 0.46, pos: [1.0, 1.8, 6.0], target: [0.5, 1.5, 0.5] },
  { p: 0.552, pos: [0.5, 1.78, 5.4], target: [0.38, 1.5, 0.6] },
  { p: 0.6, pos: [0.34, 1.72, 5.1], target: [0.34, 1.45, 0.6] },
  { p: 0.68, pos: [0.5, 2.1, 8.6], target: [0.5, 1.6, 0.0] },
  { p: 0.8, pos: [0.4, 2.3, 10.2], target: [0.4, 1.6, 0.0] },
  { p: 1.0, pos: [0.3, 2.35, 10.8], target: [0.3, 1.6, 0.0] },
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
    target.set(mobile ? 0 : cam.target[0], mobile ? cam.target[1] * 0.55 : cam.target[1], cam.target[2]);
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

function makeMonitorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 320);
  g.addColorStop(0, '#0b1436');
  g.addColorStop(1, '#050a1c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = 'rgba(239,68,68,0.85)';
  ctx.fillRect(28, 34, 190, 22);
  ctx.fillRect(28, 82, 130, 22);
  ctx.fillRect(28, 130, 210, 22);
  ctx.fillStyle = 'rgba(56,189,248,0.85)';
  ctx.fillRect(28, 186, 250, 18);
  ctx.fillRect(28, 224, 170, 18);
  ctx.fillStyle = 'rgba(148,163,184,0.55)';
  ctx.fillRect(300, 40, 170, 14);
  ctx.fillRect(300, 74, 140, 14);
  ctx.fillRect(300, 108, 180, 14);
  ctx.fillRect(300, 142, 110, 14);
  ctx.strokeStyle = 'rgba(248,113,113,0.9)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(292, 250);
  ctx.lineTo(330, 190);
  ctx.lineTo(366, 218);
  ctx.lineTo(404, 132);
  ctx.lineTo(452, 172);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function Desk({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null!);
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);
  const glow = useRef<THREE.MeshStandardMaterial>(null!);
  const screenMat = useRef<THREE.MeshBasicMaterial>(null!);
  const screenTex = useMemo(() => makeMonitorTexture(), []);

  useEffect(() => () => screenTex.dispose(), [screenTex]);

  useFrame((state) => {
    const p = scrollState.p;
    const a = (1 - smoothstep(0.32, 0.46, p)) * smoothstep(0.0, 0.08, p);
    group.current.visible = a > 0.01;
    mats.current.forEach((m) => {
      if (m) m.opacity = a;
    });
    glow.current.opacity = a * 0.85;
    screenMat.current.opacity = a;
    const t = state.clock.elapsedTime;
    if (!reduced) {
      glow.current.emissiveIntensity = 0.8 + Math.sin(t * 2.2) * 0.35 + (1 - smoothstep(0.1, 0.35, p)) * 0.8;
    }
  });

  return (
    <group ref={group}>
      {/* desk */}
      <group position={[-1.05, 0, 0.85]}>
        <mesh position={[0, 0.74, 0]}>
          <boxGeometry args={[2.5, 0.09, 1.05]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) mats.current[0] = m;
            }}
            color="#151b34"
            roughness={0.32}
            metalness={0.55}
            transparent
            opacity={0}
          />
        </mesh>
        {/* desk edge light */}
        <mesh position={[0, 0.7, 0.53]}>
          <boxGeometry args={[2.5, 0.025, 0.025]} />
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
        {/* desk legs */}
        {[-1.05, 1.05].map((x) => (
          <mesh key={x} position={[x, 0.37, 0]}>
            <boxGeometry args={[0.09, 0.74, 0.09]} />
            <meshStandardMaterial
              ref={(m) => {
                if (m) mats.current[1] = m;
              }}
              color="#111731"
              roughness={0.3}
              metalness={0.7}
              transparent
              opacity={0}
            />
          </mesh>
        ))}
        {/* monitor */}
        <mesh position={[-0.72, 1.08, -0.2]} rotation={[-0.26, 0.34, 0]}>
          <boxGeometry args={[0.82, 0.52, 0.045]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) mats.current[2] = m;
            }}
            color="#0a1024"
            roughness={0.12}
            metalness={0.55}
            emissive="#1e3a8a"
            emissiveIntensity={1.1}
            transparent
            opacity={0}
          />
        </mesh>
        {/* monitor screen */}
        <mesh position={[-0.72, 1.08, -0.172]} rotation={[-0.26, 0.34, 0]}>
          <planeGeometry args={[0.76, 0.46]} />
          <meshBasicMaterial
            ref={screenMat}
            map={screenTex}
            transparent
            opacity={0}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[-0.72, 0.82, -0.18]} rotation={[-0.26, 0.34, 0]}>
          <boxGeometry args={[0.08, 0.3, 0.08]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) mats.current[3] = m;
            }}
            color="#111731"
            roughness={0.3}
            metalness={0.7}
            transparent
            opacity={0}
          />
        </mesh>
      </group>

      {/* chair */}
      <group position={[-0.05, 0, -0.62]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[0.95, 0.12, 0.85]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) mats.current[4] = m;
            }}
            color="#141a35"
            roughness={0.4}
            metalness={0.45}
            transparent
            opacity={0}
          />
        </mesh>
        <mesh position={[0, 0.98, -0.4]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.95, 0.95, 0.1]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) mats.current[5] = m;
            }}
            color="#141a35"
            roughness={0.4}
            metalness={0.45}
            transparent
            opacity={0}
          />
        </mesh>
        <mesh position={[0, 1.2, -0.44]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.82, 0.035, 0.02]} />
          <meshStandardMaterial
            ref={glow}
            color="#0b1024"
            emissive="#6366f1"
            emissiveIntensity={1.2}
            transparent
            opacity={0}
            toneMapped={false}
          />
        </mesh>
        {[
          [-0.4, -0.35],
          [0.4, -0.35],
          [-0.4, 0.35],
          [0.4, 0.35],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.25, z]}>
            <cylinderGeometry args={[0.035, 0.035, 0.5, 10]} />
            <meshStandardMaterial
              ref={(m) => {
                if (m) mats.current[6] = m;
              }}
              color="#111731"
              roughness={0.3}
              metalness={0.7}
              transparent
              opacity={0}
            />
          </mesh>
        ))}
      </group>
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

      <group scale={mobile ? 0.42 : 1} position={[0, 0, 0]}>
        <Mascot progress={progress} reduced={reduced} mobile={mobile} />
        <TaskCards progress={progress} reduced={reduced} lift={mobile ? 5.3 : 0} />
        <ActivationButton progress={progress} reduced={reduced} />
        <EnergyWave progress={progress} reduced={reduced} />
      </group>

      <Infographics progress={progress} mobile={mobile} />

      {!reduced && (
        <Sparkles count={26} scale={[12, 6, 10]} size={0.3} speed={0.15} color="#93c5fd" opacity={0.3} />
      )}
    </>
  );
}
