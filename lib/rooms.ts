import { projects } from './content';

export type RoomId =
  | 'hero'
  | 'about'
  | 'work'
  | 'lab'
  | 'experience'
  | 'certificates'
  | 'writing'
  | 'contact';

export type Vec3Tuple = [number, number, number];

export interface RoomSpec {
  id: RoomId;
  label: string;
  heightVh: number;
  bgInner: string;
  bgOuter: string;
  theme: 'dark' | 'light';
  vignetteDarkness: number;
  contactShadows: boolean;
  camStart: Vec3Tuple;
  camEnd: Vec3Tuple;
  targetStart: Vec3Tuple;
  targetEnd: Vec3Tuple;
  fov: number;
}

export const TOKENS = {
  void: '#060823',
  ultramarine: '#0E1450',
  cobalt: '#2B3FE8',
  plum: '#160D3B',
  porcelain: '#EFEDF7',
  ink: '#0C0E2B',
  marigold: '#FFB627',
  orchid: '#A48CFF',
  aqua: '#7EF2E0',
  obsidian: '#090A17',
} as const;

export const ROOMS: readonly RoomSpec[] = [
  {
    id: 'hero',
    label: 'Intro',
    heightVh: 200,
    bgInner: TOKENS.ultramarine,
    bgOuter: TOKENS.void,
    theme: 'dark',
    vignetteDarkness: 0.5,
    contactShadows: true,
    camStart: [0, 1.6, 7.2],
    camEnd: [0, 1.35, 4.7],
    targetStart: [0, 0.9, 0],
    targetEnd: [0, 1.05, -0.7],
    fov: 35,
  },
  {
    id: 'about',
    label: 'About',
    heightVh: 400,
    bgInner: '#3A50F5',
    bgOuter: TOKENS.cobalt,
    theme: 'dark',
    vignetteDarkness: 0.4,
    contactShadows: false,
    camStart: [5.6, 3.9, 6.0],
    camEnd: [5.2, 3.6, 6.4],
    targetStart: [0, 0.7, 0],
    targetEnd: [0, 0.85, 0],
    fov: 32,
  },
  {
    id: 'work',
    label: 'Work',
    heightVh: 700,
    bgInner: '#0C123B',
    bgOuter: TOKENS.void,
    theme: 'dark',
    vignetteDarkness: 0.5,
    contactShadows: true,
    camStart: [0, 1.5, 6.8],
    camEnd: [0, 1.5, 6.8],
    targetStart: [0, 1, 0],
    targetEnd: [0, 1, 0],
    fov: 35,
  },
  {
    id: 'lab',
    label: 'Lab',
    heightVh: 250,
    bgInner: '#241759',
    bgOuter: TOKENS.plum,
    theme: 'dark',
    vignetteDarkness: 0.5,
    contactShadows: true,
    camStart: [-0.6, 1.6, 6.4],
    camEnd: [-0.6, 1.52, 5.9],
    targetStart: [0, 1.05, 0],
    targetEnd: [0.35, 1.0, 0],
    fov: 35,
  },
  {
    id: 'experience',
    label: 'Experience',
    heightVh: 250,
    bgInner: '#151833',
    bgOuter: TOKENS.obsidian,
    theme: 'dark',
    vignetteDarkness: 0.45,
    contactShadows: false,
    camStart: [0, 1.2, 6.5],
    camEnd: [0, 1.15, 6.1],
    targetStart: [0, 1.1, 0],
    targetEnd: [0.3, 1.1, 0],
    fov: 35,
  },
  {
    id: 'certificates',
    label: 'Certificates',
    heightVh: 250,
    bgInner: '#F6F5FB',
    bgOuter: TOKENS.porcelain,
    theme: 'light',
    vignetteDarkness: 0.15,
    contactShadows: false,
    camStart: [0, 1.0, 7.0],
    camEnd: [0, 1.0, 6.7],
    targetStart: [0, 0.7, 0],
    targetEnd: [0.3, 0.72, 0],
    fov: 35,
  },
  {
    id: 'writing',
    label: 'Writing',
    heightVh: 120,
    bgInner: '#F6F5FB',
    bgOuter: TOKENS.porcelain,
    theme: 'light',
    vignetteDarkness: 0.15,
    contactShadows: true,
    camStart: [0, 1.1, 5.5],
    camEnd: [0, 1.08, 5.3],
    targetStart: [0, 1, 0],
    targetEnd: [0.25, 1, 0],
    fov: 35,
  },
  {
    id: 'contact',
    label: 'Contact',
    heightVh: 180,
    bgInner: '#0C123B',
    bgOuter: TOKENS.void,
    theme: 'dark',
    vignetteDarkness: 0.5,
    contactShadows: true,
    camStart: [0, 2.4, 6.2],
    camEnd: [0, 2.55, 6.8],
    targetStart: [0, 0.5, 0],
    targetEnd: [0.2, 0.45, 0],
    fov: 35,
  },
] as const;

export const ROOM_MAP: Record<RoomId, RoomSpec> = ROOMS.reduce(
  (acc, room) => {
    acc[room.id] = room;
    return acc;
  },
  {} as Record<RoomId, RoomSpec>,
);

export const NAV_ROOMS: readonly RoomId[] = [
  'about',
  'work',
  'lab',
  'experience',
  'certificates',
  'contact',
];

export function getRoomIndex(id: RoomId): number {
  return ROOMS.findIndex((r) => r.id === id);
}

export function isRoomVisible(current: RoomId, candidate: RoomId): boolean {
  return Math.abs(getRoomIndex(current) - getRoomIndex(candidate)) <= 1;
}

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(a: Vec3Tuple, b: Vec3Tuple, t: number): Vec3Tuple {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function mixHex(hexA: string, hexB: string, t: number): string {
  const k = clamp01(t);
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  const r = Math.round(lerp(r1, r2, k));
  const g = Math.round(lerp(g1, g2, k));
  const b = Math.round(lerp(b1, b2, k));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export interface RoomVisualState {
  camera: Vec3Tuple;
  target: Vec3Tuple;
  fov: number;
  bgInner: string;
  bgOuter: string;
  vignetteDarkness: number;
}

export function computeRoomVisuals(
  roomId: RoomId,
  localRaw: number,
  activeProjectIndex: number,
): RoomVisualState {
  const idx = getRoomIndex(roomId);
  const current = ROOMS[idx] ?? ROOMS[0];
  const prev = idx > 0 ? ROOMS[idx - 1] : null;
  const local = clamp01(localRaw);

  let curBgInner = current.bgInner;
  let curBgOuter = current.bgOuter;

  if (current.id === 'work') {
    const project = projects[Math.max(0, Math.min(projects.length - 1, activeProjectIndex))];
    if (project) {
      curBgOuter = mixHex(TOKENS.void, project.accent, 0.12);
      curBgInner = mixHex('#0E1542', project.accent, 0.18);
    }
  }

  const ownCam = lerpVec3(current.camStart, current.camEnd, local);
  const ownTarget = lerpVec3(current.targetStart, current.targetEnd, local);

  if (!prev || local >= 0.15) {
    return {
      camera: ownCam,
      target: ownTarget,
      fov: current.fov,
      bgInner: curBgInner,
      bgOuter: curBgOuter,
      vignetteDarkness: current.vignetteDarkness,
    };
  }

  const blend = smoothstep(0, 0.15, local);
  let prevBgInner = prev.bgInner;
  let prevBgOuter = prev.bgOuter;
  if (prev.id === 'work') {
    const lastProject = projects[projects.length - 1];
    prevBgOuter = mixHex(TOKENS.void, lastProject.accent, 0.12);
    prevBgInner = mixHex('#0E1542', lastProject.accent, 0.18);
  }

  return {
    camera: lerpVec3(prev.camEnd, ownCam, blend),
    target: lerpVec3(prev.targetEnd, ownTarget, blend),
    fov: lerp(prev.fov, current.fov, blend),
    bgInner: mixHex(prevBgInner, curBgInner, blend),
    bgOuter: mixHex(prevBgOuter, curBgOuter, blend),
    vignetteDarkness: lerp(prev.vignetteDarkness, current.vignetteDarkness, blend),
  };
}
