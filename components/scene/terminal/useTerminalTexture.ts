'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { usePortfolioStore } from '@/lib/store';
import { terminalEngine } from './engine';
import { drawTerminalCanvas } from './draw';
import { soundEngine } from '@/lib/sound';

export function useTerminalTexture(): THREE.CanvasTexture {
  const gl = useThree((s) => s.gl);
  const cursorVisibleRef = useRef(true);

  const { canvas, texture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 640;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    return { canvas: c, texture: t };
  }, [gl]);

  useEffect(() => {
    const render = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const state = usePortfolioStore.getState();
      drawTerminalCanvas(ctx, canvas.width, canvas.height, {
        mode: state.room === 'lab' ? 'xor' : 'shell',
        snapshot: terminalEngine.getSnapshot(),
        cursorVisible: cursorVisibleRef.current,
        focused: state.terminalFocused,
        xorCipherHex: state.xorCipherHex,
        xorKeyInput: state.xorKeyInput,
        xorRecovered: state.xorRecovered,
      });
      texture.needsUpdate = true;
    };

    terminalEngine.setNavigator((roomId) => {
      usePortfolioStore.getState().navigateToRoom(roomId);
    });

    render();

    const unsubEngine = terminalEngine.subscribe(render);
    const unsubStore = usePortfolioStore.subscribe((state, prev) => {
      if (
        state.room !== prev.room ||
        state.terminalFocused !== prev.terminalFocused ||
        state.xorCipherHex !== prev.xorCipherHex ||
        state.xorKeyInput !== prev.xorKeyInput ||
        state.xorRecovered !== prev.xorRecovered
      ) {
        render();
      }
    });

    const blinkTimer = window.setInterval(() => {
      cursorVisibleRef.current = !cursorVisibleRef.current;
      render();
    }, 580);

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) {
        return;
      }

      const state = usePortfolioStore.getState();
      if (state.plainView) return;
      if (state.room !== 'hero' && !state.terminalFocused) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        soundEngine.playKeyClick();
        state.registerKeyPress('Enter');
        terminalEngine.runCommand();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        soundEngine.playKeyClick();
        state.registerKeyPress('Backspace');
        terminalEngine.backspace();
        return;
      }
      if (e.key === 'Tab') {
        if (state.terminalFocused) {
          e.preventDefault();
          soundEngine.playKeyClick();
          terminalEngine.autocomplete();
        }
        return;
      }
      if (e.key === 'ArrowUp' && state.terminalFocused) {
        e.preventDefault();
        terminalEngine.historyPrev();
        return;
      }
      if (e.key === 'ArrowDown' && state.terminalFocused) {
        e.preventDefault();
        terminalEngine.historyNext();
        return;
      }
      if (e.key === 'Escape' && state.terminalFocused) {
        state.setTerminalFocused(false);
        return;
      }
      if (e.key.length === 1) {
        if (e.key === ' ' && !state.terminalFocused) return;
        if (state.terminalFocused) e.preventDefault();
        soundEngine.playKeyClick();
        state.registerKeyPress(e.code || e.key);
        terminalEngine.appendChar(e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearInterval(blinkTimer);
      window.removeEventListener('keydown', onKeyDown);
      unsubEngine();
      unsubStore();
      texture.dispose();
    };
  }, [canvas, texture]);

  return texture;
}
