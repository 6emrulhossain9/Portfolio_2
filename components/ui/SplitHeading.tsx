'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { type RoomId } from '@/lib/rooms';
import { usePortfolioStore } from '@/lib/store';

interface SplitHeadingProps {
  text: string;
  as?: 'h1' | 'h2';
  roomId: RoomId;
  className?: string;
}

export function SplitHeading({
  text,
  as = 'h2',
  roomId,
  className = '',
}: SplitHeadingProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const animatedRef = useRef(false);
  const currentRoom = usePortfolioStore((s) => s.room);

  useEffect(() => {
    if (animatedRef.current) return;
    if (currentRoom !== roomId) return;
    const el = containerRef.current;
    if (!el) return;

    animatedRef.current = true;
    const chars = el.querySelectorAll<HTMLSpanElement>('[data-split-char]');
    if (chars.length === 0) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      chars.forEach((c) => {
        c.style.opacity = '1';
      });
      return;
    }

    const endWdth = as === 'h1' ? 125 : 112;
    const proxy = { progress: 0 };

    gsap.fromTo(
      chars,
      {
        opacity: 0,
        fontVariationSettings: '"wdth" 62',
      },
      {
        opacity: 1,
        fontVariationSettings: `"wdth" ${endWdth}`,
        duration: 0.9,
        stagger: 0.018,
        ease: 'expo.out',
        clearProps: 'willChange',
      },
    );

    return () => {
      gsap.killTweensOf(chars);
      gsap.killTweensOf(proxy);
    };
  }, [currentRoom, roomId, as]);

  const Tag = as;
  const words = text.split(' ');

  return (
    <Tag
      ref={containerRef}
      aria-label={text}
      className={className}
      style={
        as === 'h1'
          ? { fontSize: 'clamp(3rem, 9vw, 9.5rem)' }
          : { fontSize: 'clamp(2rem, 4.5vw, 4rem)' }
      }
    >
      {words.map((word, wIdx) => (
        <span key={wIdx} className="inline-block whitespace-nowrap">
          {Array.from(word).map((ch, cIdx) => (
            <span
              key={cIdx}
              data-split-char
              aria-hidden="true"
              className="inline-block"
            >
              {ch}
            </span>
          ))}
          {wIdx < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}
