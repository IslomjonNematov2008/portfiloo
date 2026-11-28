import * as THREE from 'three';
import { PlanetTextureStyle } from '../data/projects';

export interface PlanetTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  cloudMap?: THREE.CanvasTexture;
  ringMap?: THREE.CanvasTexture;
}

// Deterministic pseudo-random and 2D value noise for crisp procedural planetology
function hash2(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

// Tileable horizontal noise along longitude u in [0, 1]
function sphericalFbm(u: number, v: number, seed: number, scale = 4, octaves = 5): number {
  const angle = u * Math.PI * 2;
  const nx = Math.cos(angle) * scale;
  const nz = Math.sin(angle) * scale;
  const ny = (v - 0.5) * Math.PI * scale;

  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    const n1 = smoothNoise(nx * freq + ny * 0.35 * freq, nz * freq - ny * 0.45 * freq, seed + i * 17);
    const n2 = smoothNoise(nz * freq * 0.8 + 13.1, ny * freq + nx * 0.4 * freq, seed + i * 31 + 5);
    value += ((n1 + n2) * 0.5) * amp;
    freq *= 2.05;
    amp *= 0.5;
  }
  return value;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function lerpRgb(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

export function generatePlanetTextures(
  style: PlanetTextureStyle,
  primaryHex: string,
  secondaryHex: string,
  maxAnisotropy: number,
  seedOffset: number,
): PlanetTextureSet {
  const width = 512;
  const height = 256;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const albedoCtx = albedoCanvas.getContext('2d')!;
  const albedoImg = albedoCtx.createImageData(width, height);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(width, height);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(width, height);

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const emissiveCtx = emissiveCanvas.getContext('2d')!;
  const emissiveImg = emissiveCtx.createImageData(width, height);

  const primary = hexToRgb(primaryHex);
  const secondary = hexToRgb(secondaryHex);
  const seed = 11 + seedOffset * 29;

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    const polarFactor = Math.abs(v - 0.5) * 2; // 0 at equator, 1 at poles

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const idx = (y * width + x) * 4;

      const baseN = sphericalFbm(u, v, seed, 3.6, 5);
      const detailN = sphericalFbm(u, v, seed + 101, 9.5, 4);

      let rgb: [number, number, number] = [20, 30, 50];
      let bumpVal = 128;
      let roughVal = 180;
      let emRgb: [number, number, number] = [0, 0, 0];

      if (style === 'cyber-volcanic') {
        // Obsidian tectonic plates with glowing cyan plasma fissures
        const ridge = 1 - Math.abs(baseN * 2 - 1);
        const fissure = Math.pow(Math.max(0, ridge - 0.68) / 0.32, 2.2);
        const crust = lerpRgb([11, 15, 28], [30, 41, 68], detailN);
        rgb = lerpRgb(crust, secondary, fissure * 0.9);
        bumpVal = Math.round(lerp(220, 40, fissure) - detailN * 35);
        roughVal = Math.round(lerp(215, 65, fissure));
        emRgb = [
          Math.round(secondary[0] * fissure * 0.95),
          Math.round(secondary[1] * fissure * 0.95),
          Math.round(secondary[2] * fissure * 0.95),
        ];
      } else if (style === 'circuit-ecumenopolis') {
        // Dark sapphire world with geometric grid continents & illuminated tech nodes
        const continent = baseN > 0.48 ? 1 : 0;
        const gridU = Math.abs(Math.sin(u * Math.PI * 36)) > 0.92;
        const gridV = Math.abs(Math.sin(v * Math.PI * 18)) > 0.92;
        const circuit = continent && (gridU || gridV) && detailN > 0.45 ? 1 : 0;
        const ocean = lerpRgb([6, 15, 36], [14, 34, 68], detailN);
        const land = lerpRgb([18, 36, 66], [36, 68, 114], detailN);
        rgb = continent ? lerpRgb(land, secondary, circuit * 0.85) : ocean;
        bumpVal = continent ? (circuit ? 210 : 165) : 75;
        roughVal = continent ? (circuit ? 75 : 195) : 55;
        if (circuit) {
          emRgb = [
            Math.round(secondary[0] * 0.85),
            Math.round(secondary[1] * 0.85),
            Math.round(secondary[2] * 0.85),
          ];
        }
      } else if (style === 'bioluminescent-coral') {
        // Deep teal oceans, coral-teal archipelagos, and glowing bioluminescent shorelines
        const heightVal = baseN * 0.75 + detailN * 0.25;
        const shore = Math.exp(-Math.pow((heightVal - 0.54) * 18, 2));
        if (heightVal < 0.52) {
          rgb = lerpRgb([7, 32, 48], [13, 86, 108], heightVal / 0.52);
          bumpVal = 70;
          roughVal = 50;
        } else {
          rgb = lerpRgb([18, 116, 118], [126, 232, 210], (heightVal - 0.52) / 0.48);
          bumpVal = Math.round(140 + (heightVal - 0.52) * 200);
          roughVal = 175;
        }
        rgb = lerpRgb(rgb, [94, 234, 212], shore * 0.65);
        emRgb = [
          Math.round(45 * shore),
          Math.round(212 * shore),
          Math.round(191 * shore),
        ];
      } else if (style === 'pelagic-hydro') {
        // Pelagic deep-blue ocean planet with icy polar caps and crisp hydro currents
        const current = Math.sin(v * 24 + baseN * 8) * 0.5 + 0.5;
        const ice = smoothstepNum(0.76, 0.92, polarFactor + (detailN - 0.5) * 0.14);
        const ocean = lerpRgb([6, 36, 72], [28, 118, 210], baseN * 0.6 + current * 0.4);
        const island = baseN > 0.69 ? (baseN - 0.69) / 0.31 : 0;
        rgb = lerpRgb(ocean, [110, 175, 225], island * 0.8);
        rgb = lerpRgb(rgb, [232, 245, 255], ice);
        bumpVal = Math.round(lerp(80, 195, Math.max(island, ice)));
        roughVal = Math.round(lerp(42, 165, Math.max(island, ice)));
        emRgb = [
          Math.round(25 * (1 - ice) * current * 0.35),
          Math.round(130 * (1 - ice) * current * 0.35),
          Math.round(235 * (1 - ice) * current * 0.35),
        ];
      } else if (style === 'crystalline-terran') {
        // Indigo-violet rocky continents with luminous aurora polar bands
        const land = smoothstepNum(0.47, 0.55, baseN);
        const ocean = lerpRgb([16, 18, 52], [35, 42, 98], detailN);
        const rock = lerpRgb([46, 52, 118], [139, 148, 248], detailN);
        const aurora =
          smoothstepNum(0.55, 0.78, polarFactor) *
          (1 - smoothstepNum(0.85, 0.98, polarFactor)) *
          detailN;
        rgb = lerpRgb(ocean, rock, land);
        rgb = lerpRgb(rgb, [56, 224, 245], aurora * 0.75);
        bumpVal = Math.round(lerp(75, 220, land));
        roughVal = Math.round(lerp(60, 200, land));
        emRgb = [
          Math.round(56 * aurora * 0.9),
          Math.round(220 * aurora * 0.9),
          Math.round(248 * aurora * 0.9),
        ];
      } else if (style === 'banded-gas-giant') {
        // Turbulent amber, slate-teal & gold atmospheric bands with cyclonic ovals
        const warp = (baseN - 0.5) * 0.14 + (detailN - 0.5) * 0.05;
        const lat = v + warp;
        const band1 = Math.sin(lat * Math.PI * 14) * 0.5 + 0.5;
        const band2 = Math.cos(lat * Math.PI * 26 + u * 2) * 0.5 + 0.5;
        const storm = Math.exp(-Math.pow((u - 0.38) * 9, 2) - Math.pow((v - 0.58) * 14, 2));
        const colA = lerpRgb([24, 34, 52], [180, 115, 32], band1);
        const colB = lerpRgb(colA, [245, 195, 92], band2 * 0.55);
        rgb = lerpRgb(colB, [254, 240, 180], storm * 0.85);
        bumpVal = Math.round(115 + band1 * 45 + storm * 50);
        roughVal = 135;
        emRgb = [
          Math.round(220 * storm * 0.25),
          Math.round(145 * storm * 0.25),
          Math.round(45 * storm * 0.25),
        ];
      } else {
        // emerald-marble: Serene emerald-jade oceans, alabaster marble plateaus & gold veins
        const swirl = sphericalFbm(u + baseN * 0.12, v + detailN * 0.08, seed + 55, 4.5, 4);
        const vein = Math.pow(1 - Math.abs(swirl * 2 - 1), 6);
        const baseJade = lerpRgb(primary, secondary, baseN * 0.75 + detailN * 0.25);
        rgb = lerpRgb(baseJade, [235, 250, 245], Math.max(0, swirl - 0.62) * 1.8);
        rgb = lerpRgb(rgb, [242, 208, 120], vein * 0.7);
        bumpVal = Math.round(110 + swirl * 90);
        roughVal = Math.round(lerp(150, 80, vein));
        emRgb = [
          Math.round(52 * vein * 0.35),
          Math.round(211 * vein * 0.35),
          Math.round(153 * vein * 0.35),
        ];
      }

      albedoImg.data[idx] = rgb[0];
      albedoImg.data[idx + 1] = rgb[1];
      albedoImg.data[idx + 2] = rgb[2];
      albedoImg.data[idx + 3] = 255;

      bumpImg.data[idx] = bumpVal;
      bumpImg.data[idx + 1] = bumpVal;
      bumpImg.data[idx + 2] = bumpVal;
      bumpImg.data[idx + 3] = 255;

      roughImg.data[idx] = roughVal;
      roughImg.data[idx + 1] = roughVal;
      roughImg.data[idx + 2] = roughVal;
      roughImg.data[idx + 3] = 255;

      emissiveImg.data[idx] = emRgb[0];
      emissiveImg.data[idx + 1] = emRgb[1];
      emissiveImg.data[idx + 2] = emRgb[2];
      emissiveImg.data[idx + 3] = 255;
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  emissiveCtx.putImageData(emissiveImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;

  const result: PlanetTextureSet = {
    map,
    bumpMap,
    roughnessMap,
    emissiveMap,
  };

  if (
    style === 'bioluminescent-coral' ||
    style === 'pelagic-hydro' ||
    style === 'crystalline-terran' ||
    style === 'emerald-marble'
  ) {
    result.cloudMap = generateCloudTexture(seed + 211);
  }

  if (
    style === 'circuit-ecumenopolis' ||
    style === 'bioluminescent-coral' ||
    style === 'crystalline-terran' ||
    style === 'emerald-marble'
  ) {
    result.ringMap = generateRingTexture(secondaryHex);
  }

  return result;
}

function smoothstepNum(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function generateCloudTexture(seed: number): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const idx = (y * width + x) * 4;
      const n = sphericalFbm(u, v, seed, 5.2, 4);
      const alpha = Math.max(0, (n - 0.54) / 0.46);
      img.data[idx] = 232;
      img.data[idx + 1] = 246;
      img.data[idx + 2] = 255;
      img.data[idx + 3] = Math.round(Math.pow(alpha, 1.35) * 195);
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function generateRingTexture(accentHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const [r, g, b] = hexToRgb(accentHex);

  const img = ctx.createImageData(size, 32);
  for (let x = 0; x < size; x++) {
    const t = x / (size - 1);
    // Concentric radial bands with Cassini-like gaps
    const envelope = Math.sin(t * Math.PI);
    const gap = Math.abs(t - 0.62) < 0.045 ? 0.1 : 1;
    const fineBands = Math.sin(t * 95) * 0.25 + 0.75;
    const alpha = Math.max(0, Math.min(1, envelope * gap * fineBands * 0.78));

    for (let y = 0; y < 32; y++) {
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(lerp(200, r, 0.75));
      img.data[idx + 1] = Math.round(lerp(225, g, 0.75));
      img.data[idx + 2] = Math.round(lerp(255, b, 0.75));
      img.data[idx + 3] = Math.round(alpha * 255);
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function generateStarGlowSprite(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.18, 'rgba(165, 243, 252, 0.85)');
  grad.addColorStop(0.45, 'rgba(14, 165, 233, 0.24)');
  grad.addColorStop(1, 'rgba(4, 7, 17, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function generateNebulaCloudTexture(
  c1: string,
  c2: string,
  seed: number,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const rgb1 = hexToRgb(c1);
  const rgb2 = hexToRgb(c2);

  for (let y = 0; y < size; y++) {
    const dy = (y / size - 0.5) * 2;
    for (let x = 0; x < size; x++) {
      const dx = (x / size - 0.5) * 2;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const falloff = Math.max(0, 1 - dist);
      const n = smoothNoise((x / size) * 5.5, (y / size) * 5.5, seed) * 0.65 +
        smoothNoise((x / size) * 11, (y / size) * 11, seed + 17) * 0.35;
      const alpha = Math.pow(falloff, 1.8) * n;
      const col = lerpRgb(rgb1, rgb2, n);
      const idx = (y * size + x) * 4;
      img.data[idx] = col[0];
      img.data[idx + 1] = col[1];
      img.data[idx + 2] = col[2];
      img.data[idx + 3] = Math.round(alpha * 160);
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
