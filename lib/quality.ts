export interface QualityProfile {
  isSoftwareGl: boolean;
  isMobile: boolean;
  high: boolean;
  maxDpr: number;
  reducedMotion: boolean;
  contactShadowsResolution: number;
  stoneCount: number;
  glyphCount: number;
}

let cachedProfile: QualityProfile | null = null;

function probeSoftwareGl(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function detectQuality(): QualityProfile {
  if (cachedProfile) return cachedProfile;
  if (typeof window === 'undefined') {
    return {
      isSoftwareGl: false,
      isMobile: false,
      high: true,
      maxDpr: 2,
      reducedMotion: false,
      contactShadowsResolution: 512,
      stoneCount: 168,
      glyphCount: 140,
    };
  }

  const isSoftwareGl = probeSoftwareGl();
  const isMobile =
    window.innerWidth < 768 ||
    window.matchMedia('(pointer: coarse)').matches;
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  const high = !isSoftwareGl && !isMobile;

  cachedProfile = {
    isSoftwareGl,
    isMobile,
    high,
    maxDpr: isSoftwareGl ? 1 : isMobile ? 1.5 : Math.min(window.devicePixelRatio || 1, 2),
    reducedMotion,
    contactShadowsResolution: isMobile ? 256 : 512,
    stoneCount: 168,
    glyphCount: 140,
  };

  return cachedProfile;
}
