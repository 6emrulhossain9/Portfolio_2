'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

export function Aster() {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const satellitesRef = useRef<THREE.Group>(null);

  const assets = useMemo(() => {
    const coreGeom = new THREE.SphereGeometry(0.32, 32, 32);
    const ring1 = new THREE.TorusGeometry(0.68, 0.022, 16, 72);
    const ring2 = new THREE.TorusGeometry(0.92, 0.018, 16, 72);
    const ring3 = new THREE.TorusGeometry(1.16, 0.014, 16, 72);
    const nodeGeom = new THREE.SphereGeometry(0.085, 24, 24);
    const smallNode = new THREE.SphereGeometry(0.055, 20, 20);

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#A48CFF'),
      emissive: new THREE.Color('#6D4AFF'),
      emissiveIntensity: 0.75,
      roughness: 0.16,
      metalness: 0.2,
      clearcoat: 1,
    });
    const metalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#B5B9C9'),
      metalness: 0.96,
      roughness: 0.22,
      clearcoat: 0.5,
    });
    const nodeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F3F2FF'),
      metalness: 0.35,
      roughness: 0.25,
      clearcoat: 0.8,
    });
    const accentMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFB627'),
      metalness: 0.85,
      roughness: 0.24,
      clearcoat: 0.5,
    });

    return {
      coreGeom,
      ring1,
      ring2,
      ring3,
      nodeGeom,
      smallNode,
      coreMat,
      metalMat,
      nodeMat,
      accentMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.coreGeom.dispose();
      assets.ring1.dispose();
      assets.ring2.dispose();
      assets.ring3.dispose();
      assets.nodeGeom.dispose();
      assets.smallNode.dispose();
      assets.coreMat.dispose();
      assets.metalMat.dispose();
      assets.nodeMat.dispose();
      assets.accentMat.dispose();
    };
  }, [assets]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = 0.6 + t * 0.22;
      ring1Ref.current.rotation.y = t * 0.18;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = -0.45 + t * 0.16;
      ring2Ref.current.rotation.z = t * 0.2;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.y = -t * 0.15;
      ring3Ref.current.rotation.z = 0.5 + t * 0.12;
    }
    if (satellitesRef.current) {
      satellitesRef.current.rotation.y = t * 0.35;
    }
  });

  return (
    <group>
      <mesh geometry={assets.coreGeom} material={assets.coreMat} />
      <mesh ref={ring1Ref} geometry={assets.ring1} material={assets.metalMat} />
      <mesh ref={ring2Ref} geometry={assets.ring2} material={assets.metalMat} />
      <mesh ref={ring3Ref} geometry={assets.ring3} material={assets.metalMat} />
      <group ref={satellitesRef}>
        <mesh position={[0.68, 0.18, 0]} geometry={assets.nodeGeom} material={assets.accentMat} />
        <mesh position={[-0.78, -0.38, 0.45]} geometry={assets.nodeGeom} material={assets.nodeMat} />
        <mesh position={[0.24, 0.52, -0.82]} geometry={assets.smallNode} material={assets.coreMat} />
        <mesh position={[-0.3, 0.72, 0.52]} geometry={assets.smallNode} material={assets.nodeMat} />
      </group>
    </group>
  );
}
