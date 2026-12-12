'use client';

import { useMemo } from 'react';
import {
  Bloom,
  EffectComposer,
  Noise,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { ROOM_MAP } from '@/lib/rooms';
import { usePortfolioStore } from '@/lib/store';
import { detectQuality } from '@/lib/quality';

export function Effects() {
  const room = usePortfolioStore((s) => s.room);
  const quality = useMemo(() => detectQuality(), []);

  // Skip multi-pass composer only on software WebGL so SwiftShader never stalls
  if (quality.isSoftwareGl) {
    return null;
  }

  const vignetteDarkness = ROOM_MAP[room]?.vignetteDarkness ?? 0.5;

  return (
    <EffectComposer multisampling={quality.high ? 4 : 0}>
      <Bloom
        mipmapBlur
        intensity={0.7}
        luminanceThreshold={1}
        luminanceSmoothing={0.1}
        radius={0.75}
      />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <Noise opacity={0.03} premultiply />
      <Vignette offset={0.25} darkness={vignetteDarkness} />
    </EffectComposer>
  );
}
