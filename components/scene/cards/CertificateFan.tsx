'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { certificates } from '@/lib/content';
import { usePortfolioStore } from '@/lib/store';
import { createBevelledSlab } from '@/lib/webgl';
import { soundEngine } from '@/lib/sound';

function createCertificateCardTexture(
  issuer: string,
  title: string,
  date: string,
  index: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep anodised slate-indigo plate that contrasts crisply against porcelain room
    const grad = ctx.createLinearGradient(0, 0, 512, 320);
    grad.addColorStop(0, '#101438');
    grad.addColorStop(1, '#1A2056');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);

    // Subtle hairline anodised frame
    ctx.strokeStyle = 'rgba(243, 242, 255, 0.18)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 476, 284);

    // Subtle marigold key bar at bottom left
    ctx.fillStyle = '#FFB627';
    ctx.fillRect(36, 252, 68, 4);

    // Date top right
    ctx.fillStyle = '#B9BCE3';
    ctx.font = '500 18px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(date, 472, 56);

    // Issuer top left
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFB627';
    ctx.font = '600 19px sans-serif';
    ctx.fillText(issuer, 36, 56);

    // Certificate title (wrapped cleanly to 2 lines if long)
    ctx.fillStyle = '#F3F2FF';
    ctx.font = '700 30px sans-serif';
    const words = title.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const w of words) {
      const next = current ? `${current} ${w}` : w;
      if (ctx.measureText(next).width > 430 && current) {
        lines.push(current);
        current = w;
      } else {
        current = next;
      }
    }
    if (current) lines.push(current);

    lines.slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, 36, 134 + i * 40);
    });

    // Bottom right verified monogram
    ctx.fillStyle = 'rgba(243, 242, 255, 0.55)';
    ctx.font = '600 16px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`EH / ${String(index + 1).padStart(2, '0')}`, 472, 260);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function CertificateFan() {
  const rootRef = useRef<THREE.Group>(null);
  const cardRefs = useRef<(THREE.Group | null)[]>([]);

  const assets = useMemo(() => {
    const slab = createBevelledSlab(1.48, 0.94, 0.032, 0.055, 0.01, 0.008, 3);
    const facePlane = new THREE.PlaneGeometry(1.4, 0.86);

    const frameMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#8E94A8'),
      metalness: 0.94,
      roughness: 0.25,
      clearcoat: 0.45,
    });

    const textures = certificates.map((c, idx) =>
      createCertificateCardTexture(c.issuer, c.title, c.date, idx),
    );
    const faceMaterials = textures.map(
      (map) =>
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#ffffff'),
          map,
          roughness: 0.32,
          metalness: 0.15,
          clearcoat: 0.55,
        }),
    );

    return { slab, facePlane, frameMat, textures, faceMaterials };
  }, []);

  useEffect(() => {
    return () => {
      assets.slab.dispose();
      assets.facePlane.dispose();
      assets.frameMat.dispose();
      assets.textures.forEach((t) => t.dispose());
      assets.faceMaterials.forEach((m) => m.dispose());
    };
  }, [assets]);

  useFrame((_, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const state = usePortfolioStore.getState();
    const active = state.room === 'certificates';
    root.visible = active;
    if (!active) return;

    const dt = Math.min(delta, 0.25);
    const fanOpen = Math.min(1, 0.65 + state.local * 0.9);
    const total = certificates.length;
    const focused = state.activeCertIndex;

    root.position.x = THREE.MathUtils.damp(root.position.x, 1.08, 6.5, dt);
    root.rotation.y = THREE.MathUtils.damp(
      root.rotation.y,
      -0.22 + state.pointerX * 0.18,
      4.5,
      dt,
    );
    root.rotation.x = THREE.MathUtils.damp(
      root.rotation.x,
      0.06 + state.pointerY * 0.1,
      4.5,
      dt,
    );

    for (let i = 0; i < total; i++) {
      const card = cardRefs.current[i];
      if (!card) continue;
      const norm = (i / (total - 1)) * 2 - 1; // -1..1
      const isFocused = i === focused;

      const spreadAngle = norm * 0.62 * fanOpen;
      const targetX = Math.sin(spreadAngle) * 1.45;
      const targetY =
        Math.cos(spreadAngle) * 0.52 - 0.35 + (isFocused ? 0.36 : 0);
      const targetZ =
        -Math.abs(norm) * 0.45 - i * 0.02 + (isFocused ? 0.62 : 0);

      const targetRotZ = -spreadAngle * 0.55;
      const targetRotY = isFocused ? 0.16 : -spreadAngle * 0.25;
      const targetScale = active ? (isFocused ? 1.08 : 0.92) : 0.001;

      card.position.x = THREE.MathUtils.damp(card.position.x, targetX, 6, dt);
      card.position.y = THREE.MathUtils.damp(card.position.y, targetY, 6, dt);
      card.position.z = THREE.MathUtils.damp(card.position.z, targetZ, 6, dt);
      card.rotation.z = THREE.MathUtils.damp(card.rotation.z, targetRotZ, 6, dt);
      card.rotation.y = THREE.MathUtils.damp(card.rotation.y, targetRotY, 6, dt);
      const s = THREE.MathUtils.damp(card.scale.x, targetScale, 6, dt);
      card.scale.setScalar(s);
    }
  });

  return (
    <group ref={rootRef} position={[1.12, 0.72, 0]}>
      {certificates.map((cert, idx) => (
        <group
          key={`${cert.issuer}-${cert.title}`}
          ref={(el) => {
            cardRefs.current[idx] = el;
          }}
          onClick={(e) => {
            e.stopPropagation();
            soundEngine.playChime();
            usePortfolioStore.getState().setActiveCertIndex(idx);
          }}
        >
          <mesh geometry={assets.slab} material={assets.frameMat} />
          <mesh
            position={[0, 0, 0.019]}
            geometry={assets.facePlane}
            material={assets.faceMaterials[idx]}
          />
        </group>
      ))}
    </group>
  );
}
