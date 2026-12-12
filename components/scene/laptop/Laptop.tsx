'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createBevelledSlab } from '@/lib/webgl';
import { usePortfolioStore } from '@/lib/store';
import { getLaptopMaterials } from './materials';
import { Keyboard } from './Keyboard';
import { Lid } from './Lid';
import { Internals } from './Internals';

export function Laptop() {
  const materials = useMemo(() => getLaptopMaterials(), []);
  const rootRef = useRef<THREE.Group>(null);
  const lidPivotRef = useRef<THREE.Group>(null);
  const topDeckRef = useRef<THREE.Group>(null);
  const internalsRef = useRef<THREE.Group>(null);
  const bottomShellRef = useRef<THREE.Group>(null);

  const geometries = useMemo(() => {
    const baseChassis = createBevelledSlab(2.74, 1.82, 0.074, 0.11, 0.016, 0.014, 4);
    baseChassis.rotateX(Math.PI / 2);

    const topDeck = createBevelledSlab(2.7, 1.78, 0.022, 0.1, 0.008, 0.006, 3);
    topDeck.rotateX(Math.PI / 2);

    const trackpad = createBevelledSlab(0.92, 0.56, 0.008, 0.04, 0.004, 0.003, 3);
    trackpad.rotateX(Math.PI / 2);

    const hinge = new THREE.CylinderGeometry(0.038, 0.038, 2.02, 24);
    hinge.rotateZ(Math.PI / 2);

    const foot = new THREE.CylinderGeometry(0.068, 0.072, 0.016, 20);

    const port = createBevelledSlab(0.09, 0.024, 0.02, 0.008, 0.003, 0.003, 2);

    return { baseChassis, topDeck, trackpad, hinge, foot, port };
  }, []);

  useEffect(() => {
    return () => {
      geometries.baseChassis.dispose();
      geometries.topDeck.dispose();
      geometries.trackpad.dispose();
      geometries.hinge.dispose();
      geometries.foot.dispose();
      geometries.port.dispose();
    };
  }, [geometries]);

  useFrame(({ clock }, delta) => {
    const root = rootRef.current;
    const lidPivot = lidPivotRef.current;
    const topDeck = topDeckRef.current;
    const internals = internalsRef.current;
    const bottomShell = bottomShellRef.current;
    if (!root || !lidPivot || !topDeck || !internals || !bottomShell) return;

    const state = usePortfolioStore.getState();
    const dt = Math.min(delta, 0.25);
    const t = clock.getElapsedTime();

    const laptopRoom =
      state.room === 'hero' ||
      state.room === 'about' ||
      state.room === 'lab' ||
      state.room === 'contact';

    // Determine room-specific target pose
    let targetX = 0.96;
    let targetY = 0.36 + Math.sin(t * 0.9) * 0.04;
    let targetZ = 0;
    let targetRotY = -0.32 + state.pointerX * 0.14;
    let targetRotX = 0.08 + state.pointerY * 0.07;
    let targetRotZ = -state.pointerX * 0.03;
    let targetScale = 1;
    let lidAngle = -0.24;
    let explode = 0;

    if (state.room === 'hero') {
      const settle = Math.min(1, state.introProgress);
      targetScale = 0.9 + 0.1 * settle;
      targetX = 0.98 - state.local * 0.26;
      targetY = 0.36 + Math.sin(t * 0.85) * 0.035 + state.local * 0.08;
      targetRotY = -0.3 + state.local * 0.2 + state.pointerX * 0.16;
      lidAngle = -0.22;
      explode = 0;
    } else if (state.room === 'about') {
      // Exploded mechanical teardown into 4 distinct strata
      targetX = 0.82;
      targetY = 0.44;
      targetZ = 0.12;
      targetRotY = -0.48 + state.local * 0.32 + state.pointerX * 0.12;
      targetRotX = 0.06 + state.pointerY * 0.06;
      targetScale = 0.96;
      lidAngle = -0.22;
      explode =
        state.local < 0.14
          ? state.local / 0.14
          : state.local > 0.86
            ? (1 - state.local) / 0.14
            : 1;
    } else if (state.room === 'lab') {
      // Centered cleanly on right studio half for live XOR Workbench readability
      targetX = 1.06;
      targetY = 0.54 + Math.sin(t * 0.7) * 0.025;
      targetZ = 0.32;
      targetRotY = -0.24 + state.pointerX * 0.08;
      targetRotX = 0.05 + state.pointerY * 0.04;
      targetScale = 0.94;
      lidAngle = -0.14;
      explode = 0;
    } else if (state.room === 'contact') {
      // Closing lid goodbye revealing glowing EH monogram
      const closeFactor = Math.min(1, Math.max(0, (state.local - 0.08) / 0.58));
      targetX = 0.98;
      targetY = 0.34 + closeFactor * 0.18;
      targetZ = 0.16;
      targetRotY = -0.3 + closeFactor * 0.44 + state.pointerX * 0.12;
      targetRotX = 0.18 + closeFactor * 0.22;
      lidAngle = -0.22 + closeFactor * (Math.PI / 2 + 0.22);
      explode = 0;
    } else {
      targetScale = 0.001;
      targetY = -3.0;
    }

    if (!laptopRoom && root.scale.x < 0.18) {
      root.visible = false;
      return;
    }
    root.visible = true;

    const lambda = laptopRoom ? 6.5 : 12;
    root.position.x = THREE.MathUtils.damp(root.position.x, targetX, lambda, dt);
    root.position.y = THREE.MathUtils.damp(root.position.y, targetY, lambda, dt);
    root.position.z = THREE.MathUtils.damp(root.position.z, targetZ, lambda, dt);
    root.rotation.x = THREE.MathUtils.damp(root.rotation.x, targetRotX, lambda, dt);
    root.rotation.y = THREE.MathUtils.damp(root.rotation.y, targetRotY, lambda, dt);
    root.rotation.z = THREE.MathUtils.damp(root.rotation.z, targetRotZ, lambda, dt);
    const s = THREE.MathUtils.damp(root.scale.x, targetScale, lambda, dt);
    root.scale.setScalar(s);

    lidPivot.rotation.x = THREE.MathUtils.damp(lidPivot.rotation.x, lidAngle, 6.5, dt);

    // Exploded view layer separation along Y
    const lidOffsetY = 0.04 + explode * 0.92;
    const deckOffsetY = 0.042 + explode * 0.46;
    const internalsOffsetY = 0.008 + explode * 0.04;
    const baseOffsetY = 0 - explode * 0.44;

    lidPivot.position.y = THREE.MathUtils.damp(lidPivot.position.y, lidOffsetY, 6.5, dt);
    topDeck.position.y = THREE.MathUtils.damp(topDeck.position.y, deckOffsetY, 6.5, dt);
    internals.position.y = THREE.MathUtils.damp(internals.position.y, internalsOffsetY, 6.5, dt);
    bottomShell.position.y = THREE.MathUtils.damp(bottomShell.position.y, baseOffsetY, 6.5, dt);
  });

  return (
    <group ref={rootRef} position={[0.92, 0.25, 0]} rotation={[0.08, -0.32, 0]}>
      {/* Layer 1: Articulated Lid & Live Terminal */}
      <group ref={lidPivotRef} position={[0, 0.04, -0.86]} rotation={[-0.22, 0, 0]}>
        <Lid />
      </group>

      {/* Layer 2: Upper Keyboard Deck & Trackpad */}
      <group ref={topDeckRef} position={[0, 0.042, 0]}>
        <mesh geometry={geometries.topDeck} material={materials.aluminium} />
        <Keyboard />
        <mesh
          position={[0, 0.015, 0.56]}
          geometry={geometries.trackpad}
          material={materials.aluminiumDark}
        />
      </group>

      {/* Layer 3: Precision Internal PCB, Silicon & Thermal Assembly */}
      <group ref={internalsRef} position={[0, 0.008, 0]}>
        <Internals />
      </group>

      {/* Layer 4: Lower CNC Aluminium Unibody Chassis & Hinge */}
      <group ref={bottomShellRef} position={[0, 0, 0]}>
        <mesh geometry={geometries.baseChassis} material={materials.aluminium} />
        {/* Hinge barrel */}
        <mesh
          position={[0, 0.03, -0.88]}
          geometry={geometries.hinge}
          material={materials.aluminiumDark}
        />
        {/* Side USB-C ports */}
        <mesh
          position={[-1.37, 0.002, -0.45]}
          rotation={[0, Math.PI / 2, 0]}
          geometry={geometries.port}
          material={materials.bezel}
        />
        <mesh
          position={[-1.37, 0.002, -0.28]}
          rotation={[0, Math.PI / 2, 0]}
          geometry={geometries.port}
          material={materials.bezel}
        />
        <mesh
          position={[1.37, 0.002, -0.45]}
          rotation={[0, Math.PI / 2, 0]}
          geometry={geometries.port}
          material={materials.bezel}
        />
        {/* 4 sculpted rubber feet */}
        <mesh position={[-1.08, -0.042, -0.68]} geometry={geometries.foot} material={materials.rubber} />
        <mesh position={[1.08, -0.042, -0.68]} geometry={geometries.foot} material={materials.rubber} />
        <mesh position={[-1.08, -0.042, 0.68]} geometry={geometries.foot} material={materials.rubber} />
        <mesh position={[1.08, -0.042, 0.68]} geometry={geometries.foot} material={materials.rubber} />
      </group>
    </group>
  );
}
