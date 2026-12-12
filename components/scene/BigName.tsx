'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { usePortfolioStore } from '@/lib/store';

/**
 * Architectural studio cyclorama ring framing the protagonist in Hero & Contact rooms.
 * Pure brushed-metal and luminous precision geometry (zero ghost watermark typography).
 */
export function BigName() {
  const groupRef = useRef<THREE.Group>(null);

  const { outerRing, innerRing, tickGeom, ringMat, accentMat } = useMemo(() => {
    const outer = new THREE.TorusGeometry(2.65, 0.012, 16, 96);
    const inner = new THREE.TorusGeometry(2.22, 0.006, 12, 84);
    const tick = new THREE.CylinderGeometry(0.006, 0.006, 0.14, 8);

    const rMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#47539E'),
      metalness: 0.9,
      roughness: 0.28,
      clearcoat: 0.4,
    });
    const aMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.4, 1.05, 0.35),
      toneMapped: false,
    });
    return {
      outerRing: outer,
      innerRing: inner,
      tickGeom: tick,
      ringMat: rMat,
      accentMat: aMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      outerRing.dispose();
      innerRing.dispose();
      tickGeom.dispose();
      ringMat.dispose();
      accentMat.dispose();
    };
  }, [outerRing, innerRing, tickGeom, ringMat, accentMat]);

  useFrame(({ clock }, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const state = usePortfolioStore.getState();
    const visible = state.room === 'hero' || state.room === 'contact';
    g.visible = visible;
    if (!visible) return;

    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    g.rotation.z = t * 0.04;
    g.rotation.y = THREE.MathUtils.damp(
      g.rotation.y,
      -0.25 + state.pointerX * 0.12,
      4,
      dt,
    );
    g.rotation.x = THREE.MathUtils.damp(
      g.rotation.x,
      0.08 + state.pointerY * 0.08,
      4,
      dt,
    );
  });

  const cardinalAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];

  return (
    <group ref={groupRef} position={[0.92, 0.95, -1.65]}>
      <mesh geometry={outerRing} material={ringMat} />
      <mesh geometry={innerRing} material={ringMat} />
      {cardinalAngles.map((a, idx) => (
        <mesh
          key={idx}
          geometry={tickGeom}
          material={accentMat}
          position={[Math.cos(a) * 2.44, Math.sin(a) * 2.44, 0]}
          rotation={[0, 0, a + Math.PI / 2]}
        />
      ))}
    </group>
  );
}
