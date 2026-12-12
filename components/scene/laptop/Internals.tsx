'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createBevelledSlab } from '@/lib/webgl';
import { getLaptopMaterials } from './materials';

const TRACE_PATHS: THREE.Vector3[][] = [
  [
    new THREE.Vector3(-0.08, 0.024, -0.18),
    new THREE.Vector3(-0.55, 0.024, -0.18),
    new THREE.Vector3(-0.82, 0.024, -0.42),
  ],
  [
    new THREE.Vector3(0.08, 0.024, -0.18),
    new THREE.Vector3(0.55, 0.024, -0.18),
    new THREE.Vector3(0.84, 0.024, -0.44),
  ],
  [
    new THREE.Vector3(0.0, 0.024, 0.02),
    new THREE.Vector3(0.28, 0.024, 0.02),
    new THREE.Vector3(0.45, 0.024, 0.22),
    new THREE.Vector3(0.95, 0.024, 0.22),
  ],
  [
    new THREE.Vector3(-0.18, 0.024, 0.02),
    new THREE.Vector3(-0.48, 0.024, 0.22),
    new THREE.Vector3(-0.98, 0.024, 0.22),
  ],
];

export function Internals() {
  const materials = useMemo(() => getLaptopMaterials(), []);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const fanLeftRef = useRef<THREE.Group>(null);
  const fanRightRef = useRef<THREE.Group>(null);

  const geometries = useMemo(() => {
    const pcb = createBevelledSlab(2.44, 1.48, 0.028, 0.08, 0.008, 0.006, 3);
    pcb.rotateX(Math.PI / 2);

    const soc = createBevelledSlab(0.44, 0.44, 0.036, 0.04, 0.008, 0.008, 3);
    soc.rotateX(Math.PI / 2);

    const socDie = createBevelledSlab(0.24, 0.24, 0.02, 0.02, 0.005, 0.005, 2);
    socDie.rotateX(Math.PI / 2);

    const batteryCell = createBevelledSlab(0.66, 0.44, 0.042, 0.04, 0.008, 0.008, 3);
    batteryCell.rotateX(Math.PI / 2);

    const moduleChip = createBevelledSlab(0.22, 0.14, 0.024, 0.018, 0.005, 0.005, 2);
    moduleChip.rotateX(Math.PI / 2);

    const heatpipeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, 0.042, -0.45),
      new THREE.Vector3(-0.35, 0.046, -0.28),
      new THREE.Vector3(0.0, 0.048, -0.22),
      new THREE.Vector3(0.35, 0.046, -0.28),
      new THREE.Vector3(0.78, 0.042, -0.45),
    ]);
    const heatpipe = new THREE.TubeGeometry(heatpipeCurve, 40, 0.022, 12, false);

    const traceCurves = TRACE_PATHS.map((pts) => new THREE.CatmullRomCurve3(pts));
    const traceGeoms = traceCurves.map(
      (curve) => new THREE.TubeGeometry(curve, 24, 0.0065, 8, false),
    );

    const fanRing = new THREE.TorusGeometry(0.22, 0.024, 12, 32);
    fanRing.rotateX(Math.PI / 2);

    const fanBlade = createBevelledSlab(0.16, 0.036, 0.008, 0.008, 0.002, 0.002, 2);
    fanBlade.rotateX(Math.PI / 2);

    const pulseGeom = new THREE.SphereGeometry(0.019, 12, 12);

    return {
      pcb,
      soc,
      socDie,
      batteryCell,
      moduleChip,
      heatpipe,
      traceCurves,
      traceGeoms,
      fanRing,
      fanBlade,
      pulseGeom,
    };
  }, []);

  useEffect(() => {
    return () => {
      geometries.pcb.dispose();
      geometries.soc.dispose();
      geometries.socDie.dispose();
      geometries.batteryCell.dispose();
      geometries.moduleChip.dispose();
      geometries.heatpipe.dispose();
      geometries.traceGeoms.forEach((g) => g.dispose());
      geometries.fanRing.dispose();
      geometries.fanBlade.dispose();
      geometries.pulseGeom.dispose();
    };
  }, [geometries]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    if (fanLeftRef.current) fanLeftRef.current.rotation.y += dt * 3.2;
    if (fanRightRef.current) fanRightRef.current.rotation.y -= dt * 3.2;

    geometries.traceCurves.forEach((curve, idx) => {
      const pulse = pulseRefs.current[idx];
      if (!pulse) return;
      const u = (t * 0.42 + idx * 0.27) % 1;
      curve.getPoint(u, pulse.position);
    });
  });

  const bladeAngles = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4);

  return (
    <group>
      {/* Main dark matte PCB */}
      <mesh geometry={geometries.pcb} material={materials.board} />

      {/* Central silicon SoC package + mirror-finished die + gold trim */}
      <group position={[0, 0.025, -0.22]}>
        <mesh geometry={geometries.soc} material={materials.chip} />
        <mesh position={[0, 0.02, 0]} geometry={geometries.socDie} material={materials.gold} />
      </group>

      {/* Secondary memory & security enclave chips */}
      <mesh position={[-0.42, 0.022, -0.22]} geometry={geometries.moduleChip} material={materials.chip} />
      <mesh position={[0.42, 0.022, -0.22]} geometry={geometries.moduleChip} material={materials.chip} />
      <mesh position={[0, 0.022, 0.06]} geometry={geometries.moduleChip} material={materials.chip} />

      {/* Copper thermal heatpipe */}
      <mesh geometry={geometries.heatpipe} material={materials.copper} />

      {/* Dual cooling fans */}
      <group position={[-0.82, 0.03, -0.42]}>
        <mesh geometry={geometries.fanRing} material={materials.aluminiumDark} />
        <group ref={fanLeftRef}>
          {bladeAngles.map((a, i) => (
            <mesh
              key={i}
              geometry={geometries.fanBlade}
              material={materials.keycap}
              position={[Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09]}
              rotation={[0, -a, 0.28]}
            />
          ))}
        </group>
      </group>
      <group position={[0.82, 0.03, -0.42]}>
        <mesh geometry={geometries.fanRing} material={materials.aluminiumDark} />
        <group ref={fanRightRef}>
          {bladeAngles.map((a, i) => (
            <mesh
              key={i}
              geometry={geometries.fanBlade}
              material={materials.keycap}
              position={[Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09]}
              rotation={[0, -a, -0.28]}
            />
          ))}
        </group>
      </group>

      {/* Three sculpted lithium battery cells along front palm rest */}
      <mesh position={[-0.74, 0.026, 0.44]} geometry={geometries.batteryCell} material={materials.battery} />
      <mesh position={[0, 0.026, 0.44]} geometry={geometries.batteryCell} material={materials.battery} />
      <mesh position={[0.74, 0.026, 0.44]} geometry={geometries.batteryCell} material={materials.battery} />

      {/* Gold PCB traces + travelling blooming signal pulses */}
      {geometries.traceGeoms.map((g, idx) => (
        <mesh key={idx} geometry={g} material={materials.gold} />
      ))}
      {TRACE_PATHS.map((_, idx) => (
        <mesh
          key={`pulse-${idx}`}
          ref={(el) => {
            pulseRefs.current[idx] = el;
          }}
          geometry={geometries.pulseGeom}
          material={materials.tracePulseBloom}
        />
      ))}
    </group>
  );
}
