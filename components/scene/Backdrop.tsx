'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { computeRoomVisuals } from '@/lib/rooms';
import { usePortfolioStore } from '@/lib/store';

const _targetInner = new THREE.Color();
const _targetOuter = new THREE.Color();

export function Backdrop() {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => new THREE.SphereGeometry(40, 32, 24), []);

  const uniforms = useMemo(
    () => ({
      uInner: { value: new THREE.Color('#0E1450') },
      uOuter: { value: new THREE.Color('#060823') },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    [],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    const mat = matRef.current;
    if (!mat) return;
    const state = usePortfolioStore.getState();
    const dt = Math.min(delta, 0.25);
    const visuals = computeRoomVisuals(
      state.room,
      state.local,
      state.activeProjectIndex,
    );

    _targetInner.set(visuals.bgInner);
    _targetOuter.set(visuals.bgOuter);

    const k = 1 - Math.exp(-6.5 * dt);
    mat.uniforms.uInner.value.lerp(_targetInner, k);
    mat.uniforms.uOuter.value.lerp(_targetOuter, k);
    mat.uniforms.uPointer.value.x = THREE.MathUtils.damp(
      mat.uniforms.uPointer.value.x,
      state.pointerX * 0.12,
      4,
      dt,
    );
    mat.uniforms.uPointer.value.y = THREE.MathUtils.damp(
      mat.uniforms.uPointer.value.y,
      state.pointerY * 0.12,
      4,
      dt,
    );
  });

  return (
    <mesh geometry={geometry} frustumCulled={false} renderOrder={-10}>
      <shaderMaterial
        ref={matRef}
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vWorldDir;
          void main() {
            vWorldDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform vec3 uInner;
          uniform vec3 uOuter;
          uniform vec2 uPointer;
          varying vec3 vWorldDir;
          void main() {
            vec2 center = vec2(0.18 + uPointer.x, 0.06 + uPointer.y);
            float dist = length(vWorldDir.xy - center);
            float radial = smoothstep(0.0, 1.18, dist);
            vec3 col = mix(uInner, uOuter, radial);
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}
