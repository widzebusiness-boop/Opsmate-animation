'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { clamp01, lerp, smoothstep } from '@/lib/scrollState';

const BUTTON_POS = new THREE.Vector3(0.82, 1.2, 0.86);
const TAP_START = 0.552;
const TAP_FULL = 0.578;

function makeLabelTexture(text: string, sub: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 1024, 256);
  ctx.fillStyle = '#f5f7ff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 108;
  ctx.font = `900 ${size}px Inter, "Segoe UI", system-ui, sans-serif`;
  const maxWidth = 940;
  while (ctx.measureText(text).width > maxWidth && size > 40) {
    size -= 4;
    ctx.font = `900 ${size}px Inter, "Segoe UI", system-ui, sans-serif`;
  }
  ctx.shadowColor = 'rgba(120,180,255,0.9)';
  ctx.shadowBlur = 34;
  ctx.fillText(text, 512, 100);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(199,214,255,0.85)';
  ctx.font = '600 52px Inter, "Segoe UI", system-ui, sans-serif';
  ctx.fillText(sub, 512, 194);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeCapTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 1024, 512);
  g.addColorStop(0, '#7c3aed');
  g.addColorStop(0.45, '#4f46e5');
  g.addColorStop(1, '#0ea5e9');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  const sheen = ctx.createLinearGradient(0, 0, 0, 220);
  sheen.addColorStop(0, 'rgba(255,255,255,0.45)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 1024, 220);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeParticleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(220,235,255,0.65)');
  g.addColorStop(1, 'rgba(180,210,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(180,200,255,0.95)');
  g.addColorStop(0.25, 'rgba(120,110,255,0.5)');
  g.addColorStop(0.6, 'rgba(80,60,220,0.18)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function ActivationButton({
  progress,
  reduced,
}: {
  progress: { current: number };
  reduced: boolean;
}) {
  const group = useRef<THREE.Group>(null!);
  const cap = useRef<THREE.Mesh>(null!);
  const glow = useRef<THREE.Sprite>(null!);
  const halo = useRef<THREE.Mesh>(null!);
  const light = useRef<THREE.PointLight>(null!);
  const rings = useRef<THREE.Group>(null!);
  const ringA = useRef<THREE.Mesh>(null!);
  const ringB = useRef<THREE.Mesh>(null!);
  const labelMat = useRef<THREE.MeshBasicMaterial>(null!);
  const pulse = useRef<THREE.Mesh>(null!);

  const labelTex = useMemo(() => makeLabelTexture('ACTIVATE OPSMATE', 'Your AI Business Manager'), []);
  const glowTex = useMemo(() => makeGlowTexture(), []);
  const capTex = useMemo(() => makeCapTexture(), []);

  useEffect(
    () => () => {
      labelTex.dispose();
      glowTex.dispose();
      capTex.dispose();
    },
    [labelTex, glowTex, capTex],
  );

  useFrame((state) => {
    const p = progress.current;
    const t = state.clock.elapsedTime;
    const vis = smoothstep(0.33, 0.44, p) * (1 - smoothstep(0.63, 0.72, p));

    const press = smoothstep(TAP_START, TAP_FULL, p) * (1 - smoothstep(TAP_FULL + 0.005, TAP_FULL + 0.05, p));
    const flash = smoothstep(TAP_START, TAP_FULL, p) * (1 - smoothstep(TAP_FULL, TAP_FULL + 0.09, p));

    group.current.visible = vis > 0.01;
    if (!group.current.visible) return;

    const float = reduced ? 0 : Math.sin(t * 1.3) * 0.02;
    group.current.position.set(
      BUTTON_POS.x,
      BUTTON_POS.y + float - press * 0.075,
      BUTTON_POS.z + press * 0.02,
    );

    const idleGlow = 0.35 + (reduced ? 0 : Math.sin(t * 2.2) * 0.12);
    (glow.current.material as THREE.SpriteMaterial).opacity = vis * (idleGlow + flash * 0.9);
    glow.current.scale.setScalar(1.8 + flash * 1.3 + (reduced ? 0 : Math.sin(t * 2.2) * 0.12));

    (halo.current.material as THREE.MeshBasicMaterial).opacity = vis * (0.35 + flash * 0.5);
    halo.current.scale.setScalar(1 + flash * 0.6);

    labelMat.current.opacity = vis * (0.95 - flash * 0.3);

    light.current.intensity = vis * (2.4 + flash * 26);
    light.current.color.setHSL(lerp(0.66, 0.78, flash), 0.9, 0.6);

    rings.current.rotation.y = t * 0.6;
    ringA.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.8) * 0.25;
    ringB.current.rotation.x = Math.PI / 2 - Math.cos(t * 0.7) * 0.25;

    const p2 = pulse.current.material as THREE.MeshBasicMaterial;
    const wave = clamp01((p - TAP_FULL) / 0.35);
    p2.opacity = vis * (1 - wave) * 0.8;
    pulse.current.scale.setScalar(0.4 + wave * 6);
  });

  return (
    <group ref={group} rotation={[0.62, 0.06, 0]}>
      {/* base plate */}
      <RoundedBox args={[0.64, 0.065, 0.42]} radius={0.03} smoothness={3} position={[0, -0.085, 0]}>
        <meshStandardMaterial
          color="#0a0f24"
          roughness={0.2}
          metalness={0.8}
          emissive="#6d28d9"
          emissiveIntensity={1.4}
        />
      </RoundedBox>
      {/* button cap */}
      <RoundedBox ref={cap} args={[0.56, 0.1, 0.35]} radius={0.045} smoothness={4} castShadow>
        <meshPhysicalMaterial
          color="#2a2170"
          roughness={0.06}
          metalness={0.25}
          clearcoat={1}
          clearcoatRoughness={0.04}
          emissive="#5b21b6"
          emissiveIntensity={1.6}
        />
      </RoundedBox>
      {/* gradient top surface */}
      <mesh position={[0, 0.068, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.52, 0.3]} />
        <meshBasicMaterial map={capTex} transparent toneMapped={false} />
      </mesh>
      {/* label on top face */}
      <mesh position={[0, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.5, 0.125]} />
        <meshBasicMaterial ref={labelMat} map={labelTex} transparent toneMapped={false} />
      </mesh>
      {/* energy rings around the button */}
      <group ref={rings}>
        <mesh ref={ringA}>
          <torusGeometry args={[0.5, 0.01, 8, 60]} />
          <meshBasicMaterial color="#a78bfa" transparent opacity={0.65} toneMapped={false} />
        </mesh>
        <mesh ref={ringB} scale={0.78}>
          <torusGeometry args={[0.5, 0.008, 8, 60]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.5} toneMapped={false} />
        </mesh>
      </group>
      {/* glow */}
      <sprite ref={glow} position={[0, 0.13, 0]} scale={1.8}>
        <spriteMaterial
          map={glowTex}
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
      {/* horizontal energy field */}
      <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
        <circleGeometry args={[0.68, 48]} />
        <meshBasicMaterial
          map={glowTex}
          transparent
          opacity={0.3}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      {/* pulse ring */}
      <mesh ref={pulse} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.55, 0.65, 64]} />
        <meshBasicMaterial
          color="#c4b5fd"
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <pointLight ref={light} position={[0, 0.5, 0.4]} color="#8b5cf6" intensity={2.4} distance={6} decay={2} />
    </group>
  );
}

const PARTICLE_COUNT = 520;

export function EnergyWave({
  progress,
  reduced,
}: {
  progress: { current: number };
  reduced: boolean;
}) {
  const group = useRef<THREE.Group>(null!);
  const ring1 = useRef<THREE.Mesh>(null!);
  const ring2 = useRef<THREE.Mesh>(null!);
  const ring3 = useRef<THREE.Mesh>(null!);
  const ground = useRef<THREE.Mesh>(null!);
  const flash = useRef<THREE.PointLight>(null!);
  const points = useRef<THREE.Points>(null!);
  const positions = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT * 3));
  const velocities = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT * 3));

  const count = reduced ? 160 : PARTICLE_COUNT;
  const particleTex = useMemo(() => makeParticleTexture(), []);
  useEffect(() => () => particleTex.dispose(), [particleTex]);

  const seeds = useMemo(() => {
    const dirs: Float32Array = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    let s = 1337;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < count; i++) {
      const theta = rnd() * Math.PI * 2;
      const phi = Math.acos(2 * rnd() - 1);
      const r = 0.55 + rnd() * 0.45;
      dirs[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      dirs[i * 3 + 1] = Math.cos(phi) * r * 0.8 + 0.12;
      dirs[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
      speeds[i] = 1.0 + rnd() * 2.2;
    }
    return { dirs, speeds };
  }, [count]);

  useFrame((state) => {
    const p = progress.current;
    const t = state.clock.elapsedTime;
    const wave = clamp01((p - TAP_FULL) / 0.2);
    const alive = p > TAP_FULL - 0.01 && p < TAP_FULL + 0.16;
    const mat = (m: THREE.Mesh) => m.material as THREE.MeshBasicMaterial;

    group.current.visible = alive;
    if (!alive) {
      mat(ring1.current).opacity = 0;
      mat(ring2.current).opacity = 0;
      mat(ring3.current).opacity = 0;
      mat(ground.current).opacity = 0;
      (points.current.material as THREE.PointsMaterial).opacity = 0;
      flash.current.intensity = 0;
      return;
    }

    const r1 = clamp01((p - TAP_FULL) / 0.18);
    const r2 = clamp01((p - TAP_FULL - 0.035) / 0.2);
    const r3 = clamp01((p - TAP_FULL - 0.07) / 0.24);

    ring1.current.scale.setScalar(0.3 + r1 * 3.2);
    mat(ring1.current).opacity = (1 - r1) * 0.85;
    ring2.current.scale.setScalar(0.3 + r2 * 3.9);
    mat(ring2.current).opacity = (1 - r2) * 0.7;
    ring3.current.scale.setScalar(0.3 + r3 * 4.6);
    mat(ring3.current).opacity = (1 - r3) * 0.5;

    const gr = clamp01((p - TAP_FULL) / 0.32);
    ground.current.scale.setScalar(0.4 + gr * 4.6);
    mat(ground.current).opacity = (1 - gr) * 0.55;

    flash.current.intensity = 34 * (1 - wave) * (1 - wave) + 2;

    // particles
    const arr = positions.current;
    const vel = velocities.current;
    const spread = Math.pow(wave, 0.5);
    for (let i = 0; i < count; i++) {
      const d = seeds.dirs;
      const s = seeds.speeds[i];
      const travel = spread * s;
      const swirl = (reduced ? 0 : 1) * Math.sin(t * 2 + i) * 0.05 * spread;
      arr[i * 3] = d[i * 3] * travel + swirl;
      arr[i * 3 + 1] = d[i * 3 + 1] * travel + 0.55 - spread * spread * 0.45;
      arr[i * 3 + 2] = d[i * 3 + 2] * travel;
      vel[i] = s;
    }
    const geo = points.current.geometry as THREE.BufferGeometry;
    geo.attributes.position.needsUpdate = true;
    const pmat = points.current.material as THREE.PointsMaterial;
    pmat.opacity = (1 - wave) * 0.9;
    pmat.size = 0.04 + (1 - wave) * 0.03;
  });

  return (
    <group ref={group} position={[0.82, 1.2, 0.86]}>
      <mesh ref={ring1} rotation={[Math.PI / 2, 0, 0.35]}>
        <torusGeometry args={[1, 0.022, 10, 90]} />
        <meshBasicMaterial
          color="#c4b5fd"
          transparent
          opacity={0.8}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={ring2} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1, 0.016, 10, 90]} />
        <meshBasicMaterial
          color="#60a5fa"
          transparent
          opacity={0.7}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={ring3} rotation={[Math.PI / 2, 0, -0.5]}>
        <torusGeometry args={[1, 0.013, 10, 90]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      {/* ground shockwave */}
      <mesh ref={ground} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
        <ringGeometry args={[0.94, 1, 96]} />
        <meshBasicMaterial
          color="#7dd3fc"
          transparent
          opacity={0.5}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <points ref={points}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions.current, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.06}
          map={particleTex}
          color="#dbeafe"
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          sizeAttenuation
        />
      </points>
      <pointLight ref={flash} color="#a5b4fc" intensity={30} distance={22} decay={2} />
    </group>
  );
}
