'use client';

import { useRef, useState } from 'react';
import { soundEngine } from '@/lib/sound';

interface BaseProps {
  variant?: 'primary' | 'secondary';
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}

interface ButtonVariantProps extends BaseProps {
  href?: undefined;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
}

interface LinkVariantProps extends BaseProps {
  href: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
}

type MagneticButtonProps = ButtonVariantProps | LinkVariantProps;

export function MagneticButton(props: MagneticButtonProps) {
  const { variant = 'primary', className = '', children, ariaLabel } = props;
  const ref = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const baseClass = variant === 'primary' ? 'btn-primary' : 'btn-secondary';

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    // Exact spec: magnetic pull capped at 6px
    setOffset({
      x: Math.max(-6, Math.min(6, relX * 12)),
      y: Math.max(-6, Math.min(6, relY * 12)),
    });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const handleMouseEnter = () => {
    soundEngine.playHoverTick();
  };

  const style: React.CSSProperties =
    offset.x !== 0 || offset.y !== 0
      ? { transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)` }
      : {};

  if (props.href !== undefined) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={props.href}
        target={props.target}
        rel={props.rel}
        aria-label={ariaLabel}
        onClick={props.onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleMouseEnter}
        style={style}
        className={`${baseClass} ${className}`.trim()}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={props.type ?? 'button'}
      disabled={props.disabled}
      aria-label={ariaLabel}
      onClick={props.onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      style={style}
      className={`${baseClass} ${className}`.trim()}
    >
      {children}
    </button>
  );
}
