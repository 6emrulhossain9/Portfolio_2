'use client';

import { useEffect, useMemo } from 'react';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { ROOM_MAP } from '@/lib/rooms';
import { usePortfolioStore } from '@/lib/store';
import { detectQuality } from '@/lib/quality';
import { createRadialShadowTexture } from '@/lib/webgl';

export function Studio() {
  const room = usePortfolioStore((s) => s.room);
  const quality = useMemo(() => detectQuality(), []);
  const showShadows = ROOM_MAP[room]?.contactShadows ?? true;

  const fallbackShadowTexture = useMemo(() => {
    if (!quality.isSoftwareGl) return null;
    return createRadialShadowTexture(256);
  }, [quality.isSoftwareGl]);

  useEffect(() => {
    return () => {
      fallbackShadowTexture?.dispose();
    };
  }, [fallbackShadowTexture]);

  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer
          intensity={4}
          position={[0, 5, -2]}
          rotation-x={Math.PI / 2}
          scale={[8, 3, 1]}
        />
        <Lightformer
          intensity={2}
          color="#5B7CFF"
          position={[-6, 2, 1]}
          rotation-y={Math.PI / 2}
          scale={[6, 1.2, 1]}
        />
        <Lightformer
          intensity={2}
          color="#FFB627"
          position={[6, 1, 2]}
          rotation-y={-Math.PI / 2}
          scale={[5, 0.8, 1]}
        />
        <Lightformer
          form="circle"
          intensity={1.2}
          position={[0, 1, 8]}
          scale={2}
        />
      </Environment>

      <directionalLight position={[4, 6, 3]} intensity={1.4} color="#FFF8EE" />
      <hemisphereLight args={['#B6C5FF', '#121536', 0.55]} />

      {showShadows &&
        (quality.isSoftwareGl ? (
          <mesh
            position={[0.85, -0.75, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            renderOrder={-1}
          >
            <planeGeometry args={[5.8, 4.4]} />
            <meshBasicMaterial
              map={fallbackShadowTexture}
              transparent
              opacity={room === 'writing' ? 0.2 : 0.45}
              depthWrite={false}
            />
          </mesh>
        ) : (
          <ContactShadows
            position={[0, -0.75, 0]}
            opacity={room === 'writing' ? 0.22 : 0.45}
            blur={2.6}
            scale={12}
            far={3}
            resolution={quality.contactShadowsResolution}
          />
        ))}
    </>
  );
}
