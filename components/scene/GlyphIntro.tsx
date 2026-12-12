'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { usePortfolioStore } from '@/lib/store';
import { detectQuality } from '@/lib/quality';

interface GlyphParticle {
  startPos: THREE.Vector3;
  orbitRadius: number;
  orbitSpeed: number;
  orbitPhase: number;
  orbitY: number;
  scale: number;
}

const _dummy = new THREE.Object3D();

function createGlyphAtlasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    ctx.font = '600 44px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const symbols = ['0x', '7F', '^', 'E4', 'A9', '1B', '3C', '01', 'FF'];
    for (let i = 0; i < 9; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      ctx.fillStyle = i % 3 === 0 ? '#FFB627' : '#7EF2E0';
      ctx.fillText(symbols[i], col * 85 + 42, row * 85 + 42);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function GlyphIntro() {
  const quality = useMemo(() => detectQuality(), []);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const introTimerRef = useRef(0);

  const count = quality.glyphCount;

  const { geometry, material, texture, particles } = useMemo(() => {
    const geom = new THREE.PlaneGeometry(0.18, 0.18);
    const tex = createGlyphAtlasTexture();
    // Multiplied color > 1.0 for subtle selective bloom
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      color: new THREE.Color(1.35, 1.45, 1.55),
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });

    const list: GlyphParticle[] = [];
    for (let i = 0; i < count; i++) {
      // Deterministic golden-angle distribution
      const angle = i * 2.3999632;
      const r = 1.9 + (i % 17) * 0.22;
      const y = ((i % 19) - 9) * 0.28 + 0.9;
      list.push({
        startPos: new THREE.Vector3(
          0.9 + Math.cos(angle) * r,
          y,
          Math.sin(angle) * r * 0.85,
        ),
        orbitRadius: 1.7 + (i % 11) * 0.24,
        orbitSpeed: 0.14 + (i % 7) * 0.04,
        orbitPhase: angle,
        orbitY: ((i % 13) - 6) * 0.22 + 0.88,
        scale: 0.45 + (i % 5) * 0.18,
      });
    }

    return { geometry: geom, material: mat, texture: tex, particles: list };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      texture.dispose();
    };
  }, [geometry, material, texture]);

  useFrame(({ clock }, delta) => {
    const inst = meshRef.current;
    if (!inst) return;
    const state = usePortfolioStore.getState();
    const dt = Math.min(delta, 0.05);

    if (introTimerRef.current < 1) {
      introTimerRef.current = Math.min(1, introTimerRef.current + dt * 0.72);
      state.setIntroProgress(introTimerRef.current);
    }

    const active = state.room === 'hero' || state.room === 'lab';
    inst.visible = active;
    if (!active) return;

    const t = clock.getElapsedTime();
    // Condense from wide cipher cloud into tight halo around the protagonist laptop
    const condense =
      state.room === 'lab'
        ? 0.45
        : Math.min(1, introTimerRef.current * 0.75 + state.local * 0.65);

    const opacityTarget =
      state.room === 'hero'
        ? Math.max(0.18, 0.82 - state.local * 0.55)
        : 0.34;
    material.opacity = THREE.MathUtils.damp(material.opacity, opacityTarget, 5, dt);

    const centerX = state.room === 'lab' ? 0.98 : 0.92;
    const centerY = 0.85;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const ang = p.orbitPhase + t * p.orbitSpeed;
      const rad = THREE.MathUtils.lerp(p.orbitRadius * 1.65, p.orbitRadius * 0.92, condense);
      const x = centerX + Math.cos(ang) * rad + state.pointerX * 0.25;
      const y =
        THREE.MathUtils.lerp(p.startPos.y, centerY + (p.orbitY - centerY) * 0.65, condense) +
        Math.sin(t * 0.8 + p.orbitPhase) * 0.08;
      const z = Math.sin(ang) * rad * 0.72 - 0.5;

      _dummy.position.set(x, y, z);
      _dummy.rotation.set(0, -ang * 0.25, 0);
      const s = p.scale * (1 - condense * 0.28);
      _dummy.scale.setScalar(s);
      _dummy.updateMatrix();
      inst.setMatrixAt(i, _dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, count]}
      frustumCulled={false}
    />
  );
}
