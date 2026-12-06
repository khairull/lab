/* =========================================================================
   LAB BIOLOGI — BIO3D REAL-IMAGE PBR & DISSECTION ENGINE (Three.js r168)
   - Photorealistic Organic PBR Materials (Procedural Albedo + Normal + Roughness + Clearcoat)
   - IBL Studio Lighting (PMREM + RoomEnvironment + ACESFilmicToneMapping)
   - Multi-Part GLB Loader + Procedural High-Detail Organic Fallback
   - Lepas-Pasang (Detach/Attach), Exploded View, Isolate, X-Ray, Cross-Section Clipping
   - Crisp HTML/SVG 3D Callout Pins + Leader Lines + Auto-Focus + Mode Tantangan Rakit
   ========================================================================= */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

window.THREE_BIO = THREE;

/* ---------- Procedural Organic PBR Texture Cache ---------- */
const texCache = new Map();

function seededRand(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const PRESETS = {
  myocardium: { base: '#9e232b', vein: '#591017', hi: '#c94b50', rough: 0.34, clearcoat: 0.58, fibers: true, seed: 101 },
  artery:     { base: '#c92a35', vein: '#7f1d1d', hi: '#ef5350', rough: 0.30, clearcoat: 0.65, fibers: true, seed: 102 },
  vein:       { base: '#3d4f8f', vein: '#1e2952', hi: '#6478bd', rough: 0.36, clearcoat: 0.52, fibers: true, seed: 103 },
  coronary:   { base: '#dc2626', vein: '#7f1d1d', hi: '#f87171', rough: 0.28, clearcoat: 0.70, fibers: false, seed: 104 },
  valve:      { base: '#ece3d5', vein: '#c7b8a3', hi: '#ffffff', rough: 0.42, clearcoat: 0.35, fibers: true, seed: 105 },
  septum:     { base: '#8c1d24', vein: '#4a0c11', hi: '#b83740', rough: 0.40, clearcoat: 0.45, fibers: true, seed: 106 },
  membrane:   { base: '#e09f2d', vein: '#925e0a', hi: '#fcd34d', rough: 0.28, clearcoat: 0.72, fibers: false, seed: 201 },
  cytoplasm:  { base: '#38bdf8', vein: '#0284c7', hi: '#bae6fd', rough: 0.15, clearcoat: 0.85, fibers: false, seed: 202 },
  cellulose:  { base: '#15803d', vein: '#0b4a22', hi: '#22c55e', rough: 0.52, clearcoat: 0.25, fibers: true, seed: 203 },
  chloroplast:{ base: '#16a34a', vein: '#0d5e2b', hi: '#4ade80', rough: 0.32, clearcoat: 0.60, fibers: false, seed: 204 },
  nucleus:    { base: '#6d28d9', vein: '#3b0764', hi: '#a78bfa', rough: 0.36, clearcoat: 0.50, pores: true, seed: 205 },
  nucleolus:  { base: '#4c1d95', vein: '#2e1065', hi: '#7c3aed', rough: 0.44, clearcoat: 0.35, pores: true, seed: 206 },
  mitochondria:{ base: '#d9531e', vein: '#7c2d12', hi: '#fb923c', rough: 0.32, clearcoat: 0.62, fibers: true, seed: 207 },
  er:         { base: '#0284c7', vein: '#075985', hi: '#38bdf8', rough: 0.35, clearcoat: 0.52, pores: true, seed: 208 },
  golgi:      { base: '#d97706', vein: '#78350f', hi: '#fbbf24', rough: 0.32, clearcoat: 0.58, fibers: true, seed: 209 },
  vacuole:    { base: '#06b6d4', vein: '#0e7490', hi: '#a5f3fc', rough: 0.14, clearcoat: 0.90, fibers: false, seed: 210 },
  lysosome:   { base: '#db2777', vein: '#831843', hi: '#f472b6', rough: 0.28, clearcoat: 0.68, pores: true, seed: 211 },
  centriole:  { base: '#eab308', vein: '#854d0e', hi: '#fef08a', rough: 0.36, clearcoat: 0.45, fibers: true, seed: 212 },
  ribosome:   { base: '#0f766e', vein: '#134e4a', hi: '#2dd4bf', rough: 0.42, clearcoat: 0.30, pores: true, seed: 213 },
  bloodRed:   { base: '#b91c1c', vein: '#7f1d1d', hi: '#ef4444', rough: 0.26, clearcoat: 0.72, fibers: false, seed: 301 },
  bloodWhite: { base: '#cbd5e1', vein: '#64748b', hi: '#f8fafc', rough: 0.38, clearcoat: 0.45, pores: true, seed: 302 },
  platelet:   { base: '#f59e0b', vein: '#92400e', hi: '#fde68a', rough: 0.40, clearcoat: 0.42, pores: true, seed: 303 },
  plaque:     { base: '#eab308', vein: '#a16207', hi: '#fef08a', rough: 0.58, clearcoat: 0.22, pores: true, seed: 304 },
  bone:       { base: '#ebe3d0', vein: '#cbbba0', hi: '#ffffff', rough: 0.52, clearcoat: 0.18, pores: true, seed: 401 },
  spongyBone: { base: '#c97268', vein: '#7f2d27', hi: '#e8a89f', rough: 0.62, clearcoat: 0.15, pores: true, seed: 402 },
  cartilage:  { base: '#bae6fd', vein: '#7dd3fc', hi: '#f0f9ff', rough: 0.22, clearcoat: 0.82, fibers: false, seed: 403 },
  muscle:     { base: '#b83238', vein: '#6b141a', hi: '#e0585e', rough: 0.36, clearcoat: 0.52, fibers: true, seed: 404 },
  liver:      { base: '#7c2d23', vein: '#4a150f', hi: '#a3483b', rough: 0.28, clearcoat: 0.68, pores: true, seed: 405 },
  gallbladder:{ base: '#15803d', vein: '#0b4a22', hi: '#4ade80', rough: 0.30, clearcoat: 0.65, fibers: false, seed: 406 },
  stomach:    { base: '#d97b74', vein: '#9c433d', hi: '#f5aba6', rough: 0.34, clearcoat: 0.60, fibers: true, seed: 407 },
  pancreas:   { base: '#e5b869', vein: '#a67b35', hi: '#fae0a8', rough: 0.45, clearcoat: 0.40, pores: true, seed: 408 },
  intestine:  { base: '#dba094', vein: '#9e6257', hi: '#f7cdc4', rough: 0.35, clearcoat: 0.58, fibers: true, seed: 409 },
  lung:       { base: '#e2989e', vein: '#96545b', hi: '#f7c8cc', rough: 0.44, clearcoat: 0.38, pores: true, seed: 410 },
  trachea:    { base: '#d6dce5', vein: '#94a3b8', hi: '#f8fafc', rough: 0.38, clearcoat: 0.45, fibers: true, seed: 411 },
  kidney:     { base: '#8f2d28', vein: '#4d1411', hi: '#bd4c46', rough: 0.28, clearcoat: 0.68, pores: true, seed: 412 },
  skin:       { base: '#eab897', vein: '#c28765', hi: '#fae0ce', rough: 0.55, clearcoat: 0.22, pores: true, seed: 413 },
  dermis:     { base: '#e58e88', vein: '#b55650', hi: '#f9bdb9', rough: 0.42, clearcoat: 0.38, fibers: true, seed: 414 },
  brain:      { base: '#e3b2aa', vein: '#9c635b', hi: '#f7dad5', rough: 0.36, clearcoat: 0.55, fibers: true, seed: 415 },
  nerve:      { base: '#facc15', vein: '#ca8a04', hi: '#fef08a', rough: 0.32, clearcoat: 0.52, fibers: true, seed: 416 },
  eyeLens:    { base: '#e0f2fe', vein: '#7dd3fc', hi: '#ffffff', rough: 0.12, clearcoat: 0.92, fibers: false, seed: 417 },
  iris:       { base: '#0d9488', vein: '#134e4a', hi: '#5eead4', rough: 0.35, clearcoat: 0.48, fibers: true, seed: 418 },
  sclera:     { base: '#f8fafc', vein: '#cbd5e1', hi: '#ffffff', rough: 0.24, clearcoat: 0.78, fibers: false, seed: 419 },
  antibody:   { base: '#38bdf8', vein: '#0284c7', hi: '#bae6fd', rough: 0.28, clearcoat: 0.65, fibers: false, seed: 420 },
  uterus:     { base: '#c95e66', vein: '#853138', hi: '#ea8d94', rough: 0.35, clearcoat: 0.55, fibers: true, seed: 421 },
  xylem:      { base: '#9a5b32', vein: '#5c2e14', hi: '#d4956a', rough: 0.56, clearcoat: 0.18, fibers: true, seed: 501 },
  phloem:     { base: '#4d7c3f', vein: '#27451e', hi: '#86c274', rough: 0.45, clearcoat: 0.28, fibers: true, seed: 502 },
  petal:      { base: '#ec4899', vein: '#9d174d', hi: '#f9a8d4', rough: 0.34, clearcoat: 0.42, fibers: true, seed: 503 },
  pollen:     { base: '#facc15', vein: '#a16207', hi: '#fef08a', rough: 0.55, clearcoat: 0.22, pores: true, seed: 504 },
  capsid:     { base: '#0ea5e9', vein: '#0369a1', hi: '#7dd3fc', rough: 0.28, clearcoat: 0.65, pores: true, seed: 505 },
  peptidoglycan: { base: '#7c3aed', vein: '#4c1d95', hi: '#c4b5fd', rough: 0.48, clearcoat: 0.30, pores: true, seed: 506 },
  chitin:     { base: '#d6bfa3', vein: '#8c6d4f', hi: '#f5eadb', rough: 0.58, clearcoat: 0.20, fibers: true, seed: 507 }
};

function getPresetTextures(presetName) {
  if (texCache.has(presetName)) return texCache.get(presetName);
  const p = PRESETS[presetName] || PRESETS.myocardium;
  const size = 256;
  const rand = seededRand(p.seed || 42);

  // Heightfield + Albedo canvas
  const cAlb = document.createElement('canvas');
  cAlb.width = cAlb.height = size;
  const ctxA = cAlb.getContext('2d');
  ctxA.fillStyle = p.base;
  ctxA.fillRect(0, 0, size, size);

  const height = new Float32Array(size * size);
  for (let i = 0; i < height.length; i++) height[i] = 0.5;

  // Organic mottled tissue patches
  for (let i = 0; i < 160; i++) {
    const x = rand() * size, y = rand() * size, r = 8 + rand() * 34;
    const g = ctxA.createRadialGradient(x, y, 0, x, y, r);
    const bright = rand() > 0.48;
    g.addColorStop(0, bright ? p.hi + '33' : p.vein + '44');
    g.addColorStop(1, 'transparent');
    ctxA.fillStyle = g;
    ctxA.beginPath(); ctxA.arc(x, y, r, 0, Math.PI * 2); ctxA.fill();
  }

  // Muscle fibers / microfibrils
  if (p.fibers) {
    ctxA.lineWidth = 1.4;
    for (let i = 0; i < 220; i++) {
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

  // Pores / chromatin / granular surface
  if (p.pores) {
    for (let i = 0; i < 240; i++) {
      const x = rand() * size, y = rand() * size, r = 1.5 + rand() * 4.5;
      ctxA.fillStyle = rand() > 0.35 ? p.vein + '55' : p.hi + '44';
      ctxA.beginPath(); ctxA.arc(x, y, r, 0, Math.PI * 2); ctxA.fill();
    }
  }

  // Fine branching capillaries on anatomical tissues
  if (presetName === 'myocardium' || presetName === 'artery' || presetName === 'septum') {
    ctxA.strokeStyle = p.vein + '66';
    ctxA.lineWidth = 1.1;
    for (let i = 0; i < 22; i++) {
      let cx = rand() * size, cy = rand() * size;
      let ang = rand() * Math.PI * 2;
      ctxA.beginPath(); ctxA.moveTo(cx, cy);
      for (let s = 0; s < 14; s++) {
        ang += (rand() - 0.5) * 0.8;
        cx += Math.cos(ang) * 7;
        cy += Math.sin(ang) * 7;
        ctxA.lineTo(cx, cy);
      }
      ctxA.stroke();
    }
  }

  // Build heightfield from luminance of albedo + subtle noise
  const imgA = ctxA.getImageData(0, 0, size, size).data;
  for (let i = 0; i < size * size; i++) {
    const lum = (imgA[i * 4] * 0.299 + imgA[i * 4 + 1] * 0.587 + imgA[i * 4 + 2] * 0.114) / 255;
    height[i] = lum * 0.85 + rand() * 0.15;
  }

  // Normal map & Roughness map
  const cNorm = document.createElement('canvas');
  cNorm.width = cNorm.height = size;
  const ctxN = cNorm.getContext('2d');
  const normImg = ctxN.createImageData(size, size);

  const cRough = document.createElement('canvas');
  cRough.width = cRough.height = size;
  const ctxR = cRough.getContext('2d');
  const roughImg = ctxR.createImageData(size, size);

  const strength = p.pores ? 3.0 : (p.fibers ? 2.4 : 1.5);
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

      const rv = Math.max(25, Math.min(240, Math.round((p.rough + (0.5 - height[y * size + x]) * 0.25) * 255)));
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

function makeOrganicMaterial(presetName, overrides = {}) {
  const { map, normalMap, roughnessMap, preset } = getPresetTextures(presetName);
  const mat = new THREE.MeshPhysicalMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(overrides.normalScale ?? 0.65, overrides.normalScale ?? 0.65),
    roughnessMap,
    roughness: overrides.roughness ?? preset.rough,
    metalness: overrides.metalness ?? 0.02,
    clearcoat: overrides.clearcoat ?? preset.clearcoat,
    clearcoatRoughness: overrides.clearcoatRoughness ?? 0.22,
    sheen: overrides.sheen ?? 0.25,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(overrides.sheenColor || preset.hi),
    color: overrides.color !== undefined ? new THREE.Color(overrides.color) : new THREE.Color(0xffffff),
    transparent: !!overrides.transparent,
    opacity: overrides.opacity !== undefined ? overrides.opacity : 1,
    depthWrite: overrides.depthWrite !== undefined ? overrides.depthWrite : !overrides.transparent,
    side: overrides.side !== undefined ? overrides.side : THREE.DoubleSide
  });
  return mat;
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

/* ---------- Create Bio3D Dissection Viewer ---------- */
function createViewer(config) {
  const stageEl = typeof config.stage === 'string' ? document.getElementById(config.stage) : config.stage;
  if (!stageEl) return null;

  const partListEl = config.partList ? document.getElementById(config.partList) : null;
  const inspectorEl = config.inspector ? document.getElementById(config.inspector) : null;
  const challengeEl = config.challenge ? document.getElementById(config.challenge) : null;
  const toolbarEl = config.toolbar ? document.getElementById(config.toolbar) : null;
  const dissectable = config.dissectable !== false;

  // Build viewport DOM inside stageEl
  stageEl.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'bio3d-wrap';
  if (config.height) wrap.style.height = config.height + 'px';

  const hud = document.createElement('div');
  hud.className = 'bio3d-hud';
  hud.innerHTML =
    `<span class="bio3d-badge">${config.badge || '🧬 3D Real PBR · Seret putar 360° · Klik bagian untuk bedah'}</span>` +
    `<div class="bio3d-hud-btns">` +
      (dissectable ? `<button type="button" class="bio3d-btn active" data-hud="pins">🏷️ Penunjuk</button>` : '') +
      `<button type="button" class="bio3d-btn" data-hud="reset">🔄 Reset Sudut</button>` +
    `</div>`;

  const loadingEl = document.createElement('div');
  loadingEl.className = 'bio3d-loading hidden';
  loadingEl.innerHTML = `<span class="bio3d-load-msg">Memuat model anatomi 3D nyata...</span><div class="bio3d-bar"><i></i></div>`;

  const overlayEl = document.createElement('div');
  overlayEl.className = 'bio-overlay';
  const svgNS = 'http://www.w3.org/2000/svg';
  const svgEl = document.createElementNS(svgNS, 'svg');
  svgEl.setAttribute('class', 'bio-svg');
  overlayEl.appendChild(svgEl);

  wrap.append(hud, loadingEl, overlayEl);
  stageEl.appendChild(wrap);

  // Three.js Scene + Renderer
  const scene = new THREE.Scene();
  const bgColor = config.bg || 0x081322;
  scene.background = new THREE.Color(bgColor);

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 120);
  const defCam = Object.assign({ pos: [0, 0.8, 5.2], target: [0, 0, 0] }, config.cam || {});
  camera.position.set(...defCam.pos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.localClippingEnabled = true;
  wrap.insertBefore(renderer.domElement, overlayEl);

  scene.environment = getEnvTexture(renderer);
  scene.environmentIntensity = 0.72;

  // Studio 3-point medical lighting
  const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.65);
  const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
  keyLight.position.set(5, 8, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 25;
  keyLight.shadow.bias = -0.0005;

  const fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.65);
  fillLight.position.set(-6, 3, -4);
  const rimLight = new THREE.PointLight(0x2dd4bf, 0.85, 22);
  rimLight.position.set(0, -4, -5);
  scene.add(hemi, keyLight, fillLight, rimLight);

  // OrbitControls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(...defCam.target);
  controls.minDistance = 1.4;
  controls.maxDistance = 18;
  controls.update();

  let flyState = null;
  controls.addEventListener('start', () => { flyState = null; });

  // Root model group & clipping plane
  const modelRoot = new THREE.Group();
  scene.add(modelRoot);
  const clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 100);

  // Viewer State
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
  let pinMode = 'all'; // 'all' | 'selected' | 'none'
  let challenge = { active: false, queue: [], targetId: null, hits: 0, attempts: 0 };
  let frameHook = null;

  // Resize handling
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

  // Register Part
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
          m.side = THREE.DoubleSide;
          if (!m.userData._origOpacity) {
            m.userData._origOpacity = m.opacity !== undefined ? m.opacity : 1;
            m.userData._origTransparent = !!m.transparent;
            m.userData._origDepthWrite = m.depthWrite !== undefined ? m.depthWrite : true;
            m.userData._origEmissive = m.emissive ? m.emissive.clone() : new THREE.Color(0x000000);
          }
          materials.push(m);
        });
      }
    });

    // Compute default pinAnchor from mesh bounds if not provided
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
      detachVec: new THREE.Vector3(...(spec.detachVec || [2.2, 0.4, 0])),
      pinAnchor, // relative to mesh local/modelRoot
      nameId: spec.nameId || spec.id,
      nameLatin: spec.nameLatin || '',
      layer: spec.layer || 'Organ',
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

    // Create HTML pin + SVG leader line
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
            m.emissiveIntensity = 0;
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
      inspectorEl.innerHTML = `<div class="inspector-card"><p style="margin:0;color:var(--muted)">Klik salah satu bagian pada model 3D untuk melihat struktur, fungsi, dan kaitannya secara lengkap.</p></div>`;
      return;
    }
    const statusCls = p.detached ? 'detached' : 'attached';
    const statusTxt = p.detached ? 'Dilepas' : 'Terpasang';
    inspectorEl.innerHTML =
      `<div class="inspector-card">` +
        `<div class="insp-head">` +
          `<div><h4 class="insp-title">${p.num}. ${p.nameId}</h4>` +
          (p.nameLatin ? `<div class="insp-latin">${p.nameLatin} · ${p.layer}</div>` : `<div class="insp-latin">${p.layer}</div>`) +
          `</div>` +
          `<span class="insp-status ${statusCls}">${statusTxt}</span>` +
        `</div>` +
        (p.structure ? `<div class="insp-sec"><b>Struktur Anatomi</b>${p.structure}</div>` : '') +
        (p.func ? `<div class="insp-sec"><b>Fungsi Fisiologis</b>${p.func}</div>` : '') +
        (p.clinical ? `<div class="insp-sec"><b>Kaitan Klinis / Gangguan</b>${p.clinical}</div>` : '') +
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
    const dist = Math.max(2.0, Math.min(6.2, size * 2.1));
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
  }

  function detachPart(id) {
    const p = partById.get(id);
    if (!p) return;
    p.detached = true;
    refreshAllUI();
  }

  function attachPart(id) {
    const p = partById.get(id);
    if (!p) return;
    p.detached = false;
    refreshAllUI();
  }

  function toggleDetach(id) {
    const p = partById.get(id);
    if (!p) return;
    p.detached = !p.detached;
    refreshAllUI();
  }

  function attachAll() {
    parts.forEach((p) => { p.detached = false; });
    isolatedId = null;
    refreshAllUI();
  }

  function isolatePart(id) {
    isolatedId = id && partById.has(id) ? id : null;
    if (isolatedId) selectedId = isolatedId;
    refreshAllUI();
    if (isolatedId) focusPart(isolatedId);
  }

  function setExplode(val) {
    explodeAmount = Math.max(0, Math.min(1, val));
  }

  function setXray(on) {
    xrayMode = !!on;
    refreshAllUI();
  }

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
    // Shuffle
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

  // Pointer Raycasting on 3D Canvas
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

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downX = e.clientX; downY = e.clientY;
  });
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
    if (!dissectable || !parts.length) return;
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist < 6) {
      const pid = pickAtClient(e.clientX, e.clientY);
      if (pid) onPartClicked(pid, false);
    }
  });

  // HUD Buttons
  hud.querySelector('[data-hud="reset"]').addEventListener('click', resetCamera);
  const pinHudBtn = hud.querySelector('[data-hud="pins"]');
  if (pinHudBtn) {
    pinHudBtn.addEventListener('click', () => {
      pinMode = pinMode === 'all' ? 'selected' : (pinMode === 'selected' ? 'none' : 'all');
      pinHudBtn.classList.toggle('active', pinMode !== 'none');
      pinHudBtn.textContent = pinMode === 'all' ? '🏷️ Semua Label' : (pinMode === 'selected' ? '🏷️ Label Terpilih' : '🏷️ Label Mati');
    });
  }

  // Build Dissection Toolbar if toolbarEl provided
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

  // Project 3D pins every frame
  const tmpVec = new THREE.Vector3();
  function updatePins() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (w < 20 || h < 20) return;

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

      // Compute anchor in world space (following mesh offset)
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

    // All-pairs 2D bounding-box repulsion so pins never overlap HUD, borders, or each other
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
              b.lx = Math.max(b.hw, Math.min(w - b.hw, b.lx + dirX * 14));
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

  // GLB Loader Helper (with Draco support)
  function loadGLB(url, onSuccess, onError) {
    loadingEl.classList.remove('hidden');
    const bar = loadingEl.querySelector('.bio3d-bar > i');
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(draco);
    loader.load(
      url,
      (gltf) => {
        loadingEl.classList.add('hidden');
        try {
          onSuccess(gltf.scene);
          if (parts.length && !selectedId) selectPart(parts[0].id, false);
        } catch (err) {
          console.error('GLB post-process error:', err);
          if (onError) onError(err);
        }
      },
      (xhr) => {
        if (xhr.total && bar) {
          bar.style.width = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100)) + '%';
        }
      },
      (err) => {
        console.warn('GLB load failed, using procedural PBR fallback:', err);
        loadingEl.classList.add('hidden');
        if (onError) onError(err);
      }
    );
  }

  const targetGoal = new THREE.Vector3();
  const viewer = {
    scene, camera, renderer, controls, modelRoot, clipPlane, parts,
    registerPart, selectPart, focusPart, resetCamera,
    detachPart, attachPart, toggleDetach, attachAll,
    isolatePart, setExplode, setXray, setClip,
    startChallenge, stopChallenge,
    loadGLB,
    onFrame(fn) { frameHook = fn; },
    finalize() {
      if (parts.length && !selectedId) selectedId = parts[0].id;
      refreshAllUI();
      handleResize();
      renderer.render(scene, camera);
      if (dissectable && parts.length) updatePins();
    },
    _tick(t) {
      if (wrap.offsetParent === null) return;
      const targetW = Math.round(wrap.clientWidth * renderer.getPixelRatio());
      if (wrap.clientWidth > 0 && Math.abs(renderer.domElement.width - targetW) > 4) handleResize();

      // Smoothly interpolate parts toward exploded/detached positions
      for (const p of parts) {
        if (p.detached) {
          targetGoal.copy(p.homePos).add(p.detachVec);
        } else {
          targetGoal.copy(p.homePos).addScaledVector(p.explodeVec, explodeAmount);
        }
        p.mesh.position.lerp(targetGoal, 0.14);
      }

      // Smooth camera fly-to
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
      if (dissectable && parts.length) updatePins();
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

const Bio3D = {
  THREE,
  createViewer,
  makeOrganicMaterial,
  makeOrganicBlob,
  makeTube,
  ready(fn) { fn(Bio3D); }
};

window.Bio3D = Bio3D;
window.dispatchEvent(new CustomEvent('bio3d:ready', { detail: Bio3D }));
