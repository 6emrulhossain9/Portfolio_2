import * as THREE from 'three';

export interface LaptopMaterialSet {
  aluminium: THREE.MeshPhysicalMaterial;
  aluminiumDark: THREE.MeshPhysicalMaterial;
  keycap: THREE.MeshStandardMaterial;
  bezel: THREE.MeshPhysicalMaterial;
  board: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  chip: THREE.MeshPhysicalMaterial;
  glass: THREE.MeshPhysicalMaterial;
  copper: THREE.MeshStandardMaterial;
  battery: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  monogramBloom: THREE.MeshBasicMaterial;
  tracePulseBloom: THREE.MeshBasicMaterial;
  dispose: () => void;
}

let sharedSet: LaptopMaterialSet | null = null;

function createBrushedMetalBump(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const shade = 122 + Math.floor(Math.sin(y * 1.7) * 6 + ((y * 37) % 9) - 4);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

export function getLaptopMaterials(): LaptopMaterialSet {
  if (sharedSet) return sharedSet;

  const brushedBump = createBrushedMetalBump();

  // Exact spec PBR materials created once
  const aluminium = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#A9ADB8'),
    metalness: 1,
    roughness: 0.28,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
    bumpMap: brushedBump,
    bumpScale: 0.0025,
  });

  const aluminiumDark = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#474C59'),
    metalness: 0.92,
    roughness: 0.36,
    clearcoat: 0.25,
  });

  const keycap = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#16171F'),
    roughness: 0.55,
    metalness: 0.1,
  });

  const bezel = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#050508'),
    roughness: 0.15,
    metalness: 0.1,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });

  const board = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0C1013'),
    roughness: 0.7,
    metalness: 0.12,
  });

  const gold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#D8AA58'),
    metalness: 1,
    roughness: 0.3,
  });

  const chip = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#121319'),
    roughness: 0.35,
    metalness: 0.2,
    clearcoat: 0.5,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    transparent: true,
    opacity: 0.08,
    roughness: 0.02,
    metalness: 0,
    clearcoat: 1,
    envMapIntensity: 1.5,
    depthWrite: false,
  });

  const copper = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#B8734B'),
    metalness: 0.95,
    roughness: 0.28,
  });

  const battery = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#181B26'),
    roughness: 0.62,
    metalness: 0.25,
  });

  const rubber = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0D0E14'),
    roughness: 0.88,
    metalness: 0,
  });

  // HDR values > 1.0 so ONLY designated highlights bloom
  const monogramBloom = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.75, 1.32, 0.32),
    toneMapped: false,
  });

  const tracePulseBloom = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.68, 1.65, 1.52),
    toneMapped: false,
  });

  const allMaterials = [
    aluminium,
    aluminiumDark,
    keycap,
    bezel,
    board,
    gold,
    chip,
    glass,
    copper,
    battery,
    rubber,
    monogramBloom,
    tracePulseBloom,
  ];

  sharedSet = {
    aluminium,
    aluminiumDark,
    keycap,
    bezel,
    board,
    gold,
    chip,
    glass,
    copper,
    battery,
    rubber,
    monogramBloom,
    tracePulseBloom,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
      brushedBump?.dispose();
      sharedSet = null;
    },
  };

  return sharedSet;
}
