import * as THREE from 'three';

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.65)');
  grad.addColorStop(0.6, 'rgba(0,0,0,0.28)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodFloorTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3A281E';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? '#4a3326' : '#39271d';
    ctx.fillRect(0, y, 256, 30);
    // Warm woodgrain streaks & top bevel highlight
    ctx.fillStyle = 'rgba(255, 224, 185, 0.06)';
    ctx.fillRect(0, y + 1, 256, 2);
    for (let g = 0; g < 6; g++) {
      ctx.fillStyle = g % 2 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(180,120,75,0.08)';
      ctx.fillRect((g * 43 + y) % 240, y + 6 + g * 3, 72, 1.5);
    }
    ctx.fillStyle = '#20140e';
    ctx.fillRect(0, y + 30, 256, 2);
    const splitX = ((y * 3) % 180) + 32;
    ctx.fillRect(splitX, y, 2, 30);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createAsphaltTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b2029';
  ctx.fillRect(0, 0, 256, 256);

  // Tire wear lanes
  ctx.fillStyle = 'rgba(10, 14, 20, 0.24)';
  ctx.fillRect(36, 0, 56, 256);
  ctx.fillRect(164, 0, 56, 256);

  // Fine mineral & stone aggregate grit
  for (let i = 0; i < 1600; i++) {
    const x = (i * 73 + (i % 7) * 11) % 256;
    const y = (i * 137 + (i % 5) * 17) % 256;
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(255,255,255,0.055)'
        : i % 2 === 0
          ? 'rgba(148,163,184,0.045)'
          : 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 12);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBuildingFacadeTexture(
  baseHex: string,
  windowHex: string,
  maxAnisotropy = 4,
  neonHex = '#FF4D94'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Vertical Art Deco pilasters + architectural floor bands
  ctx.fillStyle = 'rgba(255,255,255,0.075)';
  for (let col = 0; col < 4; col++) {
    ctx.fillRect(8 + col * 62, 0, 10, 256);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let row = 0; row < 4; row++) {
    ctx.fillRect(0, 24 + row * 52, 256, 3);
  }

  // Art Deco horizontal trim & pastel neon strip
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(0, 10, 256, 5);
  ctx.fillRect(0, 240, 256, 6);
  ctx.fillStyle = neonHex;
  ctx.globalAlpha = 0.78;
  ctx.fillRect(0, 17, 256, 3);
  ctx.globalAlpha = 1;

  // Lit Art Deco windows grid with inner mullions, sills & warm interior gradient
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = 24 + col * 60;
      const wy = 32 + row * 52;
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(wx - 3, wy - 2, 38, 35);
      const lit = (row + col * 3) % 3 !== 0;
      if (lit) {
        const wGrad = ctx.createLinearGradient(wx, wy, wx, wy + 30);
        wGrad.addColorStop(0, windowHex);
        wGrad.addColorStop(1, 'rgba(255,255,255,0.55)');
        ctx.fillStyle = wGrad;
      } else {
        ctx.fillStyle = '#0f1420';
      }
      ctx.fillRect(wx, wy, 32, 30);
      // Window crossbars & bottom stone sill
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.fillRect(wx + 15, wy, 2, 30);
      ctx.fillRect(wx, wy + 14, 32, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(wx - 4, wy + 30, 40, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSidewalkTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2d323c';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      ctx.fillStyle = (x + y) % 128 === 0 ? '#4b5260' : '#414754';
      ctx.fillRect(x + 2, y + 2, 60, 60);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(x + 2, y + 2, 60, 2);
      ctx.fillRect(x + 2, y + 2, 2, 60);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + 2, y + 60, 60, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createViceSignTexture(
  text: string,
  bgColor: string,
  textColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = textColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = textColor;
  ctx.font = '800 42px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66, 456);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBillboardTexture(
  headline: string,
  subline: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#160d2b');
  grad.addColorStop(0.55, '#3b1548');
  grad.addColorStop(1, '#0b101b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Retro sunset sun circle
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.arc(415, 110, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 50px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(headline, 256, 112, 464);

  ctx.fillStyle = accentHex;
  ctx.font = '700 26px sans-serif';
  ctx.fillText(subline, 256, 174, 464);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSunsetSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#160b2c');
  grad.addColorStop(0.28, '#4c1d6e');
  grad.addColorStop(0.46, '#9d174d');
  grad.addColorStop(0.60, '#ec4899');
  grad.addColorStop(0.74, '#f97316');
  grad.addColorStop(0.88, '#fbbf24');
  grad.addColorStop(1, '#fef08a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Glowing sunset solar orb halo on horizon
  const sunGlow = ctx.createRadialGradient(128, 152, 6, 128, 152, 68);
  sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
  sunGlow.addColorStop(0.35, 'rgba(249, 115, 22, 0.55)');
  sunGlow.addColorStop(1, 'rgba(236, 72, 153, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 80, 256, 150);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNewYearTvScreenTexture(): {
  texture: THREE.CanvasTexture;
  update: (time: number, tvOn?: boolean, channelIndex?: number) => void;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  let lastChannel = -1;
  let lastOn = true;

  const update = (time: number, tvOn = true, channelIndex = 0) => {
    const ch = ((channelIndex % 3) + 3) % 3;
    if (!tvOn && !lastOn && lastChannel === ch) return;
    lastOn = tvOn;
    lastChannel = ch;

    if (!tvOn) {
      ctx.fillStyle = '#07090d';
      ctx.fillRect(0, 0, 256, 144);
      ctx.fillStyle = '#141922';
      ctx.fillRect(10, 10, 236, 124);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(240, 134, 3, 0, Math.PI * 2);
      ctx.fill();
      texture.needsUpdate = true;
      return;
    }

    if (ch === 0) {
      ctx.fillStyle = '#090C18';
      ctx.fillRect(0, 0, 256, 144);
      const colors = ['#F5A623', '#FF4D94', '#38BDF8', '#FDE047'];
      for (let i = 0; i < 4; i++) {
        const phase = (time * 0.9 + i * 0.25) % 1;
        const cx = 42 + i * 56;
        const cy = 36 + (i % 2) * 20;
        const r = phase * 26;
        ctx.strokeStyle = colors[i];
        ctx.globalAlpha = 1 - phase;
        ctx.lineWidth = 2;
        for (let a = 0; a < 8; a++) {
          const ang = (Math.PI * 2 * a) / 8;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * r * 0.3, cy + Math.sin(ang) * r * 0.3);
          ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HAPPY NEW YEAR!', 128, 102);
      ctx.fillStyle = '#F5A623';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('CH 1 • NAZIM & ALINA LIVE', 128, 122);
    } else if (ch === 1) {
      ctx.fillStyle = '#071b24';
      ctx.fillRect(0, 0, 256, 144);
      const barColors = ['#10b981', '#38bdf8', '#f59e0b', '#ef4444'];
      for (let i = 0; i < 6; i++) {
        const h = 24 + Math.abs(Math.sin(time * 2.4 + i * 0.9)) * 46;
        ctx.fillStyle = barColors[i % barColors.length];
        ctx.fillRect(28 + i * 34, 86 - h, 22, h);
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VICE GRAND PRIX', 128, 112);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('CH 2 • SUPERCAR TELEMETRY', 128, 130);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, 144);
      grad.addColorStop(0, '#311042');
      grad.addColorStop(1, '#9d174d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 144);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(128 + Math.sin(time * 0.7) * 28, 48, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VICE SKYLINE NEWS', 128, 104);
      ctx.fillStyle = '#fbcfe8';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('CH 3 • OCEAN WEATHER HD', 128, 124);
    }

    texture.needsUpdate = true;
  };

  update(0, true, 0);
  return { texture, update };
}

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface CityPackTextures {
  road: THREE.Texture;
  grass: THREE.Texture;
  water: THREE.Texture;
  sidewalk: THREE.Texture;
  crosswalk: THREE.Texture;
  dispose: () => void;
}

export function loadCityPackTextures(maxAniso = 4): CityPackTextures {
  const loader = new THREE.TextureLoader();
  const loadTex = (url: string, repX: number, repY: number) => {
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    tex.anisotropy = Math.min(8, maxAniso);
    return tex;
  };

  const road = loadTex('/textures/city/road.jpg', 54, 54);
  const grass = loadTex('/textures/city/grass.jpg', 12, 12);
  const water = loadTex('/textures/city/water.jpg', 24, 36);
  const sidewalk = loadTex('/textures/city/sidewalk.jpg', 14, 14);
  const crosswalk = loadTex('/textures/city/crosswalk.jpg', 1, 1);

  return {
    road,
    grass,
    water,
    sidewalk,
    crosswalk,
    dispose: () => {
      road.dispose();
      grass.dispose();
      water.dispose();
      sidewalk.dispose();
      crosswalk.dispose();
    },
  };
}

export function createLuxuryMarbleTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#efe7dc';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      ctx.fillStyle = (x + y) % 128 === 0 ? '#f8f2ea' : '#ebe1d3';
      ctx.fillRect(x + 1, y + 1, 62, 62);
      ctx.strokeStyle = 'rgba(180, 145, 95, 0.32)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 12 + ((x * 3) % 16));
      ctx.bezierCurveTo(
        x + 28,
        y + 30,
        x + 42,
        y + 18,
        x + 56,
        y + 48
      );
      ctx.stroke();

      // Secondary delicate marble veining
      ctx.strokeStyle = 'rgba(130, 115, 95, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 14, y + 50);
      ctx.quadraticCurveTo(x + 34, y + 32, x + 52, y + 14);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 7);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCheckeredDinerTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      const dark = ((x / 32) + (y / 32)) % 2 === 0;
      ctx.fillStyle = dark ? '#111827' : '#f1f5f9';
      ctx.fillRect(x, y, 32, 32);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createAirportRunwayTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle tire rubber wear along center
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.fillRect(40, 88, 432, 80);

  // Yellow shoulder lines
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 12, 512, 6);
  ctx.fillRect(0, 238, 512, 6);

  // Threshold piano keys at both ends
  ctx.fillStyle = '#f8fafc';
  for (let y = 26; y <= 214; y += 26) {
    ctx.fillRect(14, y, 34, 14);
    ctx.fillRect(464, y, 34, 14);
  }

  // Centerline dashes
  for (let x = 76; x < 436; x += 44) {
    ctx.fillRect(x, 123, 24, 10);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPoolCausticTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#06b6d4');
  grad.addColorStop(1, '#0284c7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(224, 242, 254, 0.42)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const cx = ((i * 59) % 240) + 8;
    const cy = ((i * 97) % 240) + 8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 24, 12, (i * 0.4) % Math.PI, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createKitchenTileTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      ctx.fillStyle = ((x / 32) + (y / 32)) % 2 === 0 ? '#f8fafc' : '#dbe3ee';
      ctx.fillRect(x + 1, y + 1, 30, 30);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(x + 1, y + 1, 30, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createDynamicSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  let prevKey = '';
  const stars: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < 95; i++) {
    stars.push({
      x: (i * 73 + 19) % 512,
      y: (i * 41 + 11) % 150,
      r: (i % 3) * 0.55 + 0.6,
    });
  }

  const update = (
    topHex: string,
    horizonHex: string,
    showStars: boolean,
    isSunsetOrDawn: boolean
  ) => {
    const key = `${topHex}|${horizonHex}|${showStars}|${isSunsetOrDawn}`;
    if (key === prevKey) return;
    prevKey = key;

    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, topHex);
    grad.addColorStop(0.68, horizonHex);
    grad.addColorStop(1, horizonHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    if (showStars) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (const s of stars) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (isSunsetOrDawn) {
      const glow = ctx.createRadialGradient(256, 185, 8, 256, 185, 110);
      glow.addColorStop(0, 'rgba(253, 224, 71, 0.92)');
      glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(100, 70, 312, 180);
    }

    texture.needsUpdate = true;
  };

  update('#0284c7', '#bae6fd', false, false);
  return { texture, update };
}

export function createGamingScreenTexture(): {
  texture: THREE.CanvasTexture;
  update: (time: number, capyBoost?: boolean) => void;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const update = (time: number, capyBoost = false) => {
    const hue = Math.floor((time * 70) % 360);
    const grad = ctx.createLinearGradient(0, 0, 256, 144);
    grad.addColorStop(0, '#090d16');
    grad.addColorStop(1, `hsla(${hue}, 70%, 16%, 1)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 144);

    // RGB border
    ctx.strokeStyle = `hsl(${hue}, 95%, 60%)`;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 136);

    // Performance bars
    for (let i = 0; i < 6; i++) {
      const barH = 18 + Math.abs(Math.sin(time * 3.2 + i * 0.7)) * 42;
      ctx.fillStyle = `hsl(${(hue + i * 48) % 360}, 92%, 62%)`;
      ctx.fillRect(24 + i * 36, 98 - barH, 22, barH);
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      capyBoost ? 'RTX 5090 CAPY EDITION · 480 FPS' : 'ULTIMATE RGB GAMING RIG · 240 FPS',
      128,
      26
    );
    ctx.fillStyle = '#FDE047';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('CAPY BUDDY ONLINE · STREAM LIVE', 128, 126);

    texture.needsUpdate = true;
  };

  update(0, false);
  return { texture, update };
}

export function createVillageGroundTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#5c7c3e';
  ctx.fillRect(0, 0, 256, 256);

  // Earthy rural soil & grass tufts
  for (let i = 0; i < 240; i++) {
    const x = (i * 53) % 256;
    const y = (i * 89) % 256;
    ctx.fillStyle = i % 3 === 0 ? '#7b5e3b' : '#4a6b30';
    ctx.fillRect(x, y, 8, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}




