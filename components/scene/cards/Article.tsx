'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { person, writing } from '@/lib/content';
import { usePortfolioStore } from '@/lib/store';
import { createBevelledSlab } from '@/lib/webgl';

function createArticleFolioTexture(): THREE.CanvasTexture {
  const article = writing[0];
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 840;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F8F7FC';
    ctx.fillRect(0, 0, 640, 840);

    // Subtle editorial header rule
    ctx.fillStyle = '#0C0E2B';
    ctx.fillRect(48, 56, 544, 3);

    ctx.fillStyle = '#474A6B';
    ctx.font = '600 18px sans-serif';
    ctx.fillText('Medium  /  TryHackMe', 48, 94);
    ctx.textAlign = 'right';
    ctx.fillText(`${article.date}  /  ${article.read}`, 592, 94);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0C0E2B';
    ctx.font = '800 44px sans-serif';
    ctx.fillText('SQL Injection Lab', 48, 180);
    ctx.fillText('walkthrough', 48, 232);
    ctx.fillStyle = '#2B3FE8';
    ctx.fillText('(TryHackMe)', 48, 284);

    ctx.fillStyle = '#474A6B';
    ctx.font = '500 20px sans-serif';
    ctx.fillText(`By ${person.displayName}`, 48, 336);

    // Clean code excerpt block representing SQLi walkthrough
    ctx.fillStyle = '#0C0E2B';
    ctx.fillRect(48, 380, 544, 152);
    ctx.fillStyle = '#7EF2E0';
    ctx.font = '500 19px "JetBrains Mono", monospace';
    ctx.fillText("SELECT * FROM users WHERE", 72, 428);
    ctx.fillText("  username = 'admin' -- '", 72, 464);
    ctx.fillStyle = '#FFB627';
    ctx.fillText("UNION SELECT 1,2,database()--", 72, 502);

    // Abstracted clean editorial body rules
    ctx.fillStyle = 'rgba(12, 14, 43, 0.14)';
    const widths = [520, 490, 540, 460, 510, 380, 520, 470];
    widths.forEach((w, idx) => {
      ctx.fillRect(48, 578 + idx * 24, w, 8);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function Article() {
  const groupRef = useRef<THREE.Group>(null);

  const assets = useMemo(() => {
    const folio = createBevelledSlab(1.56, 2.04, 0.042, 0.04, 0.012, 0.01, 4);
    const backing = createBevelledSlab(1.52, 2.0, 0.025, 0.035, 0.008, 0.008, 3);
    const facePlane = new THREE.PlaneGeometry(1.48, 1.96);
    const texture = createArticleFolioTexture();

    const frameMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#D4D6E6'),
      metalness: 0.45,
      roughness: 0.32,
      clearcoat: 0.5,
    });
    const backMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#161838'),
      metalness: 0.72,
      roughness: 0.35,
    });
    const faceMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      map: texture,
      roughness: 0.45,
      metalness: 0.05,
      clearcoat: 0.25,
    });

    return { folio, backing, facePlane, texture, frameMat, backMat, faceMat };
  }, []);

  useEffect(() => {
    return () => {
      assets.folio.dispose();
      assets.backing.dispose();
      assets.facePlane.dispose();
      assets.texture.dispose();
      assets.frameMat.dispose();
      assets.backMat.dispose();
      assets.faceMat.dispose();
    };
  }, [assets]);

  useFrame(({ clock }, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const state = usePortfolioStore.getState();
    const active = state.room === 'writing';
    g.visible = active;
    if (!active) return;

    const dt = Math.min(delta, 0.25);
    const t = clock.getElapsedTime();

    g.position.x = THREE.MathUtils.damp(g.position.x, 1.05, 6.5, dt);
    g.position.y = THREE.MathUtils.damp(
      g.position.y,
      1.02 + Math.sin(t * 0.9) * 0.045,
      6.5,
      dt,
    );
    g.rotation.y = THREE.MathUtils.damp(
      g.rotation.y,
      -0.22 + state.pointerX * 0.22,
      5,
      dt,
    );
    g.rotation.x = THREE.MathUtils.damp(
      g.rotation.x,
      0.04 + state.pointerY * 0.12,
      5,
      dt,
    );
    const s = THREE.MathUtils.damp(g.scale.x, 1, 6.5, dt);
    g.scale.setScalar(s);
  });

  return (
    <group ref={groupRef} position={[1.05, 1.02, 0]}>
      <mesh geometry={assets.folio} material={assets.frameMat} />
      <mesh position={[0.08, -0.06, -0.07]} geometry={assets.backing} material={assets.backMat} />
      <mesh position={[0, 0, 0.023]} geometry={assets.facePlane} material={assets.faceMat} />
    </group>
  );
}
