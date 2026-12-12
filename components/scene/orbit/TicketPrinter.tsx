'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createBevelledSlab } from '@/lib/webgl';

function createTicketTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F7F3E9';
    ctx.fillRect(0, 0, 512, 640);

    ctx.fillStyle = '#0C0E2B';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText('BUS TICKET SYSTEM', 36, 62);

    ctx.fillStyle = '#474A6B';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText('--------------------------------', 36, 98);
    ctx.fillText('MODE    : C FILE-BACKED CLI', 36, 142);
    ctx.fillText('RECORD  : seats.dat [LOCKED]', 36, 182);
    ctx.fillText('ROUTE   : DHAKA -> PABNA', 36, 222);
    ctx.fillText('SEAT    : A4  [RESERVED]', 36, 262);
    ctx.fillText('STATUS  : CONFIRMED', 36, 302);
    ctx.fillText('--------------------------------', 36, 344);

    // Seat grid preview
    const seats = [
      '[A1] [A2]   [A3] [A4*]',
      '[B1] [B2]   [B3] [B4 ]',
      '[C1] [C2]   [C3] [C4 ]',
    ];
    ctx.fillStyle = '#0C0E2B';
    seats.forEach((row, i) => {
      ctx.fillText(row, 36, 396 + i * 38);
    });

    // Clean barcode bars at footer
    for (let x = 36; x < 460; x += 10) {
      const w = ((x * 13) % 5) + 2;
      ctx.fillRect(x, 530, w, 64);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function TicketPrinter() {
  const groupRef = useRef<THREE.Group>(null);
  const paperRef = useRef<THREE.Mesh>(null);

  const assets = useMemo(() => {
    const housing = createBevelledSlab(1.42, 0.72, 1.08, 0.1, 0.025, 0.025, 4);
    const topCap = createBevelledSlab(1.24, 0.16, 0.88, 0.08, 0.015, 0.015, 3);
    const roller = new THREE.CylinderGeometry(0.065, 0.065, 0.94, 24);
    roller.rotateZ(Math.PI / 2);
    const ledBtn = new THREE.CylinderGeometry(0.04, 0.04, 0.03, 18);
    const paper = createBevelledSlab(0.84, 1.04, 0.012, 0.01, 0.003, 0.003, 2);

    const ticketTex = createTicketTexture();

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#A9ADB8'),
      metalness: 0.92,
      roughness: 0.28,
      clearcoat: 0.35,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#16171F'),
      roughness: 0.55,
      metalness: 0.2,
    });
    const accentMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.6, 1.15, 0.25),
      toneMapped: false,
    });
    const paperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      map: ticketTex,
      roughness: 0.75,
    });

    return {
      housing,
      topCap,
      roller,
      ledBtn,
      paper,
      ticketTex,
      bodyMat,
      darkMat,
      accentMat,
      paperMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.housing.dispose();
      assets.topCap.dispose();
      assets.roller.dispose();
      assets.ledBtn.dispose();
      assets.paper.dispose();
      assets.ticketTex.dispose();
      assets.bodyMat.dispose();
      assets.darkMat.dispose();
      assets.accentMat.dispose();
      assets.paperMat.dispose();
    };
  }, [assets]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = -0.32 + Math.sin(t * 0.5) * 0.14;
      groupRef.current.rotation.x = 0.14;
    }
    if (paperRef.current) {
      paperRef.current.position.y = 0.68 + Math.sin(t * 1.1) * 0.06;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.18, 0]}>
      <mesh geometry={assets.housing} material={assets.bodyMat} />
      <mesh position={[0, 0.4, -0.04]} geometry={assets.topCap} material={assets.darkMat} />
      <mesh position={[0, 0.45, 0.2]} geometry={assets.roller} material={assets.darkMat} />
      <mesh position={[0.48, 0.49, 0.34]} geometry={assets.ledBtn} material={assets.accentMat} />
      <mesh
        ref={paperRef}
        position={[0, 0.68, 0.26]}
        rotation={[-0.22, 0, 0]}
        geometry={assets.paper}
        material={assets.paperMat}
      />
    </group>
  );
}
