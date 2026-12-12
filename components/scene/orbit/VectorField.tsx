'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

const _dummy = new THREE.Object3D();
const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

export function VectorField() {
  const arrowsRef = useRef<THREE.InstancedMesh>(null);
  const frameRef = useRef<THREE.Group>(null);

  const points = useMemo(() => {
    const arr: THREE.Vector3[] = [];
    const span = [-0.68, -0.22, 0.22, 0.68];
    for (const x of span) {
      for (const y of [-0.46, 0, 0.46]) {
        for (const z of [-0.46, 0, 0.46]) {
          arr.push(new THREE.Vector3(x, y, z));
        }
      }
    }
    return arr;
  }, []);

  const assets = useMemo(() => {
    const cone = new THREE.ConeGeometry(0.052, 0.22, 16);
    const frameRing = new THREE.TorusGeometry(1.12, 0.016, 14, 64);
    const core = new THREE.OctahedronGeometry(0.24, 1);

    const arrowMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#38BDF8'),
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 0.6,
    });
    const frameMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#A9ADB8'),
      metalness: 0.96,
      roughness: 0.26,
    });
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F3F2FF'),
      emissive: new THREE.Color('#0EA5E9'),
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.3,
      clearcoat: 1,
    });

    return { cone, frameRing, core, arrowMat, frameMat, coreMat };
  }, []);

  useEffect(() => {
    return () => {
      assets.cone.dispose();
      assets.frameRing.dispose();
      assets.core.dispose();
      assets.arrowMat.dispose();
      assets.frameMat.dispose();
      assets.coreMat.dispose();
    };
  }, [assets]);

  useFrame(({ clock }) => {
    const inst = arrowsRef.current;
    if (!inst) return;
    const t = clock.getElapsedTime();

    if (frameRef.current) {
      frameRef.current.rotation.y = t * 0.2;
      frameRef.current.rotation.x = Math.sin(t * 0.35) * 0.15;
    }

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      // Smooth 3D curl-like vector flow
      _dir
        .set(
          Math.sin(p.y * 2.1 + t * 0.9),
          Math.cos(p.x * 2.1 - t * 0.8),
          Math.sin(p.z * 2.1 + t * 0.7),
        )
        .normalize();

      _dummy.position.copy(p);
      _dummy.quaternion.setFromUnitVectors(_up, _dir);
      const pulse = 0.82 + 0.22 * Math.sin(t * 1.4 + i * 0.35);
      _dummy.scale.set(pulse, pulse, pulse);
      _dummy.updateMatrix();
      inst.setMatrixAt(i, _dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={frameRef}>
      <instancedMesh
        ref={arrowsRef}
        args={[assets.cone, assets.arrowMat, points.length]}
        frustumCulled={false}
      />
      <mesh geometry={assets.core} material={assets.coreMat} />
      <mesh geometry={assets.frameRing} material={assets.frameMat} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={assets.frameRing} material={assets.frameMat} rotation={[0, Math.PI / 4, 0]} />
    </group>
  );
}
