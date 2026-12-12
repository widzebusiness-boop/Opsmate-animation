'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { lerp, smoothstep } from '@/lib/scrollState';

export type MascotPose = {
  p: number;
  hipY: number;
  thighX: number;
  shinX: number;
  lean: number;
  headX: number;
  headY: number;
  headZ: number;
  handL: [number, number, number];
  handR: [number, number, number];
  poleL: [number, number, number];
  poleR: [number, number, number];
  eyeOpen: number;
  pupilX: number;
  pupilY: number;
  mouth: number;
  brow: number;
  glow: number;
};

const BUTTON_POS: [number, number, number] = [0.82, 1.32, 0.8];

/* eslint-disable prettier/prettier */
export const POSES: MascotPose[] = [
  {
    p: 0.0,
    hipY: 0.57,
    thighX: -1.42,
    shinX: 1.38,
    lean: 0.2,
    headX: 0.3,
    headY: 0.14,
    headZ: 0.16,
    handL: [-0.36, 2.16, 0.3],
    handR: [0.5, 0.76, 0.72],
    poleL: [-1, 0.3, -0.4],
    poleR: [1, 0.2, 0.6],
    eyeOpen: 0.6,
    pupilX: 0.1,
    pupilY: -0.16,
    mouth: -1,
    brow: 0.62,
    glow: 0.45,
  },
  {
    p: 0.16,
    hipY: 0.57,
    thighX: -1.42,
    shinX: 1.38,
    lean: 0.24,
    headX: 0.28,
    headY: 0.46,
    headZ: 0.04,
    handL: [-0.34, 2.05, 0.34],
    handR: [0.62, 0.74, 0.55],
    poleL: [-1, 0.3, -0.4],
    poleR: [1, 0.2, 0.6],
    eyeOpen: 0.68,
    pupilX: 0.34,
    pupilY: -0.1,
    mouth: -0.85,
    brow: 0.5,
    glow: 0.5,
  },
  {
    p: 0.3,
    hipY: 0.57,
    thighX: -1.42,
    shinX: 1.38,
    lean: 0.18,
    headX: 0.24,
    headY: -0.48,
    headZ: -0.06,
    handL: [-0.58, 0.78, 0.62],
    handR: [0.58, 0.78, 0.62],
    poleL: [-1, 0.1, 0.8],
    poleR: [1, 0.1, 0.8],
    eyeOpen: 0.72,
    pupilX: -0.36,
    pupilY: -0.08,
    mouth: -0.7,
    brow: 0.44,
    glow: 0.55,
  },
  {
    p: 0.4,
    hipY: 0.84,
    thighX: -1.0,
    shinX: 1.05,
    lean: 0.1,
    headX: 0.08,
    headY: -0.1,
    headZ: 0,
    handL: [-0.66, 1.24, 0.16],
    handR: [0.66, 1.24, 0.16],
    poleL: [-1, 0.1, 0.5],
    poleR: [1, 0.1, 0.5],
    eyeOpen: 0.82,
    pupilX: 0,
    pupilY: 0,
    mouth: -0.35,
    brow: 0.22,
    glow: 0.8,
  },
  {
    p: 0.5,
    hipY: 1.0,
    thighX: -0.35,
    shinX: 0.45,
    lean: 0.11,
    headX: 0.02,
    headY: 0.04,
    headZ: 0,
    handL: [-0.64, 1.28, 0.12],
    handR: [0.28, 1.82, 0.32],
    poleL: [-1, 0.1, 0.4],
    poleR: [0.35, -0.2, 1],
    eyeOpen: 0.92,
    pupilX: 0.12,
    pupilY: -0.18,
    mouth: -0.1,
    brow: 0.1,
    glow: 1,
  },
  {
    p: 0.552,
    hipY: 1.03,
    thighX: -0.18,
    shinX: 0.25,
    lean: 0.12,
    headX: 0.06,
    headY: -0.08,
    headZ: 0,
    handL: [-0.62, 1.26, 0.1],
    handR: BUTTON_POS,
    poleL: [-1, 0.1, 0.4],
    poleR: [0.3, -0.1, 1],
    eyeOpen: 0.95,
    pupilX: 0.16,
    pupilY: -0.24,
    mouth: 0,
    brow: 0.06,
    glow: 1.1,
  },
  {
    p: 0.578,
    hipY: 1.03,
    thighX: -0.18,
    shinX: 0.25,
    lean: 0.15,
    headX: 0.08,
    headY: -0.1,
    headZ: 0,
    handL: [-0.62, 1.26, 0.1],
    handR: [0.34, 1.46, 0.6],
    poleL: [-1, 0.1, 0.4],
    poleR: [0.3, -0.1, 1],
    eyeOpen: 0.86,
    pupilX: 0.18,
    pupilY: -0.26,
    mouth: 0.3,
    brow: -0.12,
    glow: 1.6,
  },
  {
    p: 0.66,
    hipY: 1.05,
    thighX: -0.05,
    shinX: 0.08,
    lean: 0.02,
    headX: -0.1,
    headY: 0.02,
    headZ: 0,
    handL: [-0.58, 1.34, 0.26],
    handR: [0.58, 1.36, 0.28],
    poleL: [-1, 0, 0.5],
    poleR: [1, 0, 0.5],
    eyeOpen: 0.9,
    pupilX: 0,
    pupilY: 0.05,
    mouth: 0.5,
    brow: -0.08,
    glow: 1.1,
  },
  {
    p: 0.82,
    hipY: 1.05,
    thighX: 0,
    shinX: 0,
    lean: 0.0,
    headX: -0.12,
    headY: 0.12,
    headZ: 0.04,
    handL: [-0.62, 1.3, 0.32],
    handR: [0.44, 1.84, 0.4],
    poleL: [-1, 0, 0.5],
    poleR: [0.25, -1, -0.45],
    eyeOpen: 0.86,
    pupilX: 0,
    pupilY: 0.12,
    mouth: 0.85,
    brow: -0.16,
    glow: 1.25,
  },
  {
    p: 1.0,
    hipY: 1.05,
    thighX: 0,
    shinX: 0,
    lean: -0.02,
    headX: -0.16,
    headY: 0.06,
    headZ: 0.02,
    handL: [-0.64, 1.28, 0.34],
    handR: [0.42, 1.86, 0.44],
    poleL: [-1, 0, 0.5],
    poleR: [0.25, -1, -0.45],
    eyeOpen: 0.72,
    pupilX: 0,
    pupilY: 0.1,
    mouth: 1,
    brow: -0.2,
    glow: 1.35,
  },
];
/* eslint-enable prettier/prettier */

const NUM_KEYS = [
  'hipY',
  'thighX',
  'shinX',
  'lean',
  'headX',
  'headY',
  'headZ',
  'eyeOpen',
  'pupilX',
  'pupilY',
  'mouth',
  'brow',
  'glow',
] as const;

function samplePose(p: number): MascotPose {
  let a = POSES[0];
  let b = POSES[POSES.length - 1];
  for (let i = 0; i < POSES.length - 1; i++) {
    if (p >= POSES[i].p && p <= POSES[i + 1].p) {
      a = POSES[i];
      b = POSES[i + 1];
      break;
    }
  }
  const span = b.p - a.p || 1;
  const t = Math.min(1, Math.max(0, (p - a.p) / span));
  const s = t * t * (3 - 2 * t);
  const out: any = {};
  for (const k of NUM_KEYS) out[k] = lerp((a as any)[k], (b as any)[k], s);
  for (const k of ['handL', 'handR', 'poleL', 'poleR'] as const) {
    const va = a[k];
    const vb = b[k];
    out[k] = [lerp(va[0], vb[0], s), lerp(va[1], vb[1], s), lerp(va[2], vb[2], s)];
  }
  return out as MascotPose;
}

const L1 = 0.48;
const L2 = 0.45;

const _d = new THREE.Vector3();
const _u = new THREE.Vector3();
const _f = new THREE.Vector3();
const _h = new THREE.Vector3();
const _z = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();

/** Two bone IK: returns shoulder quaternion and elbow angle so the hand lands on target. */
function solveArm(
  shoulder: THREE.Object3D,
  elbow: THREE.Object3D,
  target: THREE.Vector3,
  pole: THREE.Vector3,
) {
  _d.copy(target).sub(shoulder.position);
  let dist = _d.length();
  const max = L1 + L2 - 0.005;
  if (dist > max) dist = max;
  if (dist < 0.12) dist = 0.12;
  _d.normalize();

  const cosA = Math.min(
    1,
    Math.max(-1, (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist)),
  );
  const alpha = Math.acos(cosA);

  _h.crossVectors(_d, pole);
  if (_h.lengthSq() < 1e-6) _h.set(1, 0, 0);
  else _h.normalize();

  _u.copy(_d).applyAxisAngle(_h, alpha);
  const cosE = Math.min(
    1,
    Math.max(-1, (L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2)),
  );
  const elbowAngle = Math.acos(cosE);
  _f.copy(_u).applyAxisAngle(_h, -elbowAngle);

  _z.crossVectors(_h, _u.clone().negate()).normalize();
  _m.makeBasis(_h, _u.clone().negate(), _z);
  _q.setFromRotationMatrix(_m);
  shoulder.quaternion.copy(_q);
  elbow.rotation.set(-elbowAngle, 0, 0);
}

function createCapeMaterial() {
  return (
      new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uSway: { value: 1 },
          uTop: { value: new THREE.Color('#2563eb') },
          uBottom: { value: new THREE.Color('#4c1d95') },
        },
        vertexShader: `
          varying vec2 vUv;
          uniform float uTime;
          uniform float uSway;
          void main() {
            vUv = uv;
            vec3 p = position;
            p.y -= 0.85;
            float hang = 1.0 - uv.y;
            p.x *= mix(1.0, 0.9, hang * hang);
            float w = sin(uv.x * 6.0 + uTime * 2.2) * 0.055 + sin(uv.x * 3.0 - uTime * 1.4) * 0.04;
            p.z += w * hang * uSway;
            p.x += sin(uv.y * 3.4 + uTime * 1.6) * 0.035 * hang * uSway;
            p.y += -abs(w) * 0.35 * hang;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          uniform vec3 uTop;
          uniform vec3 uBottom;
          uniform float uSway;
          void main() {
            vec3 c = mix(uTop, uBottom, pow(vUv.y, 1.2));
            float edge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
            float fade = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
            float sheen = 0.22 + 0.3 * sin(vUv.x * 14.0);
            gl_FragColor = vec4(c * (0.55 + sheen * 0.5), 0.95 * edge * fade);
          }
        `,
      })
  );
}

export function Mascot({
  progress,
  reduced,
  mobile,
}: {
  progress: { current: number };
  reduced: boolean;
  mobile: boolean;
}) {
  const root = useRef<THREE.Group>(null!);
  const pelvis = useRef<THREE.Group>(null!);
  const torso = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const armL = useRef<THREE.Group>(null!);
  const armR = useRef<THREE.Group>(null!);
  const elbowL = useRef<THREE.Group>(null!);
  const elbowR = useRef<THREE.Group>(null!);
  const handL = useRef<THREE.Group>(null!);
  const handR = useRef<THREE.Group>(null!);
  const thighL = useRef<THREE.Group>(null!);
  const thighR = useRef<THREE.Group>(null!);
  const shinL = useRef<THREE.Group>(null!);
  const shinR = useRef<THREE.Group>(null!);
  const eyeL = useRef<THREE.Mesh>(null!);
  const eyeR = useRef<THREE.Mesh>(null!);
  const pupilL = useRef<THREE.Mesh>(null!);
  const pupilR = useRef<THREE.Mesh>(null!);
  const mouth = useRef<THREE.Mesh>(null!);
  const browL = useRef<THREE.Mesh>(null!);
  const browR = useRef<THREE.Mesh>(null!);
  const cape = useRef<THREE.Group>(null!);
  const antenna = useRef<THREE.Group>(null!);
  const glowLight = useRef<THREE.PointLight>(null!);

  const capeMat = useMemo(() => createCapeMaterial(), []);

  const mats = useMemo(() => {
    const shell = new THREE.MeshPhysicalMaterial({
      color: '#f2f6ff',
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      sheen: 0.4,
      sheenColor: new THREE.Color('#7dd3fc'),
    });
    const blue = new THREE.MeshPhysicalMaterial({
      color: '#1d4ed8',
      roughness: 0.2,
      metalness: 0.25,
      clearcoat: 1,
      emissive: new THREE.Color('#1d4ed8'),
      emissiveIntensity: 0.55,
    });
    const deepBlue = new THREE.MeshPhysicalMaterial({
      color: '#0b1a4d',
      roughness: 0.15,
      metalness: 0.5,
      clearcoat: 1,
      emissive: new THREE.Color('#1e3a8a'),
      emissiveIntensity: 0.35,
    });
    const visor = new THREE.MeshPhysicalMaterial({
      color: '#05070f',
      roughness: 0.05,
      metalness: 0.9,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
    });
    const eye = new THREE.MeshBasicMaterial({ color: '#67e8f9', toneMapped: false });
    const joint = new THREE.MeshStandardMaterial({
      color: '#16255c',
      roughness: 0.25,
      metalness: 0.4,
      emissive: '#0b1a4d',
      emissiveIntensity: 0.5,
    });
    return { shell, blue, deepBlue, visor, eye, joint };
  }, []);

  const targetL = useMemo(() => new THREE.Vector3(), []);
  const targetR = useMemo(() => new THREE.Vector3(), []);
  const poleL = useMemo(() => new THREE.Vector3(), []);
  const poleR = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const p = progress.current;
    const pose = samplePose(p);
    const t = state.clock.elapsedTime;

    root.current.position.x = lerp(0, mobile ? 2.6 : 4.13, smoothstep(0.66, 0.88, p));
    pelvis.current.position.y = pose.hipY;
    torso.current.rotation.x = pose.lean;
    head.current.rotation.set(pose.headX, pose.headY, pose.headZ);

    thighL.current.rotation.x = pose.thighX;
    thighR.current.rotation.x = pose.thighX;
    shinL.current.rotation.x = pose.shinX;
    shinR.current.rotation.x = pose.shinX;

    const shoulderY = pose.hipY + 0.86;
    armL.current.position.set(-0.5, shoulderY, 0);
    armR.current.position.set(0.5, shoulderY, 0);

    targetL.set(pose.handL[0], pose.handL[1], pose.handL[2]);
    targetR.set(pose.handR[0], pose.handR[1], pose.handR[2]);
    poleL.set(pose.poleL[0], pose.poleL[1], pose.poleL[2]);
    poleR.set(pose.poleR[0], pose.poleR[1], pose.poleR[2]);

    solveArm(armL.current, elbowL.current, targetL, poleL);
    solveArm(armR.current, elbowR.current, targetR, poleR);

    // breathing / idle motion
    if (!reduced) {
      const breathe = Math.sin(t * 1.6) * 0.012;
      torso.current.position.y = 0.24 + breathe;
      torso.current.rotation.z = Math.sin(t * 0.9) * 0.012;
      head.current.rotation.z += Math.sin(t * 1.3) * 0.02;
      armL.current.rotation.z += Math.sin(t * 1.1) * 0.02;
      armR.current.rotation.z += Math.sin(t * 1.1 + 1) * 0.02;
    }

    // face
    const eyeScale = 0.55 + pose.eyeOpen * 0.45;
    const squint = Math.max(0, pose.mouth) * 0.35;
    eyeL.current.scale.set(1, eyeScale, 1);
    eyeR.current.scale.set(1, eyeScale, 1);
    eyeL.current.rotation.z = -0.25 * squint * 2;
    eyeR.current.rotation.z = 0.25 * squint * 2;
    const px = pose.pupilX * 0.05;
    const py = pose.pupilY * 0.045;
    pupilL.current.position.x = -0.13 + px;
    pupilR.current.position.x = 0.13 + px;
    pupilL.current.position.y = 0.02 + py;
    pupilR.current.position.y = 0.02 + py;
    pupilL.current.position.z = 0.118;
    pupilR.current.position.z = 0.118;

    const m = pose.mouth;
    mouth.current.rotation.z = m >= 0 ? Math.PI : 0;
    mouth.current.scale.set(1, 0.6 + Math.abs(m) * 0.7, 1);
    mouth.current.position.y = m >= 0 ? -0.13 : -0.12;

    browL.current.rotation.z = 0.35 + pose.brow * 0.9;
    browR.current.rotation.z = -0.35 - pose.brow * 0.9;
    browL.current.position.y = 0.15 - pose.brow * 0.02;
    browR.current.position.y = 0.15 - pose.brow * 0.02;

    antenna.current.rotation.z = Math.sin(t * 1.7) * 0.12;
    capeMat.uniforms.uTime.value = t;
    capeMat.uniforms.uSway.value = reduced ? 0.2 : 1;
    glowLight.current.intensity = 0.4 + pose.glow * 0.8;
  });

  return (
    <group ref={root}>
      {/* pelvis */}
      <group ref={pelvis}>
        <RoundedBox args={[0.78, 0.42, 0.56]} radius={0.16} smoothness={4} castShadow material={mats.shell} />
        <RoundedBox
          args={[0.52, 0.12, 0.58]}
          radius={0.05}
          smoothness={3}
          position={[0, 0.16, 0]}
          material={mats.deepBlue}
        />

        {/* torso */}
        <group ref={torso} position={[0, 0.24, 0]}>
          <RoundedBox args={[0.92, 0.82, 0.64]} radius={0.22} smoothness={5} castShadow material={mats.shell} />
          {/* chest plate */}
          <RoundedBox
            args={[0.6, 0.36, 0.1]}
            radius={0.08}
            smoothness={4}
            position={[0, 0.44, 0.29]}
            material={mats.deepBlue}
          />
          {/* OpsMate chest emblem */}
          <mesh position={[0, 0.46, 0.36]} rotation={[0, 0, Math.PI / 4]}>
            <torusGeometry args={[0.11, 0.028, 10, 28]} />
            <meshStandardMaterial
              color="#60a5fa"
              emissive="#3b82f6"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0.46, 0.37]}>
            <circleGeometry args={[0.045, 20]} />
            <meshBasicMaterial color="#e0f2fe" toneMapped={false} />
          </mesh>
          {/* shoulder accents */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.44, 0.64, 0]} rotation={[0, 0, 0]}>
              <sphereGeometry args={[0.15, 20, 16]} />
              <primitive object={mats.blue} attach="material" />
            </mesh>
          ))}
          {/* belt */}
          <RoundedBox
            args={[0.96, 0.1, 0.66]}
            radius={0.04}
            smoothness={3}
            position={[0, 0.02, 0]}
            material={mats.blue}
          />

          {/* neck + head */}
          <mesh position={[0, 0.88, 0]} material={mats.joint}>
            <cylinderGeometry args={[0.11, 0.13, 0.16, 20]} />
          </mesh>
          <group ref={head} position={[0, 1.02, 0]}>
            <RoundedBox args={[0.8, 0.66, 0.62]} radius={0.24} smoothness={6} castShadow material={mats.shell} />
            {/* visor */}
            <RoundedBox
              args={[0.68, 0.44, 0.14]}
              radius={0.14}
              smoothness={5}
              position={[0, 0.02, 0.28]}
              material={mats.visor}
            />
            {/* eyes */}
            <mesh ref={eyeL} position={[-0.13, 0.06, 0.345]}>
              <capsuleGeometry args={[0.052, 0.05, 6, 14]} />
              <primitive object={mats.eye} attach="material" />
            </mesh>
            <mesh ref={eyeR} position={[0.13, 0.06, 0.345]}>
              <capsuleGeometry args={[0.052, 0.05, 6, 14]} />
              <primitive object={mats.eye} attach="material" />
            </mesh>
            <mesh ref={pupilL} position={[-0.13, 0.02, 0.36]}>
              <sphereGeometry args={[0.019, 12, 10]} />
              <meshBasicMaterial color="#03111f" toneMapped={false} />
            </mesh>
            <mesh ref={pupilR} position={[0.13, 0.02, 0.36]}>
              <sphereGeometry args={[0.019, 12, 10]} />
              <meshBasicMaterial color="#03111f" toneMapped={false} />
            </mesh>
            {/* brows */}
            <mesh ref={browL} position={[-0.13, 0.16, 0.35]} rotation={[0, 0, 0.35]}>
              <boxGeometry args={[0.13, 0.022, 0.02]} />
              <meshBasicMaterial color="#93c5fd" toneMapped={false} />
            </mesh>
            <mesh ref={browR} position={[0.13, 0.16, 0.35]} rotation={[0, 0, -0.35]}>
              <boxGeometry args={[0.13, 0.022, 0.02]} />
              <meshBasicMaterial color="#93c5fd" toneMapped={false} />
            </mesh>
            {/* mouth */}
            <mesh ref={mouth} position={[0, -0.11, 0.355]} rotation={[0, 0, 0]}>
              <torusGeometry args={[0.075, 0.014, 8, 20, Math.PI]} />
              <meshBasicMaterial color="#7dd3fc" toneMapped={false} />
            </mesh>
            {/* antenna */}
            <group ref={antenna} position={[0.22, 0.34, -0.02]}>
              <mesh position={[0, 0.1, 0]}>
                <cylinderGeometry args={[0.014, 0.02, 0.2, 10]} />
                <primitive object={mats.blue} attach="material" />
              </mesh>
              <mesh position={[0, 0.22, 0]}>
                <sphereGeometry args={[0.045, 14, 12]} />
                <meshBasicMaterial color="#67e8f9" toneMapped={false} />
              </mesh>
            </group>
            <pointLight
              ref={glowLight}
              position={[0, 0.06, 0.6]}
              color="#38bdf8"
              intensity={0.6}
              distance={2.4}
            />
          </group>

          {/* cape */}
          <group ref={cape} position={[0, 0.72, -0.36]} rotation={[0.12, 0, 0]}>
            <mesh material={capeMat}>
              <planeGeometry args={[1.5, 1.8, 14, 22]} />
            </mesh>
          </group>
        </group>

        {/* legs */}
        {[
          { ref: thighL, shin: shinL, x: -0.22 },
          { ref: thighR, shin: shinR, x: 0.22 },
        ].map((side, i) => (
          <group key={i} position={[side.x, -0.05, 0]}>
            <group ref={side.ref}>
              {/* hip joint */}
              <mesh position={[0, -0.02, 0]} castShadow>
                <sphereGeometry args={[0.155, 20, 16]} />
                <primitive object={mats.joint} attach="material" />
              </mesh>
              <mesh position={[0, -0.24, 0]} castShadow>
                <capsuleGeometry args={[0.135, 0.4, 8, 16]} />
                <primitive object={mats.shell} attach="material" />
              </mesh>
              <mesh position={[0, -0.24, 0.11]}>
                <boxGeometry args={[0.1, 0.32, 0.04]} />
                <primitive object={mats.blue} attach="material" />
              </mesh>
              <group ref={side.shin} position={[0, -0.55, 0]}>
                {/* knee joint */}
                <mesh position={[0, 0.0, 0]} castShadow>
                  <sphereGeometry args={[0.115, 16, 12]} />
                  <primitive object={mats.joint} attach="material" />
                </mesh>
                <mesh position={[0, -0.25, 0]} castShadow>
                  <capsuleGeometry args={[0.11, 0.32, 8, 16]} />
                  <primitive object={mats.shell} attach="material" />
                </mesh>
                <mesh position={[0, -0.55, 0.06]}>
                  <boxGeometry args={[0.22, 0.1, 0.34]} />
                  <primitive object={mats.deepBlue} attach="material" />
                </mesh>
              </group>
            </group>
          </group>
        ))}
      </group>

      {/* arms (root space, IK solved) */}
      {[
        { g: armL, e: elbowL, h: handL, s: -1 },
        { g: armR, e: elbowR, h: handR, s: 1 },
      ].map((arm, i) => (
        <group key={i} ref={arm.g}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <capsuleGeometry args={[0.115, 0.3, 8, 16]} />
            <primitive object={mats.shell} attach="material" />
          </mesh>
          <mesh position={[0, -0.24, 0.09]}>
            <boxGeometry args={[0.08, 0.26, 0.03]} />
            <primitive object={mats.blue} attach="material" />
          </mesh>
          <group ref={arm.e} position={[0, -0.48, 0]}>
            <mesh position={[0, -0.22, 0]} castShadow>
              <capsuleGeometry args={[0.1, 0.28, 8, 16]} />
              <primitive object={mats.shell} attach="material" />
            </mesh>
            <mesh position={[0, -0.22, 0.085]}>
              <boxGeometry args={[0.07, 0.22, 0.03]} />
              <primitive object={mats.blue} attach="material" />
            </mesh>
            <group ref={arm.h} position={[0, -0.45, 0]}>
              <RoundedBox args={[0.17, 0.19, 0.13]} radius={0.05} smoothness={3} castShadow material={mats.shell} />
              {/* thumb / finger */}
              <mesh position={[arm.s * -0.06, 0.13, 0.02]} rotation={[0.2, 0, arm.s * 0.35]}>
                <capsuleGeometry args={[0.03, 0.1, 6, 10]} />
                <primitive object={mats.shell} attach="material" />
              </mesh>
              <mesh position={[arm.s * -0.055, -0.02, 0.05]} rotation={[0.5, 0, 0]}>
                <capsuleGeometry args={[0.028, 0.08, 6, 10]} />
                <primitive object={mats.shell} attach="material" />
              </mesh>
            </group>
          </group>
        </group>
      ))}
    </group>
  );
}
