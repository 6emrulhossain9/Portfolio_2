'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createBevelledSlab } from '@/lib/webgl';

export function Ballot() {
  const ballotPaperRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const assets = useMemo(() => {
    const body = createBevelledSlab(1.26, 1.12, 1.05, 0.08, 0.024, 0.024, 4);
    const lid = createBevelledSlab(1.34, 0.14, 1.12, 0.08, 0.02, 0.02, 4);
    const slotRecess = createBevelledSlab(0.68, 0.04, 0.08, 0.015, 0.005, 0.005, 2);
    const frontWindow = createBevelledSlab(0.84, 0.62, 0.02, 0.04, 0.006, 0.006, 3);
    const ballotSlip = createBevelledSlab(0.58, 0.72, 0.014, 0.02, 0.004, 0.004, 2);

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#18242C'),
      metalness: 0.78,
      roughness: 0.3,
      clearcoat: 0.4,
    });
    const accentTrim = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#54D38A'),
      metalness: 0.6,
      roughness: 0.25,
      clearcoat: 0.7,
    });
    const slotMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#05060D'),
      roughness: 0.9,
    });
    const paperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F3F2FF'),
      roughness: 0.72,
      metalness: 0.05,
    });

    return { body, lid, slotRecess, frontWindow, ballotSlip, bodyMat, accentTrim, slotMat, paperMat };
  }, []);

  useEffect(() => {
    return () => {
      assets.body.dispose();
      assets.lid.dispose();
      assets.slotRecess.dispose();
      assets.frontWindow.dispose();
      assets.ballotSlip.dispose();
      assets.bodyMat.dispose();
      assets.accentTrim.dispose();
      assets.slotMat.dispose();
      assets.paperMat.dispose();
    };
  }, [assets]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = -0.35 + Math.sin(t * 0.45) * 0.14;
      groupRef.current.rotation.x = 0.12;
    }
    if (ballotPaperRef.current) {
      const cycle = (t * 0.42) % 1;
      const drop = cycle < 0.7 ? cycle / 0.7 : 1;
      const eased = drop * drop * (3 - 2 * drop);
      ballotPaperRef.current.position.y = THREE.MathUtils.lerp(1.12, 0.48, eased);
      ballotPaperRef.current.rotation.z = Math.sin(t * 1.4) * 0.03 * (1 - eased);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, -0.06, 0]} geometry={assets.body} material={assets.bodyMat} />
      <mesh position={[0, 0.56, 0]} geometry={assets.lid} material={assets.bodyMat} />
      <mesh position={[0, 0.64, 0]} geometry={assets.slotRecess} material={assets.slotMat} />
      <mesh position={[0, -0.04, 0.53]} geometry={assets.frontWindow} material={assets.accentTrim} />
      <mesh
        ref={ballotPaperRef}
        position={[0, 0.92, 0]}
        geometry={assets.ballotSlip}
        material={assets.paperMat}
      />
    </group>
  );
}
