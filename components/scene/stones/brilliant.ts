import * as THREE from 'three';

export interface StoneTarget {
  target: [number, number, number];
  scatter: [number, number, number];
  scale: number;
  phase: number;
}

/**
 * Builds a true faceted brilliant-cut gemstone BufferGeometry:
 * flat octagonal table, angled crown facets, girdle edge, tapered pavilion facets, pointed culet.
 */
export function createBrilliantGeometry(radius = 0.062, segments = 8): THREE.BufferGeometry {
  const tableR = radius * 0.56;
  const girdleR = radius;
  const tableY = radius * 0.36;
  const girdleY = radius * 0.04;
  const culetY = -radius * 0.72;

  const positions: number[] = [];

  const pushTri = (
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    cx: number,
    cy: number,
    cz: number,
  ) => {
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  };

  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;

    const tx0 = Math.cos(a0) * tableR;
    const tz0 = Math.sin(a0) * tableR;
    const tx1 = Math.cos(a1) * tableR;
    const tz1 = Math.sin(a1) * tableR;

    const gx0 = Math.cos(a0) * girdleR;
    const gz0 = Math.sin(a0) * girdleR;
    const gx1 = Math.cos(a1) * girdleR;
    const gz1 = Math.sin(a1) * girdleR;

    // Top table facet
    pushTri(0, tableY, 0, tx1, tableY, tz1, tx0, tableY, tz0);

    // Crown bezel facets (2 tris per segment)
    pushTri(tx0, tableY, tz0, tx1, tableY, tz1, gx1, girdleY, gz1);
    pushTri(tx0, tableY, tz0, gx1, girdleY, gz1, gx0, girdleY, gz0);

    // Pavilion facets converging to culet
    pushTri(gx0, girdleY, gz0, gx1, girdleY, gz1, 0, culetY, 0);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates deterministic rhinestone setting coordinates forming Emrul's "EH" monogram
 * plus surrounding halo stones, together with smooth scattered start coordinates.
 */
export function generateMonogramTargets(count = 168): StoneTarget[] {
  const monogramPts: [number, number][] = [];

  const pushSegment = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    steps: number,
  ) => {
    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      monogramPts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
    }
  };

  // Letter E (double-row precision rhinestone CAD setting)
  pushSegment(-1.15, -0.78, -1.15, 0.78, 13);
  pushSegment(-1.02, -0.78, -1.02, 0.78, 13);
  pushSegment(-1.02, 0.78, -0.26, 0.78, 7);
  pushSegment(-1.02, 0.65, -0.26, 0.65, 6);
  pushSegment(-1.02, 0.04, -0.4, 0.04, 6);
  pushSegment(-1.02, -0.09, -0.4, -0.09, 5);
  pushSegment(-1.02, -0.78, -0.26, -0.78, 7);
  pushSegment(-1.02, -0.65, -0.26, -0.65, 6);

  // Letter H
  pushSegment(0.22, -0.78, 0.22, 0.78, 13);
  pushSegment(0.35, -0.78, 0.35, 0.78, 13);
  pushSegment(0.35, 0.04, 0.98, 0.04, 6);
  pushSegment(0.35, -0.09, 0.98, -0.09, 5);
  pushSegment(0.98, -0.78, 0.98, 0.78, 13);
  pushSegment(1.11, -0.78, 1.11, 0.78, 13);

  // Subtle architectural corner accent stones framing the monogram
  const borderPts: [number, number][] = [];
  const haloCount = Math.max(0, count - monogramPts.length);
  for (let i = 0; i < haloCount; i++) {
    const a = (i / Math.max(1, haloCount)) * Math.PI * 2;
    borderPts.push([Math.cos(a) * 1.56, Math.sin(a) * 1.12]);
  }

  const combined = [...monogramPts, ...borderPts].slice(0, count);

  return combined.map(([mx, my], idx) => {
    const angle = idx * 2.3999632;
    const rad = 2.1 + (idx % 13) * 0.24;
    const sx = Math.cos(angle) * rad;
    const sy = Math.sin(angle) * rad * 0.78;
    const sz = ((idx % 11) - 5) * 0.42;

    const isBorder = idx >= monogramPts.length;
    return {
      target: [mx, my, isBorder ? -0.18 : 0.05],
      scatter: [sx, sy, sz],
      scale: isBorder ? 0.65 : 0.9 + (idx % 3) * 0.08,
      phase: idx * 0.37,
    };
  });
}
