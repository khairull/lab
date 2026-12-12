/* =========================================================================
   LAB IPA 3D — SISTEM PENCERNAAN MANUSIA (Kelas VIII · Biologi)
   1. Bedah Organ 3D (Real BodyParts3D stomach.glb, liver.glb, intestines.glb)
   2. Perjalanan Makanan 3D (Bolus + Peristaltik di dalam organ BodyParts3D nyata)
   3. Vili Usus Halus 3D (Kapiler Darah vs Lakteal + Submukosa presisi)
   ========================================================================= */
import { IPA3D } from '../ipa3d-engine.js?v=5';

IPA3D.ready(function ({ THREE, createViewer, makeMaterial, makeOrganicBlob, makeTube, loadLabGLB }) {

  /* =======================================================================
     1. BEDAH ORGAN PENCERNAAN 3D (REAL BodyParts3D GLB)
     ======================================================================= */
  const vDig = createViewer({
    stage: 'stage-organ',
    toolbar: 'tb-organ',
    challenge: 'chal-organ',
    partList: 'parts-organ',
    inspector: 'insp-organ',
    badge: '🍽️ Organ Pencernaan Nyata 3D (BodyParts3D) · Lepas-Pasang',
    cam: { pos: [0.25, 0.15, 5.45], target: [0, -0.05, 0] }
  });

  const STOMACH_META = {
    esophagus: {
      nameId: 'Kerongkongan (Esofagus)', nameLatin: 'Oesophagus', layer: 'Saluran Atas', color: '#f87171', mat: 'stomach',
      explode: [0, 0.95, 0], detach: [0, 1.75, 0],
      structure: 'Tabung berotot (±25 cm) menghubungkan faring/mulut menuju lambung.',
      func: 'Mendorong bolus makanan ke lambung dengan gerak peristaltik otot polos.',
      clinical: 'Naiknya asam lambung ke kerongkongan menyebabkan rasa panas di dada (GERD).'
    },
    stomach: {
      nameId: 'Lambung', nameLatin: 'Gaster / Ventriculus', layer: 'Saluran Utama', color: '#fb7185', mat: 'stomach',
      explode: [0.65, 0.35, 0.55], detach: [1.65, 0.65, 0.7],
      structure: 'Kantong berotot huruf J dengan lipatan dinding dalam (rugae).',
      func: 'Mengaduk makanan secara mekanik, membunuh kuman dengan HCl, serta mencerna protein dengan pepsin & renin.',
      clinical: 'Luka pada dinding mukosa akibat asam/bakteri menimbulkan sakit maag (gastritis).'
    },
    duodenum: {
      nameId: 'Usus 12 Jari (Duodenum)', nameLatin: 'Duodenum', layer: 'Pangkal Usus Halus', color: '#fbbf24', mat: 'intestine',
      explode: [-0.65, 0.1, 0.45], detach: [-1.55, 0.15, 0.6],
      structure: 'Bagian awal usus halus berbentuk huruf C tempat bermuaranya saluran empedu dan pankreas.',
      func: 'Menetralkan kimus asam dan memulai pencernaan enzimatik karbohidrat, protein, dan lemak.',
      clinical: '-'
    },
    pancreas: {
      nameId: 'Pankreas', nameLatin: 'Pancreas', layer: 'Kelenjar Pencernaan', color: '#eab308', mat: 'pancreas',
      explode: [0.75, 0.1, -0.65], detach: [1.85, 0.15, -0.7],
      structure: 'Kelenjar memanjang di belakang lambung.',
      func: 'Menghasilkan getah pankreas berisi enzim Amilase, Tripsin, dan Lipase.',
      clinical: '-'
    }
  };

  let digPending = 3;
  function digStepDone() { digPending--; if (digPending <= 0) vDig.finalize(); }

  vDig.loadGLB('../../assets/models/pencernaan/stomach.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 1.65 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale).add(new THREE.Vector3(0.18, 0.55, 0));

    const groups = { esophagus: new THREE.Group(), stomach: new THREE.Group(), duodenum: new THREE.Group(), pancreas: new THREE.Group() };
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || '').toLowerCase();
      let key = null;
      if (n.includes('esophagus')) key = 'esophagus';
      else if (n.includes('stomach')) key = 'stomach';
      else if (n.includes('duodenum')) key = 'duodenum';
      else if (n.includes('pancreas')) key = 'pancreas';
      if (!key) return;
      m.material = makeMaterial(STOMACH_META[key].mat);
      m.scale.setScalar(scale);
      m.position.copy(offset);
      groups[key].add(m);
    });
    Object.keys(groups).forEach((k) => {
      const g = groups[k];
      if (!g.children.length) return;
      const meta = STOMACH_META[k];
      const c = new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3());
      vDig.registerPart({
        id: k, mesh: g, nameId: meta.nameId, nameLatin: meta.nameLatin, layer: meta.layer, color: meta.color,
        explodeVec: meta.explode, detachVec: meta.detach, pinAnchor: [c.x, c.y, c.z],
        structure: meta.structure, func: meta.func, clinical: meta.clinical
      });
    });
    digStepDone();
  }, function () {
    const esof = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.85, 14), makeMaterial('stomach')); esof.position.set(0.05, 0.95, 0);
    const stom = new THREE.Mesh(makeOrganicBlob(0.45, 0.55, 0.35, 22, 3), makeMaterial('stomach')); stom.position.set(0.35, 0.35, 0.1);
    const panc = new THREE.Mesh(makeOrganicBlob(0.55, 0.16, 0.18, 18, 7), makeMaterial('pancreas')); panc.position.set(0.25, 0.05, -0.2);
    vDig.registerPart({ id: 'esophagus', mesh: esof, ...STOMACH_META.esophagus });
    vDig.registerPart({ id: 'stomach', mesh: stom, ...STOMACH_META.stomach });
    vDig.registerPart({ id: 'pancreas', mesh: panc, ...STOMACH_META.pancreas });
    digStepDone();
  });

  vDig.loadGLB('../../assets/models/pencernaan/liver.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 1.45 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale).add(new THREE.Vector3(-0.42, 0.58, 0.18));
    const livGrp = new THREE.Group();
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      m.material = makeMaterial(n.includes('gallbladder') || n.includes('biliary') ? 'gallbladder' : 'liver');
      m.scale.setScalar(scale);
      m.position.copy(offset);
      livGrp.add(m);
    });
    const c = new THREE.Box3().setFromObject(livGrp).getCenter(new THREE.Vector3());
    vDig.registerPart({
      id: 'hati', mesh: livGrp, nameId: 'Hati & Kantung Empedu', nameLatin: 'Hepar & Vesica biliaris',
      layer: 'Kelenjar Pencernaan', color: '#7c2d23', explodeVec: [-0.95, 0.65, 0.5], detachVec: [-1.95, 1.15, 0.5],
      pinAnchor: [c.x, c.y, c.z],
      structure: 'Kelenjar terbesar di rongga perut kanan atas beserta kantung empedu hijau di bawahnya.',
      func: 'Menghasilkan cairan empedu untuk mengemulsikan lemak agar mudah dicerna enzim lipase.',
      clinical: 'Sumbatan batu empedu mengganggu pencernaan lemak.'
    });
    digStepDone();
  }, function () {
    const liv = new THREE.Mesh(makeOrganicBlob(0.55, 0.34, 0.36, 22, 2), makeMaterial('liver'));
    liv.position.set(-0.55, 0.45, 0.25);
    vDig.registerPart({
      id: 'hati', mesh: liv, nameId: 'Hati & Kantung Empedu', nameLatin: 'Hepar',
      layer: 'Kelenjar Pencernaan', color: '#7c2d23', explodeVec: [-0.95, 0.65, 0.5], detachVec: [-1.95, 1.15, 0.5],
      structure: 'Kelenjar terbesar di rongga perut kanan atas.', func: 'Menghasilkan cairan empedu pengemulsi lemak.', clinical: '-'
    });
    digStepDone();
  });

  vDig.loadGLB('../../assets/models/pencernaan/intestines.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.05 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale).add(new THREE.Vector3(0.0, -0.55, 0.08));
    const smallGrp = new THREE.Group(), largeGrp = new THREE.Group();
    const sMat = makeMaterial('intestine'), lMat = makeMaterial('stomach', { color: 0xc27c75 });
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      m.scale.setScalar(scale); m.position.copy(offset);
      if (n.includes('jejunum') || n.includes('ileum') || n.includes('duodenum')) { m.material = sMat; smallGrp.add(m); }
      else { m.material = lMat; largeGrp.add(m); }
    });
    if (smallGrp.children.length) {
      const c = new THREE.Box3().setFromObject(smallGrp).getCenter(new THREE.Vector3());
      vDig.registerPart({
        id: 'usus-halus', mesh: smallGrp, nameId: 'Usus Halus', nameLatin: 'Intestinum tenue',
        layer: 'Penyerapan Sari Makanan', color: '#f4a293', explodeVec: [0, -0.45, 0.9], detachVec: [0, -1.05, 1.55],
        pinAnchor: [c.x, c.y, c.z],
        structure: 'Saluran panjang berlipat-lipat (~6 meter) dilengkapi jutaan jonjot vili.',
        func: 'Menyelesaikan pencernaan kimiawi dan menyerap sari makanan (glukosa, asam amino, asam lemak).',
        clinical: '-'
      });
    }
    if (largeGrp.children.length) {
      const c = new THREE.Box3().setFromObject(largeGrp).getCenter(new THREE.Vector3());
      vDig.registerPart({
        id: 'usus-besar', mesh: largeGrp, nameId: 'Usus Besar & Rektum', nameLatin: 'Intestinum crassum',
        layer: 'Penyerapan Air', color: '#c27c75', explodeVec: [0.85, -0.55, 0.4], detachVec: [1.85, -0.95, 0.6],
        pinAnchor: [c.x, c.y, c.z],
        structure: 'Saluran lebar mengelilingi usus halus dengan bakteri E. coli.',
        func: 'Menyerap kembali air dan garam mineral serta membentuk feses.',
        clinical: 'Kurang serat memicu sembelit; infeksi usus besar memicu diare.'
      });
    }
    digStepDone();
  }, function () {
    const uh = new THREE.Mesh(makeTube([[-0.3, -0.3, 0.1], [0.3, -0.5, 0.2], [-0.3, -0.7, 0.1], [0.3, -0.9, 0.15]], 0.1, 40, 10), makeMaterial('intestine'));
    const ub = new THREE.Mesh(makeTube([[-0.65, -1.1, 0], [-0.7, -0.2, 0], [0.7, -0.2, 0], [0.65, -1.1, 0], [0, -1.5, 0]], 0.14, 40, 12), makeMaterial('stomach', { color: 0xc27c75 }));
    vDig.registerPart({ id: 'usus-halus', mesh: uh, nameId: 'Usus Halus', nameLatin: 'Intestinum tenue', layer: 'Penyerapan', color: '#f4a293', explodeVec: [0, -0.4, 0.8], detachVec: [0, -1.0, 1.4], structure: 'Saluran berjonjot vili.', func: 'Menyerap sari makanan.', clinical: '-' });
    vDig.registerPart({ id: 'usus-besar', mesh: ub, nameId: 'Usus Besar & Rektum', nameLatin: 'Intestinum crassum', layer: 'Penyerapan Air', color: '#c27c75', explodeVec: [0.8, -0.5, 0.4], detachVec: [1.6, -0.9, 0.6], structure: 'Saluran lebar.', func: 'Menyerap air & membentuk feses.', clinical: '-' });
    digStepDone();
  });

  /* =======================================================================
     2. SIMULASI PERJALANAN MAKANAN & PERISTALTIK 3D
     (Di dalam organ BodyParts3D transparan — tanpa selang plastik luar)
     ======================================================================= */
  const vPer = createViewer({
    stage: 'stage-perjalanan',
    dissectable: false,
    badge: '🍽️ Perjalanan Bolus Makanan 3D · Gerak Peristaltik & Penyerapan',
    cam: { pos: [0.25, 0.12, 5.55], target: [0, -0.05, 0] }
  });

  const organShells = new THREE.Group();
  vPer.modelRoot.add(organShells);

  // Material per organ agar bisa menyorot organ aktif selama bolus melintasinya
  const shellMats = {
    mouth: makeMaterial('dermis', { transparent: true, opacity: 0.34, depthWrite: false }),
    esophagus: makeMaterial('stomach', { transparent: true, opacity: 0.40, depthWrite: false }),
    stomach: makeMaterial('stomach', { transparent: true, opacity: 0.40, depthWrite: false }),
    duodenum: makeMaterial('intestine', { transparent: true, opacity: 0.38, depthWrite: false }),
    pancreas: makeMaterial('pancreas', { transparent: true, opacity: 0.30, depthWrite: false }),
    liver: makeMaterial('liver', { transparent: true, opacity: 0.28, depthWrite: false }),
    small: makeMaterial('intestine', { transparent: true, opacity: 0.36, depthWrite: false }),
    large: makeMaterial('stomach', { color: 0xc27c75, transparent: true, opacity: 0.38, depthWrite: false })
  };

  // Corong rongga mulut & faring di ujung atas esofagus
  const mouthFunnel = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.26, 20, 1, true),
    shellMats.mouth
  );
  mouthFunnel.rotation.x = Math.PI;
  mouthFunnel.position.set(0.24, 1.56, 0.04);
  organShells.add(mouthFunnel);

  // Referensi sub-mesh anatomi BodyParts3D untuk memindai sumbu lumen nyata
  const organMeshes = {
    esophagus: null,
    stomach: null,
    duodenumStom: null,
    duodenum: null,
    jejunum: null,
    ileum: null,
    appendix: null,
    ascending: null,
    transverse: null,
    descending: null,
    rectum: null
  };

  let tractCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, 1.62, 0.04),
    new THREE.Vector3(0.23, 1.24, 0.02),
    new THREE.Vector3(0.20, 0.84, 0.04),
    new THREE.Vector3(0.36, 0.56, 0.06),
    new THREE.Vector3(0.40, 0.34, 0.08),
    new THREE.Vector3(0.18, 0.22, 0.08),
    new THREE.Vector3(0.22, -0.22, 0.12),
    new THREE.Vector3(-0.24, -0.45, 0.12),
    new THREE.Vector3(-0.56, -0.88, 0.06),
    new THREE.Vector3(-0.58, -0.20, 0.06),
    new THREE.Vector3(0.56, -0.20, 0.06),
    new THREE.Vector3(0.54, -0.95, 0.06)
  ], false, 'centripetal', 0.5);

  const guideMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.38,
    depthWrite: false
  });
  const guideTube = new THREE.Mesh(new THREE.TubeGeometry(tractCurve, 180, 0.015, 8, false), guideMat);
  guideTube.renderOrder = 2;
  vPer.modelRoot.add(guideTube);

  const bolusMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xea580c,
    emissiveIntensity: 0.72,
    roughness: 0.38
  });
  const bolus = new THREE.Mesh(makeOrganicBlob(0.095, 0.078, 0.082, 16, 11, 0.12), bolusMat);
  bolus.renderOrder = 3;
  const periMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    emissive: 0xe11d48,
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.92
  });
  const periRing = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.022, 10, 22), periMat);
  periRing.renderOrder = 3;
  vPer.modelRoot.add(bolus, periRing);

  let periBaseScale = 1.0;
  let segBounds = { mouth: 0.08, eso: 0.20, stom: 0.36, small: 0.72 };
  function mapProgToCurveU(p) {
    const u = Math.max(0, Math.min(1, p));
    if (u < 0.12) return (u / 0.12) * segBounds.mouth;
    if (u < 0.28) return segBounds.mouth + ((u - 0.12) / 0.16) * (segBounds.eso - segBounds.mouth);
    if (u < 0.48) return segBounds.eso + ((u - 0.28) / 0.20) * (segBounds.stom - segBounds.eso);
    if (u < 0.78) return segBounds.stom + ((u - 0.48) / 0.30) * (segBounds.small - segBounds.stom);
    return segBounds.small + ((u - 0.78) / 0.22) * (1.0 - segBounds.small);
  }

  function getWorldVerts(mesh) {
    if (!mesh || !mesh.geometry?.attributes?.position) return [];
    const pos = mesh.geometry.attributes.position;
    const out = [];
    for (let i = 0; i < pos.count; i++) {
      out.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld));
    }
    return out;
  }

  function sliceMeshCenterline(mesh, axis, count, ascending) {
    const verts = getWorldVerts(mesh);
    if (!verts.length) return [];
    let minV = Infinity, maxV = -Infinity;
    for (const v of verts) {
      const c = axis === 'x' ? v.x : v.y;
      if (c < minV) minV = c;
      if (c > maxV) maxV = c;
    }
    const span = Math.max(1e-4, maxV - minV);
    const pad = span * 0.08;
    const lo = minV + pad, hi = maxV - pad;
    const slices = [];
    for (let k = 0; k < count; k++) {
      const f = count === 1 ? 0.5 : k / (count - 1);
      const t = ascending ? lo + f * (hi - lo) : hi - f * (hi - lo);
      const halfBand = span * Math.max(0.14, 0.75 / count);
      const acc = new THREE.Vector3();
      let n = 0;
      for (const v of verts) {
        const c = axis === 'x' ? v.x : v.y;
        if (Math.abs(c - t) <= halfBand) { acc.add(v); n++; }
      }
      if (n > 0) slices.push(acc.divideScalar(n));
    }
    return slices;
  }

  function sliceCoilWaypoints(mesh, rows = 4, startRight = true) {
    const verts = getWorldVerts(mesh);
    if (!verts.length) return [];
    let minY = Infinity, maxY = -Infinity, sumX = 0;
    for (const v of verts) {
      if (v.y < minY) minY = v.y;
      if (v.y > maxY) maxY = v.y;
      sumX += v.x;
    }
    const midX = sumX / verts.length;
    const spanY = Math.max(1e-4, maxY - minY);
    const out = [];
    for (let r = 0; r < rows; r++) {
      const f = (r + 0.5) / rows;
      const targetY = maxY - spanY * (0.14 + f * 0.72);
      const bandY = spanY * (0.6 / rows);
      const wantRight = (r % 2 === 0) ? startRight : !startRight;
      const acc = new THREE.Vector3();
      let n = 0;
      for (const v of verts) {
        if (Math.abs(v.y - targetY) <= bandY && (wantRight ? v.x >= midX : v.x <= midX)) {
          acc.add(v); n++;
        }
      }
      if (n === 0) {
        for (const v of verts) {
          if (Math.abs(v.y - targetY) <= bandY * 1.4) { acc.add(v); n++; }
        }
      }
      if (n > 0) out.push(acc.divideScalar(n));
    }
    return out;
  }

  function appendFiltered(target, candidates, minDist = 0.05) {
    for (const pt of candidates) {
      if (!pt) continue;
      if (!target.length || target[target.length - 1].distanceTo(pt) >= minDist) {
        target.push(pt);
      }
    }
  }

  function rebuildAnatomicalPath() {
    organShells.updateMatrixWorld(true);
    const esoMesh = organMeshes.esophagus;
    const stoMesh = organMeshes.stomach;
    const duoMesh = organMeshes.duodenum || organMeshes.duodenumStom;
    if (!esoMesh && !stoMesh && !organMeshes.jejunum) return;

    const pts = [];
    // 1. Mulut & 2. Kerongkongan (atas -> bawah menyusuri lumen esofagus)
    const esoPts = sliceMeshCenterline(esoMesh, 'y', 5, false);
    if (esoPts.length) {
      const top = esoPts[0];
      mouthFunnel.position.set(top.x, top.y + 0.13, top.z);
      pts.push(new THREE.Vector3(top.x, top.y + 0.21, top.z));
      pts.push(new THREE.Vector3(top.x, top.y + 0.03, top.z));
    } else {
      mouthFunnel.position.set(0.24, 1.56, 0.04);
      pts.push(new THREE.Vector3(0.24, 1.62, 0.04), new THREE.Vector3(0.24, 1.44, 0.04));
    }
    const idxMouth = pts.length - 1;
    appendFiltered(pts, esoPts, 0.05);
    const idxEso = pts.length - 1;

    // 3. Lambung (kardia -> badan lengkung besar -> pilorus menuju duodenum)
    if (stoMesh) {
      const sVerts = getWorldVerts(stoMesh);
      let sMinX = Infinity, sMaxX = -Infinity, sMinY = Infinity, sMaxY = -Infinity;
      for (const v of sVerts) {
        if (v.x < sMinX) sMinX = v.x; if (v.x > sMaxX) sMaxX = v.x;
        if (v.y < sMinY) sMinY = v.y; if (v.y > sMaxY) sMaxY = v.y;
      }
      const sMidX = (sMinX + sMaxX) * 0.5;
      const sSpanY = Math.max(1e-4, sMaxY - sMinY);
      const zoneCentroid = (yFracLo, yFracHi, xSide) => {
        const acc = new THREE.Vector3(); let n = 0;
        const y0 = sMinY + sSpanY * yFracLo, y1 = sMinY + sSpanY * yFracHi;
        for (const v of sVerts) {
          if (v.y >= y0 && v.y <= y1 && (xSide === 0 || (xSide > 0 ? v.x >= sMidX - 0.05 : v.x <= sMidX + 0.05))) {
            acc.add(v); n++;
          }
        }
        return n ? acc.divideScalar(n) : null;
      };
      appendFiltered(pts, [
        zoneCentroid(0.62, 0.90, 0),
        zoneCentroid(0.32, 0.65, 1),
        zoneCentroid(0.08, 0.36, 0),
        zoneCentroid(0.18, 0.45, -1)
      ], 0.05);
    }
    const idxStom = pts.length - 1;

    // 4. Duodenum -> Jejunum -> Ileum (masing-masing di dalam vertex anterior +Z aslinya)
    if (duoMesh) {
      const duoPts = sliceMeshCenterline(duoMesh, 'y', 3, false);
      appendFiltered(pts, duoPts, 0.05);
    }
    if (organMeshes.jejunum) {
      appendFiltered(pts, sliceCoilWaypoints(organMeshes.jejunum, 4, true), 0.06);
    }
    if (organMeshes.ileum) {
      appendFiltered(pts, sliceCoilWaypoints(organMeshes.ileum, 3, false), 0.06);
    }
    if (organMeshes.appendix) {
      const appPts = sliceMeshCenterline(organMeshes.appendix, 'y', 1, true);
      appendFiltered(pts, appPts, 0.05);
    }
    const idxSmall = pts.length - 1;

    // 5. Usus Besar: ascending (naik) -> transverse (melintang) -> descending (turun) -> rectum
    const ascPts = sliceMeshCenterline(organMeshes.ascending, 'y', 5, true);
    appendFiltered(pts, ascPts, 0.05);

    const trMesh = organMeshes.transverse;
    const descPts = sliceMeshCenterline(organMeshes.descending, 'y', 5, false);
    if (trMesh) {
      const ascX = ascPts.length ? ascPts[ascPts.length - 1].x : -0.4;
      const descX = descPts.length ? descPts[0].x : 0.4;
      const trPts = sliceMeshCenterline(trMesh, 'x', 6, ascX < descX);
      appendFiltered(pts, trPts, 0.05);
    }
    appendFiltered(pts, descPts, 0.05);

    const recPts = sliceMeshCenterline(organMeshes.rectum, 'y', 4, false);
    appendFiltered(pts, recPts, 0.05);

    if (pts.length < 4) return;
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const tot = Math.max(0.001, cum[cum.length - 1]);
    segBounds = {
      mouth: cum[Math.min(idxMouth, pts.length - 1)] / tot,
      eso: cum[Math.min(idxEso, pts.length - 1)] / tot,
      stom: cum[Math.min(idxStom, pts.length - 1)] / tot,
      small: cum[Math.min(idxSmall, pts.length - 1)] / tot
    };

    tractCurve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
    guideTube.geometry.dispose();
    guideTube.geometry = new THREE.TubeGeometry(tractCurve, 200, 0.015, 8, false);
    updatePerUI(perProg);
  }

  vPer.loadGLB('../../assets/models/pencernaan/stomach.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 1.65 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale).add(new THREE.Vector3(0.18, 0.55, 0));

    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      m.scale.setScalar(scale);
      m.position.copy(offset);
      if (n.includes('esophagus')) { m.material = shellMats.esophagus; organMeshes.esophagus = m; }
      else if (n.includes('stomach')) { m.material = shellMats.stomach; organMeshes.stomach = m; }
      else if (n.includes('duodenum')) { m.material = shellMats.duodenum; organMeshes.duodenumStom = m; }
      else if (n.includes('pancreas')) { m.material = shellMats.pancreas; }
      else { m.material = shellMats.stomach; }
      organShells.add(m);
    });
    rebuildAnatomicalPath();
  });

  vPer.loadGLB('../../assets/models/pencernaan/liver.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 1.45 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale).add(new THREE.Vector3(-0.42, 0.58, 0.18));
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      m.material = shellMats.liver;
      m.scale.setScalar(scale);
      m.position.copy(offset);
      organShells.add(m);
    });
  });

  vPer.loadGLB('../../assets/models/pencernaan/intestines.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.05 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale).add(new THREE.Vector3(0.0, -0.55, 0.08));

    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      m.scale.setScalar(scale);
      m.position.copy(offset);
      if (n.includes('jejunum') || n.includes('ileum') || n.includes('duodenum')) {
        m.material = shellMats.small;
        if (n.includes('duodenum')) organMeshes.duodenum = m;
        else if (n.includes('jejunum')) organMeshes.jejunum = m;
        else if (n.includes('ileum')) organMeshes.ileum = m;
      } else {
        m.material = shellMats.large;
        if (n.includes('appendix')) organMeshes.appendix = m;
        else if (n.includes('ascending')) organMeshes.ascending = m;
        else if (n.includes('transverse')) organMeshes.transverse = m;
        else if (n.includes('descending')) organMeshes.descending = m;
        else if (n.includes('rectum')) organMeshes.rectum = m;
      }
      organShells.add(m);
    });
    rebuildAnatomicalPath();
  });

  let perProg = 0, perRun = false;
  const UP_Z = new THREE.Vector3(0, 0, 1);

  function highlightActiveOrgan(stageKey) {
    Object.keys(shellMats).forEach((k) => {
      const m = shellMats[k];
      if (!m) return;
      const baseOp = k === 'liver' || k === 'pancreas' ? 0.24 : 0.30;
      const isActive = (k === stageKey);
      m.opacity = isActive ? 0.54 : baseOp;
      m.emissive.setHex(isActive ? 0xfbbf24 : 0x000000);
      m.emissiveIntensity = isActive ? 0.20 : 0;
    });
  }

  function updatePerUI(p) {
    const u = Math.max(0, Math.min(1, p));
    let org = 'Mulut', jns = 'Mekanik & Kimiawi', enz = 'Gigi mengunyah + Amilase (ptialin): Amilum → Maltosa';
    let col = 0xfacc15, sc = 0.85, activeKey = 'mouth', jumpIdx = 0;
    periBaseScale = 0.78;
    if (u >= 0.12 && u < 0.28) {
      org = 'Kerongkongan'; jns = 'Mekanik (Peristaltik)'; enz = 'Otot polos meremas-remas mendorong bolus ke lambung.';
      activeKey = 'esophagus'; sc = 0.78; periBaseScale = 0.72; jumpIdx = 1;
    } else if (u >= 0.28 && u < 0.48) {
      org = 'Lambung'; jns = 'Mekanik & Kimiawi'; enz = 'HCl membunuh kuman; Pepsin (Protein → Pepton); Renin (susu).';
      col = 0xfb923c; sc = 1.05; periBaseScale = 1.25; activeKey = 'stomach'; jumpIdx = 2;
    } else if (u >= 0.48 && u < 0.78) {
      org = 'Usus Halus'; jns = 'Kimiawi & Penyerapan'; enz = 'Empedu + Enzim Pankreas (Amilase, Tripsin, Lipase) & penyerapan di vili!';
      col = 0xf59e0b; sc = 0.82; periBaseScale = 0.88; activeKey = 'small'; jumpIdx = 3;
    } else if (u >= 0.78) {
      org = 'Usus Besar → Anus'; jns = 'Penyerapan Air & Pembusukan'; enz = 'Air diserap kembali, bakteri E. coli membusukkan sisa & hasilkan vitamin K.';
      col = 0xb45309; sc = 0.90; periBaseScale = 1.12; activeKey = 'large'; jumpIdx = 4;
    }
    highlightActiveOrgan(activeKey);
    bolusMat.color.setHex(col);
    bolus.scale.setScalar(sc);

    const curveU = mapProgToCurveU(u);
    const pos = tractCurve.getPointAt(curveU);
    bolus.position.copy(pos);
    const ringU = Math.max(0.008, curveU - 0.014);
    const ringPos = tractCurve.getPointAt(ringU);
    const ringTan = tractCurve.getTangentAt(ringU).normalize();
    periRing.position.copy(ringPos);
    periRing.quaternion.setFromUnitVectors(UP_Z, ringTan);
    periRing.scale.setScalar(periBaseScale);
    periRing.visible = u > 0.08 && u < 0.98;

    document.querySelectorAll('#pc-jump button').forEach((btn, idx) => {
      btn.setAttribute('aria-pressed', idx === jumpIdx ? 'true' : 'false');
    });

    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('rpc-org', org); set('rpc-jns', jns); set('rpc-enz', enz);
    set('pc-status', `${org}: ${enz}`);
  }

  document.getElementById('pc-mulai')?.addEventListener('click', (e) => {
    perRun = !perRun;
    if (perProg >= 0.99) perProg = 0;
    e.currentTarget.textContent = perRun ? '⏸ Jeda' : '▶ Lanjutkan';
  });
  document.getElementById('pc-ulang')?.addEventListener('click', () => {
    perRun = false; perProg = 0;
    const b = document.getElementById('pc-mulai'); if (b) b.textContent = '▶ Mulai Mencerna';
    updatePerUI(0);
  });
  document.querySelectorAll('#pc-jump button').forEach((b) => b.addEventListener('click', () => {
    perProg = Number(b.getAttribute('data-p'));
    updatePerUI(perProg);
  }));

  let lastPt = null;
  vPer.onFrame((tNow) => {
    if (lastPt === null) lastPt = tNow;
    const dt = Math.min(0.05, Math.max(0.001, tNow - lastPt));
    lastPt = tNow;
    if (perRun) {
      perProg = Math.min(1, perProg + dt * 0.072);
      updatePerUI(perProg);
      if (perProg >= 1) {
        perRun = false;
        const b = document.getElementById('pc-mulai'); if (b) b.textContent = '▶ Ulangi Lagi';
      }
    }
    if (periRing.visible) {
      const squeeze = 1 + Math.sin(tNow * 8) * 0.14;
      periRing.scale.set(periBaseScale * squeeze, periBaseScale * squeeze, periBaseScale);
    }
  });
  updatePerUI(0);

  /* =======================================================================
     3. VILI USUS HALUS 3D (KAPILER vs LAKTEAL + SUBMUKOSA PRESISI)
     ======================================================================= */
  const vVili = createViewer({
    stage: 'stage-vili',
    toolbar: 'tb-vili',
    challenge: 'chal-vili',
    partList: 'parts-vili',
    inspector: 'insp-vili',
    badge: '🩺 Jonjot Vili Usus Halus 3D · Kapiler Darah & Lakteal',
    cam: { pos: [1.55, 1.55, 5.1], target: [0, 0.25, 0] }
  });

  const epGrp = new THREE.Group();
  const epFb = new THREE.Group();
  const vMid = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.35, 16, 24), makeMaterial('intestine', { transparent: true, opacity: 0.42, depthWrite: false }));
  vMid.position.set(0, 0.2, 0);
  const vL = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.1, 14, 20), makeMaterial('intestine')); vL.position.set(-0.9, 0.1, -0.15);
  const vR = vL.clone(); vR.position.set(0.9, 0.1, -0.15);
  epFb.add(vMid, vL, vR);
  epGrp.add(epFb);

  // Selubung vili depan transparan agar lakteal & kapiler berada tepat di dalam jonjotnya
  const heroVillus = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.36, 1.05, 14, 22),
    makeMaterial('intestine', { transparent: true, opacity: 0.32, depthWrite: false })
  );
  heroVillus.position.set(0, 0.08, 0);
  epGrp.add(heroVillus);

  const lakMat = makeMaterial('gallbladder', { color: 0x84cc16 });
  const lakGrp = new THREE.Group();
  lakGrp.add(
    new THREE.Mesh(makeTube([[0, -0.72, 0], [0, 0.70, 0]], 0.068, 20, 10), lakMat),
    new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), lakMat).translateY(0.72)
  );

  const kapGrp = new THREE.Group();
  kapGrp.add(
    new THREE.Mesh(makeTube([[-0.24, -0.74, 0.08], [-0.22, 0.12, 0.16], [0, 0.80, 0]], 0.042, 28, 10), makeMaterial('artery')),
    new THREE.Mesh(makeTube([[0, 0.80, 0], [0.22, 0.12, -0.12], [0.24, -0.74, -0.08]], 0.042, 28, 10), makeMaterial('vein'))
  );

  // Submukosa persegi panjang menyatu rapi dengan alas blok vili (bukan cakram bundar menyembul)
  const subM = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.34, 1.42), makeMaterial('dermis'));
  subM.position.y = -0.89;

  function registerViliParts() {
    vVili.registerPart({
      id: 'epitel-vili', mesh: epGrp, nameId: 'Epitel Jonjot Vili', nameLatin: 'Villi intestinales',
      layer: 'Permukaan Penyerap', color: '#f4a293', explodeVec: [0, 0.85, 0], detachVec: [-1.8, 1.2, 0], pinAnchor: [0.65, 0.6, 0.2],
      structure: 'Lipatan dinding dalam usus halus dengan mikrovili halus.', func: 'Memperluas permukaan penyerapan sari makanan.', clinical: '-'
    });
    vVili.registerPart({
      id: 'lakteal', mesh: lakGrp, nameId: 'Pembuluh Lakteal (Limfe)', nameLatin: 'Vas lymphaticum',
      layer: 'Jalur Lemak', color: '#84cc16', explodeVec: [0, 0.55, 0.7], detachVec: [0, 1.45, 0.9], pinAnchor: [0, 0.52, 0],
      structure: 'Pembuluh getah bening di sumbu tengah setiap vili.', func: 'Menyerap asam lemak dan gliserol.', clinical: '-'
    });
    vVili.registerPart({
      id: 'kapiler', mesh: kapGrp, nameId: 'Anyaman Kapiler Darah', nameLatin: 'Rete capillare',
      layer: 'Jalur Glukosa & Asam Amino', color: '#ef4444', explodeVec: [0.75, 0.25, 0.4], detachVec: [1.8, 0.65, 0.5], pinAnchor: [-0.25, 0.15, 0.16],
      structure: 'Pembuluh darah halus yang melingkari lakteal.', func: 'Menyerap glukosa dan asam amino menuju hati.', clinical: '-'
    });
    vVili.registerPart({
      id: 'submukosa', mesh: subM, nameId: 'Lapisan Submukosa', nameLatin: 'Tunica submucosa',
      layer: 'Penopang', color: '#e58e88', explodeVec: [0, -0.75, 0], detachVec: [0, -1.55, 0], pinAnchor: [0.95, -0.88, 0.45],
      structure: 'Jaringan ikat kaya pembuluh darah di bawah vili.', func: 'Menyalurkan nutrisi ke pembuluh mesenterika.', clinical: '-'
    });
    vVili.finalize();
  }

  loadLabGLB('../../assets/models/sel/small_intestine_villi.glb', {
    size: 2.55, anchorBottom: true, materialPreset: 'intestine',
    materialOverrides: { transparent: true, opacity: 0.40, depthWrite: false }
  }).then((m) => {
    const b = new THREE.Box3().setFromObject(m);
    const sz = b.getSize(new THREE.Vector3());
    m.position.set(0, -0.72, -0.15);
    subM.scale.set(Math.max(0.85, sz.x / 2.58), 1, Math.max(0.85, sz.z / 1.42));
    subM.position.set(0, -0.89, -0.15);
    epGrp.remove(epFb);
    epGrp.add(m);
    registerViliParts();
  }).catch(registerViliParts);
});
