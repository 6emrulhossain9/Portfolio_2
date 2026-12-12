'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

export function Globe() {
  const groupRef = useRef<THREE.Group>(null);

  const assets = useMemo(() => {
    const core = new THREE.SphereGeometry(0.76, 36, 28);
    const meridian = new THREE.TorusGeometry(0.82, 0.012, 12, 64);
    const node = new THREE.SphereGeometry(0.055, 16, 16);

    const nodes = [
      new THREE.Vector3(0.54, 0.44, 0.44),
      new THREE.Vector3(-0.62, 0.32, 0.38),
      new THREE.Vector3(0.18, -0.52, 0.62),
      new THREE.Vector3(-0.34, 0.56, -0.48),
      new THREE.Vector3(0.68, -0.18, -0.42),
    ];

    const arcs: THREE.TubeGeometry[] = [];
    const pairs: [number, number][] = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 4],
      [0, 4],
    ];
    for (const [a, b] of pairs) {
      const start = nodes[a];
      const end = nodes[b];
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(1.16);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      arcs.push(new THREE.TubeGeometry(curve, 28, 0.011, 8, false));
    }

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#142129'),
      metalness: 0.45,
      roughness: 0.34,
      clearcoat: 0.75,
    });
    const metalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#8FBF9F'),
      metalness: 0.85,
      roughness: 0.28,
    });
    const arcMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#A7E3BC'),
      emissive: new THREE.Color('#5E9D75'),
      emissiveIntensity: 0.65,
      roughness: 0.2,
    });
    const nodeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFB627'),
      metalness: 0.8,
      roughness: 0.25,
    });

    return { core, meridian, node, nodes, arcs, coreMat, metalMat, arcMat, nodeMat };
  }, []);

  useEffect(() => {
    return () => {
      assets.core.dispose();
      assets.meridian.dispose();
      assets.node.dispose();
      assets.arcs.forEach((g) => g.dispose());
      assets.coreMat.dispose();
      assets.metalMat.dispose();
      assets.arcMat.dispose();
      assets.nodeMat.dispose();
    };
  }, [assets]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.26;
    groupRef.current.rotation.x = 0.24 + Math.sin(t * 0.4) * 0.05;
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={assets.core} material={assets.coreMat} />
      <mesh geometry={assets.meridian} material={assets.metalMat} />
      <mesh geometry={assets.meridian} material={assets.metalMat} rotation={[0, Math.PI / 3, 0]} />
      <mesh geometry={assets.meridian} material={assets.metalMat} rotation={[0, (2 * Math.PI) / 3, 0]} />
      <mesh geometry={assets.meridian} material={assets.metalMat} rotation={[Math.PI / 2, 0, 0]} />
      {assets.nodes.map((pos, idx) => (
        <mesh key={idx} position={pos} geometry={assets.node} material={assets.nodeMat} />
      ))}
      {assets.arcs.map((g, idx) => (
        <mesh key={`arc-${idx}`} geometry={g} material={assets.arcMat} />
      ))}
    </group>
  );
}
