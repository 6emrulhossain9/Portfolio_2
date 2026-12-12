'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { detectQuality } from '@/lib/quality';
import { usePortfolioStore } from '@/lib/store';
import { Backdrop } from './scene/Backdrop';
import { Studio } from './scene/Studio';
import { CameraRig } from './scene/CameraRig';
import { Effects } from './scene/Effects';
import { BigName } from './scene/BigName';
import { GlyphIntro } from './scene/GlyphIntro';
import { Laptop } from './scene/laptop/Laptop';
import { Orbit } from './scene/orbit/Orbit';
import { Stones } from './scene/stones/Stones';
import { CertificateFan } from './scene/cards/CertificateFan';
import { Article } from './scene/cards/Article';

/**
 * Software-WebGL (SwiftShader / headless) frame pacer using fenceSync + 80ms cooldown.
 * Prevents CPU main-thread starvation while preserving identical 3D visuals and smooth scroll.
 */
function SoftwarePacer() {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    let active = true;
    let timerId = 0;

    const scheduleNext = () => {
      if (!active) return;
      const ctx = gl.getContext() as WebGL2RenderingContext | null;
      if (ctx && typeof ctx.fenceSync === 'function') {
        const sync = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
        ctx.flush();
        const poll = () => {
          if (!active) {
            if (sync) ctx.deleteSync(sync);
            return;
          }
          const status = sync
            ? ctx.getSyncParameter(sync, ctx.SYNC_STATUS)
            : ctx.SIGNALED;
          if (status === ctx.UNSIGNALED) {
            timerId = window.setTimeout(poll, 8);
          } else {
            if (sync) ctx.deleteSync(sync);
            timerId = window.setTimeout(() => {
              if (!active) return;
              invalidate();
              scheduleNext();
            }, 85);
          }
        };
        timerId = window.setTimeout(poll, 8);
      } else {
        timerId = window.setTimeout(() => {
          if (!active) return;
          invalidate();
          scheduleNext();
        }, 100);
      }
    };

    invalidate();
    scheduleNext();

    const unsub = usePortfolioStore.subscribe(() => {
      invalidate();
    });

    return () => {
      active = false;
      window.clearTimeout(timerId);
      unsub();
    };
  }, [gl, invalidate]);

  return null;
}

export default function Stage() {
  const quality = useMemo(() => detectQuality(), []);
  const setStageReady = usePortfolioStore((s) => s.setStageReady);
  const setWebglFailed = usePortfolioStore((s) => s.setWebglFailed);

  return (
    <div
      data-testid="stage-canvas-wrap"
      className="fixed inset-0 z-0 h-screen w-screen overflow-hidden"
      aria-hidden="true"
    >
      <Canvas
        flat={!quality.isSoftwareGl}
        dpr={[1, quality.maxDpr]}
        frameloop={quality.isSoftwareGl ? 'demand' : 'always'}
        camera={{ fov: 35, near: 0.1, far: 80, position: [0, 1.6, 7.2] }}
        gl={{
          antialias: false,
          alpha: false,
          stencil: false,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true;
          gl.outputColorSpace = THREE.SRGBColorSpace;
          if (quality.isSoftwareGl) {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.05;
          }

          const canvas = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            setWebglFailed(true);
          };
          const handleRestored = () => {
            setWebglFailed(false);
          };
          canvas.addEventListener('webglcontextlost', handleLost, false);
          canvas.addEventListener('webglcontextrestored', handleRestored, false);
          setStageReady(true);
        }}
      >
        {quality.isSoftwareGl && <SoftwarePacer />}
        <Backdrop />
        <Studio />
        <CameraRig />
        <BigName />
        <GlyphIntro />
        <Laptop />
        <Orbit />
        <Stones />
        <CertificateFan />
        <Article />
        <Effects />
      </Canvas>
    </div>
  );
}
