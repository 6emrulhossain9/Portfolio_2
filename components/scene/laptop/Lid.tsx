'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createBevelledSlab } from '@/lib/webgl';
import { getLaptopMaterials } from './materials';
import { useTerminalTexture } from '../terminal/useTerminalTexture';
import { usePortfolioStore } from '@/lib/store';

function createMonogramEHGeometry(): THREE.ExtrudeGeometry[] {
  const depth = 0.008;
  const extrude = {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  };

  // Sculpted E
  const eShape = new THREE.Shape();
  eShape.moveTo(-0.24, -0.14);
  eShape.lineTo(-0.04, -0.14);
  eShape.lineTo(-0.04, -0.095);
  eShape.lineTo(-0.185, -0.095);
  eShape.lineTo(-0.185, -0.022);
  eShape.lineTo(-0.065, -0.022);
  eShape.lineTo(-0.065, 0.022);
  eShape.lineTo(-0.185, 0.022);
  eShape.lineTo(-0.185, 0.095);
  eShape.lineTo(-0.04, 0.095);
  eShape.lineTo(-0.04, 0.14);
  eShape.lineTo(-0.24, 0.14);
  eShape.closePath();

  // Sculpted H
  const hShape = new THREE.Shape();
  hShape.moveTo(0.04, -0.14);
  hShape.lineTo(0.095, -0.14);
  hShape.lineTo(0.095, -0.022);
  hShape.lineTo(0.185, -0.022);
  hShape.lineTo(0.185, -0.14);
  hShape.lineTo(0.24, -0.14);
  hShape.lineTo(0.24, 0.14);
  hShape.lineTo(0.185, 0.14);
  hShape.lineTo(0.185, 0.022);
  hShape.lineTo(0.095, 0.022);
  hShape.lineTo(0.095, 0.14);
  hShape.lineTo(0.04, 0.14);
  hShape.closePath();

  return [
    new THREE.ExtrudeGeometry(eShape, extrude),
    new THREE.ExtrudeGeometry(hShape, extrude),
  ];
}

export function Lid() {
  const materials = useMemo(() => getLaptopMaterials(), []);
  const terminalTexture = useTerminalTexture();

  const geometries = useMemo(() => {
    const shell = createBevelledSlab(2.74, 1.78, 0.056, 0.11, 0.014, 0.012, 4);
    const bezelPlate = createBevelledSlab(2.65, 1.69, 0.014, 0.08, 0.005, 0.004, 3);
    const screenPlane = new THREE.PlaneGeometry(2.5, 1.54);
    const glassOverlay = new THREE.PlaneGeometry(2.62, 1.66);
    const cameraLens = new THREE.CylinderGeometry(0.014, 0.014, 0.008, 16);
    cameraLens.rotateX(Math.PI / 2);
    const monogram = createMonogramEHGeometry();
    return { shell, bezelPlate, screenPlane, glassOverlay, cameraLens, monogram };
  }, []);

  const screenMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      map: terminalTexture,
      toneMapped: false,
    });
  }, [terminalTexture]);

  useEffect(() => {
    return () => {
      geometries.shell.dispose();
      geometries.bezelPlate.dispose();
      geometries.screenPlane.dispose();
      geometries.glassOverlay.dispose();
      geometries.cameraLens.dispose();
      geometries.monogram.forEach((g) => g.dispose());
      screenMaterial.dispose();
    };
  }, [geometries, screenMaterial]);

  const handleScreenClick = () => {
    const state = usePortfolioStore.getState();
    state.setTerminalFocused(true);
  };

  return (
    <group position={[0, 0.89, 0]}>
      {/* Milled anodised aluminium lid shell */}
      <mesh geometry={geometries.shell} material={materials.aluminium} />

      {/* Obsidian glossy bezel */}
      <mesh
        position={[0, 0, 0.025]}
        geometry={geometries.bezelPlate}
        material={materials.bezel}
      />

      {/* Live interactive terminal display */}
      <mesh
        position={[0, -0.01, 0.034]}
        geometry={geometries.screenPlane}
        material={screenMaterial}
        onClick={(e) => {
          e.stopPropagation();
          handleScreenClick();
        }}
      />

      {/* Thin reflective display glass cover */}
      <mesh
        position={[0, 0, 0.039]}
        geometry={geometries.glassOverlay}
        material={materials.glass}
        renderOrder={2}
      />

      {/* Webcam lens */}
      <mesh
        position={[0, 0.805, 0.034]}
        geometry={geometries.cameraLens}
        material={materials.chip}
      />

      {/* Back-side milled glowing EH monogram (blooms gently above 1.0) */}
      <group position={[0, 0.04, -0.032]} rotation={[0, Math.PI, 0]}>
        {geometries.monogram.map((g, i) => (
          <mesh key={i} geometry={g} material={materials.monogramBloom} />
        ))}
      </group>
    </group>
  );
}
