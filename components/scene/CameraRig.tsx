'use client';

import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { computeRoomVisuals } from '@/lib/rooms';
import { usePortfolioStore } from '@/lib/store';
import { detectQuality } from '@/lib/quality';

export function CameraRig() {
  const { camera } = useThree();
  const currentTarget = useRef(new THREE.Vector3(0, 0.9, 0));
  const desiredPos = useRef(new THREE.Vector3(0, 1.6, 7.2));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.9, 0));

  useFrame((_, delta) => {
    const state = usePortfolioStore.getState();
    const quality = detectQuality();
    const dt = Math.min(delta, 0.25);

    const visuals = computeRoomVisuals(
      state.room,
      state.local,
      state.activeProjectIndex,
    );

    const mobileZOffset = quality.isMobile ? 1.55 : 0;
    const parallaxScale = quality.reducedMotion ? 0 : quality.isMobile ? 0.06 : 0.24;

    desiredPos.current.set(
      visuals.camera[0] + state.pointerX * parallaxScale,
      visuals.camera[1] + state.pointerY * (parallaxScale * 0.55),
      visuals.camera[2] + mobileZOffset,
    );

    desiredTarget.current.set(
      visuals.target[0] + state.pointerX * (parallaxScale * 0.22),
      visuals.target[1] + state.pointerY * (parallaxScale * 0.16),
      visuals.target[2],
    );

    const lambda = 5;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.current.x, lambda, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.current.y, lambda, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.current.z, lambda, dt);

    currentTarget.current.x = THREE.MathUtils.damp(
      currentTarget.current.x,
      desiredTarget.current.x,
      lambda,
      dt,
    );
    currentTarget.current.y = THREE.MathUtils.damp(
      currentTarget.current.y,
      desiredTarget.current.y,
      lambda,
      dt,
    );
    currentTarget.current.z = THREE.MathUtils.damp(
      currentTarget.current.z,
      desiredTarget.current.z,
      lambda,
      dt,
    );

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = quality.isMobile ? visuals.fov + 5 : visuals.fov;
      const nextFov = THREE.MathUtils.damp(camera.fov, targetFov, lambda, dt);
      if (Math.abs(nextFov - camera.fov) > 0.005) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    camera.lookAt(currentTarget.current);
  });

  return null;
}
