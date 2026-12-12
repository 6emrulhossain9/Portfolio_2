import { create } from 'zustand';
import { type RoomId } from './rooms';
import { INITIAL_CIPHER_HEX, W1SEGUY_CHALLENGE } from './xor';
import { soundEngine } from './sound';

export interface PortfolioState {
  room: RoomId;
  local: number;
  globalProgress: number;
  activeProjectIndex: number;
  activeCertIndex: number;
  pointerX: number;
  pointerY: number;
  soundEnabled: boolean;
  plainView: boolean;
  terminalFocused: boolean;
  lastKeyCode: string;
  lastKeyTime: number;
  xorCipherHex: string;
  xorKeyInput: string;
  xorKnownPrefix: string;
  xorRecovered: boolean;
  stageReady: boolean;
  webglFailed: boolean;
  introProgress: number;
  scrollToRoomFn: ((id: RoomId) => void) | null;
  scrollToProjectFn: ((index: number) => void) | null;

  setScrollState: (room: RoomId, local: number, globalProgress?: number) => void;
  setActiveProjectIndex: (index: number) => void;
  setActiveCertIndex: (index: number) => void;
  setPointer: (x: number, y: number) => void;
  toggleSound: () => void;
  setPlainView: (open: boolean) => void;
  setTerminalFocused: (focused: boolean) => void;
  registerKeyPress: (code: string) => void;
  setXorCipherHex: (hex: string) => void;
  setXorKeyInput: (key: string) => void;
  setXorRecovered: (recovered: boolean) => void;
  setStageReady: (ready: boolean) => void;
  setWebglFailed: (failed: boolean) => void;
  setIntroProgress: (progress: number) => void;
  registerScrollHelpers: (
    scrollToRoom: (id: RoomId) => void,
    scrollToProject: (index: number) => void,
  ) => void;
  navigateToRoom: (id: RoomId) => void;
  navigateToProject: (index: number) => void;
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  room: 'hero',
  local: 0,
  globalProgress: 0,
  activeProjectIndex: 0,
  activeCertIndex: 0,
  pointerX: 0,
  pointerY: 0,
  soundEnabled: false,
  plainView: false,
  terminalFocused: false,
  lastKeyCode: '',
  lastKeyTime: 0,
  xorCipherHex: INITIAL_CIPHER_HEX,
  xorKeyInput: '?????',
  xorKnownPrefix: W1SEGUY_CHALLENGE.knownPrefix,
  xorRecovered: false,
  stageReady: false,
  webglFailed: false,
  introProgress: 0,
  scrollToRoomFn: null,
  scrollToProjectFn: null,

  setScrollState: (room, local, globalProgress) =>
    set((state) => ({
      room,
      local,
      globalProgress: globalProgress ?? state.globalProgress,
    })),

  setActiveProjectIndex: (index) =>
    set({ activeProjectIndex: Math.max(0, Math.min(6, index)) }),

  setActiveCertIndex: (index) => set({ activeCertIndex: index }),

  setPointer: (x, y) => {
    const state = get();
    state.pointerX = x;
    state.pointerY = y;
  },

  toggleSound: () =>
    set((state) => {
      const next = !state.soundEnabled;
      soundEngine.setEnabled(next);
      return { soundEnabled: next };
    }),

  setPlainView: (open) => set({ plainView: open }),

  setTerminalFocused: (focused) => set({ terminalFocused: focused }),

  registerKeyPress: (code) =>
    set({ lastKeyCode: code, lastKeyTime: performance.now() }),

  setXorCipherHex: (hex) => set({ xorCipherHex: hex }),

  setXorKeyInput: (key) => set({ xorKeyInput: key }),

  setXorRecovered: (recovered) => set({ xorRecovered: recovered }),

  setStageReady: (ready) => set({ stageReady: ready }),

  setWebglFailed: (failed) => set({ webglFailed: failed }),

  setIntroProgress: (progress) => set({ introProgress: progress }),

  registerScrollHelpers: (scrollToRoom, scrollToProject) =>
    set({ scrollToRoomFn: scrollToRoom, scrollToProjectFn: scrollToProject }),

  navigateToRoom: (id) => {
    const fn = get().scrollToRoomFn;
    if (fn) fn(id);
  },

  navigateToProject: (index) => {
    set({ activeProjectIndex: Math.max(0, Math.min(6, index)) });
    const fn = get().scrollToProjectFn;
    if (fn) fn(index);
  },
}));
