'use client';

import { useEffect, useRef } from 'react';
import { ROOM_MAP } from '@/lib/rooms';
import { usePortfolioStore } from '@/lib/store';

export function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const room = usePortfolioStore((s) => s.room);
  const plainView = usePortfolioStore((s) => s.plainView);

  const isLight = !plainView && ROOM_MAP[room]?.theme === 'light';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let interactive = false;
    let visible = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        curX = targetX;
        curY = targetY;
        ring.style.opacity = '1';
        dot.style.opacity = '1';
      }
      const el = e.target as HTMLElement | null;
      interactive = Boolean(el?.closest('a, button, input, textarea, [role="button"]'));
    };

    const onLeave = () => {
      visible = false;
      ring.style.opacity = '0';
      dot.style.opacity = '0';
    };

    const tick = () => {
      curX += (targetX - curX) * 0.18;
      curY += (targetY - curY) * 0.18;

      const scale = interactive ? 1.55 : 1;
      ring.style.transform = `translate3d(${curX - 18}px, ${curY - 18}px, 0) scale(${scale})`;
      dot.style.transform = `translate3d(${targetX - 3}px, ${targetY - 3}px, 0)`;

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 hidden md:block"
    >
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 h-9 w-9 rounded-full border transition-[border-color,opacity] duration-200 ${
          isLight ? 'border-[#0C0E2B]/45' : 'border-[#FFB627]/65'
        }`}
        style={{ opacity: 0, willChange: 'transform' }}
      />
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 h-1.5 w-1.5 rounded-full transition-[background-color,opacity] duration-200 ${
          isLight ? 'bg-[#0C0E2B]' : 'bg-[#FFB627]'
        }`}
        style={{ opacity: 0, willChange: 'transform' }}
      />
    </div>
  );
}
