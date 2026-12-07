/* =========================================================================
   LAB KIMIA — CHEM3D REAL-IMAGE HDRI PBR & LABWARE ENGINE (Three.js r168)
   - Real Studio HDRI IBL (RGBELoader + PMREMGenerator + ACESFilmicToneMapping)
   - Poly Haven CC0 PBR Textures (Granite Bench, Wood Table, Brushed Metal)
   - Real Photogrammetry glTF/GLB Loader + Normalized Scale/Ground Fit
   - Lepas-Pasang, Exploded View, Isolate, X-Ray, Clipping Plane, Mode Rakit
   - High-Detail Labware: BORO 3.3 Glassware, Meniscus, Bunsen, Digital Balance,
     Safety Goggles, Fire Extinguisher (APAR), Reagent Bottle, CPK Atoms/Bonds
   ========================================================================= */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

window.THREE_CHEM = THREE;

const ASSET_BASE = new URL('./', import.meta.url);
const assetUrl = (relPath) => new URL(relPath, ASSET_BASE).href;

/* ---------- CPK Colors & Radii ---------- */
export const CPK_COLORS = {
  H: '#f8fafc', He: '#d9ffff', Li: '#cc80ff', Be: '#c2ff00', B: '#fb7185',
  C: '#334155', N: '#2563eb', O: '#dc2626', F: '#22c55e', Ne: '#67e8f9',
  Na: '#8b5cf6', Mg: '#16a34a', Al: '#94a3b8', Si: '#eab308', P: '#f97316',
  S: '#eab308', Cl: '#16a34a', Ar: '#38bdf8', K: '#7e22ce', Ca: '#15803d',
  Fe: '#c2410c', Cu: '#d97706', Zn: '#64748b', Br: '#991b1b', Ag: '#cbd5e1',
  I: '#7e22ce', Xe: '#06b6d4', Pt: '#cbd5e1', Au: '#facc15'
};

export const CPK_RADII = {
  H: 0.25, He: 0.28, Li: 0.42, Be: 0.36, B: 0.36,
  C: 0.38, N: 0.36, O: 0.35, F: 0.33, Ne: 0.34,
  Na: 0.44, Mg: 0.42, Al: 0.41, Si: 0.40, P: 0.42,
  S: 0.42, Cl: 0.41, Ar: 0.39, K: 0.48, Ca: 0.46,
  Fe: 0.43, Cu: 0.42, Zn: 0.42, Br: 0.44, Ag: 0.45,
  I: 0.47, Xe: 0.46, Pt: 0.45, Au: 0.45
};

/* ---------- PBR Texture Set Loader & Cache ---------- */
const texLoader = new THREE.TextureLoader();
const pbrCache = new Map();

export function loadPBRSet(folder, repeatX = 1, repeatY = 1) {
  const key = `${folder}:${repeatX}:${repeatY}`;
  if (pbrCache.has(key)) return pbrCache.get(key);

  const prep = (file, isColor = false) => {
    const tex = texLoader.load(assetUrl(`textures/${folder}/${file}`));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const set = {
    map: prep('diff.jpg', true),
    normalMap: prep('nor.jpg', false),
    roughnessMap: prep('rough.jpg', false)
  };
  pbrCache.set(key, set);
  return set;
}

/* ---------- Real Photogrammetry glTF/GLB Loader ---------- */
const gltfLoader = new GLTFLoader();
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
gltfLoader.setDRACOLoader(dracoLoader);
const gltfPromiseCache = new Map();

export function loadRealModel(relPath, targetSize = 1.2, opts = {}) {
  const url = assetUrl(relPath);
  if (!gltfPromiseCache.has(url)) {
    gltfPromiseCache.set(url, new Promise((resolve, reject) => {
      gltfLoader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
    }));
  }
  return gltfPromiseCache.get(url).then((rawScene) => {
    const root = new THREE.Group();
    const holder = new THREE.Group();
    const clone = rawScene.clone(true);
    clone.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            if (opts.envMapIntensity !== undefined) m.envMapIntensity = opts.envMapIntensity;
            m.needsUpdate = true;
          });
        }
      }
    });
    holder.add(clone);
    root.add(holder);
    root.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(holder);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 1e-4);
    holder.scale.setScalar(targetSize / maxDim);
    root.updateMatrixWorld(true);

    const box2 = new THREE.Box3().setFromObject(holder);
    const ctr2 = new THREE.Vector3();
    box2.getCenter(ctr2);
    holder.position.x -= ctr2.x;
    holder.position.z -= ctr2.z;
    if (!opts.centerY) holder.position.y -= box2.min.y;
    else holder.position.y -= ctr2.y;
    return root;
  });
}

/* ---------- Chemistry PBR Materials ---------- */
const CHEM_PRESETS = {
  metalCopper: { color: 0xd97706, metalness: 0.92, roughness: 0.26, clearcoat: 0.25, metalTex: true },
  metalZinc:   { color: 0xa1b0c4, metalness: 0.86, roughness: 0.34, clearcoat: 0.18, metalTex: true },
  metalIron:   { color: 0x3b4759, metalness: 0.84, roughness: 0.42, clearcoat: 0.14, metalTex: true },
  metalSilver: { color: 0xe2e8f0, metalness: 0.94, roughness: 0.20, clearcoat: 0.32, metalTex: true },
  metalSteel:  { color: 0x94a3b8, metalness: 0.90, roughness: 0.28, clearcoat: 0.22, metalTex: true },
  metalBrass:  { color: 0xeab308, metalness: 0.90, roughness: 0.26, clearcoat: 0.28, metalTex: true },
  ceramic:     { color: 0xf8fafc, metalness: 0.02, roughness: 0.24, clearcoat: 0.72 },
  rubber:      { color: 0x1e293b, metalness: 0.00, roughness: 0.84, clearcoat: 0.04 },
  wood:        { color: 0xffffff, metalness: 0.00, roughness: 0.72, clearcoat: 0.12, woodTex: true },
  crystal:     { color: 0xa78bfa, metalness: 0.05, roughness: 0.12, clearcoat: 0.95 },
  electronCloud: { color: 0x38bdf8, metalness: 0.00, roughness: 0.18, clearcoat: 0.60, transparent: true, opacity: 0.34, depthWrite: false }
};

export function makeChemMaterial(presetName = 'ceramic', overrides = {}) {
  if (presetName === 'glass') {
    return new THREE.MeshPhysicalMaterial(Object.assign({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      roughness: 0.05,
      metalness: 0.04,
      ior: 1.47,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.3,
      side: THREE.DoubleSide
    }, overrides));
  }
  if (presetName === 'liquid') {
    return new THREE.MeshPhysicalMaterial(Object.assign({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.84,
      roughness: 0.06,
      metalness: 0.02,
      ior: 1.33,
      clearcoat: 0.98,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.85,
      side: THREE.DoubleSide
    }, overrides));
  }

  const p = CHEM_PRESETS[presetName] || CHEM_PRESETS.ceramic;
  const extra = {};
  if (p.woodTex) {
    const tex = loadPBRSet('wood', overrides.repeatX || 2, overrides.repeatY || 2);
    extra.map = tex.map;
    extra.normalMap = tex.normalMap;
    extra.roughnessMap = tex.roughnessMap;
    extra.normalScale = new THREE.Vector2(0.55, 0.55);
  }
  if (p.metalTex) {
    const tex = loadPBRSet('metal', overrides.repeatX || 2, overrides.repeatY || 2);
    extra.normalMap = tex.normalMap;
    extra.roughnessMap = tex.roughnessMap;
    extra.normalScale = new THREE.Vector2(0.32, 0.32);
    extra.envMapIntensity = 1.35;
  }

  const opts = Object.assign({
    color: p.color,
    metalness: p.metalness,
    roughness: p.roughness,
    clearcoat: p.clearcoat ?? 0.3,
    clearcoatRoughness: 0.16,
    transparent: !!p.transparent,
    opacity: p.opacity !== undefined ? p.opacity : 1,
    depthWrite: p.depthWrite !== undefined ? p.depthWrite : !p.transparent,
    side: THREE.DoubleSide
  }, extra, overrides);
  delete opts.repeatX;
  delete opts.repeatY;
  return new THREE.MeshPhysicalMaterial(opts);
}

/* ---------- Chemistry Geometry Builders ---------- */
export function makeAtom(symbol = 'C', scale = 1, customColor = null) {
  const col = customColor || CPK_COLORS[symbol] || '#94a3b8';
  const r = (CPK_RADII[symbol] || 0.38) * scale;
  const geo = new THREE.SphereGeometry(r, 40, 28);
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(col),
    roughness: 0.18,
    metalness: 0.06,
    clearcoat: 0.85,
    clearcoatRoughness: 0.10,
    envMapIntensity: 1.5
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.symbol = symbol;
  return mesh;
}

export function makeBond(p1, p2, order = 1, opts = {}) {
  const a = p1 instanceof THREE.Vector3 ? p1.clone() : new THREE.Vector3(...p1);
  const b = p2 instanceof THREE.Vector3 ? p2.clone() : new THREE.Vector3(...p2);
  const diff = new THREE.Vector3().subVectors(b, a);
  const len = diff.length();
  const group = new THREE.Group();
  if (len < 1e-5) return group;

  const dir = diff.clone().normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion().setFromUnitVectors(up, dir);
  const mid = a.clone().add(b).multiplyScalar(0.5);

  let perp = new THREE.Vector3(1, 0, 0).cross(dir);
  if (perp.lengthSq() < 1e-4) perp = new THREE.Vector3(0, 0, 1).cross(dir);
  perp.normalize();

  const color = opts.color ?? (order === 'hbond' ? 0x38bdf8 : order === 'coord' ? 0xf59e0b : 0xcbd5e1);
  const radius = opts.radius ?? (order === 1 ? 0.075 : order === 2 ? 0.052 : 0.042);

  if (order === 'hbond') {
    const mat = new THREE.MeshStandardMaterial({
      color, roughness: 0.32, emissive: new THREE.Color(color), emissiveIntensity: 0.25
    });
    const segments = Math.max(4, Math.floor(len / 0.24));
    const dashLen = (len / segments) * 0.52;
    const dashGeo = new THREE.CylinderGeometry(0.032, 0.032, dashLen, 12);
    for (let i = 0; i < segments; i++) {
      const t = (i + 0.5) / segments;
      const m = new THREE.Mesh(dashGeo, mat);
      m.position.lerpVectors(a, b, t);
      m.quaternion.copy(quat);
      group.add(m);
    }
    return group;
  }

  const mat = new THREE.MeshPhysicalMaterial({
    color, roughness: 0.22, metalness: 0.18, clearcoat: 0.55, envMapIntensity: 1.3
  });

  if (order === 'coord') {
    const shaftLen = Math.max(0.1, len * 0.72);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, shaftLen, 16), mat);
    cyl.position.copy(mid);
    cyl.quaternion.copy(quat);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.24, 18), mat);
    cone.position.lerpVectors(a, b, 0.68);
    cone.quaternion.copy(quat);
    group.add(cyl, cone);
    return group;
  }

  const offsets = order === 3 ? [-0.10, 0, 0.10] : order === 2 ? [-0.075, 0.075] : [0];
  const cylGeo = new THREE.CylinderGeometry(radius, radius, len, 18);
  for (const off of offsets) {
    const cyl = new THREE.Mesh(cylGeo, mat);
    cyl.position.copy(mid).addScaledVector(perp, off);
    cyl.quaternion.copy(quat);
    group.add(cyl);
  }
  return group;
}

export function makeLonePair(origin, dir, scale = 1) {
  const o = origin instanceof THREE.Vector3 ? origin.clone() : new THREE.Vector3(...origin);
  const d = (dir instanceof THREE.Vector3 ? dir.clone() : new THREE.Vector3(...dir)).normalize();
  const group = new THREE.Group();
  group.position.copy(o);
  group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);

  const lobeGeo = new THREE.SphereGeometry(0.32 * scale, 28, 20);
  lobeGeo.scale(0.72, 1.35, 0.72);
  const lobeMat = makeChemMaterial('electronCloud', { color: 0xa78bfa, opacity: 0.36 });
  const lobe = new THREE.Mesh(lobeGeo, lobeMat);
  lobe.position.y = 0.72 * scale;
  group.add(lobe);

  const eGeo = new THREE.SphereGeometry(0.065 * scale, 16, 12);
  const eMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.85, roughness: 0.2
  });
  const e1 = new THREE.Mesh(eGeo, eMat); e1.position.set(-0.09 * scale, 0.86 * scale, 0);
  const e2 = new THREE.Mesh(eGeo, eMat); e2.position.set(0.09 * scale, 0.86 * scale, 0);
  group.add(e1, e2);

  return group;
}

/* ---------- Lab Glassware Decal Texture (BORO 3.3 / PYREX / Burette) ---------- */
const decalCache = new Map();
function makeGlassScaleTexture(kind) {
  if (decalCache.has(kind)) return decalCache.get(kind);
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.fillStyle = 'rgba(248, 250, 252, 0.90)';

  if (kind === 'beaker') {
    ctx.font = 'bold 20px Space Grotesk, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('250 mL', 128, 66);
    ctx.font = 'bold 14px JetBrains Mono, monospace';
    ctx.fillText('BORO 3.3 · ±5%', 128, 88);
    ctx.lineWidth = 3;
    const labels = [['200', 140], ['150', 215], ['100', 290], ['50', 365]];
    labels.forEach(([txt, y]) => {
      ctx.beginPath(); ctx.moveTo(88, y); ctx.lineTo(148, y); ctx.stroke();
      ctx.font = 'bold 18px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(txt, 156, y + 6);
      ctx.beginPath(); ctx.moveTo(104, y + 37); ctx.lineTo(136, y + 37); ctx.stroke();
    });
  } else if (kind === 'erlenmeyer') {
    ctx.font = 'bold 20px Space Grotesk, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PYREX 250 mL', 128, 120);
    ctx.font = 'bold 14px JetBrains Mono, monospace';
    ctx.fillText('APPROX. VOL.', 128, 144);
    ctx.lineWidth = 3;
    [['200', 210], ['150', 275], ['100', 340], ['50', 405]].forEach(([txt, y]) => {
      ctx.beginPath(); ctx.moveTo(86, y); ctx.lineTo(144, y); ctx.stroke();
      ctx.font = 'bold 18px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(txt, 152, y + 6);
    });
  } else if (kind === 'burette') {
    ctx.lineWidth = 2.5;
    for (let i = 0; i <= 50; i++) {
      const y = 32 + (i / 50) * 448;
      const major = i % 5 === 0;
      ctx.beginPath();
      ctx.moveTo(96, y);
      ctx.lineTo(major ? 148 : 124, y);
      ctx.stroke();
      if (major) {
        ctx.font = 'bold 18px JetBrains Mono, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(String(i), 154, y + 6);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  decalCache.set(kind, tex);
  return tex;
}

/* ---------- High-Detail Lab Glassware & Apparatus ---------- */
const VESSEL_SPECS = {
  beaker: {
    profile: [[0, 0], [0.64, 0], [0.70, 0.06], [0.70, 1.54], [0.77, 1.63], [0.74, 1.66], [0.66, 1.54], [0.66, 0.06], [0, 0.06]],
    liqRBottom: 0.648, liqRTop: 0.648, liqY0: 0.065, liqMaxH: 1.36
  },
  erlenmeyer: {
    profile: [[0, 0], [0.74, 0], [0.80, 0.14], [0.31, 1.15], [0.28, 1.72], [0.35, 1.81], [0.32, 1.84], [0.24, 1.72], [0.26, 1.15], [0.74, 0.14], [0.70, 0.06], [0, 0.06]],
    liqRBottom: 0.74, liqRTop: 0.28, liqY0: 0.065, liqMaxH: 1.05
  },
  testtube: {
    profile: [[0, 0], [0.15, 0.03], [0.22, 0.18], [0.22, 1.50], [0.27, 1.56], [0.24, 1.58], [0.19, 1.50], [0.19, 0.18], [0.13, 0.06], [0, 0.04]],
    liqRBottom: 0.175, liqRTop: 0.175, liqY0: 0.07, liqMaxH: 1.25
  }
};

export function makeGlassware(kind = 'beaker', opts = {}) {
  const s = opts.scale || 1;
  const glassMat = makeChemMaterial('glass', opts.material || {});
  const group = new THREE.Group();

  if (kind === 'burette') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.115 * s, 0.115 * s, 2.85 * s, 32, 1, true), glassMat);
    tube.position.y = 1.62 * s;
    tube.renderOrder = 2;

    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.115 * s, 0.024 * s, 0.40 * s, 24, 1, true), glassMat);
    tip.position.y = 0.01 * s;
    tip.renderOrder = 2;

    const scaleWrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.117 * s, 0.117 * s, 2.45 * s, 24, 1, true, -0.7, 1.4),
      new THREE.MeshBasicMaterial({ map: makeGlassScaleTexture('burette'), transparent: true, depthWrite: false })
    );
    scaleWrap.position.y = 1.62 * s;
    scaleWrap.renderOrder = 3;

    const valveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.085 * s, 0.085 * s, 0.24 * s, 20), makeChemMaterial('ceramic'));
    valveBody.rotation.z = Math.PI / 2;
    valveBody.position.y = 0.22 * s;

    const valveHandle = new THREE.Mesh(new THREE.BoxGeometry(0.045 * s, 0.28 * s, 0.065 * s), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.28, clearcoat: 0.6 }));
    valveHandle.position.set(0.14 * s, 0.22 * s, 0);
    valveHandle.name = 'stopcock';

    group.add(tube, tip, scaleWrap, valveBody, valveHandle);
    return group;
  }

  if (kind === 'stand') {
    const baseMat = makeChemMaterial('metalIron', { color: 0x1e293b });
    const rodMat = makeChemMaterial('metalSteel');
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.95 * s, 0.12 * s, 1.35 * s), baseMat);
    base.position.set(-0.35 * s, 0.06 * s, 0);
    base.receiveShadow = true;
    const footPad = new THREE.Mesh(new THREE.BoxGeometry(1.88 * s, 0.03 * s, 1.28 * s), makeChemMaterial('rubber'));
    footPad.position.set(-0.35 * s, 0.015 * s, 0);

    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.058 * s, 0.058 * s, 4.45 * s, 20), rodMat);
    rod.position.set(-0.95 * s, 2.28 * s, 0);
    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.062 * s, 14, 12), rodMat);
    topCap.position.set(-0.95 * s, 4.50 * s, 0);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.042 * s, 0.042 * s, 1.0 * s, 16), rodMat);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(-0.48 * s, 3.1 * s, 0);

    const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.14 * s, 0.034 * s, 12, 28), makeChemMaterial('rubber'));
    clamp.rotation.x = Math.PI / 2;
    clamp.position.set(0, 3.1 * s, 0);
    const boss = new THREE.Mesh(new THREE.BoxGeometry(0.20 * s, 0.20 * s, 0.20 * s), makeChemMaterial('metalIron'));
    boss.position.set(-0.95 * s, 3.1 * s, 0);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.04 * s, 0.14 * s, 12), makeChemMaterial('metalBrass'));
    knob.rotation.z = Math.PI / 2;
    knob.position.set(-1.10 * s, 3.1 * s, 0);

    group.add(footPad, base, rod, topCap, arm, clamp, boss, knob);
    return group;
  }

  const spec = VESSEL_SPECS[kind] || VESSEL_SPECS.beaker;
  const pts = spec.profile.map(([r, y]) => new THREE.Vector2(r * s, y * s));
  const geo = new THREE.LatheGeometry(pts, 56);
  const mesh = new THREE.Mesh(geo, glassMat);
  mesh.renderOrder = 2;
  group.add(mesh);

  if (kind === 'beaker') {
    const decal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.706 * s, 0.706 * s, 1.32 * s, 32, 1, true, -0.58, 1.16),
      new THREE.MeshBasicMaterial({ map: makeGlassScaleTexture('beaker'), transparent: true, depthWrite: false })
    );
    decal.position.y = 0.80 * s;
    decal.renderOrder = 3;
    group.add(decal);
  } else if (kind === 'erlenmeyer') {
    const decal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38 * s, 0.72 * s, 0.92 * s, 28, 1, true, -0.55, 1.1),
      new THREE.MeshBasicMaterial({ map: makeGlassScaleTexture('erlenmeyer'), transparent: true, depthWrite: false })
    );
    decal.position.y = 0.62 * s;
    decal.renderOrder = 3;
    group.add(decal);
  }
  return group;
}

export function makeLiquidMesh(kind = 'beaker', fillRatio = 0.5, color = 0x38bdf8, opts = {}) {
  const s = opts.scale || 1;
  const ratio = Math.max(0.04, Math.min(0.95, fillRatio));
  const mat = makeChemMaterial('liquid', Object.assign({ color }, opts.material || {}));

  if (kind === 'burette') {
    const h = 2.4 * ratio * s;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.094 * s, 0.094 * s, h, 24), mat);
    mesh.position.y = 0.42 * s + h * 0.5;
    mesh.renderOrder = 1;
    return mesh;
  }

  const spec = VESSEL_SPECS[kind] || VESSEL_SPECS.beaker;
  const h = spec.liqMaxH * ratio * s;
  const rTop = THREE.MathUtils.lerp(spec.liqRBottom, spec.liqRTop, ratio) * s;
  const rBot = spec.liqRBottom * s;
  const geo = new THREE.CylinderGeometry(rTop, rBot, h, 42);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = spec.liqY0 * s + h * 0.5;
  mesh.renderOrder = 1;

  // Meniskus mengilap di permukaan cairan
  const menMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.35),
    transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1.0, envMapIntensity: 2.0
  });
  const men = new THREE.Mesh(new THREE.TorusGeometry(Math.max(0.02, rTop - 0.015 * s), 0.018 * s, 10, 42), menMat);
  men.rotation.x = Math.PI / 2;
  men.position.y = h * 0.5;
  mesh.add(men);

  return mesh;
}

/* ---------- Real PBR Granite Laboratory Bench ---------- */
export function makeBench(w = 10, d = 6) {
  const group = new THREE.Group();
  const benchTex = loadPBRSet('bench', Math.max(1, Math.round(w / 2.5)), Math.max(1, Math.round(d / 2.5)));
  const topMat = new THREE.MeshPhysicalMaterial({
    map: benchTex.map,
    normalMap: benchTex.normalMap,
    roughnessMap: benchTex.roughnessMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    color: 0x94a3b8,
    roughness: 0.48,
    metalness: 0.08,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35
  });
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.20, d), topMat);
  top.position.y = -0.10;
  top.receiveShadow = true;

  // List stainless steel brushed di tepi depan meja
  const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.06, 0.06), makeChemMaterial('metalSteel', { repeatX: 4, repeatY: 1 }));
  trim.position.set(0, -0.04, d * 0.5 + 0.01);

  // Backsplash keramik laboratorium di sisi belakang
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.45, 0.10),
    new THREE.MeshPhysicalMaterial({ color: 0x1e293b, roughness: 0.32, clearcoat: 0.5 })
  );
  back.position.set(0, 0.22, -d * 0.5 + 0.05);
  back.receiveShadow = true;

  group.add(top, trim, back);
  return group;
}

export function makeShowcasePedestal(radius = 2.6) {
  const grp = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.06, 0.16, 56),
    makeChemMaterial('metalIron', { color: 0x0f172a })
  );
  base.position.y = -1.78;
  base.receiveShadow = true;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.98, 0.025, 12, 64),
    makeChemMaterial('metalSteel')
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -1.69;
  grp.add(base, ring);
  return grp;
}

/* ---------- High-Detail Laboratory Apparatus Builders ---------- */
export function makeBunsenBurner(scale = 1) {
  const grp = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.10, 6), makeChemMaterial('metalIron'));
  base.position.y = 0.05;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.16, 20), makeChemMaterial('metalBrass'));
  collar.position.y = 0.18;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.46, 24), makeChemMaterial('metalSteel'));
  tube.position.y = 0.48;
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.07, 24), makeChemMaterial('metalBrass'));
  nozzle.position.y = 0.72;

  // Selang gas karet melengkung
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, 0.16, 0),
    new THREE.Vector3(0.42, 0.14, 0.18),
    new THREE.Vector3(0.75, 0.04, 0.25)
  ]);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 18, 0.032, 10, false), makeChemMaterial('rubber'));

  // Nyala api dua lapis (kerucut biru dalam + lidah luar)
  const flameInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.18, 16),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.90 })
  );
  flameInner.position.y = 0.84;
  flameInner.name = 'flameInner';
  const flameOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.30, 18),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.58 })
  );
  flameOuter.position.y = 0.90;
  flameOuter.name = 'flameOuter';

  // Kaki tiga + kasa kawat keramik
  const tripodRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 12, 32), makeChemMaterial('metalIron'));
  tripodRing.rotation.x = Math.PI / 2;
  tripodRing.position.y = 1.12;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 1.14, 12), makeChemMaterial('metalIron'));
    leg.position.set(Math.cos(a) * 0.44, 0.56, Math.sin(a) * 0.44);
    grp.add(leg);
  }
  const gauze = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.02, 0.95), makeChemMaterial('metalSteel'));
  gauze.position.y = 1.155;
  const ceramicCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.026, 24), makeChemMaterial('ceramic'));
  ceramicCenter.position.y = 1.16;

  grp.add(base, collar, tube, nozzle, hose, flameOuter, flameInner, tripodRing, gauze, ceramicCenter);
  grp.scale.setScalar(scale);
  return grp;
}

export function makeDigitalBalance() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.34, 2.05), makeChemMaterial('ceramic', { color: 0xf1f5f9 }));
  body.position.y = 0.17;
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.06, 1.96), makeChemMaterial('rubber', { color: 0x1e293b }));
  bezel.position.y = 0.35;
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 0.94, 0.06, 40), makeChemMaterial('metalSilver'));
  pan.position.y = 0.41;

  // Dinding pelindung angin kaca (draft shield) sisi kiri, kanan, belakang
  const shieldMat = makeChemMaterial('glass', { opacity: 0.18 });
  const shL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.95, 1.75), shieldMat); shL.position.set(-1.02, 0.85, -0.05);
  const shR = shL.clone(); shR.position.x = 1.02;
  const shB = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.95, 0.03), shieldMat); shB.position.set(0, 0.85, -0.92);

  // Tombol kontrol depan
  [0x22c55e, 0x3b82f6, 0xf59e0b, 0xef4444].forEach((col, i) => {
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.08), new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 }));
    btn.position.set(0.55 + i * 0.18, 0.17, 1.03);
    group.add(btn);
  });

  // Bingkai & Layar LCD backlit 512x128 sejajar wajah depan bodi neraca
  const lcdBezel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.30, 0.02), makeChemMaterial('rubber', { color: 0x0f172a }));
  lcdBezel.position.set(-0.36, 0.17, 1.024);

  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 128;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.26), new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.set(-0.36, 0.17, 1.036);

  function setMass(grams) {
    ctx.fillStyle = '#042f2e';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 120);
    ctx.fillStyle = '#5eead4';
    ctx.font = 'bold 18px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ANALYTICAL BALANCE · ±0,01 g', 18, 32);
    ctx.fillStyle = '#ecfeff';
    ctx.font = 'bold 64px JetBrains Mono, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(grams.toFixed(1) + ' g', 492, 104);
    tex.needsUpdate = true;
  }
  setMass(142.0);

  group.add(body, bezel, pan, shL, shR, shB, lcdBezel, screen);
  return { group, setMass };
}

export function makeSafetyGoggles(scale = 1) {
  const grp = new THREE.Group();
  const frameMat = new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.28, clearcoat: 0.65 });
  const lensMat = makeChemMaterial('glass', { color: 0xbae6fd, opacity: 0.45 });

  // Visor melengkung wrap-around
  const visor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.22, 28, 1, true, -0.95, 1.9),
    lensMat
  );
  visor.position.set(0, 0.18, 0.16);
  const brow = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.032, 12, 32, 1.9),
    frameMat
  );
  brow.rotation.x = Math.PI / 2;
  brow.rotation.z = -Math.PI * 0.5 - 0.95;
  brow.position.set(0, 0.29, 0.16);

  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.024, 10, 32, Math.PI * 1.15),
    makeChemMaterial('rubber')
  );
  strap.rotation.x = Math.PI / 2;
  strap.rotation.z = 0.2;
  strap.position.set(0, 0.20, -0.02);

  grp.add(visor, brow, strap);
  grp.scale.setScalar(scale);
  return grp;
}

export function makeFireExtinguisher(scale = 1) {
  const grp = new THREE.Group();
  const bodyPts = [
    [0, 0], [0.26, 0], [0.27, 0.06], [0.27, 0.82], [0.21, 0.96], [0.08, 1.02], [0.08, 1.08], [0, 1.08]
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const redMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.24, metalness: 0.22, clearcoat: 0.82 });
  const tank = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 36), redMat);

  // Stiker K3 APAR
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, 256, 56);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 30px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('APAR · CO₂', 128, 39);
  ctx.fillStyle = '#0f172a'; ctx.font = 'bold 22px Inter, sans-serif';
  ctx.fillText('KELAS B & C', 128, 106);
  ctx.font = '18px Inter, sans-serif';
  ctx.fillText('1. Tarik Pin', 128, 150);
  ctx.fillText('2. Arahkan Corong', 128, 182);
  ctx.fillText('3. Tekan Tuas', 128, 214);
  const lblTex = new THREE.CanvasTexture(c); lblTex.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.274, 0.274, 0.48, 28, 1, true, -0.75, 1.5),
    new THREE.MeshStandardMaterial({ map: lblTex, roughness: 0.45 })
  );
  label.position.y = 0.48;

  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.14, 16), makeChemMaterial('metalBrass'));
  valve.position.y = 1.13;
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.04), makeChemMaterial('metalSteel'));
  lever.position.set(0.08, 1.21, 0); lever.rotation.z = 0.18;
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.03, 18), makeChemMaterial('ceramic'));
  gauge.rotation.x = Math.PI / 2; gauge.position.set(0, 1.14, 0.085);

  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.07, 1.12, 0),
    new THREE.Vector3(-0.34, 1.02, 0.06),
    new THREE.Vector3(-0.38, 0.56, 0.16),
    new THREE.Vector3(-0.32, 0.28, 0.24)
  ]);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 22, 0.028, 10, false), makeChemMaterial('rubber'));
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, 0.22, 18), makeChemMaterial('rubber'));
  horn.position.set(-0.31, 0.19, 0.26);

  grp.add(tank, label, valve, lever, gauge, hose, horn);
  grp.scale.setScalar(scale);
  return grp;
}

export function makeReagentBottle(labelTex = null, opts = {}) {
  const grp = new THREE.Group();
  const glassColor = opts.color ?? 0x78350f;
  const bottlePts = [
    [0, 0], [0.64, 0], [0.68, 0.08], [0.68, 1.45], [0.58, 1.62], [0.27, 1.82], [0.27, 1.98], [0.31, 2.02], [0.26, 2.04]
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: glassColor, roughness: 0.10, metalness: 0.04, clearcoat: 1.0,
    transparent: true, opacity: opts.opacity ?? 0.90, envMapIntensity: 2.0
  });
  const body = new THREE.Mesh(new THREE.LatheGeometry(bottlePts, 48), glassMat);

  // Cairan di dalam botol
  const innerLiq = new THREE.Mesh(
    new THREE.CylinderGeometry(0.61, 0.61, 1.12, 32),
    makeChemMaterial('liquid', { color: opts.liquidColor ?? 0xd97706, opacity: 0.55 })
  );
  innerLiq.position.y = 0.62;

  // Tutup ulir + segel leher
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.28, 32),
    new THREE.MeshPhysicalMaterial({ color: opts.capColor ?? 0x2563eb, roughness: 0.32, clearcoat: 0.5 })
  );
  cap.position.y = 2.10;
  const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 10, 28), makeChemMaterial('ceramic', { color: 0xe2e8f0 }));
  neckRing.rotation.x = Math.PI / 2;
  neckRing.position.y = 1.95;

  const labelMat = new THREE.MeshStandardMaterial({ roughness: 0.42, map: labelTex });
  const labelMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.688, 0.688, 1.06, 40, 1, true, -0.98, 1.96),
    labelMat
  );
  labelMesh.position.y = 0.78;
  labelMesh.name = 'bottleLabel';

  grp.add(innerLiq, body, neckRing, cap, labelMesh);
  return { group: grp, labelMat };
}

/* ---------- Shared Studio Environment (RoomEnv Instant + Async Real HDRI) ---------- */
const roomEnvByRenderer = new WeakMap();
function getInstantEnv(renderer) {
  if (roomEnvByRenderer.has(renderer)) return roomEnvByRenderer.get(renderer);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new RoomEnvironment();
  const tex = pmrem.fromScene(env, 0.04).texture;
  env.dispose();
  pmrem.dispose();
  roomEnvByRenderer.set(renderer, tex);
  return tex;
}

const hdrPromiseByRenderer = new WeakMap();
function loadStudioHDRI(renderer) {
  if (hdrPromiseByRenderer.has(renderer)) return hdrPromiseByRenderer.get(renderer);
  const p = new Promise((resolve) => {
    new RGBELoader().load(
      assetUrl('textures/studio_lab.hdr'),
      (hdrTex) => {
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const envRT = pmrem.fromEquirectangular(hdrTex).texture;
        hdrTex.dispose();
        pmrem.dispose();
        resolve(envRT);
      },
      undefined,
      () => resolve(null)
    );
  });
  hdrPromiseByRenderer.set(renderer, p);
  return p;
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

/* ---------- Create Chem3D Dissection & Lab Viewer ---------- */
export function createViewer(config) {
  const stageEl = typeof config.stage === 'string' ? document.getElementById(config.stage) : config.stage;
  if (!stageEl) return null;

  const partListEl = config.partList ? document.getElementById(config.partList) : null;
  const inspectorEl = config.inspector ? document.getElementById(config.inspector) : null;
  const challengeEl = config.challenge ? document.getElementById(config.challenge) : null;
  const toolbarEl = config.toolbar ? document.getElementById(config.toolbar) : null;
  const dissectable = config.dissectable !== false;

  stageEl.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'chem3d-wrap';
  if (config.height) wrap.style.height = config.height + 'px';

  const hud = document.createElement('div');
  hud.className = 'chem3d-hud';
  hud.innerHTML =
    `<span class="chem3d-badge">${config.badge || '⚗️ 3D Real PBR · Seret putar 360° · Klik komponen untuk inspeksi'}</span>` +
    `<div class="chem3d-hud-btns">` +
      (dissectable ? `<button type="button" class="chem3d-btn active" data-hud="pins">🏷️ Penunjuk</button>` : '') +
      `<button type="button" class="chem3d-btn" data-hud="reset">🔄 Reset Sudut</button>` +
    `</div>`;

  const loadingEl = document.createElement('div');
  loadingEl.className = 'chem3d-loading hidden';
  loadingEl.innerHTML = `<span class="chem3d-load-msg">Memuat model fotogrametri 3D...</span><div class="chem3d-bar"><i></i></div>`;

  const overlayEl = document.createElement('div');
  overlayEl.className = 'chem-overlay';
  const svgNS = 'http://www.w3.org/2000/svg';
  const svgEl = document.createElementNS(svgNS, 'svg');
  svgEl.setAttribute('class', 'chem-svg');
  overlayEl.appendChild(svgEl);

  wrap.append(hud, loadingEl, overlayEl);
  stageEl.appendChild(wrap);

  const scene = new THREE.Scene();
  const bgColor = config.bg || 0x081322;
  scene.background = new THREE.Color(bgColor);

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 120);
  const defCam = Object.assign({ pos: [0, 1.2, 5.4], target: [0, 0, 0] }, config.cam || {});
  camera.position.set(...defCam.pos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.localClippingEnabled = true;
  wrap.insertBefore(renderer.domElement, overlayEl);

  scene.environment = getInstantEnv(renderer);
  scene.environmentIntensity = 0.85;
  loadStudioHDRI(renderer).then((hdrEnv) => {
    if (hdrEnv) {
      scene.environment = hdrEnv;
      scene.environmentIntensity = 1.15;
    }
  });

  const hemi = new THREE.HemisphereLight(0xe0e7ff, 0x1e293b, 0.60);
  const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.65);
  keyLight.position.set(5, 8, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 25;
  keyLight.shadow.bias = -0.0005;

  const fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.65);
  fillLight.position.set(-6, 3, -4);
  const rimLight = new THREE.PointLight(0x8b5cf6, 0.85, 22);
  rimLight.position.set(0, -3.5, -5);
  scene.add(hemi, keyLight, fillLight, rimLight);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(...defCam.target);
  controls.minDistance = 1.4;
  controls.maxDistance = 18;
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
          if (m.userData._origOpacity === undefined) {
            m.userData._origOpacity = m.opacity !== undefined ? m.opacity : 1;
            m.userData._origTransparent = !!m.transparent;
            m.userData._origDepthWrite = m.depthWrite !== undefined ? m.depthWrite : true;
            m.userData._origEmissive = m.emissive ? m.emissive.clone() : new THREE.Color(0x000000);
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
      detachVec: new THREE.Vector3(...(spec.detachVec || [2.2, 0.4, 0])),
      pinAnchor,
      nameId: spec.nameId || spec.name || spec.id,
      formula: spec.formula || spec.nameLatin || '',
      layer: spec.layer || 'Komponen',
      color: spec.color || '#8b5cf6',
      structure: spec.structure || spec.desc || '',
      func: spec.func || '',
      clinical: spec.clinical || spec.app || '',
      detached: false,
      visible: true,
      pinEl: null,
      lineEl: null,
      dotEl: null
    };

    const pinEl = document.createElement('button');
    pinEl.type = 'button';
    pinEl.className = 'chem-pin';
    pinEl.innerHTML = `<span class="num">${p.num}</span><span class="pin-txt">${p.nameId}</span>`;
    pinEl.addEventListener('click', (e) => {
      e.stopPropagation();
      onPartClicked(p.id, true);
    });
    overlayEl.appendChild(pinEl);

    const lineEl = document.createElementNS(svgNS, 'line');
    lineEl.setAttribute('class', 'chem-line');
    svgEl.appendChild(lineEl);

    const dotEl = document.createElementNS(svgNS, 'circle');
    dotEl.setAttribute('class', 'chem-dot');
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
          m.opacity = 0.16;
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
            m.emissive.setHex(0x8b5cf6);
            m.emissiveIntensity = 0.24;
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
      inspectorEl.innerHTML = `<div class="inspector-card"><p style="margin:0;color:var(--muted)">Klik salah satu bagian pada model 3D untuk melihat rumus, struktur, dan perannya.</p></div>`;
      return;
    }
    const statusCls = p.detached ? 'detached' : 'attached';
    const statusTxt = p.detached ? 'Dilepas' : 'Terpasang';
    inspectorEl.innerHTML =
      `<div class="inspector-card">` +
        `<div class="insp-head">` +
          `<div><h4 class="insp-title">${p.num}. ${p.nameId}</h4>` +
          (p.formula ? `<div class="insp-latin">${p.formula} · ${p.layer}</div>` : `<div class="insp-latin">${p.layer}</div>`) +
          `</div>` +
          `<span class="insp-status ${statusCls}">${statusTxt}</span>` +
        `</div>` +
        (p.structure ? `<div class="insp-sec"><b>Struktur &amp; Sifat</b>${p.structure}</div>` : '') +
        (p.func ? `<div class="insp-sec"><b>Peran / Mekanisme</b>${p.func}</div>` : '') +
        (p.clinical ? `<div class="insp-sec"><b>Aplikasi Nyata</b>${p.clinical}</div>` : '') +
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
    const dist = Math.max(2.0, Math.min(6.4, size * 2.1));
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (dir.lengthSq() < 0.01) dir.set(0.2, 0.25, 1).normalize();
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
    if (clipAxis === 'none') { clipPlane.set(new THREE.Vector3(-1, 0, 0), 100); return; }
    const n = clipAxis === 'x' ? new THREE.Vector3(-1, 0, 0) : clipAxis === 'y' ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(0, 0, -1);
    clipPlane.set(n, clipPos);
  }

  function setClip(axis, pos) {
    if (axis !== undefined) clipAxis = axis;
    if (pos !== undefined) clipPos = pos;
    updateClipPlane();
    refreshToolbarUI();
  }

  function refreshChallengeBanner(feedback) {
    if (!challengeEl) return;
    challengeEl.classList.toggle('show', challenge.active);
    if (!challenge.active) return;
    const tgt = partById.get(challenge.targetId);
    const done = !tgt && challenge.queue.length === 0;
    if (done) {
      challengeEl.innerHTML =
        `<div>🎉 <b>Semua ${parts.length} komponen berhasil dirakit kembali!</b> ${feedback || ''}</div>` +
        `<div style="display:flex;gap:8px;align-items:center"><span class="q-score">Skor: ${challenge.hits}/${challenge.attempts}</span>` +
        `<button type="button" class="chem3d-btn" data-ch="stop">Selesai</button></div>`;
    } else {
      challengeEl.innerHTML =
        `<div>🧩 <b>Mode Rakit:</b> Klik komponen untuk dipasang → <span class="q-target">${tgt.nameId}</span>` +
        (tgt.formula ? ` <i>(${tgt.formula})</i>` : '') +
        (feedback ? ` · <span>${feedback}</span>` : '') + `</div>` +
        `<div style="display:flex;gap:8px;align-items:center"><span class="q-score">Terpasang: ${challenge.hits}/${parts.length}</span>` +
        `<button type="button" class="chem3d-btn" data-ch="stop">Keluar Rakit</button></div>`;
    }
    const stopBtn = challengeEl.querySelector('[data-ch="stop"]');
    if (stopBtn) stopBtn.addEventListener('click', stopChallenge);
  }

  function startChallenge() {
    if (!parts.length) return;
    isolatedId = null; explodeAmount = 0;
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
    refreshChallengeBanner('Klik potongan 3D atau daftar komponen!');
  }

  function stopChallenge() {
    challenge.active = false; pinMode = 'all';
    const pinBtn = hud.querySelector('[data-hud="pins"]');
    if (pinBtn) pinBtn.classList.add('active');
    attachAll(); refreshChallengeBanner();
  }

  function onPartClicked(id, fromUI = false) {
    if (challenge.active) {
      const p = partById.get(id);
      if (!p || !p.detached) return;
      challenge.attempts++;
      if (id === challenge.targetId) {
        p.detached = false; challenge.hits++; selectedId = id;
        challenge.targetId = challenge.queue.shift() || null;
        refreshAllUI(); refreshChallengeBanner('✅ Tepat! Terpasang.');
      } else {
        selectedId = id; refreshAllUI();
        refreshChallengeBanner(`❌ Itu ${p.nameId}, coba cari lagi!`);
      }
      return;
    }
    selectPart(id, fromUI);
  }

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
    if (!dissectable || !parts.length) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
      const pid = pickAtClient(e.clientX, e.clientY);
      if (pid) onPartClicked(pid, false);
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

  const tmpVec = new THREE.Vector3();
  function updatePins() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (w < 20 || h < 20) return;

    const visiblePins = [];
    for (const p of parts) {
      const show = p.mesh.visible && (pinMode === 'all' || (pinMode === 'selected' && selectedId === p.id));
      if (!show) {
        p.pinEl.style.display = 'none'; p.lineEl.style.display = 'none'; p.dotEl.style.display = 'none';
        continue;
      }
      tmpVec.copy(p.pinAnchor).add(p.mesh.position).sub(p.homePos);
      modelRoot.localToWorld(tmpVec);
      const proj = tmpVec.clone().project(camera);
      if (proj.z > 1 || proj.z < -1) {
        p.pinEl.style.display = 'none'; p.lineEl.style.display = 'none'; p.dotEl.style.display = 'none';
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
          const minDx = a.hw + b.hw + 6, minDy = 26;
          const dx = b.lx - a.lx, dy = b.ly - a.ly;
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
      p.pinEl.style.left = lx + 'px'; p.pinEl.style.top = ly + 'px';
      p.pinEl.classList.toggle('active', isAct); p.pinEl.classList.toggle('detached', p.detached);
      p.lineEl.style.display = 'block';
      p.lineEl.setAttribute('x1', ax.toFixed(1)); p.lineEl.setAttribute('y1', ay.toFixed(1));
      p.lineEl.setAttribute('x2', lx.toFixed(1)); p.lineEl.setAttribute('y2', ly.toFixed(1));
      p.lineEl.setAttribute('class', 'chem-line' + (isAct ? ' active' : '') + (p.detached ? ' detached' : ''));
      p.dotEl.style.display = 'block';
      p.dotEl.setAttribute('cx', ax.toFixed(1)); p.dotEl.setAttribute('cy', ay.toFixed(1));
      p.dotEl.setAttribute('class', 'chem-dot' + (isAct ? ' active' : ''));
    }
  }

  const targetGoal = new THREE.Vector3();
  const viewer = {
    scene, camera, renderer, controls, modelRoot, clipPlane, parts,
    registerPart, selectPart, focusPart, resetCamera,
    detachPart, attachPart, toggleDetach, attachAll,
    isolatePart, setExplode, setXray, setClip,
    startChallenge, stopChallenge,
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

      for (const p of parts) {
        if (p.detached) targetGoal.copy(p.homePos).add(p.detachVec);
        else targetGoal.copy(p.homePos).addScaledVector(p.explodeVec, explodeAmount);
        p.mesh.position.lerp(targetGoal, 0.14);
      }

      if (flyState) {
        flyState.t = Math.min(1, flyState.t + 0.08);
        controls.target.lerp(flyState.targetEnd, 0.16);
        camera.position.lerp(flyState.posEnd, 0.14);
        if (flyState.t >= 1 && camera.position.distanceTo(flyState.posEnd) < 0.04) flyState = null;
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

const Chem3D = {
  THREE,
  CPK_COLORS,
  CPK_RADII,
  assetUrl,
  loadPBRSet,
  loadRealModel,
  createViewer,
  makeChemMaterial,
  makeAtom,
  makeBond,
  makeLonePair,
  makeGlassware,
  makeLiquidMesh,
  makeBench,
  makeShowcasePedestal,
  makeBunsenBurner,
  makeDigitalBalance,
  makeSafetyGoggles,
  makeFireExtinguisher,
  makeReagentBottle,
  ready(fn) { fn(Chem3D); }
};

export default Chem3D;
window.Chem3D = Chem3D;
window.dispatchEvent(new CustomEvent('chem3d:ready', { detail: Chem3D }));
