'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { projects } from '@/lib/content';
import { getRoomIndex, ROOMS, type RoomId } from '@/lib/rooms';
import { usePortfolioStore } from '@/lib/store';
import { isWebGLAvailable } from '@/lib/webgl';
import { soundEngine } from '@/lib/sound';
import { Nav } from './ui/Nav';
import { Loader } from './ui/Loader';
import { Sections } from './ui/Sections';
import { PlainView } from './ui/PlainView';
import { Cursor } from './ui/Cursor';

gsap.registerPlugin(ScrollTrigger);

const Stage = dynamic(() => import('./Stage'), {
  ssr: false,
  loading: () => null,
});

export function Experience() {
  const plainView = usePortfolioStore((s) => s.plainView);
  const webglFailed = usePortfolioStore((s) => s.webglFailed);
  const currentRoom = usePortfolioStore((s) => s.room);
  const setPlainView = usePortfolioStore((s) => s.setPlainView);
  const setWebglFailed = usePortfolioStore((s) => s.setWebglFailed);

  const lenisRef = useRef<Lenis | null>(null);
  const prevRoomRef = useRef<RoomId>('hero');

  // Detect WebGL capability & query param override on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('plain') === '1') {
      setPlainView(true);
    }
    if (!isWebGLAvailable()) {
      setWebglFailed(true);
      setPlainView(true);
    }
  }, [setPlainView, setWebglFailed]);

  // Normalized cursor tracking for 3D camera & object responsiveness
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      usePortfolioStore.getState().setPointer(nx, ny);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  // Lenis + GSAP ScrollTrigger orchestration (one ScrollTrigger per section)
  useEffect(() => {
    if (plainView) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const lenis = new Lenis({
      lerp: prefersReduced ? 1 : 0.09,
      smoothWheel: !prefersReduced,
    });
    lenisRef.current = lenis;

    const onLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', onLenisScroll);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const triggers: ScrollTrigger[] = [];

    ROOMS.forEach((roomSpec) => {
      const el = document.getElementById(`room-${roomSpec.id}`);
      if (!el) return;

      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          if (!self.isActive) return;
          const store = usePortfolioStore.getState();
          const maxScroll = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight,
          );
          const globalP = window.scrollY / maxScroll;

          store.setScrollState(roomSpec.id, self.progress, globalP);

          if (prevRoomRef.current !== roomSpec.id) {
            prevRoomRef.current = roomSpec.id;
            soundEngine.playChapterShift(getRoomIndex(roomSpec.id));
          }

          if (roomSpec.id === 'work') {
            const pIdx = Math.min(
              projects.length - 1,
              Math.floor(self.progress * projects.length),
            );
            if (pIdx !== store.activeProjectIndex) {
              store.setActiveProjectIndex(pIdx);
            }
          }
        },
        onEnter: () => {
          usePortfolioStore.getState().setScrollState(roomSpec.id, 0);
        },
        onEnterBack: () => {
          usePortfolioStore.getState().setScrollState(roomSpec.id, 0.99);
        },
      });

      triggers.push(st);
    });

    const scrollToRoom = (id: RoomId) => {
      const target = document.getElementById(`room-${id}`);
      if (!target) return;
      const settleOffset =
        id === 'hero'
          ? 0
          : id === 'about'
            ? Math.round(target.offsetHeight * 0.32)
            : id === 'contact'
              ? Math.round(target.offsetHeight * 0.45)
              : Math.round(target.offsetHeight * 0.2);
      lenis.scrollTo(target.offsetTop + settleOffset, {
        duration: prefersReduced ? 0 : 1.0,
      });
    };

    const scrollToProject = (index: number) => {
      const workEl = document.getElementById('room-work');
      if (!workEl) return;
      const top = workEl.offsetTop;
      const height = workEl.offsetHeight;
      const clamped = Math.max(0, Math.min(projects.length - 1, index));
      const targetY = top + ((clamped + 0.12) / projects.length) * height;
      lenis.scrollTo(targetY, {
        duration: prefersReduced ? 0 : 0.85,
      });
    };

    usePortfolioStore.getState().registerScrollHelpers(scrollToRoom, scrollToProject);

    ScrollTrigger.refresh();

    return () => {
      triggers.forEach((t) => t.kill());
      gsap.ticker.remove(onTick);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [plainView]);

  return (
    <div
      data-room-active={currentRoom}
      data-view-mode={plainView ? 'plain' : '3d'}
      className="relative min-h-screen w-full"
    >
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Nav />
      {!plainView && !webglFailed && <Stage />}
      {!plainView && <Loader />}
      {plainView ? <PlainView /> : <Sections />}
      <Cursor />
    </div>
  );
}
