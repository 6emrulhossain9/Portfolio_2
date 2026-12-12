'use client';

import { useEffect, useState } from 'react';
import { usePortfolioStore } from '@/lib/store';

/**
 * Brief non-blocking stage handoff veil — lifts immediately once WebGL mounts (or max 350ms).
 * Never displays a fake percentage loader or blocks first paint.
 */
export function Loader() {
  const stageReady = usePortfolioStore((s) => s.stageReady);
  const plainView = usePortfolioStore((s) => s.plainView);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (stageReady || plainView) {
      const id = window.setTimeout(() => setDismissed(true), 140);
      return () => window.clearTimeout(id);
    }
    const fallback = window.setTimeout(() => setDismissed(true), 400);
    return () => window.clearTimeout(fallback);
  }, [stageReady, plainView]);

  if (dismissed) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-50 bg-[#060823] transition-opacity duration-300 ${
        stageReady ? 'opacity-0' : 'opacity-100'
      }`}
    />
  );
}
