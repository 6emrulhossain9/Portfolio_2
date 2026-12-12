'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createBevelledSlab } from '@/lib/webgl';
import { usePortfolioStore } from '@/lib/store';
import { getLaptopMaterials } from './materials';

interface KeyLayoutItem {
  x: number;
  z: number;
  w: number;
  d: number;
  keyHash: number;
}

const KEY_ROWS: { count: number; z: number; depth: number; widths?: number[] }[] = [
  { count: 13, z: -0.58, depth: 0.11 },
  { count: 13, z: -0.43, depth: 0.135 },
  { count: 13, z: -0.27, depth: 0.135 },
  { count: 12, z: -0.11, depth: 0.135 },
  { count: 11, z: 0.05, depth: 0.135 },
  {
    count: 7,
    z: 0.21,
    depth: 0.135,
    widths: [0.18, 0.18, 0.22, 0.94, 0.22, 0.2, 0.2],
  },
];

const _dummy = new THREE.Object3D();

export function Keyboard() {
  const materials = useMemo(() => getLaptopMaterials(), []);
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const keyGeometry = useMemo(() => {
    const geom = createBevelledSlab(1, 1, 0.032, 0.12, 0.04, 0.008, 3);
    geom.rotateX(Math.PI / 2);
    return geom;
  }, []);

  const keys = useMemo<KeyLayoutItem[]>(() => {
    const items: KeyLayoutItem[] = [];
    const totalW = 2.34;
    const gap = 0.022;
    let hashCounter = 0;

    for (const row of KEY_ROWS) {
      if (row.widths) {
        const sumW = row.widths.reduce((a, b) => a + b, 0) + gap * (row.widths.length - 1);
        let cursor = -sumW / 2;
        for (const w of row.widths) {
          items.push({
            x: cursor + w / 2,
            z: row.z,
            w,
            d: row.depth,
            keyHash: hashCounter++,
          });
          cursor += w + gap;
        }
      } else {
        const unitW = (totalW - gap * (row.count - 1)) / row.count;
        let cursor = -totalW / 2;
        for (let i = 0; i < row.count; i++) {
          items.push({
            x: cursor + unitW / 2,
            z: row.z,
            w: unitW,
            d: row.depth,
            keyHash: hashCounter++,
          });
          cursor += unitW + gap;
        }
      }
    }
    return items;
  }, []);

  useEffect(() => {
    return () => {
      keyGeometry.dispose();
    };
  }, [keyGeometry]);

  useEffect(() => {
    const inst = meshRef.current;
    if (!inst) return;
    keys.forEach((k, idx) => {
      _dummy.position.set(k.x, 0.02, k.z);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(k.w, 1, k.d);
      _dummy.updateMatrix();
      inst.setMatrixAt(idx, _dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  }, [keys]);

  useFrame(() => {
    const inst = meshRef.current;
    if (!inst) return;
    const { lastKeyCode, lastKeyTime } = usePortfolioStore.getState();
    const age = performance.now() - lastKeyTime;
    if (age > 240) return;

    const press = Math.sin(Math.min(1, age / 150) * Math.PI);
    let targetIdx = keys.length - 4; // spacebar fallback
    if (lastKeyCode) {
      let sum = 0;
      for (let i = 0; i < lastKeyCode.length; i++) {
        sum += lastKeyCode.charCodeAt(i);
      }
      targetIdx = sum % keys.length;
    }

    keys.forEach((k, idx) => {
      const dip = idx === targetIdx ? -0.016 * press : 0;
      _dummy.position.set(k.x, 0.02 + dip, k.z);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(k.w, 1, k.d);
      _dummy.updateMatrix();
      inst.setMatrixAt(idx, _dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[keyGeometry, materials.keycap, keys.length]}
      frustumCulled={false}
    />
  );
}
