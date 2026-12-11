'use client';

import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Suspense } from 'react';
import { Scene } from './Scene';
import './threePatch';

export default function Canvas3D({
  reduced,
  mobile,
}: {
  reduced: boolean;
  mobile: boolean;
}) {
  return (
    <Canvas
      dpr={mobile ? [1, 1.5] : [1, 1.9]}
      camera={{ fov: 35, near: 0.1, far: 120, position: [2.7, 2.05, 8.7] }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor('#04050c', 1);
        scene.fog = new THREE.FogExp2('#05060f', 0.028);
        (window as unknown as { __scene?: THREE.Scene }).__scene = scene;
      }}
    >
      <Suspense fallback={null}>
        <Scene reduced={reduced} mobile={mobile} />
      </Suspense>
    </Canvas>
  );
}
