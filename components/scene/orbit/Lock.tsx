'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createBevelledSlab } from '@/lib/webgl';

export function Lock() {
  const groupRef = useRef<THREE.Group>(null);
  const dialRefs = useRef<(THREE.Mesh | null)[]>([]);

  const assets = useMemo(() => {
    const body = createBevelledSlab(1.16, 1.06, 0.38, 0.16, 0.032, 0.032, 4);

    // U-shaped brushed steel shackle via CatmullRomCurve3 + TubeGeometry
    const shackleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.46, 0),
      new THREE.Vector3(-0.34, 0.94, 0),
      new THREE.Vector3(-0.22, 1.18, 0),
      new THREE.Vector3(0, 1.26, 0),
      new THREE.Vector3(0.22, 1.18, 0),
      new THREE.Vector3(0.34, 0.94, 0),
      new THREE.Vector3(0.34, 0.46, 0),
    ]);
    const shackle = new THREE.TubeGeometry(shackleCurve, 48, 0.082, 20, false);

    // Knurled combination dial rings via LatheGeometry
    const dialPoints = [
      new THREE.Vector2(0.18, -0.055),
      new THREE.Vector2(0.25, -0.055),
      new THREE.Vector2(0.27, -0.03),
      new THREE.Vector2(0.27, 0.03),
      new THREE.Vector2(0.25, 0.055),
      new THREE.Vector2(0.18, 0.055),
    ];
    const dial = new THREE.LatheGeometry(dialPoints, 24);
    const corePin = new THREE.CylinderGeometry(0.16, 0.16, 0.72, 24);

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#131926'),
      metalness: 0.85,
      roughness: 0.28,
      clearcoat: 0.65,
    });
    const steelMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#B4BAC6'),
      metalness: 1,
      roughness: 0.2,
      clearcoat: 0.4,
    });
    const dialMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#273344'),
      metalness: 0.9,
      roughness: 0.34,
    });
    const aquaMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.65, 1.55, 1.44),
      toneMapped: false,
    });

    return { body, shackle, dial, corePin, bodyMat, steelMat, dialMat, aquaMat };
  }, []);

  useEffect(() => {
    return () => {
      assets.body.dispose();
      assets.shackle.dispose();
      assets.dial.dispose();
      assets.corePin.dispose();
      assets.bodyMat.dispose();
      assets.steelMat.dispose();
      assets.dialMat.dispose();
      assets.aquaMat.dispose();
    };
  }, [assets]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = -0.3 + Math.sin(t * 0.5) * 0.18;
      groupRef.current.rotation.x = 0.08;
    }
    dialRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.rotation.y = t * (0.45 + idx * 0.2) * (idx % 2 === 0 ? 1 : -1);
    });
  });

  const dialYs = [-0.26, -0.09, 0.09, 0.26];

  return (
    <group ref={groupRef} position={[0, -0.18, 0]}>
      <mesh geometry={assets.body} material={assets.bodyMat} />
      <mesh geometry={assets.shackle} material={assets.steelMat} />
      <mesh position={[0, 0, 0.14]} geometry={assets.corePin} material={assets.aquaMat} />
      {dialYs.map((y, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            dialRefs.current[idx] = el;
          }}
          position={[0, y, 0.14]}
          geometry={assets.dial}
          material={assets.dialMat}
        />
      ))}
    </group>
  );
}
