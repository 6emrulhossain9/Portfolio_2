'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { usePortfolioStore } from '@/lib/store';
import { detectQuality } from '@/lib/quality';
import { createBrilliantGeometry, generateMonogramTargets } from './brilliant';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export function Stones() {
  const quality = useMemo(() => detectQuality(), []);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const settleRef = useRef(0);

  const count = quality.stoneCount;

  const { geometry, material, targets } = useMemo(() => {
    const geom = createBrilliantGeometry(0.068, 8);
    // Rotate so table faces +Z toward camera when set into monogram
    geom.rotateX(Math.PI / 2);

    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#EEF2FF'),
      metalness: 0.72,
      roughness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.8,
      flatShading: true,
    });

    const list = generateMonogramTargets(count);
    return { geometry: geom, material: mat, targets: list };
  }, [count]);

  useEffect(() => {
    const inst = meshRef.current;
    if (!inst) return;
    const palette = ['#F3F2FF', '#D9DEFF', '#FFE6B0', '#C9BFFF'];
    for (let i = 0; i < targets.length; i++) {
      _color.set(palette[i % palette.length]);
      inst.setColorAt(i, _color);
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material, targets]);

  useFrame(({ clock }, delta) => {
    const inst = meshRef.current;
    const group = groupRef.current;
    if (!inst || !group) return;

    const state = usePortfolioStore.getState();
    const visible = state.room === 'experience';
    group.visible = visible;
    if (!visible) return;

    const dt = Math.min(delta, 0.25);
    const t = clock.getElapsedTime();

    const targetSettle = Math.min(1, Math.max(0.45, state.local * 2.2));
    settleRef.current = THREE.MathUtils.damp(settleRef.current, targetSettle, 6.5, dt);
    const s = settleRef.current;
    const eased = s * s * (3 - 2 * s);

    group.position.x = THREE.MathUtils.damp(group.position.x, 1.06, 6.5, dt);
    group.rotation.y = THREE.MathUtils.damp(
      group.rotation.y,
      -0.18 + state.pointerX * 0.25,
      4.5,
      dt,
    );
    group.rotation.x = THREE.MathUtils.damp(
      group.rotation.x,
      state.pointerY * 0.16,
      4.5,
      dt,
    );

    const pointerWorldX = state.pointerX * 1.4;
    const pointerWorldY = state.pointerY * 1.0;

    for (let i = 0; i < targets.length; i++) {
      const item = targets[i];
      const xBase = THREE.MathUtils.lerp(item.scatter[0], item.target[0], eased);
      const yBase = THREE.MathUtils.lerp(item.scatter[1], item.target[1], eased);
      const zBase = THREE.MathUtils.lerp(item.scatter[2], item.target[2], eased);

      // Gentle cursor magnetic sparkle / depth lift
      const dx = xBase - pointerWorldX;
      const dy = yBase - pointerWorldY;
      const distSq = dx * dx + dy * dy;
      const repel = distSq < 0.45 ? (0.45 - distSq) * 0.22 * eased : 0;

      _dummy.position.set(
        xBase + dx * repel * 0.5,
        yBase + dy * repel * 0.5,
        zBase + repel * 0.9 + Math.sin(t * 1.3 + item.phase) * 0.015,
      );

      _dummy.rotation.set(
        (1 - eased) * (t * 0.6 + item.phase) + Math.sin(t * 1.8 + item.phase) * 0.08,
        (1 - eased) * (t * 0.4 + item.phase) + Math.cos(t * 1.5 + item.phase) * 0.08,
        item.phase * 0.2,
      );

      const scaleVis =
        state.room === 'experience'
          ? item.scale * (0.65 + 0.35 * eased)
          : item.scale * 0.12;
      _dummy.scale.setScalar(scaleVis);
      _dummy.updateMatrix();
      inst.setMatrixAt(i, _dummy.matrix);
    }

    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={groupRef} position={[1.1, 1.08, 0]}>
      <instancedMesh
        ref={meshRef}
        args={[geometry, material, count]}
        frustumCulled={false}
      />
    </group>
  );
}
