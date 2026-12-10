'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { drawLabelTexture } from './cardTexture';
import { lerp, smoothstep } from '@/lib/scrollState';

function Label({
  texture,
  width,
  position,
  opacity,
}: {
  texture: THREE.CanvasTexture;
  width: number;
  position: [number, number, number];
  opacity: number;
}) {
  const mat = useRef<THREE.MeshBasicMaterial>(null!);
  useFrame(() => {
    mat.current.opacity = opacity;
  });
  return (
    <mesh position={position}>
      <planeGeometry args={[width, width / 2]} />
      <meshBasicMaterial ref={mat} map={texture} transparent toneMapped={false} opacity={0} />
    </mesh>
  );
}

function Funnel({ progress }: { progress: { current: number } }) {
  const group = useRef<THREE.Group>(null!);
  const dots = useRef<THREE.Group>(null!);
  const reveal = useRef(0);

  const labels = useMemo(
    () => [
      drawLabelTexture('Leads', ['Every new enquiry captured'], '#a78bfa'),
      drawLabelTexture('Follow-ups', ['Next step scheduled automatically'], '#60a5fa'),
      drawLabelTexture('Customers', ['Converting and retained'], '#4ade80'),
    ],
    [],
  );

  useEffect(() => () => labels.forEach((l) => l.dispose()), [labels]);

  const dotMeshes = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        phase: (i / 9) * 1,
        x: (i % 3) * 0.11 - 0.11,
        z: (i % 2) * 0.09 - 0.05,
      })),
    [],
  );

  useFrame((state) => {
    const p = progress.current;
    const a = smoothstep(0.72, 0.84, p);
    group.current.visible = a > 0.01;
    if (!group.current.visible) return;
    group.current.scale.setScalar(lerp(0.7, 1, a));

    const t = state.clock.elapsedTime;
    dotMeshes.forEach((d, i) => {
      const mesh = dots.current.children[i] as THREE.Mesh;
      const local = (t * 0.28 + d.phase) % 1;
      const y = lerp(0.62, -0.62, local);
      const radius = lerp(0.3, 0.1, local);
      mesh.position.set(d.x * (1 - local * 0.5), y, d.z);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = a * Math.sin(local * Math.PI) * 0.95;
      mesh.scale.setScalar(0.7 + radius);
    });
  });

  const stages = [
    { y: 0.6, r1: 0.42, r2: 0.32, color: '#7c3aed' },
    { y: 0.0, r1: 0.32, r2: 0.2, color: '#2563eb' },
    { y: -0.6, r1: 0.2, r2: 0.1, color: '#16a34a' },
  ];

  return (
    <group ref={group} position={[-2.55, 1.05, -0.6]}>
      {stages.map((s, i) => (
        <group key={i}>
          <mesh position={[0, s.y, 0]}>
            <cylinderGeometry args={[s.r1, s.r2, 0.52, 32, 1, true]} />
            <meshPhysicalMaterial
              color={s.color}
              transparent
              opacity={0.5}
              roughness={0.12}
              metalness={0.4}
              side={THREE.DoubleSide}
              emissive={s.color}
              emissiveIntensity={0.55}
            />
          </mesh>
          <mesh position={[0, s.y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[s.r2 * 0.98, s.r1, 32]} />
            <meshBasicMaterial
              color={s.color}
              transparent
              opacity={0.35}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
          <Label
            texture={labels[i]}
            width={0.98}
            position={[0.98, s.y, 0.05]}
            opacity={smoothstep(0.74 + i * 0.03, 0.84 + i * 0.03, progress.current)}
          />
        </group>
      ))}
      <group ref={dots}>
        {dotMeshes.map((_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.045, 10, 8]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={0} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function RevenueChart({ progress }: { progress: { current: number } }) {
  const group = useRef<THREE.Group>(null!);
  const tube = useRef<THREE.Mesh>(null!);
  const material = useRef<THREE.MeshBasicMaterial>(null!);
  const area = useRef<THREE.Mesh>(null!);
  const areaMat = useRef<THREE.MeshBasicMaterial>(null!);
  const label = useMemo(
    () => drawLabelTexture('Revenue Growth', ['Illustrative sample data'], '#60a5fa'),
    [],
  );
  useEffect(() => () => label.dispose(), [label]);

  const curve = useMemo(() => {
    const pts = [
      new THREE.Vector3(-0.75, -0.42, 0),
      new THREE.Vector3(-0.25, -0.24, 0),
      new THREE.Vector3(0.2, 0.05, 0),
      new THREE.Vector3(0.62, 0.4, 0),
      new THREE.Vector3(0.9, 0.66, 0),
    ];
    return new THREE.CatmullRomCurve3(pts);
  }, []);

  const geo = useMemo(() => new THREE.TubeGeometry(curve, 60, 0.028, 10, false), [curve]);

  useFrame(() => {
    const p = progress.current;
    const a = smoothstep(0.78, 0.9, p);
    group.current.visible = a > 0.01;
    group.current.scale.setScalar(lerp(0.85, 1, a));
    material.current.opacity = a;
    areaMat.current.opacity = a * 0.28;
    const draw = smoothstep(0.8, 0.98, p);
    if (tube.current) tube.current.geometry.setDrawRange(0, Math.max(60, Math.floor(60 * draw) * 60));
    if (area.current) area.current.scale.x = lerp(0.2, 1, draw);
  });

  return (
    <group ref={group} position={[-2.35, 2.5, -1.4]}>
      <mesh ref={tube} geometry={geo}>
        <meshBasicMaterial ref={material} color="#60a5fa" transparent opacity={0} toneMapped={false} />
      </mesh>
      <mesh ref={area} position={[0, 0, -0.02]} scale={[1, 1, 1]}>
        <planeGeometry args={[1.8, 1.2]} />
        <meshBasicMaterial
          ref={areaMat}
          color="#3b82f6"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-0.05, 0, -0.03]}>
        <planeGeometry args={[1.85, 1.25]} />
        <meshBasicMaterial color="#0a1024" transparent opacity={0.4} />
      </mesh>
      <Label
        texture={label}
        width={1.35}
        position={[0, 0.82, 0]}
        opacity={smoothstep(0.79, 0.89, progress.current)}
      />
    </group>
  );
}

const NODES = [
  { x: -0.75, y: 0.42, label: 'Customers' },
  { x: 0, y: 0.66, label: 'Sales' },
  { x: 0.78, y: 0.34, label: 'Appointments' },
  { x: 0.62, y: -0.42, label: 'Payments' },
  { x: 0, y: -0.62, label: 'Inventory' },
  { x: -0.68, y: -0.34, label: 'Team Tasks' },
];

function Ecosystem({ progress }: { progress: { current: number } }) {
  const group = useRef<THREE.Group>(null!);
  const nodeRefs = useRef<THREE.Mesh[]>([]);
  const label = useMemo(
    () => drawLabelTexture('Business Operations', ['Everything connected and live'], '#4ade80'),
    [],
  );
  useEffect(() => () => label.dispose(), [label]);

  const lines = useMemo(() => {
    const out: number[][] = [];
    for (let i = 0; i < NODES.length; i++) {
      for (let j = i + 1; j < NODES.length; j++) {
        if ((i + j) % 2 === 0) out.push([i, j]);
      }
    }
    return out;
  }, []);

  useFrame((state) => {
    const p = progress.current;
    const a = smoothstep(0.8, 0.92, p);
    group.current.visible = a > 0.01;
    if (!group.current.visible) return;
    const t = state.clock.elapsedTime;
    nodeRefs.current.forEach((n, i) => {
      if (!n) return;
      const s = 1 + Math.sin(t * 1.8 + i) * 0.09;
      n.scale.setScalar(s * a);
      n.rotation.y = t * 0.6 + i;
    });
  });

  return (
    <group ref={group} position={[-1.15, 1.15, -1.9]}>
      {lines.map(([i, j], k) => (
        <line key={k}>
          <bufferGeometry
            attach="geometry"
            onUpdate={(self: any) => {
              self.setFromPoints([
                new THREE.Vector3(NODES[i].x, NODES[i].y, 0),
                new THREE.Vector3(NODES[j].x, NODES[j].y, 0),
              ]);
            }}
          />
          <lineBasicMaterial color="#4ade80" transparent opacity={0.25} toneMapped={false} />
        </line>
      ))}
      {NODES.map((n, i) => (
        <mesh key={i} ref={(el) => (nodeRefs.current[i] = el!)} position={[n.x, n.y, 0]}>
          <icosahedronGeometry args={[0.115, 0]} />
          <meshStandardMaterial
            color="#22c55e"
            emissive="#4ade80"
            emissiveIntensity={1.2}
            roughness={0.25}
            metalness={0.3}
          />
        </mesh>
      ))}
      <Label
        texture={label}
        width={1.3}
        position={[0, 1.0, 0]}
        opacity={smoothstep(0.81, 0.91, progress.current)}
      />
    </group>
  );
}

function DailyStatus({ progress }: { progress: { current: number } }) {
  const group = useRef<THREE.Group>(null!);
  const ring = useRef<THREE.Mesh>(null!);
  const label = useMemo(
    () => drawLabelTexture('Daily Business Status', ['All systems organised'], '#4ade80'),
    [],
  );
  useEffect(() => () => label.dispose(), [label]);

  useFrame((state) => {
    const p = progress.current;
    const a = smoothstep(0.86, 0.95, p);
    group.current.visible = a > 0.01;
    if (!group.current.visible) return;
    const t = state.clock.elapsedTime;
    ring.current.rotation.z = t * 0.25;
    const mat = ring.current.material as THREE.MeshBasicMaterial;
    mat.opacity = a * 0.85;
  });

  return (
    <group ref={group} position={[-0.85, 3.35, -1.6]}>
      <mesh ref={ring} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.42, 0.035, 10, 48]} />
        <meshBasicMaterial color="#4ade80" transparent opacity={0} toneMapped={false} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.42, 0.02, 10, 48]} />
        <meshStandardMaterial
          color="#0f2a1a"
          emissive="#22c55e"
          emissiveIntensity={0.6}
          roughness={0.3}
        />
      </mesh>
      <mesh>
        <circleGeometry args={[0.3, 32]} />
        <meshBasicMaterial color="#052e16" transparent opacity={0.85} />
      </mesh>
      <Label
        texture={label}
        width={1.25}
        position={[0, -0.72, 0]}
        opacity={smoothstep(0.87, 0.95, progress.current)}
      />
    </group>
  );
}

export function Infographics({ progress }: { progress: { current: number } }) {
  return (
    <group>
      <Funnel progress={progress} />
      <RevenueChart progress={progress} />
      <Ecosystem progress={progress} />
      <DailyStatus progress={progress} />
    </group>
  );
}
