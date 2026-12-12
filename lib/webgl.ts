import * as THREE from 'three';

export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return true;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Creates a rounded rectangle THREE.Shape centered around (0, 0).
 */
export function createRoundedRectShape(
  width: number,
  height: number,
  radius: number,
): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.9, hh * 0.9);

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  return shape;
}

/**
 * Creates a cleanly bevelled, centered extruded slab geometry (no raw BoxGeometry).
 * Oriented in XZ plane (thickness along Y) when `horizontal` is true, or XY plane (thickness along Z).
 */
export function createBevelledSlab(
  width: number,
  height: number,
  depth: number,
  cornerRadius: number,
  bevelSize = 0.014,
  bevelThickness = 0.014,
  bevelSegments = 4,
): THREE.ExtrudeGeometry {
  const innerW = Math.max(0.01, width - bevelSize * 2);
  const innerH = Math.max(0.01, height - bevelSize * 2);
  const innerD = Math.max(0.002, depth - bevelThickness * 2);
  const shape = createRoundedRectShape(innerW, innerH, Math.max(0.002, cornerRadius - bevelSize));

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: innerD,
    bevelEnabled: true,
    bevelSegments,
    steps: 1,
    bevelSize,
    bevelThickness,
    curveSegments: 16,
  });

  geom.center();
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a soft procedural radial contact shadow CanvasTexture (zero external assets).
 */
export function createRadialShadowTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.05,
      size / 2,
      size / 2,
      size * 0.5,
    );
    grad.addColorStop(0, 'rgba(3, 5, 20, 0.58)');
    grad.addColorStop(0.55, 'rgba(3, 5, 20, 0.24)');
    grad.addColorStop(1, 'rgba(3, 5, 20, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
