'use client';

import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { usePortfolioStore } from '@/lib/store';
import { Aster } from './Aster';
import { Book } from './Book';
import { VectorField } from './VectorField';
import { Globe } from './Globe';
import { Ballot } from './Ballot';
import { TicketPrinter } from './TicketPrinter';
import { Lock } from './Lock';

const PROJECT_SCULPTURES = [
  Aster,
  Book,
  VectorField,
  Globe,
  Ballot,
  TicketPrinter,
  Lock,
] as const;

export function Orbit() {
  const rootRef = useRef<THREE.Group>(null);
  const slotRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame(({ clock }, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const state = usePortfolioStore.getState();
    const isActiveRoom = state.room === 'work';
    root.visible = isActiveRoom;
    if (!isActiveRoom) return;

    const dt = Math.min(delta, 0.25);
    const t = clock.getElapsedTime();
    const activeFloat = state.activeProjectIndex;
    const lambda = 6.5;

    for (let i = 0; i < PROJECT_SCULPTURES.length; i++) {
      const slot = slotRefs.current[i];
      if (!slot) continue;

      const diff = i - activeFloat;
      const angle = diff * 1.15;
      const absDiff = Math.abs(diff);

      // Focused sculpture stands prominently center-right; neighbors recede cleanly in orbital depth
      const targetX = 0.96 + Math.sin(angle) * 2.75;
      const targetZ = 0.55 - (1 - Math.cos(angle)) * 2.9;
      const targetY =
        0.96 +
        Math.sin(t * 0.8 + i * 1.1) * 0.055 -
        absDiff * 0.14;
      const targetScale = Math.max(0.001, 1.06 - absDiff * 0.46);

      slot.visible = absDiff < 1.65 && targetScale > 0.05;

      slot.position.x = THREE.MathUtils.damp(slot.position.x, targetX, lambda, dt);
      slot.position.y = THREE.MathUtils.damp(slot.position.y, targetY, lambda, dt);
      slot.position.z = THREE.MathUtils.damp(slot.position.z, targetZ, lambda, dt);

      const s = THREE.MathUtils.damp(slot.scale.x, targetScale, lambda, dt);
      slot.scale.setScalar(s);

      // Gentle cursor responsiveness on focused sculpture
      const focusWeight = Math.max(0, 1 - absDiff);
      slot.rotation.y = THREE.MathUtils.damp(
        slot.rotation.y,
        state.pointerX * 0.24 * focusWeight,
        4.5,
        dt,
      );
      slot.rotation.x = THREE.MathUtils.damp(
        slot.rotation.x,
        state.pointerY * 0.14 * focusWeight,
        4.5,
        dt,
      );
    }
  });

  return (
    <group ref={rootRef}>
      {PROJECT_SCULPTURES.map((Sculpture, idx) => (
        <group
          key={idx}
          ref={(el) => {
            slotRefs.current[idx] = el;
          }}
        >
          <Sculpture />
        </group>
      ))}
    </group>
  );
}
