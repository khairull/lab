/* =========================================================================
   LAB IPA SMP — IPA3D REAL-IMAGE PBR & DISSECTION ENGINE (Three.js r168)
   - Photorealistic PBR Materials (Procedural 512px Albedo + Normal + Roughness + Clearcoat)
   - IBL Studio Lighting (PMREM + RoomEnvironment + ACESFilmicToneMapping)
   - Real GLB/GLTF Loader (with Draco + caching) & Real 2K Texture Loader + Procedural Fallbacks
   - Lepas-Pasang (Detach/Attach), Exploded View, Isolate, X-Ray, Cross-Section Clipping
   - Crisp HTML/SVG 3D Callout Pins + Leader Lines + Auto-Focus + Mode Tantangan Rakit
   ========================================================================= */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

window.THREE_IPA = THREE;

/* ---------- Procedural Real-Image PBR Texture Cache ---------- */
const texCache = new Map();

function seededRand(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const PRESETS = {
  // --- Organic / Biology ---
  myocardium:   { base: '#9e232b', vein: '#591017', hi: '#c94b50', rough: 0.34, clearcoat: 0.58, fibers: true, seed: 101 },
  artery:       { base: '#c92a35', vein: '#7f1d1d', hi: '#ef5350', rough: 0.30, clearcoat: 0.65, fibers: true, seed: 102 },
  vein:         { base: '#3d4f8f', vein: '#1e2952', hi: '#6478bd', rough: 0.36, clearcoat: 0.52, fibers: true, seed: 103 },
  membrane:     { base: '#e09f2d', vein: '#925e0a', hi: '#fcd34d', rough: 0.28, clearcoat: 0.72, fibers: false, seed: 201 },
  cytoplasm:    { base: '#38bdf8', vein: '#0284c7', hi: '#bae6fd', rough: 0.15, clearcoat: 0.85, fibers: false, seed: 202 },
  cellulose:    { base: '#15803d', vein: '#0b4a22', hi: '#22c55e', rough: 0.52, clearcoat: 0.25, fibers: true, seed: 203 },
  chloroplast:  { base: '#16a34a', vein: '#0d5e2b', hi: '#4ade80', rough: 0.32, clearcoat: 0.60, fibers: false, seed: 204 },
  nucleus:      { base: '#6d28d9', vein: '#3b0764', hi: '#a78bfa', rough: 0.36, clearcoat: 0.50, pores: true, seed: 205 },
  nucleolus:    { base: '#4c1d95', vein: '#2e1065', hi: '#7c3aed', rough: 0.44, clearcoat: 0.35, pores: true, seed: 206 },
  mitochondria: { base: '#d9531e', vein: '#7c2d12', hi: '#fb923c', rough: 0.32, clearcoat: 0.62, fibers: true, seed: 207 },
  er:           { base: '#0284c7', vein: '#075985', hi: '#38bdf8', rough: 0.35, clearcoat: 0.52, pores: true, seed: 208 },
  golgi:        { base: '#d97706', vein: '#78350f', hi: '#fbbf24', rough: 0.32, clearcoat: 0.58, fibers: true, seed: 209 },
  vacuole:      { base: '#06b6d4', vein: '#0e7490', hi: '#a5f3fc', rough: 0.14, clearcoat: 0.90, fibers: false, seed: 210 },
  lysosome:     { base: '#db2777', vein: '#831843', hi: '#f472b6', rough: 0.28, clearcoat: 0.68, pores: true, seed: 211 },
  centriole:    { base: '#eab308', vein: '#854d0e', hi: '#fef08a', rough: 0.36, clearcoat: 0.45, fibers: true, seed: 212 },
  ribosome:     { base: '#0f766e', vein: '#134e4a', hi: '#2dd4bf', rough: 0.42, clearcoat: 0.30, pores: true, seed: 213 },
  liver:        { base: '#7c2d23', vein: '#4a150f', hi: '#a3483b', rough: 0.28, clearcoat: 0.68, pores: true, seed: 405 },
  gallbladder:  { base: '#15803d', vein: '#0b4a22', hi: '#4ade80', rough: 0.30, clearcoat: 0.65, fibers: false, seed: 406 },
  stomach:      { base: '#d97b74', vein: '#9c433d', hi: '#f5aba6', rough: 0.34, clearcoat: 0.60, fibers: true, seed: 407 },
  pancreas:     { base: '#e5b869', vein: '#a67b35', hi: '#fae0a8', rough: 0.45, clearcoat: 0.40, pores: true, seed: 408 },
  intestine:    { base: '#dba094', vein: '#9e6257', hi: '#f7cdc4', rough: 0.35, clearcoat: 0.58, fibers: true, seed: 409 },
  lung:         { base: '#d97e8c', vein: '#944353', hi: '#f2b1bc', rough: 0.44, clearcoat: 0.35, pores: true, seed: 401 },
  trachea:      { base: '#d6c3b4', vein: '#9c8675', hi: '#f2e6dc', rough: 0.38, clearcoat: 0.42, fibers: true, seed: 402 },
  cartilage:    { base: '#cbd5e1', vein: '#64748b', hi: '#f8fafc', rough: 0.34, clearcoat: 0.55, fibers: false, seed: 403 },
  kidney:       { base: '#8c3734', vein: '#521b19', hi: '#bf6562', rough: 0.30, clearcoat: 0.62, pores: true, seed: 404 },
  muscle:       { base: '#a6363c', vein: '#63171b', hi: '#d6676d', rough: 0.38, clearcoat: 0.45, fibers: true, seed: 410 },
  valve:        { base: '#f0dfcc', vein: '#b59c82', hi: '#fff7ed', rough: 0.28, clearcoat: 0.60, fibers: false, seed: 411 },
  septum:       { base: '#85242b', vein: '#4d1015', hi: '#b54a52', rough: 0.36, clearcoat: 0.50, fibers: true, seed: 412 },
  coronary:     { base: '#d92638', vein: '#85101d', hi: '#ff6b7a', rough: 0.25, clearcoat: 0.72, fibers: false, seed: 413 },
  dermis:       { base: '#e58e88', vein: '#b55650', hi: '#f9bdb9', rough: 0.42, clearcoat: 0.38, fibers: true, seed: 414 },
  bloodRed:     { base: '#b91c1c', vein: '#7f1d1d', hi: '#ef4444', rough: 0.24, clearcoat: 0.78, fibers: false, seed: 415 },
  bloodWhite:   { base: '#e2e8f0', vein: '#94a3b8', hi: '#ffffff', rough: 0.42, clearcoat: 0.35, pores: true, seed: 416 },
  platelet:     { base: '#d8b4fe', vein: '#7e22ce', hi: '#f3e8ff', rough: 0.35, clearcoat: 0.50, pores: true, seed: 417 },

  // --- Physics / Chemistry / Earth / Lab Equipment ---
  woodOak:         { base: '#a46b39', vein: '#5c3415', hi: '#cfa06b', rough: 0.58, clearcoat: 0.25, wood: true, seed: 601 },
  woodBench:       { base: '#7a4b26', vein: '#42230c', hi: '#a67247', rough: 0.52, clearcoat: 0.35, wood: true, seed: 602 },
  iceFrozen:       { base: '#bfe8ff', vein: '#6bb8e8', hi: '#ffffff', rough: 0.08, clearcoat: 0.96, cracks: true, seed: 603 },
  carpetWoven:     { base: '#8c2f39', vein: '#4d141c', hi: '#b8505b', rough: 0.92, clearcoat: 0.0, weave: true, seed: 604 },
  brushedCopper:   { base: '#c87344', vein: '#7a3c1c', hi: '#f2ab80', rough: 0.26, metalness: 0.88, clearcoat: 0.20, brushed: true, seed: 605 },
  brushedAluminum: { base: '#cbd5e1', vein: '#64748b', hi: '#f8fafc', rough: 0.28, metalness: 0.86, clearcoat: 0.18, brushed: true, seed: 606 },
  castIron:        { base: '#334155', vein: '#0f172a', hi: '#64748b', rough: 0.56, metalness: 0.72, clearcoat: 0.08, pores: true, seed: 607 },
  brushedBrass:    { base: '#d4a638', vein: '#855c12', hi: '#fde68a', rough: 0.25, metalness: 0.88, clearcoat: 0.28, brushed: true, seed: 608 },
  steelPolished:   { base: '#94a3b8', vein: '#475569', hi: '#e2e8f0', rough: 0.18, metalness: 0.92, clearcoat: 0.35, brushed: true, seed: 609 },
  porcelain:       { base: '#f8fafc', vein: '#cbd5e1', hi: '#ffffff', rough: 0.16, clearcoat: 0.88, pores: false, seed: 610 },
  glassLab:        { base: '#e0f2fe', vein: '#bae6fd', hi: '#ffffff', rough: 0.06, clearcoat: 0.96, metalness: 0.04, seed: 611 },
  sandQuartz:      { base: '#d9b982', vein: '#9e7c47', hi: '#f5e1b8', rough: 0.86, clearcoat: 0.0, pores: true, seed: 612 },
  soilStrata:      { base: '#5a3d28', vein: '#2e1d10', hi: '#8c6244', rough: 0.90, clearcoat: 0.0, pores: true, seed: 613 },
  rockCrust:       { base: '#57534e', vein: '#292524', hi: '#a8a29e', rough: 0.84, clearcoat: 0.04, cracks: true, pores: true, seed: 614 },
  magmaConvection: { base: '#dc2626', vein: '#7c2d12', hi: '#fb923c', rough: 0.42, clearcoat: 0.35, magma: true, seed: 615 },
  moltenCore:      { base: '#f97316', vein: '#b91c1c', hi: '#fde047', rough: 0.28, clearcoat: 0.55, magma: true, seed: 616 },
  innerIronCore:   { base: '#fef08a', vein: '#f59e0b', hi: '#ffffff', rough: 0.22, metalness: 0.68, clearcoat: 0.5, pores: true, seed: 617 },
  blackMatte:      { base: '#18181b', vein: '#09090b', hi: '#3f3f46', rough: 0.88, clearcoat: 0.02, pores: true, seed: 618 },
  chromeMirror:    { base: '#e2e8f0', vein: '#94a3b8', hi: '#ffffff', rough: 0.08, metalness: 0.96, clearcoat: 0.60, brushed: false, seed: 619 },
  bakelite:        { base: '#1e293b', vein: '#090d16', hi: '#475569', rough: 0.34, clearcoat: 0.52, pores: false, seed: 620 },
  rubberWire:      { base: '#b91c1c', vein: '#7f1d1d', hi: '#ef4444', rough: 0.62, clearcoat: 0.12, fibers: false, seed: 621 },
  filterPaper:     { base: '#f5f2eb', vein: '#d6d0c4', hi: '#ffffff', rough: 0.92, clearcoat: 0.0, fibers: true, seed: 622 }
};

function getPresetTextures(presetName) {
  if (texCache.has(presetName)) return texCache.get(presetName);
  const p = PRESETS[presetName] || PRESETS.woodOak;
  const size = 256;
  const rand = seededRand(p.seed || 42);

  const cAlb = document.createElement('canvas');
  cAlb.width = cAlb.height = size;
  const ctxA = cAlb.getContext('2d');
  ctxA.fillStyle = p.base;
  ctxA.fillRect(0, 0, size, size);

  // Subtle mottled patches
  for (let i = 0; i < 140; i++) {
    const x = rand() * size, y = rand() * size, r = 8 + rand() * 34;
    const g = ctxA.createRadialGradient(x, y, 0, x, y, r);
    const bright = rand() > 0.48;
    g.addColorStop(0, bright ? p.hi + '30' : p.vein + '42');
    g.addColorStop(1, 'transparent');
    ctxA.fillStyle = g;
    ctxA.beginPath(); ctxA.arc(x, y, r, 0, Math.PI * 2); ctxA.fill();
  }

  // Wood grain
  if (p.wood) {
    ctxA.lineWidth = 1.6;
    for (let i = 0; i < 95; i++) {
      const y0 = (i / 95) * size;
      ctxA.strokeStyle = i % 3 === 0 ? p.vein + '55' : p.hi + '28';
      ctxA.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const y = y0 + Math.sin(x * 0.035 + i * 0.4) * 5 + Math.cos(x * 0.09) * 1.5;
        if (x === 0) ctxA.moveTo(x, y); else ctxA.lineTo(x, y);
      }
      ctxA.stroke();
    }
  }

  // Brushed metal streaks
  if (p.brushed) {
    for (let i = 0; i < 280; i++) {
      const y = rand() * size;
      ctxA.strokeStyle = rand() > 0.5 ? p.hi + '2e' : p.vein + '2a';
      ctxA.lineWidth = 0.8 + rand() * 1.1;
      ctxA.beginPath();
      ctxA.moveTo(0, y);
      ctxA.lineTo(size, y + (rand() - 0.5) * 2);
      ctxA.stroke();
    }
  }

  // Woven carpet / fabric
  if (p.weave) {
    ctxA.lineWidth = 2;
    for (let k = 0; k < size; k += 8) {
      ctxA.strokeStyle = (k / 8) % 2 === 0 ? p.vein + '48' : p.hi + '22';
      ctxA.beginPath(); ctxA.moveTo(k, 0); ctxA.lineTo(k, size); ctxA.stroke();
      ctxA.beginPath(); ctxA.moveTo(0, k); ctxA.lineTo(size, k); ctxA.stroke();
    }
  }

  // Ice / Rock cracks
  if (p.cracks) {
    ctxA.lineWidth = 1.2;
    for (let i = 0; i < 26; i++) {
      let cx = rand() * size, cy = rand() * size, ang = rand() * Math.PI * 2;
      ctxA.strokeStyle = rand() > 0.4 ? p.hi + '77' : p.vein + '66';
      ctxA.beginPath(); ctxA.moveTo(cx, cy);
      for (let s = 0; s < 10; s++) {
        ang += (rand() - 0.5) * 1.1;
        cx += Math.cos(ang) * 10;
        cy += Math.sin(ang) * 10;
        ctxA.lineTo(cx, cy);
      }
      ctxA.stroke();
    }
  }

  // Magma convection cells
  if (p.magma) {
    for (let i = 0; i < 45; i++) {
      const x = rand() * size, y = rand() * size, r = 10 + rand() * 24;
      const g = ctxA.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, p.hi + 'aa');
      g.addColorStop(0.6, p.base + '55');
      g.addColorStop(1, p.vein + '22');
      ctxA.fillStyle = g;
      ctxA.beginPath(); ctxA.arc(x, y, r, 0, Math.PI * 2); ctxA.fill();
    }
  }

  // Muscle fibers / microfibrils
  if (p.fibers) {
    ctxA.lineWidth = 1.4;
    for (let i = 0; i < 200; i++) {
      const y0 = rand() * size;
      const amp = 4 + rand() * 8;
      ctxA.strokeStyle = rand() > 0.5 ? p.vein + '38' : p.hi + '26';
      ctxA.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const y = y0 + Math.sin((x / size) * Math.PI * 4 + i) * amp;
        if (x === 0) ctxA.moveTo(x, y); else ctxA.lineTo(x, y);
      }
      ctxA.stroke();
    }
  }

  // Pores / granular
  if (p.pores) {
    for (let i = 0; i < 260; i++) {
      const x = rand() * size, y = rand() * size, r = 1.2 + rand() * 4.2;
      ctxA.fillStyle = rand() > 0.35 ? p.vein + '55' : p.hi + '44';
      ctxA.beginPath(); ctxA.arc(x, y, r, 0, Math.PI * 2); ctxA.fill();
    }
  }

  // Heightfield + Normal map + Roughness map
  const height = new Float32Array(size * size);
  const imgA = ctxA.getImageData(0, 0, size, size).data;
  for (let i = 0; i < size * size; i++) {
    const lum = (imgA[i * 4] * 0.299 + imgA[i * 4 + 1] * 0.587 + imgA[i * 4 + 2] * 0.114) / 255;
    height[i] = lum * 0.85 + rand() * 0.15;
  }

  const cNorm = document.createElement('canvas'); cNorm.width = cNorm.height = size;
  const ctxN = cNorm.getContext('2d');
  const normImg = ctxN.createImageData(size, size);

  const cRough = document.createElement('canvas'); cRough.width = cRough.height = size;
  const ctxR = cRough.getContext('2d');
  const roughImg = ctxR.createImageData(size, size);

  const strength = p.cracks || p.weave ? 3.2 : (p.pores || p.wood ? 2.6 : (p.brushed ? 1.4 : 1.8));
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (height[y * size + xp] - height[y * size + xm]) * strength;
      const dy = (height[yp * size + x] - height[ym * size + x]) * strength;
      let nx = -dx, ny = -dy, nz = 1.0;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx *= invLen; ny *= invLen; nz *= invLen;
      const idx = (y * size + x) * 4;
      normImg.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      normImg.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normImg.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normImg.data[idx + 3] = 255;

      const rv = Math.max(20, Math.min(245, Math.round((p.rough + (0.5 - height[y * size + x]) * 0.24) * 255)));
      roughImg.data[idx] = roughImg.data[idx + 1] = roughImg.data[idx + 2] = rv;
      roughImg.data[idx + 3] = 255;
    }
  }
  ctxN.putImageData(normImg, 0, 0);
  ctxR.putImageData(roughImg, 0, 0);

  const map = new THREE.CanvasTexture(cAlb);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);

  const normalMap = new THREE.CanvasTexture(cNorm);
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(2, 2);

  const roughnessMap = new THREE.CanvasTexture(cRough);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);

  const res = { map, normalMap, roughnessMap, preset: p };
  texCache.set(presetName, res);
  return res;
}

const PHOTO_PRESETS = {
  woodBench:       { diff: 'wood_bench_diff.jpg',    nor: 'wood_bench_nor.jpg',    tint: 0xd9c2a8, rough: 0.52, metal: 0.02, coat: 0.30, nScale: 0.85 },
  woodOak:         { diff: 'wood_oak_diff.jpg',      nor: 'wood_oak_nor.jpg',      tint: 0xf2dfc8, rough: 0.62, metal: 0.02, coat: 0.22, nScale: 0.90 },
  carpetWoven:     { diff: 'carpet_diff.jpg',        nor: 'carpet_nor.jpg',        tint: 0xc2545e, rough: 0.92, metal: 0.00, coat: 0.00, nScale: 1.05 },
  iceFrozen:       { diff: 'ice_frost_diff.jpg',     nor: 'ice_frost_nor.jpg',     tint: 0xdcf4ff, rough: 0.14, metal: 0.04, coat: 0.96, nScale: 0.70 },
  brushedCopper:   { diff: 'metal_brushed_diff.jpg', nor: 'metal_brushed_nor.jpg', tint: 0xd98050, rough: 0.28, metal: 0.88, coat: 0.22, nScale: 0.60 },
  brushedAluminum: { diff: 'metal_brushed_diff.jpg', nor: 'metal_brushed_nor.jpg', tint: 0xdbe4ee, rough: 0.28, metal: 0.86, coat: 0.20, nScale: 0.55 },
  brushedBrass:    { diff: 'metal_brushed_diff.jpg', nor: 'metal_brushed_nor.jpg', tint: 0xe3b94b, rough: 0.26, metal: 0.88, coat: 0.28, nScale: 0.60 },
  steelPolished:   { diff: 'metal_brushed_diff.jpg', nor: 'metal_brushed_nor.jpg', tint: 0xb4c2d4, rough: 0.18, metal: 0.92, coat: 0.35, nScale: 0.45 },
  chromeMirror:    { diff: 'metal_brushed_diff.jpg', nor: 'metal_brushed_nor.jpg', tint: 0xf1f5f9, rough: 0.06, metal: 0.98, coat: 0.60, nScale: 0.20 },
  castIron:        { diff: 'cast_iron_diff.jpg',     nor: 'cast_iron_nor.jpg',     tint: 0x526070, rough: 0.56, metal: 0.72, coat: 0.08, nScale: 0.90 },
  blackMatte:      { diff: 'cast_iron_diff.jpg',     nor: 'cast_iron_nor.jpg',     tint: 0x22252b, rough: 0.90, metal: 0.12, coat: 0.02, nScale: 0.75 },
  sandQuartz:      { diff: 'sand_quartz_diff.jpg',   nor: 'sand_quartz_nor.jpg',   tint: 0xe8d0a8, rough: 0.88, metal: 0.00, coat: 0.00, nScale: 0.95 },
  porcelain:       { diff: 'porcelain_diff.jpg',     nor: 'porcelain_nor.jpg',     tint: 0xf8fafc, rough: 0.16, metal: 0.02, coat: 0.88, nScale: 0.35 },
  filterPaper:     { diff: 'porcelain_diff.jpg',     nor: 'porcelain_nor.jpg',     tint: 0xf5f2eb, rough: 0.92, metal: 0.00, coat: 0.00, nScale: 0.70 }
};

const ORGANIC_PHOTO_PRESETS = new Set([
  'membrane', 'nucleus', 'nucleolus',
  'mitochondria', 'er', 'golgi', 'lysosome', 'centriole', 'ribosome',
  'stomach', 'liver', 'gallbladder', 'pancreas', 'intestine', 'dermis',
  'lung', 'trachea', 'kidney', 'muscle', 'septum', 'coronary',
  'bloodRed', 'bloodWhite', 'platelet', 'artery', 'vein', 'myocardium'
]);

const LAB_TEX_BASE = new URL('./textures/lab/', import.meta.url).href;
const imgLoader = new THREE.ImageLoader();
const imgPromiseCache = new Map();
const photoTexCache = new Map();
const imgQueue = [];
let imgActive = 0;
const IMG_MAX_CONCURRENT = 2;

function withRetryParam(url, retryNum) {
  if (!retryNum) return url;
  return url + (url.includes('?') ? '&' : '?') + 'r=' + retryNum;
}

function pumpImgQueue() {
  while (imgActive < IMG_MAX_CONCURRENT && imgQueue.length) {
    const job = imgQueue.shift();
    imgActive++;
    (function attempt(retryNum) {
      imgLoader.load(
        withRetryParam(job.url, retryNum),
        (img) => {
          imgActive--;
          pumpImgQueue();
          job.resolve(img);
        },
        undefined,
        (err) => {
          if (retryNum < 3) {
            setTimeout(() => attempt(retryNum + 1), (retryNum + 1) * 450);
          } else {
            imgActive--;
            pumpImgQueue();
            job.reject(err);
          }
        }
      );
    })(0);
  }
}

function loadImageCached(url) {
  if (imgPromiseCache.has(url)) return imgPromiseCache.get(url);
  const p = new Promise((resolve, reject) => {
    imgQueue.push({ url, resolve, reject });
    pumpImgQueue();
  });
  imgPromiseCache.set(url, p);
  return p;
}

function loadPhotoTexture(url, isSRGB = true, repeat = [2, 2], wrap = true) {
  const rx = repeat[0] ?? 1;
  const ry = repeat[1] ?? 1;
  const key = `${url}|${isSRGB ? 1 : 0}|${rx},${ry}|${wrap ? 1 : 0}`;
  if (photoTexCache.has(key)) return photoTexCache.get(key);

  const tex = new THREE.Texture();
  if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(rx, ry);
  photoTexCache.set(key, tex);

  loadImageCached(url).then((img) => {
    tex.image = img;
    tex.needsUpdate = true;
  }).catch(() => {});

  return tex;
}

function makeMaterial(presetName, overrides = {}) {
  const rep = overrides.repeat || [2, 2];
  const pp = PHOTO_PRESETS[presetName];
  if (pp) {
    const map = loadPhotoTexture(LAB_TEX_BASE + pp.diff, true, rep, true);
    const normalMap = loadPhotoTexture(LAB_TEX_BASE + pp.nor, false, rep, true);
    const tintCol = overrides.color !== undefined ? new THREE.Color(overrides.color) : new THREE.Color(pp.tint);
    return new THREE.MeshPhysicalMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(overrides.normalScale ?? pp.nScale, overrides.normalScale ?? pp.nScale),
      roughness: overrides.roughness ?? pp.rough,
      metalness: overrides.metalness ?? pp.metal,
      clearcoat: overrides.clearcoat ?? pp.coat,
      clearcoatRoughness: overrides.clearcoatRoughness ?? 0.22,
      color: tintCol,
      emissive: overrides.emissive !== undefined ? new THREE.Color(overrides.emissive) : new THREE.Color(0x000000),
      emissiveIntensity: overrides.emissiveIntensity ?? 1,
      transparent: !!overrides.transparent,
      opacity: overrides.opacity !== undefined ? overrides.opacity : 1,
      depthWrite: overrides.depthWrite !== undefined ? overrides.depthWrite : !overrides.transparent,
      side: overrides.side !== undefined ? overrides.side : THREE.DoubleSide
    });
  }

  const { map, normalMap, roughnessMap, preset } = getPresetTextures(presetName);
  const useOrgPhoto = ORGANIC_PHOTO_PRESETS.has(presetName);
  const useMap = useOrgPhoto
    ? loadPhotoTexture(LAB_TEX_BASE + 'organic_tissue_diff.jpg', true, rep, true)
    : map;
  const useNor = useOrgPhoto
    ? loadPhotoTexture(LAB_TEX_BASE + 'organic_tissue_nor.jpg', false, rep, true)
    : normalMap;
  const orgTint = overrides.color !== undefined
    ? new THREE.Color(overrides.color)
    : new THREE.Color(useOrgPhoto ? preset.base : 0xffffff);

  const mat = new THREE.MeshPhysicalMaterial({
    map: useMap,
    normalMap: useNor,
    normalScale: new THREE.Vector2(overrides.normalScale ?? (useOrgPhoto ? 0.85 : 0.65), overrides.normalScale ?? (useOrgPhoto ? 0.85 : 0.65)),
    roughnessMap: useOrgPhoto ? null : roughnessMap,
    roughness: overrides.roughness ?? preset.rough,
    metalness: overrides.metalness ?? (preset.metalness ?? 0.02),
    clearcoat: overrides.clearcoat ?? (preset.clearcoat ?? 0.25),
    clearcoatRoughness: overrides.clearcoatRoughness ?? 0.22,
    sheen: overrides.sheen ?? (preset.metalness > 0.5 ? 0 : 0.2),
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(overrides.sheenColor || preset.hi),
    color: orgTint,
    emissive: overrides.emissive !== undefined ? new THREE.Color(overrides.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: overrides.emissiveIntensity ?? 1,
    transparent: !!overrides.transparent,
    opacity: overrides.opacity !== undefined ? overrides.opacity : 1,
    depthWrite: overrides.depthWrite !== undefined ? overrides.depthWrite : !overrides.transparent,
    side: overrides.side !== undefined ? overrides.side : THREE.DoubleSide
  });
  if (overrides.repeat && !useOrgPhoto) {
    mat.map = map.clone(); mat.map.repeat.set(overrides.repeat[0], overrides.repeat[1]); mat.map.needsUpdate = true;
    mat.normalMap = normalMap.clone(); mat.normalMap.repeat.set(overrides.repeat[0], overrides.repeat[1]); mat.normalMap.needsUpdate = true;
    mat.roughnessMap = roughnessMap.clone(); mat.roughnessMap.repeat.set(overrides.repeat[0], overrides.repeat[1]); mat.roughnessMap.needsUpdate = true;
  }
  return mat;
}

/* ---------- Real Image Texture Loader & Procedural Planet Equirectangular Generators ---------- */
function loadRealTexture(url, fallbackCanvasFn, isSRGB = true, onReady = null) {
  if (typeof fallbackCanvasFn !== 'function') {
    const tex = new THREE.Texture();
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    if (url) {
      loadImageCached(url).then((img) => {
        tex.image = img;
        tex.needsUpdate = true;
        if (onReady) onReady(tex, tex);
      }).catch(() => {});
    }
    return tex;
  }

  const canvas = fallbackCanvasFn();
  const tex = new THREE.Texture(canvas);
  if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  if (url) {
    loadImageCached(url).then((img) => {
      const loaded = new THREE.Texture(img);
      if (isSRGB) loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.needsUpdate = true;
      if (onReady) {
        onReady(loaded, tex);
      } else if (img && img.width === canvas.width && img.height === canvas.height) {
        tex.image = img;
        tex.needsUpdate = true;
      }
    }).catch(() => { /* keep high-res procedural fallback */ });
  }
  return tex;
}

function makePlanetFallbackCanvas(kind) {
  const w = 1024, h = 512;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const rand = seededRand(kind.charCodeAt(0) * 97 + kind.length * 31);

  if (kind === 'sun') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f97316'); g.addColorStop(0.5, '#facc15'); g.addColorStop(1, '#ea580c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 650; i++) {
      const x = rand() * w, y = rand() * h, r = 6 + rand() * 34;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, rand() > 0.3 ? 'rgba(255,250,210,0.55)' : 'rgba(180,45,10,0.45)');
      rg.addColorStop(1, 'transparent');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'mercury' || kind === 'moon') {
    const base = kind === 'moon' ? '#b8bcc4' : '#9c958d';
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      const x = rand() * w, y = rand() * h, r = 18 + rand() * 65;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(65,68,74,0.28)' : 'rgba(225,228,235,0.2)';
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 240; i++) {
      const x = rand() * w, y = rand() * h, r = 3 + rand() * 18;
      ctx.fillStyle = 'rgba(45,48,54,0.38)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(235,238,244,0.35)'; ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else if (kind === 'venus') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#d4a359'); g.addColorStop(0.5, '#f0ce8b'); g.addColorStop(1, '#c48f42');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      ctx.strokeStyle = y % 12 === 0 ? 'rgba(255,244,214,0.28)' : 'rgba(140,85,20,0.22)';
      ctx.lineWidth = 4 + rand() * 4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const yy = y + Math.sin(x * 0.015 + y * 0.05) * 14;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  } else if (kind === 'mars') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f8fafc'); g.addColorStop(0.08, '#b4532a'); g.addColorStop(0.5, '#cf5d30');
    g.addColorStop(0.92, '#9e3e1c'); g.addColorStop(1, '#f8fafc');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      const x = rand() * w, y = 40 + rand() * (h - 80), r = 10 + rand() * 55;
      ctx.fillStyle = rand() > 0.45 ? 'rgba(92,30,12,0.32)' : 'rgba(244,162,118,0.26)';
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r * 0.7, rand() * 2, 0, Math.PI * 2); ctx.fill();
    }
    // Valles Marineris scar
    ctx.strokeStyle = 'rgba(72,22,10,0.55)'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(w * 0.35, h * 0.52); ctx.quadraticCurveTo(w * 0.48, h * 0.48, w * 0.62, h * 0.54); ctx.stroke();
  } else if (kind === 'jupiter') {
    const bands = ['#c8a682', '#9c6342', '#e8d7be', '#b8764c', '#ded0b6', '#8a4a2b', '#e2c9a6', '#a86740', '#d8be9a'];
    const bh = h / bands.length;
    bands.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(0, i * bh, w, bh + 2); });
    for (let i = 0; i < 120; i++) {
      const x = rand() * w, y = rand() * h;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,248,235,0.28)' : 'rgba(110,50,25,0.24)';
      ctx.beginPath(); ctx.ellipse(x, y, 24 + rand() * 50, 4 + rand() * 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Great Red Spot
    const gx = w * 0.62, gy = h * 0.64;
    const rg = ctx.createRadialGradient(gx, gy, 4, gx, gy, 44);
    rg.addColorStop(0, '#c2412c'); rg.addColorStop(0.65, '#dc5d3d'); rg.addColorStop(1, 'rgba(216,190,154,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(gx, gy, 54, 30, 0, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'saturn') {
    const bands = ['#d8c494', '#c9b079', '#ebdcb5', '#bfa268', '#e3d0a2', '#b89a60', '#dfd0a8'];
    const bh = h / bands.length;
    bands.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(0, i * bh, w, bh + 2); });
    for (let y = 0; y < h; y += 5) {
      ctx.fillStyle = 'rgba(255,250,235,0.12)'; ctx.fillRect(0, y, w, 2);
    }
  } else if (kind === 'uranus') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#a5f3fc'); g.addColorStop(0.5, '#67e8f9'); g.addColorStop(1, '#22d3ee');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  } else if (kind === 'neptune') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1d4ed8'); g.addColorStop(0.5, '#2563eb'); g.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = 'rgba(191,219,254,0.28)';
      ctx.beginPath(); ctx.ellipse(rand() * w, rand() * h, 35 + rand() * 60, 4 + rand() * 6, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Fallback Earth
    ctx.fillStyle = '#0f3c78'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2e6f40';
    for (let i = 0; i < 28; i++) {
      ctx.beginPath(); ctx.ellipse(rand() * w, 70 + rand() * (h - 140), 40 + rand() * 80, 25 + rand() * 55, rand(), 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, 34); ctx.fillRect(0, h - 34, w, 34);
  }
  return c;
}

function makeSaturnRingTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 64;
  const ctx = c.getContext('2d');
  for (let x = 0; x < 512; x++) {
    const u = x / 512;
    let alpha = 0;
    if (u > 0.08 && u < 0.96) {
      alpha = 0.78;
      if (u > 0.56 && u < 0.63) alpha = 0.08; // Cassini division
      else if (u < 0.25) alpha = 0.25;
      else alpha = 0.55 + 0.35 * Math.sin(u * 90);
    }
    const r = Math.round(220 + 25 * Math.sin(u * 40));
    const g = Math.round(198 + 20 * Math.sin(u * 40));
    const b = Math.round(156 + 18 * Math.sin(u * 40));
    ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(2)})`;
    ctx.fillRect(x, 0, 1, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePlanetMaterial(kind, realTexUrl, opts = {}) {
  const mat = kind === 'sun'
    ? new THREE.MeshBasicMaterial({ color: 0xffffff })
    : new THREE.MeshStandardMaterial({
        roughness: opts.roughness ?? (kind === 'jupiter' || kind === 'saturn' || kind === 'uranus' || kind === 'neptune' ? 0.68 : 0.85),
        metalness: opts.metalness ?? 0.04
      });
  mat.map = loadRealTexture(realTexUrl, () => makePlanetFallbackCanvas(kind), true, (loaded) => {
    mat.map = loaded;
    mat.needsUpdate = true;
  });
  return mat;
}

function makeStarfield(count = 1600, radius = 95) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const rand = seededRand(8801);
  for (let i = 0; i < count; i++) {
    const u = rand(), v = rand();
    const theta = u * 2 * Math.PI;
    const phi = Math.acos(2 * v - 1);
    const r = radius * (0.85 + rand() * 0.25);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.cos(phi);
    pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const tint = 0.75 + rand() * 0.25;
    col[i * 3] = tint;
    col[i * 3 + 1] = tint * (0.9 + rand() * 0.1);
    col[i * 3 + 2] = 0.9 + rand() * 0.1;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.42, vertexColors: true, transparent: true, opacity: 0.9 }));
}

function makeForceArrow(color = 0x38bdf8, radius = 0.055) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.42, roughness: 0.3, metalness: 0.2 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 14), mat);
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.5, 0.34, 16), mat);
  g.add(shaft, head);
  g.rotation.z = -Math.PI / 2; // points along +X by default
  g.setLength = function (len) {
    const L = Math.max(0.001, len);
    g.visible = len > 0.06;
    shaft.scale.y = L;
    shaft.position.y = L * 0.5;
    head.position.y = L + 0.17;
  };
  g.setLength(1);
  return g;
}

/* ---------- Shared Studio Environment (Per-WebGLContext WeakMap) ---------- */
const pmremByRenderer = new WeakMap();
function getEnvTexture(renderer) {
  if (pmremByRenderer.has(renderer)) return pmremByRenderer.get(renderer);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new RoomEnvironment();
  const tex = pmrem.fromScene(env, 0.04).texture;
  env.dispose();
  pmrem.dispose();
  pmremByRenderer.set(renderer, tex);
  return tex;
}

/* ---------- Active Viewers Loop ---------- */
const viewers = [];
function animateAll(now) {
  requestAnimationFrame(animateAll);
  const t = now * 0.001;
  for (let i = 0; i < viewers.length; i++) {
    viewers[i]._tick(t);
  }
}
requestAnimationFrame(animateAll);

/* ---------- Create IPA3D Studio Viewer ---------- */
function createViewer(config) {
  const stageEl = typeof config.stage === 'string' ? document.getElementById(config.stage) : config.stage;
  if (!stageEl) return null;

  const partListEl = config.partList ? document.getElementById(config.partList) : null;
  const inspectorEl = config.inspector ? document.getElementById(config.inspector) : null;
  const challengeEl = config.challenge ? document.getElementById(config.challenge) : null;
  const toolbarEl = config.toolbar ? document.getElementById(config.toolbar) : null;
  const dissectable = config.dissectable !== false;

  stageEl.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'bio3d-wrap';
  if (config.height) wrap.style.height = config.height + 'px';

  const hud = document.createElement('div');
  hud.className = 'bio3d-hud';
  hud.innerHTML =
    `<span class="bio3d-badge">${config.badge || '🔬 3D Real PBR · Seret putar 360° · Gulir/cubit zoom'}</span>` +
    `<div class="bio3d-hud-btns">` +
      (dissectable ? `<button type="button" class="bio3d-btn active" data-hud="pins">🏷️ Penunjuk</button>` : '') +
      `<button type="button" class="bio3d-btn" data-hud="reset">🔄 Reset Sudut</button>` +
    `</div>`;

  const loadingEl = document.createElement('div');
  loadingEl.className = 'bio3d-loading hidden';
  loadingEl.innerHTML = `<span class="bio3d-load-msg">Memuat model 3D nyata...</span><div class="bio3d-bar"><i></i></div>`;

  const overlayEl = document.createElement('div');
  overlayEl.className = 'bio-overlay';
  const svgNS = 'http://www.w3.org/2000/svg';
  const svgEl = document.createElementNS(svgNS, 'svg');
  svgEl.setAttribute('class', 'bio-svg');
  overlayEl.appendChild(svgEl);

  wrap.append(hud, loadingEl, overlayEl);
  stageEl.appendChild(wrap);

  const scene = new THREE.Scene();
  const bgColor = config.bg !== undefined ? config.bg : 0x081322;
  scene.background = new THREE.Color(bgColor);

  const camera = new THREE.PerspectiveCamera(config.fov || 40, 16 / 9, 0.05, config.far || 220);
  const defCam = Object.assign({ pos: [0, 0.9, 5.2], target: [0, 0, 0] }, config.cam || {});
  camera.position.set(...defCam.pos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = config.exposure ?? 1.15;
  renderer.localClippingEnabled = true;
  wrap.insertBefore(renderer.domElement, overlayEl);

  if (config.useEnv !== false) {
    scene.environment = getEnvTexture(renderer);
    scene.environmentIntensity = config.envIntensity ?? 0.72;
  }

  if (config.defaultLights !== false) {
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.65);
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.bias = -0.0005;
    const fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.65);
    fillLight.position.set(-6, 3, -4);
    const rimLight = new THREE.PointLight(0x2dd4bf, 0.8, 24);
    rimLight.position.set(0, -4, -5);
    scene.add(hemi, keyLight, fillLight, rimLight);
  }

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(...defCam.target);
  controls.minDistance = config.minDistance ?? 1.2;
  controls.maxDistance = config.maxDistance ?? 45;
  controls.update();

  let flyState = null;
  controls.addEventListener('start', () => { flyState = null; });

  const modelRoot = new THREE.Group();
  scene.add(modelRoot);
  const clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 100);

  const parts = [];
  const partById = new Map();
  const meshToPart = new Map();
  let selectedId = null;
  let hoveredId = null;
  let isolatedId = null;
  let explodeAmount = 0;
  let xrayMode = false;
  let clipAxis = 'none';
  let clipPos = 0;
  let pinMode = 'all';
  let challenge = { active: false, queue: [], targetId: null, hits: 0, attempts: 0 };
  let frameHook = null;
  let clickHook = null;
  let resetHook = null;

  function handleResize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (w < 10 || h < 10) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  if (window.ResizeObserver) new ResizeObserver(handleResize).observe(wrap);
  window.addEventListener('resize', handleResize);
  handleResize();
  setTimeout(handleResize, 50);

  function registerPart(spec) {
    const mesh = spec.mesh;
    if (!mesh) return null;
    if (mesh.parent !== modelRoot) modelRoot.add(mesh);

    const homePos = mesh.position.clone();
    const materials = [];
    mesh.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        meshToPart.set(obj, spec.id);
        const arr = Array.isArray(obj.material) ? obj.material : [obj.material];
        arr.forEach((m) => {
          if (!m) return;
          m.clippingPlanes = [clipPlane];
          m.clipShadows = true;
          if (!m.userData._origOpacity) {
            m.userData._origOpacity = m.opacity !== undefined ? m.opacity : 1;
            m.userData._origTransparent = !!m.transparent;
            m.userData._origDepthWrite = m.depthWrite !== undefined ? m.depthWrite : true;
            m.userData._origEmissive = m.emissive ? m.emissive.clone() : new THREE.Color(0x000000);
            m.userData._origEmissiveIntensity = m.emissiveIntensity ?? 1;
          }
          materials.push(m);
        });
      }
    });

    let pinAnchor = spec.pinAnchor ? new THREE.Vector3(...spec.pinAnchor) : null;
    if (!pinAnchor) {
      const box = new THREE.Box3().setFromObject(mesh);
      const ctr = new THREE.Vector3();
      box.getCenter(ctr);
      modelRoot.worldToLocal(ctr);
      pinAnchor = ctr;
    }

    const p = {
      id: spec.id,
      num: parts.length + 1,
      mesh,
      materials,
      homePos,
      explodeVec: new THREE.Vector3(...(spec.explodeVec || [0, 0, 0])),
      detachVec: new THREE.Vector3(...(spec.detachVec || [2.1, 0.35, 0])),
      pinAnchor,
      nameId: spec.nameId || spec.id,
      nameLatin: spec.nameLatin || '',
      layer: spec.layer || 'Komponen',
      color: spec.color || '#14b8a6',
      structure: spec.structure || '',
      func: spec.func || '',
      clinical: spec.clinical || '',
      detached: false,
      visible: true,
      pinEl: null,
      lineEl: null,
      dotEl: null
    };

    const pinEl = document.createElement('button');
    pinEl.type = 'button';
    pinEl.className = 'bio-pin';
    pinEl.innerHTML = `<span class="num">${p.num}</span><span class="pin-txt">${p.nameId}</span>`;
    pinEl.addEventListener('click', (e) => {
      e.stopPropagation();
      onPartClicked(p.id, true);
    });
    overlayEl.appendChild(pinEl);

    const lineEl = document.createElementNS(svgNS, 'line');
    lineEl.setAttribute('class', 'bio-line');
    svgEl.appendChild(lineEl);

    const dotEl = document.createElementNS(svgNS, 'circle');
    dotEl.setAttribute('class', 'bio-dot');
    dotEl.setAttribute('r', '3.5');
    svgEl.appendChild(dotEl);

    p.pinEl = pinEl;
    p.lineEl = lineEl;
    p.dotEl = dotEl;

    parts.push(p);
    partById.set(p.id, p);
    return p;
  }

  function applyMaterialStates() {
    for (const p of parts) {
      const hiddenByIso = isolatedId !== null && isolatedId !== p.id;
      p.mesh.visible = p.visible && !hiddenByIso;

      const isSel = selectedId === p.id;
      const isHov = hoveredId === p.id;
      const makeXray = xrayMode && !isSel && !p.detached && isolatedId === null;

      for (const m of p.materials) {
        if (makeXray) {
          m.transparent = true;
          m.opacity = 0.17;
          m.depthWrite = false;
        } else {
          m.transparent = m.userData._origTransparent;
          m.opacity = m.userData._origOpacity;
          m.depthWrite = m.userData._origDepthWrite;
        }
        if (m.emissive) {
          if (isSel) {
            m.emissive.setHex(0xd97706);
            m.emissiveIntensity = 0.28;
          } else if (isHov) {
            m.emissive.setHex(0x14b8a6);
            m.emissiveIntensity = 0.22;
          } else {
            m.emissive.copy(m.userData._origEmissive);
            m.emissiveIntensity = m.userData._origEmissiveIntensity;
          }
        }
      }
    }
  }

  function refreshPartListUI() {
    if (!partListEl) return;
    partListEl.innerHTML = parts.map((p) => {
      const cls = ['part-chip', selectedId === p.id ? 'active' : '', p.detached ? 'detached' : ''].filter(Boolean).join(' ');
      return `<button type="button" class="${cls}" data-part="${p.id}"><i style="background:${p.color}"></i>${p.num}. ${p.nameId}${p.detached ? ' (Lepas)' : ''}</button>`;
    }).join('');
    partListEl.querySelectorAll('[data-part]').forEach((btn) => {
      btn.addEventListener('click', () => onPartClicked(btn.getAttribute('data-part'), true));
    });
  }

  function refreshInspectorUI() {
    if (!inspectorEl) return;
    const p = partById.get(selectedId) || parts[0];
    if (!p) {
      inspectorEl.innerHTML = `<div class="inspector-card"><p style="margin:0;color:var(--muted)">Klik salah satu bagian pada model 3D untuk melihat struktur, fungsi, dan penjelasannya secara lengkap.</p></div>`;
      return;
    }
    const statusCls = p.detached ? 'detached' : 'attached';
    const statusTxt = p.detached ? 'Dilepas' : 'Terpasang';
    const showClinical = p.clinical && p.clinical !== '-';
    inspectorEl.innerHTML =
      `<div class="inspector-card">` +
        `<div class="insp-head">` +
          `<div><h4 class="insp-title">${p.num}. ${p.nameId}</h4>` +
          (p.nameLatin ? `<div class="insp-latin">${p.nameLatin} · ${p.layer}</div>` : `<div class="insp-latin">${p.layer}</div>`) +
          `</div>` +
          `<span class="insp-status ${statusCls}">${statusTxt}</span>` +
        `</div>` +
        (p.structure ? `<div class="insp-sec"><b>Struktur / Bahan</b>${p.structure}</div>` : '') +
        (p.func ? `<div class="insp-sec"><b>Fungsi / Peran</b>${p.func}</div>` : '') +
        (showClinical ? `<div class="insp-sec"><b>Kaitan Sehari-hari / Klinis</b>${p.clinical}</div>` : '') +
        `<div class="insp-actions">` +
          `<button type="button" class="btn ${p.detached ? 'primary' : 'warn'}" data-insp="detach">${p.detached ? '🔩 Pasang Kembali' : '🧲 Lepas Bagian'}</button>` +
          `<button type="button" class="btn ${isolatedId === p.id ? 'active' : ''}" data-insp="isolate">${isolatedId === p.id ? '👁 Tampilkan Semua' : '🔍 Isolasi'}</button>` +
          `<button type="button" class="btn" data-insp="focus">🎯 Fokus Kamera</button>` +
        `</div>` +
      `</div>`;

    inspectorEl.querySelector('[data-insp="detach"]').addEventListener('click', () => toggleDetach(p.id));
    inspectorEl.querySelector('[data-insp="isolate"]').addEventListener('click', () => {
      isolatePart(isolatedId === p.id ? null : p.id);
    });
    inspectorEl.querySelector('[data-insp="focus"]').addEventListener('click', () => focusPart(p.id));
  }

  function refreshToolbarUI() {
    if (!toolbarEl) return;
    const anyDetached = parts.some((p) => p.detached);
    const btnAttachAll = toolbarEl.querySelector('[data-tb="attach-all"]');
    if (btnAttachAll) btnAttachAll.disabled = !anyDetached;
    const btnXray = toolbarEl.querySelector('[data-tb="xray"]');
    if (btnXray) btnXray.classList.toggle('active', xrayMode);
    const btnChal = toolbarEl.querySelector('[data-tb="challenge"]');
    if (btnChal) btnChal.classList.toggle('active', challenge.active);
    const clipSlider = toolbarEl.querySelector('[data-tb="clip-pos"]');
    if (clipSlider) clipSlider.disabled = clipAxis === 'none';
  }

  function refreshAllUI() {
    applyMaterialStates();
    refreshPartListUI();
    refreshInspectorUI();
    refreshToolbarUI();
  }

  function selectPart(id, doFocus = false) {
    if (!partById.has(id)) return;
    selectedId = id;
    refreshAllUI();
    if (doFocus) focusPart(id);
  }

  function focusPart(id) {
    const p = partById.get(id);
    if (!p) return;
    const worldCenter = new THREE.Vector3();
    const box = new THREE.Box3().setFromObject(p.mesh);
    box.getCenter(worldCenter);
    const size = box.getSize(new THREE.Vector3()).length();
    const dist = Math.max(2.0, Math.min(6.4, size * 2.15));
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (dir.lengthSq() < 0.01) dir.set(0.2, 0.2, 1).normalize();
    flyState = {
      targetEnd: worldCenter,
      posEnd: worldCenter.clone().addScaledVector(dir, dist),
      t: 0
    };
  }

  function resetCamera() {
    flyState = {
      targetEnd: new THREE.Vector3(...defCam.target),
      posEnd: new THREE.Vector3(...defCam.pos),
      t: 0
    };
    if (resetHook) resetHook();
  }

  function detachPart(id) { const p = partById.get(id); if (p) { p.detached = true; refreshAllUI(); } }
  function attachPart(id) { const p = partById.get(id); if (p) { p.detached = false; refreshAllUI(); } }
  function toggleDetach(id) { const p = partById.get(id); if (p) { p.detached = !p.detached; refreshAllUI(); } }
  function attachAll() { parts.forEach((p) => { p.detached = false; }); isolatedId = null; refreshAllUI(); }
  function isolatePart(id) {
    isolatedId = id && partById.has(id) ? id : null;
    if (isolatedId) selectedId = isolatedId;
    refreshAllUI();
    if (isolatedId) focusPart(isolatedId);
  }
  function setExplode(val) { explodeAmount = Math.max(0, Math.min(1, val)); }
  function setXray(on) { xrayMode = !!on; refreshAllUI(); }

  function updateClipPlane() {
    if (clipAxis === 'none') {
      clipPlane.set(new THREE.Vector3(-1, 0, 0), 100);
      return;
    }
    const n = clipAxis === 'x' ? new THREE.Vector3(-1, 0, 0)
            : clipAxis === 'y' ? new THREE.Vector3(0, -1, 0)
            : new THREE.Vector3(0, 0, -1);
    clipPlane.set(n, clipPos);
  }
  function setClip(axis, pos) {
    if (axis !== undefined) clipAxis = axis;
    if (pos !== undefined) clipPos = pos;
    updateClipPlane();
    refreshToolbarUI();
  }

  /* ---------- Mode Tantangan Rakit (Assembly Challenge) ---------- */
  function refreshChallengeBanner(feedback) {
    if (!challengeEl) return;
    challengeEl.classList.toggle('show', challenge.active);
    if (!challenge.active) return;
    const tgt = partById.get(challenge.targetId);
    const done = !tgt && challenge.queue.length === 0;
    if (done) {
      challengeEl.innerHTML =
        `<div>🎉 <b>Semua ${parts.length} bagian berhasil dirakit kembali!</b> ${feedback || ''}</div>` +
        `<div style="display:flex;gap:8px;align-items:center"><span class="q-score">Skor: ${challenge.hits}/${challenge.attempts}</span>` +
        `<button type="button" class="bio3d-btn" data-ch="stop">Selesai</button></div>`;
    } else {
      challengeEl.innerHTML =
        `<div>🧩 <b>Mode Rakit:</b> Klik bagian yang sesuai untuk dipasang → <span class="q-target">${tgt.nameId}</span>` +
        (tgt.nameLatin ? ` <i>(${tgt.nameLatin})</i>` : '') +
        (feedback ? ` · <span>${feedback}</span>` : '') + `</div>` +
        `<div style="display:flex;gap:8px;align-items:center"><span class="q-score">Terpasang: ${challenge.hits}/${parts.length}</span>` +
        `<button type="button" class="bio3d-btn" data-ch="stop">Keluar Rakit</button></div>`;
    }
    const stopBtn = challengeEl.querySelector('[data-ch="stop"]');
    if (stopBtn) stopBtn.addEventListener('click', stopChallenge);
  }

  function startChallenge() {
    if (!parts.length) return;
    isolatedId = null;
    explodeAmount = 0;
    const expInput = toolbarEl && toolbarEl.querySelector('[data-tb="explode"]');
    if (expInput) expInput.value = '0';
    parts.forEach((p) => { p.detached = true; });
    const ids = parts.map((p) => p.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    challenge = { active: true, queue: ids.slice(1), targetId: ids[0], hits: 0, attempts: 0 };
    pinMode = 'none';
    const pinBtn = hud.querySelector('[data-hud="pins"]');
    if (pinBtn) pinBtn.classList.remove('active');
    refreshAllUI();
    refreshChallengeBanner('Klik potongan 3D atau daftar bagian!');
  }

  function stopChallenge() {
    challenge.active = false;
    pinMode = 'all';
    const pinBtn = hud.querySelector('[data-hud="pins"]');
    if (pinBtn) pinBtn.classList.add('active');
    attachAll();
    refreshChallengeBanner();
  }

  function onPartClicked(id, fromUI = false) {
    if (challenge.active) {
      const p = partById.get(id);
      if (!p || !p.detached) return;
      challenge.attempts++;
      if (id === challenge.targetId) {
        p.detached = false;
        challenge.hits++;
        selectedId = id;
        challenge.targetId = challenge.queue.shift() || null;
        refreshAllUI();
        refreshChallengeBanner('✅ Tepat! Terpasang.');
      } else {
        selectedId = id;
        refreshAllUI();
        refreshChallengeBanner(`❌ Itu ${p.nameId}, coba cari lagi!`);
      }
      return;
    }
    selectPart(id, fromUI);
  }

  // Raycasting on 3D Canvas (supports both dissectable parts & custom clickHook)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0, downY = 0;

  function pickAtClient(cx, cy) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((cx - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((cy - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(modelRoot.children, true);
    for (const h of hits) {
      if (!h.object.visible) continue;
      const pid = meshToPart.get(h.object);
      if (pid) return pid;
    }
    return null;
  }

  renderer.domElement.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; });
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (!dissectable || !parts.length) return;
    const pid = pickAtClient(e.clientX, e.clientY);
    if (pid !== hoveredId) {
      hoveredId = pid;
      renderer.domElement.style.cursor = pid ? 'pointer' : 'grab';
      applyMaterialStates();
    }
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist < 6) {
      if (dissectable && parts.length) {
        const pid = pickAtClient(e.clientX, e.clientY);
        if (pid) { onPartClicked(pid, false); return; }
      }
      if (clickHook) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        clickHook(raycaster, e);
      }
    }
  });

  hud.querySelector('[data-hud="reset"]').addEventListener('click', resetCamera);
  const pinHudBtn = hud.querySelector('[data-hud="pins"]');
  if (pinHudBtn) {
    pinHudBtn.addEventListener('click', () => {
      pinMode = pinMode === 'all' ? 'selected' : (pinMode === 'selected' ? 'none' : 'all');
      pinHudBtn.classList.toggle('active', pinMode !== 'none');
      pinHudBtn.textContent = pinMode === 'all' ? '🏷️ Semua Label' : (pinMode === 'selected' ? '🏷️ Label Terpilih' : '🏷️ Label Mati');
    });
  }

  if (toolbarEl && dissectable) {
    toolbarEl.innerHTML =
      `<div class="tb-group"><label>Eksplosi <span class="mono" data-tb="exp-val">0%</span></label>` +
        `<input type="range" min="0" max="100" value="0" data-tb="explode"></div>` +
      `<button type="button" class="btn" data-tb="xray">🩻 X-Ray</button>` +
      `<div class="tb-group"><label>Irisan</label>` +
        `<select data-tb="clip-axis"><option value="none">Utuh</option><option value="x">Sumbu X</option><option value="y">Sumbu Y</option><option value="z">Sumbu Z</option></select>` +
        `<input type="range" min="-2.2" max="2.2" step="0.05" value="0" data-tb="clip-pos" disabled></div>` +
      `<button type="button" class="btn" data-tb="attach-all" disabled>🔩 Pasang Semua</button>` +
      `<button type="button" class="btn primary" data-tb="challenge">🧩 Mode Rakit</button>`;

    const expSlider = toolbarEl.querySelector('[data-tb="explode"]');
    const expVal = toolbarEl.querySelector('[data-tb="exp-val"]');
    expSlider.addEventListener('input', () => {
      const v = Number(expSlider.value);
      expVal.textContent = v + '%';
      setExplode(v / 100);
    });
    toolbarEl.querySelector('[data-tb="xray"]').addEventListener('click', () => setXray(!xrayMode));
    const axisSel = toolbarEl.querySelector('[data-tb="clip-axis"]');
    const posRange = toolbarEl.querySelector('[data-tb="clip-pos"]');
    axisSel.addEventListener('change', () => setClip(axisSel.value, Number(posRange.value)));
    posRange.addEventListener('input', () => setClip(axisSel.value, Number(posRange.value)));
    toolbarEl.querySelector('[data-tb="attach-all"]').addEventListener('click', attachAll);
    toolbarEl.querySelector('[data-tb="challenge"]').addEventListener('click', () => {
      if (challenge.active) stopChallenge(); else startChallenge();
    });
  }

  // Dynamic floating labels for non-dissection scenes (planets, layers, etc.)
  const floatLabels = [];
  function addFloatingLabel(text, obj, offsetY = 0) {
    const el = document.createElement('div');
    el.className = 'bio-pin';
    el.style.pointerEvents = 'none';
    el.innerHTML = `<span class="pin-txt">${text}</span>`;
    overlayEl.appendChild(el);
    const l = {
      el, obj, offsetY, visible: true,
      setText(t) { el.querySelector('.pin-txt').textContent = t; },
      setVisible(b) { l.visible = !!b; }
    };
    floatLabels.push(l);
    return l;
  }

  const tmpVec = new THREE.Vector3();
  function updatePins() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (w < 20 || h < 20) return;

    // Floating labels
    for (const fl of floatLabels) {
      if (!fl.visible || !fl.obj.visible) { fl.el.style.display = 'none'; continue; }
      fl.obj.getWorldPosition(tmpVec);
      tmpVec.y += fl.offsetY;
      tmpVec.project(camera);
      if (tmpVec.z > 1 || tmpVec.z < -1 || tmpVec.x < -1.08 || tmpVec.x > 1.08 || tmpVec.y < -1.08 || tmpVec.y > 1.08) {
        fl.el.style.display = 'none'; continue;
      }
      fl.el.style.display = 'inline-flex';
      fl.el.style.left = Math.max(44, Math.min(w - 44, (tmpVec.x * 0.5 + 0.5) * w)) + 'px';
      fl.el.style.top = Math.max(76, Math.min(h - 18, (-tmpVec.y * 0.5 + 0.5) * h)) + 'px';
    }

    if (!dissectable || !parts.length) return;
    const visiblePins = [];
    for (const p of parts) {
      const show = p.mesh.visible && (
        pinMode === 'all' ||
        (pinMode === 'selected' && selectedId === p.id)
      );
      if (!show) {
        p.pinEl.style.display = 'none';
        p.lineEl.style.display = 'none';
        p.dotEl.style.display = 'none';
        continue;
      }
      tmpVec.copy(p.pinAnchor).add(p.mesh.position).sub(p.homePos);
      modelRoot.localToWorld(tmpVec);
      const proj = tmpVec.clone().project(camera);
      if (proj.z > 1 || proj.z < -1) {
        p.pinEl.style.display = 'none';
        p.lineEl.style.display = 'none';
        p.dotEl.style.display = 'none';
        continue;
      }
      const ax = (proj.x * 0.5 + 0.5) * w;
      const ay = (-proj.y * 0.5 + 0.5) * h;
      const side = ax < w * 0.5 ? -1 : 1;
      const hw = Math.max(76, (p.pinEl.offsetWidth || 168) * 0.5 + 8);
      const minY = w < 600 ? 86 : 94;
      const maxY = Math.max(minY + 30, h - 20);
      const lx = Math.max(hw, Math.min(w - hw, ax + side * 44));
      const ly = Math.max(minY, Math.min(maxY, ay - 14));
      visiblePins.push({ p, ax, ay, lx, ly, hw, minY, maxY });
    }

    visiblePins.sort((a, b) => a.ly - b.ly);
    for (let iter = 0; iter < 8; iter++) {
      for (let i = 0; i < visiblePins.length; i++) {
        for (let j = i + 1; j < visiblePins.length; j++) {
          const a = visiblePins[i], b = visiblePins[j];
          const minDx = a.hw + b.hw + 6;
          const minDy = 26;
          const dx = b.lx - a.lx;
          const dy = b.ly - a.ly;
          if (Math.abs(dx) < minDx && Math.abs(dy) < minDy) {
            const overlapY = minDy - Math.abs(dy);
            const dirY = dy >= 0 ? 1 : -1;
            a.ly = Math.max(a.minY, a.ly - dirY * overlapY * 0.5);
            b.ly = Math.min(b.maxY, b.ly + dirY * overlapY * 0.5);
            if (Math.abs(b.ly - a.ly) < minDy - 4) {
              const dirX = dx >= 0 ? 1 : -1;
              a.lx = Math.max(a.hw, Math.min(w - a.hw, a.lx - dirX * 14));
              b.lx = Math.max(a.hw, Math.min(w - b.hw, b.lx + dirX * 14));
            }
          }
        }
      }
    }

    for (const item of visiblePins) {
      const { p, ax, ay, lx, ly } = item;
      const isAct = selectedId === p.id;
      p.pinEl.style.display = 'inline-flex';
      p.pinEl.style.left = lx + 'px';
      p.pinEl.style.top = ly + 'px';
      p.pinEl.classList.toggle('active', isAct);
      p.pinEl.classList.toggle('detached', p.detached);

      p.lineEl.style.display = 'block';
      p.lineEl.setAttribute('x1', ax.toFixed(1));
      p.lineEl.setAttribute('y1', ay.toFixed(1));
      p.lineEl.setAttribute('x2', lx.toFixed(1));
      p.lineEl.setAttribute('y2', ly.toFixed(1));
      p.lineEl.setAttribute('class', 'bio-line' + (isAct ? ' active' : '') + (p.detached ? ' detached' : ''));

      p.dotEl.style.display = 'block';
      p.dotEl.setAttribute('cx', ax.toFixed(1));
      p.dotEl.setAttribute('cy', ay.toFixed(1));
      p.dotEl.setAttribute('class', 'bio-dot' + (isAct ? ' active' : ''));
    }
  }

  function loadGLB(url, onSuccess, onError) {
    loadingEl.classList.remove('hidden');
    const bar = loadingEl.querySelector('.bio3d-bar > i');
    if (bar) bar.style.width = '35%';
    fetchGLBTemplate(url).then((tpl) => {
      if (bar) bar.style.width = '100%';
      loadingEl.classList.add('hidden');
      try {
        onSuccess(tpl.clone(true));
        if (parts.length && !selectedId) selectPart(parts[0].id, false);
      } catch (err) {
        console.error('GLB post-process error:', err);
        if (onError) onError(err);
      }
    }).catch((err) => {
      console.warn('GLB load failed, using procedural PBR fallback:', err);
      loadingEl.classList.add('hidden');
      if (onError) onError(err);
    });
  }

  function setBadge(txt) {
    const b = hud.querySelector('.bio3d-badge');
    if (b) b.textContent = txt;
  }

  function setDefaultCam(pos, target) {
    if (pos) defCam.pos = pos.slice();
    if (target) defCam.target = target.slice();
    flyState = null;
    if (pos) camera.position.set(...defCam.pos);
    if (target) controls.target.set(...defCam.target);
    controls.update();
  }

  function clearParts() {
    if (challenge.active) {
      challenge.active = false;
      pinMode = 'all';
      const pinBtn = hud.querySelector('[data-hud="pins"]');
      if (pinBtn) {
        pinBtn.classList.add('active');
        pinBtn.textContent = '🏷️ Penunjuk';
      }
      refreshChallengeBanner();
    }
    for (const p of parts) {
      if (p.pinEl && p.pinEl.parentNode) p.pinEl.remove();
      if (p.lineEl && p.lineEl.parentNode) p.lineEl.remove();
      if (p.dotEl && p.dotEl.parentNode) p.dotEl.remove();
    }
    while (modelRoot.children.length) modelRoot.remove(modelRoot.children[0]);
    parts.length = 0;
    partById.clear();
    meshToPart.clear();
    selectedId = null;
    hoveredId = null;
    isolatedId = null;
    explodeAmount = 0;
    xrayMode = false;
    clipAxis = 'none';
    clipPos = 0;
    clipPlane.set(new THREE.Vector3(-1, 0, 0), 100);
    if (toolbarEl) {
      const expSlider = toolbarEl.querySelector('[data-tb="explode"]');
      const expVal = toolbarEl.querySelector('[data-tb="exp-val"]');
      const axisSel = toolbarEl.querySelector('[data-tb="clip-axis"]');
      const posRange = toolbarEl.querySelector('[data-tb="clip-pos"]');
      if (expSlider) expSlider.value = '0';
      if (expVal) expVal.textContent = '0%';
      if (axisSel) axisSel.value = 'none';
      if (posRange) { posRange.value = '0'; posRange.disabled = true; }
    }
    refreshAllUI();
  }

  const targetGoal = new THREE.Vector3();
  const viewer = {
    scene, camera, renderer, controls, modelRoot, clipPlane, parts,
    registerPart, clearParts, setBadge, setDefaultCam,
    selectPart, focusPart, resetCamera,
    detachPart, attachPart, toggleDetach, attachAll,
    isolatePart, setExplode, setXray, setClip,
    startChallenge, stopChallenge, loadGLB,
    addFloatingLabel,
    onFrame(fn) { frameHook = fn; },
    onClick(fn) { clickHook = fn; },
    onReset(fn) { resetHook = fn; },
    finalize() {
      if (parts.length && !selectedId) selectedId = parts[0].id;
      refreshAllUI();
      handleResize();
      renderer.render(scene, camera);
      updatePins();
    },
    _tick(t) {
      if (wrap.offsetParent === null) return;
      const targetW = Math.round(wrap.clientWidth * renderer.getPixelRatio());
      if (wrap.clientWidth > 0 && Math.abs(renderer.domElement.width - targetW) > 4) handleResize();

      for (const p of parts) {
        if (p.detached) {
          targetGoal.copy(p.homePos).add(p.detachVec);
        } else {
          targetGoal.copy(p.homePos).addScaledVector(p.explodeVec, explodeAmount);
        }
        p.mesh.position.lerp(targetGoal, 0.14);
      }

      if (flyState) {
        flyState.t = Math.min(1, flyState.t + 0.08);
        controls.target.lerp(flyState.targetEnd, 0.16);
        camera.position.lerp(flyState.posEnd, 0.14);
        if (flyState.t >= 1 && camera.position.distanceTo(flyState.posEnd) < 0.04) {
          flyState = null;
        }
      }

      if (frameHook) frameHook(t, viewer);
      controls.update();
      renderer.render(scene, camera);
      updatePins();
    }
  };

  viewers.push(viewer);
  return viewer;
}

/* ---------- Organic Geometry Sculpting Helpers ---------- */
function makeOrganicBlob(rx, ry, rz, detail = 32, seed = 1, noiseAmt = 0.08) {
  const geo = new THREE.SphereGeometry(1, detail, Math.round(detail * 0.75));
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = 1 + noiseAmt * (
      Math.sin(x * 3.1 + seed) * Math.cos(y * 2.7 - seed) +
      0.5 * Math.sin(z * 4.3 + y * 2.1)
    );
    pos.setXYZ(i, x * rx * n, y * ry * n, z * rz * n);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeTube(points, radius, tubularSegs = 40, radialSegs = 16, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed);
  return new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, closed);
}

/* ---------- Shared Queued Draco GLB Loader & Space Skybox Helper ---------- */
const sharedDraco = new DRACOLoader();
sharedDraco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
const sharedGltfLoader = new GLTFLoader();
sharedGltfLoader.setDRACOLoader(sharedDraco);

const glbCache = new Map();
const glbQueue = [];
let glbActive = 0;
const GLB_MAX_CONCURRENT = 2;

function pumpGlbQueue() {
  while (glbActive < GLB_MAX_CONCURRENT && glbQueue.length) {
    const job = glbQueue.shift();
    glbActive++;
    (function attempt(retryNum) {
      sharedGltfLoader.load(
        withRetryParam(job.url, retryNum),
        (gltf) => {
          glbActive--;
          pumpGlbQueue();
          job.resolve(gltf.scene);
        },
        undefined,
        (err) => {
          if (retryNum < 3) {
            setTimeout(() => attempt(retryNum + 1), (retryNum + 1) * 450);
          } else {
            glbActive--;
            pumpGlbQueue();
            job.reject(err);
          }
        }
      );
    })(0);
  }
}

function fetchGLBTemplate(url) {
  if (glbCache.has(url)) return glbCache.get(url);
  const p = new Promise((resolve, reject) => {
    glbQueue.push({ url, resolve, reject });
    pumpGlbQueue();
  });
  glbCache.set(url, p);
  return p;
}

function loadLabGLB(url, opts = {}) {
  const prom = fetchGLBTemplate(url).then((template) => {
    const inner = template.clone(true);
    const shouldCloneMats = opts.cloneMaterials !== false;

    inner.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = opts.glassOverride ? false : (opts.castShadow !== undefined ? opts.castShadow : true);
      obj.receiveShadow = opts.receiveShadow !== undefined ? opts.receiveShadow : true;

      if (opts.glassOverride) {
        const origMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        obj.material = new THREE.MeshPhysicalMaterial({
          color: opts.tint !== undefined ? opts.tint : 0xe6f6ff,
          normalMap: origMat?.normalMap || null,
          transparent: true,
          opacity: opts.glassOpacity ?? 0.30,
          roughness: 0.08,
          metalness: 0.04,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
          depthWrite: false,
          side: THREE.DoubleSide
        });
      } else if (opts.materialPreset) {
        obj.material = makeMaterial(opts.materialPreset, opts.materialOverrides || {});
      } else if (shouldCloneMats && obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material = obj.material.map((m) => m ? m.clone() : m);
        } else {
          obj.material = obj.material.clone();
        }
        if (opts.tint !== undefined) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => { if (m && m.color) m.color.setHex(opts.tint); });
        }
      }
    });

    const pivot = new THREE.Group();
    if (opts.size) {
      const box = new THREE.Box3().setFromObject(inner);
      const sz = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(sz.x, sz.y, sz.z, 1e-4);
      inner.scale.multiplyScalar(opts.size / maxDim);
    }
    const box2 = new THREE.Box3().setFromObject(inner);
    const ctr = box2.getCenter(new THREE.Vector3());
    if (opts.anchorBottom) {
      inner.position.set(-ctr.x, -box2.min.y, -ctr.z);
    } else if (opts.center !== false) {
      inner.position.set(-ctr.x, -ctr.y, -ctr.z);
    }
    pivot.add(inner);

    if (opts.onLoad) opts.onLoad(pivot, inner);
    return pivot;
  });

  if (opts.onError) prom.catch(opts.onError);
  else prom.catch((err) => console.warn('loadLabGLB failed:', url, err));
  return prom;
}

/* ---------- Shared Realistic VFX & Glassware Helpers ---------- */
const vfxTexCache = new Map();

function getFlameTexture(kind) {
  const key = 'flame_' + kind;
  if (vfxTexCache.has(key)) return vfxTexCache.get(key);
  const w = 128, h = 192;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // Soft teardrop silhouette built from overlapping vertical/radial gradients
  const cx = w * 0.5;
  const grad = ctx.createRadialGradient(cx, h * 0.72, h * 0.04, cx, h * 0.56, h * 0.52);
  if (kind === 'bunsen_outer') {
    grad.addColorStop(0.0, 'rgba(224, 242, 254, 0.98)');
    grad.addColorStop(0.35, 'rgba(56, 189, 248, 0.86)');
    grad.addColorStop(0.68, 'rgba(251, 146, 60, 0.55)');
    grad.addColorStop(1.0, 'rgba(234, 88, 12, 0.0)');
  } else if (kind === 'bunsen_core') {
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.50, 'rgba(125, 211, 252, 0.92)');
    grad.addColorStop(1.0, 'rgba(14, 165, 233, 0.0)');
  } else if (kind === 'spirit_outer') {
    grad.addColorStop(0.0, 'rgba(254, 249, 195, 0.98)');
    grad.addColorStop(0.38, 'rgba(251, 146, 60, 0.90)');
    grad.addColorStop(0.75, 'rgba(239, 68, 68, 0.45)');
    grad.addColorStop(1.0, 'rgba(153, 27, 27, 0.0)');
  } else if (kind === 'campfire_core') {
    grad.addColorStop(0.0, 'rgba(255, 255, 240, 1.0)');
    grad.addColorStop(0.45, 'rgba(253, 224, 71, 0.96)');
    grad.addColorStop(0.82, 'rgba(249, 115, 22, 0.48)');
    grad.addColorStop(1.0, 'rgba(234, 88, 12, 0.0)');
  } else {
    // campfire_outer
    grad.addColorStop(0.0, 'rgba(254, 240, 138, 0.98)');
    grad.addColorStop(0.35, 'rgba(249, 115, 22, 0.90)');
    grad.addColorStop(0.70, 'rgba(220, 38, 38, 0.58)');
    grad.addColorStop(1.0, 'rgba(127, 29, 29, 0.0)');
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, h * 0.04);
  ctx.bezierCurveTo(cx + w * 0.44, h * 0.46, cx + w * 0.42, h * 0.90, cx, h * 0.96);
  ctx.bezierCurveTo(cx - w * 0.42, h * 0.90, cx - w * 0.44, h * 0.46, cx, h * 0.04);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  vfxTexCache.set(key, tex);
  return tex;
}

function getSoftRadialTexture(kind) {
  const key = 'radial_' + kind;
  if (vfxTexCache.has(key)) return vfxTexCache.get(key);
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s; cv.height = s;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
  if (kind === 'glow_warm') {
    g.addColorStop(0, 'rgba(255, 220, 140, 0.9)');
    g.addColorStop(0.45, 'rgba(249, 115, 22, 0.42)');
    g.addColorStop(1, 'rgba(249, 115, 22, 0)');
  } else if (kind === 'glow_blue') {
    g.addColorStop(0, 'rgba(186, 230, 253, 0.9)');
    g.addColorStop(0.45, 'rgba(56, 189, 248, 0.42)');
    g.addColorStop(1, 'rgba(14, 165, 233, 0)');
  } else {
    // soft steam / vapor puff
    g.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    g.addColorStop(0.42, 'rgba(241, 245, 249, 0.42)');
    g.addColorStop(0.76, 'rgba(226, 232, 240, 0.14)');
    g.addColorStop(1, 'rgba(226, 232, 240, 0)');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  vfxTexCache.set(key, tex);
  return tex;
}

function makeRealisticFlame(opts = {}) {
  const style = opts.style || 'bunsen';
  const sc = opts.scale ?? 1.0;
  const baseLight = opts.lightIntensity ?? (style === 'campfire' ? 3.2 : 2.2);
  const group = new THREE.Group();

  const outerKey = style === 'bunsen' ? 'bunsen_outer' : (style === 'spirit' ? 'spirit_outer' : 'campfire_outer');
  const coreKey = style === 'bunsen' ? 'bunsen_core' : 'campfire_core';
  const glowKey = style === 'bunsen' ? 'glow_blue' : 'glow_warm';

  const outerH = style === 'campfire' ? 0.86 : 0.48;
  const outerW = style === 'campfire' ? 0.52 : 0.28;
  const coreH = outerH * 0.56;
  const coreW = outerW * 0.56;

  const outerMat = new THREE.MeshBasicMaterial({
    map: getFlameTexture(outerKey),
    transparent: true,
    opacity: style === 'campfire' ? 0.92 : 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const coreMat = new THREE.MeshBasicMaterial({
    map: getFlameTexture(coreKey),
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const outerGeo = new THREE.PlaneGeometry(outerW, outerH);
  outerGeo.translate(0, outerH * 0.48, 0);
  const coreGeo = new THREE.PlaneGeometry(coreW, coreH);
  coreGeo.translate(0, coreH * 0.46, 0);

  const tongues = [];
  const subCount = style === 'campfire' ? 4 : 3;
  for (let i = 0; i < subCount; i++) {
    const m = new THREE.Mesh(outerGeo, outerMat);
    m.rotation.y = (i / subCount) * Math.PI;
    if (style === 'campfire' && i > 0) {
      m.position.set(Math.cos(i * 2.1) * 0.08, 0, Math.sin(i * 2.1) * 0.08);
      m.scale.setScalar(0.82);
    }
    group.add(m);
    tongues.push({ mesh: m, phase: i * 1.9, baseScale: m.scale.x });
  }

  const cores = [];
  for (let i = 0; i < 2; i++) {
    const cm = new THREE.Mesh(coreGeo, coreMat);
    cm.rotation.y = i * (Math.PI * 0.5);
    group.add(cm);
    cores.push(cm);
  }

  const baseGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: getSoftRadialTexture(glowKey),
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  baseGlow.position.set(0, outerH * 0.34, 0);
  baseGlow.scale.set(outerW * 2.1, outerH * 1.1, 1);
  group.add(baseGlow);

  const sparks = [];
  const sparkCount = style === 'campfire' ? 18 : 6;
  const sparkTex = getSoftRadialTexture('glow_warm');
  for (let i = 0; i < sparkCount; i++) {
    const spMat = new THREE.SpriteMaterial({
      map: sparkTex,
      color: style === 'bunsen' ? 0xfbbf24 : 0xfb923c,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(spMat);
    const sz = style === 'campfire' ? 0.055 : 0.028;
    sp.scale.set(sz, sz, 1);
    group.add(sp);
    sparks.push({
      sprite: sp,
      mat: spMat,
      phase: i / sparkCount,
      ang: i * 2.399,
      rad: (style === 'campfire' ? 0.16 : 0.06) * (0.4 + (i % 5) * 0.18),
      sz
    });
  }

  const light = new THREE.PointLight(style === 'bunsen' ? 0x60a5fa : 0xf97316, baseLight, style === 'campfire' ? 7 : 4.5);
  light.position.set(0, outerH * 0.45, 0);
  group.add(light);
  group.scale.setScalar(sc);

  let active = true;
  function setActive(on) {
    active = !!on;
    group.visible = active;
    light.intensity = active ? baseLight : 0;
  }

  function update(tNow) {
    if (!active) return;
    tongues.forEach((tg, idx) => {
      const sy = tg.baseScale * (0.90 + Math.sin(tNow * 14 + tg.phase) * 0.14 + Math.cos(tNow * 23 + idx) * 0.08);
      const sx = tg.baseScale * (0.94 + Math.cos(tNow * 17 + tg.phase) * 0.08);
      tg.mesh.scale.set(sx, sy, sx);
      tg.mesh.rotation.z = Math.sin(tNow * 11 + tg.phase) * 0.07;
    });
    cores.forEach((cm, idx) => {
      const sy = 0.92 + Math.sin(tNow * 19 + idx * 1.4) * 0.10;
      cm.scale.set(1, sy, 1);
    });
    baseGlow.material.opacity = 0.46 + Math.sin(tNow * 15) * 0.12;
    light.intensity = baseLight * (0.88 + Math.sin(tNow * 18) * 0.14);

    const riseH = style === 'campfire' ? 1.15 : 0.55;
    const speed = style === 'campfire' ? 0.55 : 0.72;
    sparks.forEach((s) => {
      const p = (tNow * speed + s.phase) % 1;
      const swirl = s.ang + p * 3.5;
      s.sprite.position.set(
        Math.cos(swirl) * s.rad * (0.6 + p * 1.2),
        0.08 + p * riseH,
        Math.sin(swirl) * s.rad * (0.6 + p * 1.2)
      );
      s.mat.opacity = Math.sin(p * Math.PI) * 0.92;
      const scSp = s.sz * (1.1 - p * 0.55);
      s.sprite.scale.set(scSp, scSp, 1);
    });
  }

  return { group, light, setActive, update };
}

function makeRealisticSteam(opts = {}) {
  const count = opts.count ?? 16;
  const radius = opts.radius ?? 0.44;
  const height = opts.height ?? 1.15;
  const tint = opts.tint ?? 0xf1f5f9;
  const baseOpacity = opts.opacity ?? 0.42;
  const puffSize = opts.puffSize ?? 0.36;
  const speed = opts.speed ?? 0.42;

  const group = new THREE.Group();
  const tex = getSoftRadialTexture('steam');
  const puffs = [];
  for (let i = 0; i < count; i++) {
    const mat = new THREE.SpriteMaterial({
      map: tex,
      color: tint,
      transparent: true,
      opacity: baseOpacity,
      depthWrite: false
    });
    const sp = new THREE.Sprite(mat);
    group.add(sp);
    puffs.push({
      sprite: sp,
      mat,
      phase: i / count,
      ang: i * 2.399,
      rMul: 0.35 + ((i * 7) % 11) / 14
    });
  }

  function update(tNow) {
    if (!group.visible) return;
    puffs.forEach((pf) => {
      const p = (tNow * speed + pf.phase) % 1;
      const r = radius * pf.rMul * (0.45 + p * 0.85);
      const a = pf.ang + p * 1.8;
      pf.sprite.position.set(Math.cos(a) * r, p * height, Math.sin(a) * r);
      const s = puffSize * (0.55 + p * 0.95);
      pf.sprite.scale.set(s, s * 0.88, 1);
      pf.mat.opacity = Math.sin(p * Math.PI) * baseOpacity;
    });
  }

  return { group, update };
}

function getGraduatedBeakerTex() {
  const key = 'beaker_grad';
  if (vfxTexCache.has(key)) return vfxTexCache.get(key);
  const w = 256, h = 256;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.82)';
  ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
  ctx.font = 'bold 14px monospace';
  ctx.lineWidth = 2;
  const marks = [
    { y: 204, lbl: '50' },
    { y: 158, lbl: '100' },
    { y: 112, lbl: '150' },
    { y: 66,  lbl: '200' },
    { y: 36,  lbl: 'mL' }
  ];
  marks.forEach((mk, idx) => {
    const x0 = 112;
    const len = idx % 2 === 0 ? 28 : 18;
    ctx.beginPath();
    ctx.moveTo(x0, mk.y);
    ctx.lineTo(x0 + len, mk.y);
    ctx.stroke();
    ctx.fillText(mk.lbl, x0 + 32, mk.y + 5);
    if (idx < 3) {
      ctx.beginPath();
      ctx.moveTo(x0, mk.y - 23);
      ctx.lineTo(x0 + 12, mk.y - 23);
      ctx.stroke();
    }
  });
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  vfxTexCache.set(key, tex);
  return tex;
}

function makeGraduatedBeaker(opts = {}) {
  const radius = opts.radius ?? 0.72;
  const height = opts.height ?? 1.50;
  const opacity = opts.opacity ?? 0.28;
  const tint = opts.tint ?? 0xe6f6ff;

  const grp = new THREE.Group();
  const glassMat = makeMaterial('glassLab', { color: tint, transparent: true, opacity, depthWrite: false });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.97, height, 32, 1, true), glassMat);
  wall.position.y = height * 0.5;
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.97, radius * 0.96, 0.04, 32), glassMat);
  bottom.position.y = 0.02;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.024, 10, 36), glassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = height;
  const gradCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.006, radius * 0.976, height * 0.88, 32, 1, true),
    new THREE.MeshBasicMaterial({ map: getGraduatedBeakerTex(), transparent: true, opacity: 0.78, depthWrite: false, side: THREE.DoubleSide })
  );
  gradCyl.position.y = height * 0.46;
  gradCyl.rotation.y = -Math.PI * 0.5;
  grp.add(wall, bottom, rim, gradCyl);
  return grp;
}

function addSpaceSkybox(scene, texUrl) {
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(125, 32, 24),
    new THREE.MeshBasicMaterial({
      map: loadPhotoTexture(texUrl, true, [1, 1], false),
      color: 0xdbeafe,
      side: THREE.BackSide,
      depthWrite: false
    })
  );
  scene.add(sky);
  return sky;
}

export const IPA3D = {
  THREE,
  createViewer,
  makeMaterial,
  makeOrganicMaterial: makeMaterial,
  makeOrganicBlob,
  makeTube,
  loadRealTexture,
  loadPhotoTexture,
  loadLabGLB,
  addSpaceSkybox,
  makeRealisticFlame,
  makeRealisticSteam,
  makeGraduatedBeaker,
  makePlanetMaterial,
  makePlanetFallbackCanvas,
  makeSaturnRingTexture,
  makeStarfield,
  makeForceArrow,
  ready(fn) { fn(IPA3D); }
};

window.IPA3D = IPA3D;
window.dispatchEvent(new CustomEvent('ipa3d:ready', { detail: IPA3D }));
