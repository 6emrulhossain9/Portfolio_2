'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createBevelledSlab } from '@/lib/webgl';

function createJournalPageTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F5EFE2';
    ctx.fillRect(0, 0, 512, 640);

    // Subtle paper rules
    ctx.strokeStyle = 'rgba(12, 14, 43, 0.1)';
    ctx.lineWidth = 1;
    for (let y = 132; y < 580; y += 34) {
      ctx.beginPath();
      ctx.moveTo(46, y);
      ctx.lineTo(466, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#0C0E2B';
    ctx.font = '700 28px Georgia, serif';
    ctx.fillText('QuietPages', 46, 76);

    ctx.fillStyle = '#6B665A';
    ctx.font = '500 16px sans-serif';
    ctx.fillText('Personal Daybook Journal', 46, 108);

    ctx.fillStyle = '#2B2D42';
    ctx.font = '400 18px Georgia, serif';
    const entries = [
      'Morning notes from Dhaka.',
      'Drafted layout architecture for',
      'a calm, distraction-free writing',
      'space built with Next.js and',
      'TypeScript.',
      '',
      'Entries remain private, crisp,',
      'and readable anywhere.',
    ];
    entries.forEach((line, i) => {
      ctx.fillText(line, 46, 158 + i * 34);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function Book() {
  const groupRef = useRef<THREE.Group>(null);

  const assets = useMemo(() => {
    const cover = createBevelledSlab(1.12, 1.48, 0.04, 0.04, 0.01, 0.008, 3);
    const spine = new THREE.CylinderGeometry(0.085, 0.085, 1.48, 24, 1, false, 0, Math.PI);
    const pageBlock = createBevelledSlab(1.04, 1.4, 0.075, 0.025, 0.008, 0.008, 2);
    const pageSheet = new THREE.PlaneGeometry(0.96, 1.32);

    const ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.65, 0.06),
      new THREE.Vector3(0.06, 0.0, 0.1),
      new THREE.Vector3(0.12, -0.78, 0.14),
      new THREE.Vector3(0.16, -0.96, 0.1),
    ]);
    const ribbon = new THREE.TubeGeometry(ribbonCurve, 24, 0.014, 8, false);

    const pageTexture = createJournalPageTexture();

    const coverMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#232744'),
      roughness: 0.62,
      metalness: 0.15,
      clearcoat: 0.2,
    });
    const pageEdgeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#EAE1CE'),
      roughness: 0.82,
      metalness: 0,
    });
    const pageFaceMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      map: pageTexture,
      roughness: 0.78,
      metalness: 0,
    });
    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFB627'),
      roughness: 0.35,
      metalness: 0.25,
      clearcoat: 0.4,
    });

    return {
      cover,
      spine,
      pageBlock,
      pageSheet,
      ribbon,
      pageTexture,
      coverMat,
      pageEdgeMat,
      pageFaceMat,
      ribbonMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.cover.dispose();
      assets.spine.dispose();
      assets.pageBlock.dispose();
      assets.pageSheet.dispose();
      assets.ribbon.dispose();
      assets.pageTexture.dispose();
      assets.coverMat.dispose();
      assets.pageEdgeMat.dispose();
      assets.pageFaceMat.dispose();
      assets.ribbonMat.dispose();
    };
  }, [assets]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = -0.28 + Math.sin(t * 0.55) * 0.14;
    groupRef.current.rotation.x = 0.18 + Math.cos(t * 0.45) * 0.05;
  });

  return (
    <group ref={groupRef}>
      {/* Left open hardcover + pages */}
      <group position={[-0.56, 0, 0.06]} rotation={[0, 0.26, 0]}>
        <mesh geometry={assets.cover} material={assets.coverMat} />
        <mesh position={[0.02, 0, 0.055]} geometry={assets.pageBlock} material={assets.pageEdgeMat} />
        <mesh position={[0.02, 0, 0.095]} geometry={assets.pageSheet} material={assets.pageFaceMat} />
      </group>

      {/* Right open hardcover + pages */}
      <group position={[0.56, 0, 0.06]} rotation={[0, -0.26, 0]}>
        <mesh geometry={assets.cover} material={assets.coverMat} />
        <mesh position={[-0.02, 0, 0.055]} geometry={assets.pageBlock} material={assets.pageEdgeMat} />
        <mesh position={[-0.02, 0, 0.095]} geometry={assets.pageSheet} material={assets.pageFaceMat} />
      </group>

      {/* Curved binding spine */}
      <mesh
        position={[0, 0, -0.06]}
        rotation={[0, -Math.PI / 2, 0]}
        geometry={assets.spine}
        material={assets.coverMat}
      />

      {/* Marigold bookmark ribbon */}
      <mesh geometry={assets.ribbon} material={assets.ribbonMat} />
    </group>
  );
}
