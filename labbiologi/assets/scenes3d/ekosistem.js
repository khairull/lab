/* =========================================================================
   LAB BIOLOGI 3D — EKOSISTEM & PERUBAHAN IKLIM (Kelas X · Fase E)
   1. Piramida Energi Ekologi 3D (Fotogrametri Nyata, Satwa GLB & Elang 3D)
   2. Daur Biogeokimia Lanskap Tanah–Laut Cutaway 3D (Hutan Asli, Bintil Akar & Ikan Laut)
   3. Simulasi Eutrofikasi Danau 3D (Tepian Batu Berlumut, Ikan Barramundi & Blooming Alga)
   4. Planet Bumi NASA Blue Marble 2K, Awan, Es Kutub & Efek Rumah Kaca 3D
   ========================================================================= */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  const biodivBase = '../../assets/models3d/biodiv/';
  const faunaBase = '../../assets/models3d/fauna/';
  const earthBase = '../../assets/models3d/earth/';

  const gltfLoader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  gltfLoader.setDRACOLoader(dracoLoader);
  const gltfCache = new Map();
  const MAX_CONCURRENT = 4;
  let activeLoads = 0;
  const loadQueue = [];
  function pumpQueue() {
    while (activeLoads < MAX_CONCURRENT && loadQueue.length) {
      const task = loadQueue.shift();
      activeLoads++;
      task().finally(() => {
        activeLoads--;
        pumpQueue();
      });
    }
  }
  function loadGltfOnce(url, attempt) {
    const reqUrl = attempt > 0 ? `${url}${url.includes('?') ? '&' : '?'}r=${attempt}` : url;
    return new Promise((resolve, reject) => {
      gltfLoader.load(reqUrl, (gltf) => resolve(gltf.scene), undefined, reject);
    });
  }
  function loadGltf(url) {
    if (!gltfCache.has(url)) {
      gltfCache.set(url, new Promise((resolve, reject) => {
        const delays = [350, 900];
        const runAttempt = (attempt) => {
          loadQueue.push(() => loadGltfOnce(url, attempt).then(resolve).catch((err) => {
            if (attempt < delays.length) {
              return new Promise((res) => setTimeout(res, delays[attempt])).then(() => runAttempt(attempt + 1));
            }
            reject(err);
          }));
          pumpQueue();
        };
        runAttempt(0);
      }));
    }
    return gltfCache.get(url);
  }

  function fitModel(root, targetSize, nodeName = null, isSkinned = false) {
    const grp = new THREE.Group();
    const holder = new THREE.Group();
    const src = nodeName ? (root.getObjectByName(nodeName) || root) : root;
    const model = isSkinned ? SkeletonUtils.clone(src) : src.clone(true);
    if (nodeName) model.position.set(0, 0, 0);
    model.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          if (m.transparent || m.alphaTest > 0 || m.alphaMap) {
            m.transparent = false;
            m.alphaTest = 0.35;
            m.depthWrite = true;
          }
          m.needsUpdate = true;
        });
      }
    });
    holder.add(model);
    grp.add(holder);
    grp.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(holder);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 1e-4);
    holder.scale.setScalar(targetSize / maxDim);
    grp.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(holder);
    const ctr2 = new THREE.Vector3();
    box2.getCenter(ctr2);
    holder.position.x -= ctr2.x;
    holder.position.z -= ctr2.z;
    holder.position.y -= box2.min.y;
    return grp;
  }

  function wrapBarramundi(fishRaw, targetSize) {
    const outer = new THREE.Group();
    const body = fitModel(fishRaw, targetSize);
    // BarramundiFish.glb menghadap +Z; putar +PI/2 agar moncong selalu menghadap +X sesuai arah renang
    body.rotation.y = Math.PI / 2;
    const bx = new THREE.Box3().setFromObject(body);
    const cy = (bx.min.y + bx.max.y) * 0.5;
    body.position.y -= cy;
    outer.add(body);
    return outer;
  }

  function buildMushroomClusterTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#5a321e'); g.addColorStop(0.5, '#8c5332'); g.addColorStop(1, '#c99e74');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(245,232,210,0.22)' : 'rgba(65,32,16,0.24)';
      ctx.beginPath(); ctx.ellipse((i * 73) % 256, (i * 41) % 256, 3 + (i % 5), 2, 0, 0, Math.PI * 2); ctx.fill();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function buildStrataTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, '#2e4722'); // Lapisan serasah/humus atas
    g.addColorStop(0.14, '#3f2e21'); // Topsoil gelap
    g.addColorStop(0.45, '#6b472c'); // Subsoil lempung cokelat
    g.addColorStop(0.80, '#5a4332'); // Lapisan batuan lapuk
    g.addColorStop(1.0, '#3e3936'); // Batuan induk
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 650; i++) {
      const x = (i * 113) % 512, y = (i * 79) % 512;
      ctx.fillStyle = y < 80 ? 'rgba(85,120,55,0.25)' : (y > 390 ? 'rgba(130,125,120,0.25)' : 'rgba(30,20,10,0.18)');
      ctx.beginPath(); ctx.arc(x, y, 2 + (i % 6), 0, Math.PI * 2); ctx.fill();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function buildAlgaeMatTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);
    for (let i = 0; i < 320; i++) {
      const a = (i * 2.39996);
      const rad = Math.sqrt(i / 320) * 235;
      const x = 256 + Math.cos(a) * rad + Math.sin(i) * 14;
      const y = 256 + Math.sin(a) * rad + Math.cos(i) * 14;
      const rr = 14 + (i % 26);
      const gr = ctx.createRadialGradient(x, y, 2, x, y, rr);
      gr.addColorStop(0, i % 3 === 0 ? 'rgba(101, 163, 13, 0.85)' : 'rgba(74, 222, 128, 0.72)');
      gr.addColorStop(0.7, 'rgba(34, 197, 94, 0.38)');
      gr.addColorStop(1, 'rgba(34, 197, 94, 0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function buildRaptorBird() {
    const bird = new THREE.Group();
    const featherTex = (() => {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#5c3820'; ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 14) {
        ctx.fillStyle = (y / 14) % 2 === 0 ? '#784b2a' : '#3d2212';
        ctx.fillRect(0, y, 256, 8);
      }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    const bodyMat = new THREE.MeshStandardMaterial({ map: featherTex, roughness: 0.72 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xd6bfa2, roughness: 0.78 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });

    // Badan elang aerodinamis
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 8, 14), bodyMat);
    torso.rotation.x = Math.PI * 0.42;
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), bellyMat);
    chest.position.set(0, -0.02, 0.05); chest.scale.set(0.95, 0.85, 1.25);

    // Kepala + paruh kait keemasan + mata tajam
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), bodyMat);
    head.position.set(0, 0.06, 0.13);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.048, 8), beakMat);
    beak.rotation.x = Math.PI * 0.62; beak.position.set(0, 0.045, 0.175);

    // Sayap membentang berlapis bulu primer
    [-1, 1].forEach((side) => {
      const wingGrp = new THREE.Group();
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 0);
      wingShape.quadraticCurveTo(side * 0.18, 0.08, side * 0.34, 0.02);
      wingShape.lineTo(side * 0.28, -0.10);
      wingShape.quadraticCurveTo(side * 0.12, -0.09, 0, -0.07);
      wingShape.closePath();
      const wg = new THREE.ExtrudeGeometry(wingShape, { depth: 0.012, bevelEnabled: false });
      wg.rotateX(Math.PI / 2);
      const wing = new THREE.Mesh(wg, bodyMat);
      wing.position.set(side * 0.03, 0.03, 0.04);
      wing.rotation.z = side * 0.16;
      wingGrp.add(wing);
      for (let f = 0; f < 4; f++) {
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.008, 0.024), bodyMat);
        tip.position.set(side * (0.31 + f * 0.012), 0.07 - f * 0.008, 0.01 - f * 0.028);
        tip.rotation.y = side * (-0.25 - f * 0.12);
        wingGrp.add(tip);
      }
      bird.add(wingGrp);
    });

    // Ekor kipas
    const tailShape = new THREE.Shape();
    tailShape.moveTo(-0.04, 0); tailShape.lineTo(-0.10, -0.15);
    tailShape.lineTo(0.10, -0.15); tailShape.lineTo(0.04, 0); tailShape.closePath();
    const tg = new THREE.ExtrudeGeometry(tailShape, { depth: 0.01, bevelEnabled: false });
    tg.rotateX(Math.PI / 2);
    const tail = new THREE.Mesh(tg, bodyMat);
    tail.position.set(0, 0.01, -0.10);
    bird.add(torso, chest, head, beak, tail);
    return bird;
  }

  /* =======================================================================
     1. PIRAMIDA EKOLOGI 3D (5 TINGKAT LEPAS-PASANG + FOTOGRAMETRI & SATWA)
     ======================================================================= */
  const vPir = createViewer({
    stage: 'stage-piramida',
    toolbar: 'tb-piramida',
    challenge: 'chal-piramida',
    partList: 'parts-piramida',
    inspector: 'insp-piramida',
    badge: '🔺 Piramida Energi Ekologi 3D · Klik tiap tingkat trofik untuk bedah',
    cam: { pos: [1.55, 1.35, 5.1], target: [0, -0.05, 0] }
  });

  function makeGlassPyramidTier(rTop, rBot, h, y, col, floorCol) {
    const grp = new THREE.Group();
    const geo = new THREE.CylinderGeometry(rTop, rBot, h, 4);
    const shell = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: 0.22, roughness: 0.12, metalness: 0.05, depthWrite: false, side: THREE.DoubleSide })
    );
    shell.rotation.y = Math.PI / 4;
    shell.position.y = y;
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.85 })
    );
    edges.rotation.y = Math.PI / 4;
    edges.position.y = y;
    const shelf = new THREE.Mesh(
      new THREE.CylinderGeometry(rBot * 0.94, rBot * 0.96, 0.032, 4),
      new THREE.MeshStandardMaterial({ color: floorCol, roughness: 0.85, metalness: 0.06 })
    );
    shelf.rotation.y = Math.PI / 4;
    shelf.position.y = y - h * 0.5 + 0.016;
    shelf.receiveShadow = true;
    grp.add(shell, edges, shelf);
    return grp;
  }

  const mushTex = buildMushroomClusterTex();
  const gillMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.85, side: THREE.DoubleSide });
  const mushCapMat = new THREE.MeshStandardMaterial({ map: mushTex, roughness: 0.72 });
  const mushStipeMat = new THREE.MeshStandardMaterial({ color: 0xefe7d6, roughness: 0.78 });
  const mushCapGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.001, 0.12), new THREE.Vector2(0.04, 0.115),
    new THREE.Vector2(0.09, 0.085), new THREE.Vector2(0.14, 0.03),
    new THREE.Vector2(0.15, 0.0), new THREE.Vector2(0.02, 0.01)
  ], 20);

  function buildMushroomSet() {
    const grp = new THREE.Group();
    [[-0.04, 0.05, 0.02, 1.0, 0.05], [0.09, 0.04, 0.05, 0.72, -0.18]].forEach(([x, y, z, s, tz]) => {
      const m = new THREE.Group();
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.22, 10), mushStipeMat);
      st.position.y = 0.11;
      const cap = new THREE.Mesh(mushCapGeo, mushCapMat);
      cap.position.y = 0.20;
      const gUnder = new THREE.Mesh(new THREE.CircleGeometry(0.135, 20), gillMat);
      gUnder.rotation.x = Math.PI / 2; gUnder.position.y = 0.202;
      m.add(st, cap, gUnder);
      m.position.set(x, y, z); m.rotation.z = tz; m.scale.setScalar(s);
      grp.add(m);
    });
    return grp;
  }

  Promise.all([
    loadGltf(`${biodivBase}grass_medium_02/grass_medium_02_1k.gltf`),
    loadGltf(`${biodivBase}fern_02/fern_02_1k.gltf`),
    loadGltf(`${biodivBase}calathea_orbifolia_01/calathea_orbifolia_01_1k.gltf`),
    loadGltf(`${biodivBase}shrub_03/shrub_03_1k.gltf`),
    loadGltf(`${biodivBase}street_rat/street_rat_1k.gltf`),
    loadGltf(`${faunaBase}Fox.glb`),
    loadGltf(`${biodivBase}tree_stump_01/tree_stump_01_1k.gltf`)
  ]).then(([grassRaw, fernRaw, calRaw, sh3Raw, ratRaw, foxRaw, stumpRaw]) => {
    // 1. Produsen (Tumbuhan Hijau Fotogrametri Nyata)
    const prodGrp = new THREE.Group();
    prodGrp.add(makeGlassPyramidTier(1.38, 1.75, 0.56, -0.78, 0x22c55e, 0x293b21));
    [
      ['grass', grassRaw, 'grass_medium_02_e', 0.52, -0.72, -1.03, 0.35],
      ['fern', fernRaw, 'fern_02_b', 0.54, 0.65, -1.03, 0.42],
      ['cal', calRaw, 'calathea_orbifolia_01_a', 0.52, -0.15, -1.03, 0.56],
      ['sh3', sh3Raw, 'shrub_03_a', 0.48, 0.28, -1.03, -0.52],
      ['fern2', fernRaw, 'fern_02_b', 0.48, -0.45, -1.03, -0.48],
      ['grass2', grassRaw, 'grass_medium_02_d', 0.46, 0.78, -1.03, -0.22]
    ].forEach(([, raw, node, sz, px, py, pz], idx) => {
      const m = fitModel(raw, sz, node);
      m.position.set(px, py, pz); m.rotation.y = idx * 1.1;
      prodGrp.add(m);
    });

    // 2. Konsumen I (Herbivora/Pemakan Padi — Tikus Sawah Fotogrametri Nyata)
    const k1Grp = new THREE.Group();
    k1Grp.add(makeGlassPyramidTier(0.98, 1.34, 0.52, -0.22, 0xfacc15, 0x3b3523));
    const rat1 = fitModel(ratRaw, 0.56, 'street_rat');
    rat1.position.set(-0.34, -0.45, 0.24); rat1.rotation.y = 0.65;
    const rat2 = fitModel(ratRaw, 0.52, 'street_rat');
    rat2.position.set(0.36, -0.45, 0.16); rat2.rotation.y = -0.85;
    k1Grp.add(rat1, rat2);

    // 3. Konsumen II (Karnivora I — Rubah Merah Khronos GLB Nyata)
    const k2Grp = new THREE.Group();
    k2Grp.add(makeGlassPyramidTier(0.58, 0.94, 0.48, 0.30, 0xf97316, 0x3f2d21));
    const fox = fitModel(foxRaw, 0.62, null, true);
    fox.position.set(0, 0.09, 0.04); fox.rotation.y = 0.42;
    k2Grp.add(fox);

    // 4. Konsumen Puncak (Apex Predator — Elang Jawa Bersayap)
    const k3Grp = new THREE.Group();
    k3Grp.add(makeGlassPyramidTier(0.05, 0.54, 0.52, 0.82, 0xef4444, 0x3d2224));
    const eagle = buildRaptorBird();
    eagle.position.set(0, 0.74, 0.04); eagle.scale.setScalar(0.85);
    k3Grp.add(eagle);

    // 5. Dekomposer (Tunggul Kayu Fotogrametri + Jamur Berinsang + Cincin Siklus Hara)
    const dekGrp = new THREE.Group();
    const dekRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.042, 10, 36, Math.PI * 1.4),
      new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.45, roughness: 0.4 })
    );
    dekRing.rotation.x = Math.PI / 2; dekRing.position.y = -1.14;
    dekGrp.add(dekRing);
    [[-1.28, -1.12, 0.42], [1.28, -1.12, 0.42]].forEach(([dx, dy, dz], i) => {
      const log = fitModel(stumpRaw, 0.44, 'tree_stump_01');
      log.scale.y = 0.55; log.position.set(dx, dy, dz); log.rotation.y = i * 1.6;
      const ms = buildMushroomSet();
      ms.position.set(dx, dy + 0.04, dz);
      dekGrp.add(log, ms);
    });

    vPir.registerPart({
      id: 'produsen', mesh: prodGrp, nameId: 'Produsen (Tingkat Trofik I)', nameLatin: 'Autotropha',
      layer: 'Dasar Piramida Energi (100%)', color: '#22c55e', explodeVec: [0, -0.45, 0], detachVec: [-1.7, -0.85, 0.3], pinAnchor: [-0.95, -0.78, 0.65],
      structure: 'Organisme berklorofil (rumput padi-padian, paku, tumbuhan hijau, fitoplankton) di dasar piramida dengan energi terbesar.',
      func: 'Menangkap energi cahaya matahari untuk fotosintesis CO₂ + H₂O → glukosa.',
      clinical: '-'
    });
    vPir.registerPart({
      id: 'konsumen-1', mesh: k1Grp, nameId: 'Konsumen Primer (Herbivora)', nameLatin: 'Trofik II (10%)',
      layer: 'Pemakan Produsen', color: '#facc15', explodeVec: [-0.55, 0.05, 0], detachVec: [-1.7, 0.45, 0.3], pinAnchor: [0.75, -0.22, 0.55],
      structure: 'Hewan pemakan tumbuhan/biji (tikus sawah Rattus argentiventer, belalang, ulat, kelinci).',
      func: 'Menerima ~10% energi kimia dari produsen; ~90% dilepaskan untuk respirasi dan panas.',
      clinical: '-'
    });
    vPir.registerPart({
      id: 'konsumen-2', mesh: k2Grp, nameId: 'Konsumen Sekunder (Karnivora I)', nameLatin: 'Trofik III (1%)',
      layer: 'Pemakan Konsumen I', color: '#f97316', explodeVec: [0.55, 0.35, 0], detachVec: [1.7, 0.55, 0.3], pinAnchor: [-0.48, 0.30, 0.4],
      structure: 'Predator tingkat menengah (rubah, ular sawah, katak, burung pemakan serangga).',
      func: 'Mengendalikan populasi herbivora dan meneruskan ~1% sisa energi awal.',
      clinical: '-'
    });
    vPir.registerPart({
      id: 'konsumen-3', mesh: k3Grp, nameId: 'Konsumen Puncak (Apex Predator)', nameLatin: 'Trofik IV (0,1%)',
      layer: 'Puncak Piramida', color: '#ef4444', explodeVec: [0, 0.9, 0], detachVec: [0, 1.55, 0.2], pinAnchor: [0.22, 0.88, 0.25],
      structure: 'Predator puncak (elang, harimau, hiu) di ujung atas piramida energi.',
      func: 'Menjaga keseimbangan rantai makanan dari atas ke bawah (top-down control).',
      clinical: 'Sangat rentan terhadap kepunahan dan biomagnifikasi racun.'
    });
    vPir.registerPart({
      id: 'dekomposer', mesh: dekGrp, nameId: 'Dekomposer (Jamur & Bakteri)', nameLatin: 'Saprotropha',
      layer: 'Pengurai Materi Semua Trofik', color: '#a855f7', explodeVec: [0, -0.85, 0.5], detachVec: [1.6, -1.15, 0.5], pinAnchor: [1.05, -1.05, 0.85],
      structure: 'Jamur saprofit pengurai kayu dan bakteri tanah pengurai limbah dari seluruh tingkat trofik.',
      func: 'Mengembalikan unsur hara mineral (nitrat, fosfat) ke tanah bagi produsen.',
      clinical: '-'
    });
    vPir.finalize();
  }).catch((err) => console.error('Piramida GLTF error:', err));

  const prodSl = document.getElementById('e-prod'), prodOut = document.getElementById('o-eprod');
  function updatePirCalc() {
    const e0 = prodSl ? Number(prodSl.value) : 10000;
    const fmt = (n) => Math.round(n).toLocaleString('id-ID') + ' kkal';
    if (prodOut) prodOut.textContent = fmt(e0);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('re-p', fmt(e0)); set('re-k1', fmt(e0 * 0.1)); set('re-k2', fmt(e0 * 0.01)); set('re-k3', fmt(e0 * 0.001));
  }
  if (prodSl) prodSl.addEventListener('input', updatePirCalc);
  updatePirCalc();

  /* =======================================================================
     2. DAUR BIOGEOKIMIA LANSKAP TANAH–LAUT CUTAWAY 3D (FOTOGRAMETRI + BARRAMUNDI)
     ======================================================================= */
  const vDaur = createViewer({
    stage: 'stage-daur',
    dissectable: false,
    badge: '♻️ Lanskap Cutaway Daur Karbon & Nitrogen 3D · Hutan Nyata, Bintil Akar & Samudra',
    cam: { pos: [0.35, 1.35, 5.05], target: [0, 0.05, 0] }
  });

  const strataMat = new THREE.MeshStandardMaterial({ map: buildStrataTex(), roughness: 0.90 });
  const meadowMat = new THREE.MeshStandardMaterial({ color: 0x365928, roughness: 0.88 });
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xbfa373, roughness: 0.92 });
  const seaMat = new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.12, transparent: true, opacity: 0.56, depthWrite: false });

  // Daratan Berstrata (Kiri: x -1.90 .. 0.12) + Dasar Pasir & Laut (Kanan: x 0.10 .. 1.90)
  const landBlock = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.82, 1.54), strataMat);
  landBlock.position.set(-0.89, -0.44, 0); landBlock.receiveShadow = true;
  const landTop = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.06, 1.56), meadowMat);
  landTop.position.set(-0.89, -0.02, 0); landTop.receiveShadow = true;

  const seabed = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.18, 1.54), sandMat);
  seabed.position.set(1.00, -0.76, 0); seabed.receiveShadow = true;
  const oceanBox = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.52, 1.54), seaMat);
  oceanBox.position.set(1.00, -0.41, 0);

  // Akar tunggang & Bintil Rhizobium terlihat jelas di penampang tanah depan (z = +0.78)
  const rootNodGrp = new THREE.Group();
  const rootMat = new THREE.MeshStandardMaterial({ color: 0xd6bfa3, roughness: 0.85 });
  const nodMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.45, roughness: 0.45 });
  [
    [[-0.95, 0.0, 0.77], [-0.95, -0.32, 0.78], [-0.92, -0.58, 0.79]],
    [[-0.95, -0.18, 0.78], [-0.66, -0.40, 0.79], [-0.52, -0.56, 0.79]],
    [[-0.95, -0.24, 0.78], [-1.24, -0.46, 0.79], [-1.36, -0.58, 0.79]]
  ].forEach((pts, idx) => {
    rootNodGrp.add(new THREE.Mesh(makeTube(pts, idx === 0 ? 0.024 : 0.016, 12, 6), rootMat));
    pts.slice(1).forEach((p) => {
      const nod = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), nodMat);
      nod.position.set(p[0], p[1], p[2] + 0.015);
      rootNodGrp.add(nod);
    });
  });

  // Awan Atmosfer Transparan Ringan di Atas
  const clouds = new THREE.Group();
  const clMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.46, roughness: 0.9, depthWrite: false });
  [[-0.65, 1.28, 0, 0.34], [-0.34, 1.35, 0.06, 0.28], [0.58, 1.30, -0.04, 0.32], [0.90, 1.24, 0.05, 0.25]].forEach(([cx, cy, cz, cr], i) => {
    const puf = new THREE.Mesh(makeOrganicBlob(cr * 1.45, cr * 0.65, cr, 14, i + 2), clMat);
    puf.position.set(cx, cy, cz);
    clouds.add(puf);
  });
  vDaur.modelRoot.add(landBlock, landTop, seabed, oceanBox, rootNodGrp, clouds);

  const cycleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.92, 1.18, 0.2),
    new THREE.Vector3(-0.92, 0.28, 0.2),
    new THREE.Vector3(-0.82, -0.44, 0.55),
    new THREE.Vector3(0.95, -0.44, 0.35),
    new THREE.Vector3(1.05, 0.45, 0.1),
    new THREE.Vector3(0.15, 1.22, 0.05)
  ], true);
  const cycleTube = new THREE.Mesh(
    new THREE.TubeGeometry(cycleCurve, 56, 0.026, 8, true),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.62, roughness: 0.35 })
  );
  vDaur.modelRoot.add(cycleTube);

  const daurBalls = [];
  const dMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.75 });
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), dMat);
    vDaur.modelRoot.add(s);
    daurBalls.push({ mesh: s, ph: i / 8 });
  }

  const daurFishes = [];
  Promise.all([
    loadGltf(`${biodivBase}shrub_02/shrub_02_1k.gltf`),
    loadGltf(`${biodivBase}fern_02/fern_02_1k.gltf`),
    loadGltf(`${biodivBase}calathea_orbifolia_01/calathea_orbifolia_01_1k.gltf`),
    loadGltf(`${biodivBase}grass_medium_02/grass_medium_02_1k.gltf`),
    loadGltf(`${biodivBase}rock_moss_set_01/rock_moss_set_01_1k.gltf`),
    loadGltf(`${biodivBase}lambis_shell/lambis_shell_1k.gltf`),
    loadGltf(`${faunaBase}BarramundiFish.glb`)
  ]).then(([sh2Raw, fernRaw, calRaw, grassRaw, rockRaw, lambisRaw, fishRaw]) => {
    const shA = fitModel(sh2Raw, 0.96, 'shrub_02_a'); shA.position.set(-0.92, 0.01, -0.05);
    const shC = fitModel(sh2Raw, 0.84, 'shrub_02_c'); shC.position.set(-1.46, 0.01, -0.28);
    const f1 = fitModel(fernRaw, 0.56, 'fern_02_b'); f1.position.set(-0.46, 0.01, 0.28);
    const c1 = fitModel(calRaw, 0.54, 'calathea_orbifolia_01_a'); c1.position.set(-1.38, 0.01, 0.34);
    const g1 = fitModel(grassRaw, 0.44, 'grass_medium_02_e'); g1.position.set(-0.28, 0.01, -0.35);
    const rk = fitModel(rockRaw, 0.48, 'rock_moss_set_01_rock04'); rk.position.set(-0.52, 0.01, -0.22);
    const shSea = fitModel(lambisRaw, 0.32, 'lambis_shell'); shSea.position.set(1.25, -0.67, 0.38);

    const df1 = wrapBarramundi(fishRaw, 0.42); df1.position.set(0.85, -0.38, 0.22);
    const df2 = wrapBarramundi(fishRaw, 0.36); df2.position.set(1.32, -0.46, -0.24);
    daurFishes.push(df1, df2);
    vDaur.modelRoot.add(shA, shC, f1, c1, g1, rk, shSea, df1, df2);
  }).catch((err) => console.error('Daur GLTF error:', err));

  let daurMode = 'karbon';
  function updateDaurUI() {
    const isC = daurMode === 'karbon';
    dMat.color.setHex(isC ? 0xfacc15 : 0x38bdf8);
    dMat.emissive.setHex(isC ? 0xea580c : 0x0284c7);
    cycleTube.material.color.setHex(isC ? 0xf59e0b : 0x38bdf8);
    rootNodGrp.visible = !isC;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rd-judul', isC ? 'Daur Karbon (C) & Oksigen' : 'Daur Nitrogen (N)');
    set('rd-proses', isC
      ? 'Penyerap: Fotosintesis Hutan & Karbonat Laut · Pelepas: Respirasi, Dekomposisi & Emisi Fosil.'
      : 'Fiksasi N₂ Bintil Rhizobium → Nitrifikasi (NO₂⁻→NO₃⁻) → Asimilasi → Denitrifikasi.');
    set('rd-peran', isC
      ? 'Tumbuhan hutan, fitoplankton & biota samudra, serta dekomposer tanah.'
      : 'Rhizobium (bintil akar merah muda), Nitrosomonas, Nitrobacter, dan Pseudomonas.');
  }
  document.querySelectorAll('[data-daur]').forEach((b) => {
    b.addEventListener('click', () => {
      daurMode = b.getAttribute('data-daur');
      document.querySelectorAll('[data-daur]').forEach((x) => x.classList.toggle('primary', x === b));
      updateDaurUI();
    });
  });
  updateDaurUI();

  vDaur.onFrame((t) => {
    daurBalls.forEach((b) => {
      const p = (t * 0.14 + b.ph) % 1;
      b.mesh.position.copy(cycleCurve.getPointAt(p));
    });
    daurFishes.forEach((f, idx) => {
      const sp = t * 0.75 + idx * 2.1;
      const dx = Math.cos(sp);
      f.position.x = 1.02 + Math.sin(sp) * 0.48;
      f.rotation.y = dx >= 0 ? 0 : Math.PI;
    });
  });

  /* =======================================================================
     3. EUTROFIKASI DANAU 3D (BATU TEPIAN BERLUMUT, BARRAMUNDI GLB & ALGA MAT)
     ======================================================================= */
  const vCemar = createViewer({
    stage: 'stage-cemar',
    dissectable: false,
    badge: '🌊 Penampang Danau Eutrofikasi 3D · Tepian Berlumut, Pipa Limpasan & Ikan Barramundi',
    cam: { pos: [0.35, 1.25, 4.95], target: [0, -0.05, 0] }
  });

  // Dasar danau kerikil/sedimen + Pipa Gorong-gorong Beton + Air Transparan
  const lakeFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.82, 0.22, 40),
    new THREE.MeshStandardMaterial({ map: buildStrataTex(), roughness: 0.90 })
  );
  lakeFloor.position.y = -0.88; lakeFloor.receiveShadow = true;

  const pipeRunoff = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.72, 16),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.25, roughness: 0.65 })
  );
  pipeRunoff.rotation.z = Math.PI * 0.42; pipeRunoff.position.set(-1.12, 0.56, 0.14);

  const waterVol = new THREE.Mesh(
    new THREE.CylinderGeometry(1.72, 1.68, 1.28, 40),
    new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.10, transparent: true, opacity: 0.34, depthWrite: false })
  );
  waterVol.position.y = -0.14;

  // Tetesan limpasan pupuk cair dari mulut pipa
  const runoffDrops = [];
  const dropMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, emissive: 0x65a30d, emissiveIntensity: 0.55 });
  for (let i = 0; i < 4; i++) {
    const dr = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), dropMat);
    vCemar.modelRoot.add(dr);
    runoffDrops.push({ mesh: dr, ph: i / 4 });
  }

  // Tumbuhan air Hydrilla berakar di dasar dengan lingkaran daun bertingkat
  const hydMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
  [[-0.85, -0.35], [-0.22, 0.48], [0.65, -0.25], [1.05, 0.35]].forEach(([hx, hz], idx) => {
    const stemPts = [[hx, -0.78, hz], [hx + Math.sin(idx) * 0.10, -0.44, hz], [hx, -0.10, hz + 0.06]];
    vCemar.modelRoot.add(new THREE.Mesh(makeTube(stemPts, 0.018, 10, 6), hydMat));
    for (let h = 0; h < 5; h++) {
      const y = -0.68 + h * 0.14;
      for (let w = 0; w < 4; w++) {
        const a = (w / 4) * Math.PI * 2 + h * 0.6;
        const lf = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.006, 0.024), hydMat);
        lf.position.set(hx + Math.cos(a) * 0.05, y, hz + Math.sin(a) * 0.05);
        lf.rotation.y = -a;
        vCemar.modelRoot.add(lf);
      }
    }
  });

  // Lapisan Algal Bloom organik di permukaan air (tekstur berserat alami)
  const algalMat = new THREE.MeshStandardMaterial({
    map: buildAlgaeMatTex(), transparent: true, opacity: 0.18, roughness: 0.85, depthWrite: false, side: THREE.DoubleSide
  });
  const algalSurface = new THREE.Mesh(new THREE.CircleGeometry(1.70, 40), algalMat);
  algalSurface.rotation.x = -Math.PI / 2;
  algalSurface.position.y = 0.505;

  const sunRayMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.28, depthWrite: false });
  const sunRays = new THREE.Group();
  [-0.45, 0.12, 0.68].forEach((rx) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 1.24, 12), sunRayMat);
    r.position.set(rx, -0.10, 0);
    sunRays.add(r);
  });
  vCemar.modelRoot.add(lakeFloor, pipeRunoff, waterVol, algalSurface, sunRays);

  const fishes = [];
  Promise.all([
    loadGltf(`${biodivBase}rock_moss_set_01/rock_moss_set_01_1k.gltf`),
    loadGltf(`${biodivBase}fern_02/fern_02_1k.gltf`),
    loadGltf(`${biodivBase}shrub_03/shrub_03_1k.gltf`),
    loadGltf(`${biodivBase}grass_medium_02/grass_medium_02_1k.gltf`),
    loadGltf(`${faunaBase}BarramundiFish.glb`)
  ]).then(([rockRaw, fernRaw, sh3Raw, grassRaw, fishRaw]) => {
    // Tepian berbatu & berlumut nyata di sisi kiri tempat pipa limbah bermuara
    const rk1 = fitModel(rockRaw, 0.86, 'rock_moss_set_01_rock04'); rk1.position.set(-1.48, 0.05, 0.02);
    const rk2 = fitModel(rockRaw, 0.64, 'rock_moss_set_01_rock05'); rk2.position.set(-1.35, 0.12, -0.45);
    const fr = fitModel(fernRaw, 0.56, 'fern_02_b'); fr.position.set(-1.38, 0.45, 0.36);
    const sh = fitModel(sh3Raw, 0.62, 'shrub_03_a'); sh.position.set(-1.54, 0.52, -0.25);
    const gr = fitModel(grassRaw, 0.48, 'grass_medium_02_e'); gr.position.set(-1.26, 0.42, -0.28);
    vCemar.modelRoot.add(rk1, rk2, fr, sh, gr);

    for (let i = 0; i < 4; i++) {
      const f = wrapBarramundi(fishRaw, 0.42);
      f.position.set((i - 1.5) * 0.55, -0.22 - (i % 2) * 0.22, (i % 2 - 0.5) * 0.48);
      vCemar.modelRoot.add(f);
      fishes.push(f);
    }
    updateEutroUI();
  }).catch((err) => console.error('Eutrofikasi GLTF error:', err));

  let pupukPct = 15;
  const pPupukSl = document.getElementById('p-pupuk'), pPupukOut = document.getElementById('o-pupuk');
  function updateEutroUI() {
    const u = pupukPct / 100;
    algalMat.opacity = 0.14 + u * 0.86;
    algalSurface.scale.setScalar(0.45 + u * 0.55);
    sunRayMat.opacity = Math.max(0.02, 0.32 * (1 - u));
    waterVol.material.color.setHex(u > 0.6 ? 0x365314 : (u > 0.3 ? 0x0f766e : 0x0284c7));
    const doVal = (9.2 - u * 7.6).toFixed(1);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rp-alga', u > 0.65 ? 'Sangat Pekat (Algal Bloom!)' : (u > 0.3 ? 'Sedang' : 'Rendah (Jernih)'));
    set('rp-do', doVal + ' mg/L');
    set('rp-stat', u > 0.65 ? 'HIPOKSIA BERAT! Ikan mati mengambang' : (u > 0.3 ? 'Cahaya berkurang, ekosistem tertekan' : 'Ekosistem sehat, cahaya & oksigen melimpah'));
    fishes.forEach((f, idx) => {
      const dead = u > 0.65 || (u > 0.4 && idx >= 2);
      f.rotation.x = dead ? Math.PI : 0;
      f.position.y = dead ? 0.36 : (-0.22 - (idx % 2) * 0.22);
    });
  }
  if (pPupukSl) pPupukSl.addEventListener('input', () => { pupukPct = Number(pPupukSl.value); if (pPupukOut) pPupukOut.textContent = pupukPct + '%'; updateEutroUI(); });
  updateEutroUI();

  vCemar.onFrame((t) => {
    const u = pupukPct / 100;
    runoffDrops.forEach((d) => {
      const p = (t * (0.45 + u * 0.75) + d.ph) % 1;
      d.mesh.position.set(-0.78 + p * 0.16, 0.52 - p * 0.16, 0.14);
      d.mesh.visible = u > 0.05;
    });
    fishes.forEach((f, idx) => {
      if (u <= 0.65 && !(u > 0.4 && idx >= 2)) {
        const dx = Math.cos(t * 0.8 + idx * 1.4);
        f.position.x = Math.sin(t * 0.8 + idx * 1.4) * 0.72;
        f.rotation.y = dx >= 0 ? 0 : Math.PI;
      }
    });
  });

  /* =======================================================================
     4. PLANET BUMI NASA BLUE MARBLE 2K, AWAN & EFEK RUMAH KACA 3D
     ======================================================================= */
  const vIklim = createViewer({
    stage: 'stage-iklim',
    dissectable: false,
    badge: '🌍 Planet Bumi NASA 2K, Awan Atmosfer, Es Kutub & Pantulan Inframerah 3D',
    cam: { pos: [0.25, 0.65, 5.25], target: [0, 0, 0] }
  });

  const texLoader = new THREE.TextureLoader();
  let earthMat, cloudMat;
  function loadTex(url, isSRGB, onDone) {
    const tex = new THREE.Texture();
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    const delays = [350, 900];
    const tryLoad = (attempt) => {
      const reqUrl = attempt > 0 ? `${url}?r=${attempt}` : url;
      texLoader.load(
        reqUrl,
        (loaded) => {
          tex.image = loaded.image;
          tex.needsUpdate = true;
          if (earthMat) earthMat.needsUpdate = true;
          if (cloudMat) cloudMat.needsUpdate = true;
          if (onDone) onDone(tex);
        },
        undefined,
        () => {
          if (attempt < delays.length) {
            setTimeout(() => tryLoad(attempt + 1), delays[attempt]);
          }
        }
      );
    };
    tryLoad(0);
    return tex;
  }

  const earthMap = loadTex(`${earthBase}earth_atmos_2048.jpg`, true);
  const earthNorm = loadTex(`${earthBase}earth_normal_2048.jpg`, false);
  const cloudMap = loadTex(`${earthBase}earth_clouds_1024.png`, true);

  earthMat = new THREE.MeshStandardMaterial({
    map: earthMap,
    normalMap: earthNorm,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.72,
    metalness: 0.04
  });
  loadTex(`${earthBase}earth_specular_2048.jpg`, false, (specTex) => {
    const img = specTex.image;
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 512, 256);
    const im = ctx.getImageData(0, 0, 512, 256);
    for (let i = 0; i < im.data.length; i += 4) {
      // Specular putih = laut -> roughness rendah (0.28); hitam = daratan -> roughness tinggi (0.88)
      const inv = Math.round(230 - im.data[i] * 0.62);
      im.data[i] = im.data[i + 1] = im.data[i + 2] = inv;
    }
    ctx.putImageData(im, 0, 0);
    const roughTex = new THREE.CanvasTexture(c);
    roughTex.needsUpdate = true;
    earthMat.roughnessMap = roughTex;
    earthMat.roughness = 0.95;
    earthMat.needsUpdate = true;
  });

  const earthGlobe = new THREE.Mesh(
    new THREE.SphereGeometry(1.24, 64, 48),
    earthMat
  );
  earthGlobe.rotation.y = -2.25; // Arahkan Nusantara & Asia ke depan

  // Tudung Es Kutub Utara & Selatan dinamis menyusut saat suhu naik
  const iceMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.04, transparent: true, opacity: 0.90 });
  const iceCapN = new THREE.Mesh(new THREE.SphereGeometry(1.252, 36, 16, 0, Math.PI * 2, 0, Math.PI * 0.19), iceMat);
  const iceCapS = new THREE.Mesh(new THREE.SphereGeometry(1.252, 36, 16, 0, Math.PI * 2, Math.PI * 0.81, Math.PI * 0.19), iceMat);

  // Lapisan awan satelit NASA 1024px transparan berputar halus
  cloudMat = new THREE.MeshStandardMaterial({ map: cloudMap, transparent: true, opacity: 0.58, depthWrite: false, roughness: 0.9 });
  const cloudHalo = new THREE.Mesh(
    new THREE.SphereGeometry(1.268, 48, 36),
    cloudMat
  );

  // Atmosfer Halo Additive (sejuk biru -> hangat oranye -> merah kritis, tidak pernah cokelat keruh!)
  const ghgMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide
  });
  const ghgShell = new THREE.Mesh(new THREE.SphereGeometry(1.44, 40, 28), ghgMat);

  // Piringan cahaya Matahari lembut di pojok kiri atas
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  sunDisc.position.set(-2.35, 1.38, -0.35);

  const solarRays = [], irRays = [];
  const solMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.95 });
  const irMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.95 });
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), solMat);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), irMat);
    vIklim.modelRoot.add(s, ir);
    solarRays.push({ mesh: s, ph: i / 6 });
    irRays.push({ mesh: ir, ph: i / 6, ang: (i / 6) * Math.PI * 2 });
  }
  vIklim.modelRoot.add(earthGlobe, iceCapN, iceCapS, cloudHalo, ghgShell, sunDisc);

  let co2Ppm = 420;
  const cPpmSl = document.getElementById('c-ppm'), cPpmOut = document.getElementById('o-cppm');
  function updateClimateUI() {
    const u = (co2Ppm - 280) / (560 - 280);
    ghgMat.opacity = 0.06 + u * 0.16;
    ghgMat.color.setHex(u > 0.6 ? 0xef4444 : (u > 0.3 ? 0xf59e0b : 0x38bdf8));
    const iceSc = Math.max(0.76, 1.01 - u * 0.24);
    iceCapN.scale.set(iceSc, 1.0, iceSc);
    iceCapS.scale.set(iceSc, 1.0, iceSc);
    const dt = (0.1 + u * 2.6).toFixed(1), icePct = Math.round(100 - u * 72);
    if (cPpmOut) cPpmOut.textContent = `${co2Ppm} ppm` + (co2Ppm <= 300 ? ' (Pra-Industri)' : (co2Ppm <= 430 ? ' (Saat Ini)' : ' (Kritis!)'));
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rc-temp', `+${dt} °C`);
    set('rc-es', `${icePct}%`);
    set('rc-aksi', u > 0.65 ? 'Krisis Iklim Ekstrem! Es mencair cepat & gelombang panas' : (u > 0.35 ? 'Perlu transisi energi bersih, reboisasi & efisiensi emisi' : 'Keseimbangan energi radiasi stabil'));
  }
  if (cPpmSl) cPpmSl.addEventListener('input', () => { co2Ppm = Number(cPpmSl.value); updateClimateUI(); });
  updateClimateUI();

  vIklim.onFrame((t) => {
    const u = (co2Ppm - 280) / 280;
    earthGlobe.rotation.y = -2.25 + t * 0.10;
    cloudHalo.rotation.y = t * 0.15;
    solarRays.forEach((sr, i) => {
      const p = (t * 0.4 + sr.ph) % 1;
      sr.mesh.position.set(-2.25 + p * 1.15, 1.32 - p * 0.78, (i % 2 - 0.5) * 0.32);
    });
    irRays.forEach((ir) => {
      const p = (t * 0.48 + ir.ph) % 1;
      const bounce = u > 0.25 ? Math.abs(Math.sin(p * Math.PI * (1 + u * 2.2))) : p;
      const r = 1.25 + bounce * (u > 0.45 ? 0.34 : 0.90);
      ir.mesh.position.set(Math.cos(ir.ang) * r, Math.sin(ir.ang) * r * 0.62, Math.sin(ir.ang * 2) * 0.3);
    });
  });
});
