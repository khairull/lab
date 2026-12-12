/* =========================================================================
   LAB IPA 3D — EKOSISTEM & RANTAI MAKANAN (Kelas VII · Biologi)
   1. Diorama Sawah 3D Realistik (Model PBR 3D Padi, Tikus, Ular Sanca & Elang)
   2. Piramida Energi Ekologi 3D (5 Tingkat Trofik Lepas-Pasang · Model PBR Nyata)
   3. Jaring-Jaring Makanan & Aliran Energi 3D (Matahari 2K & Organisme PBR)
   ========================================================================= */
import { IPA3D } from '../ipa3d-engine.js?v=5';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

IPA3D.ready(function ({ THREE, createViewer, makeMaterial }) {
  const ekoBase = '../../assets/models/ekosistem/';
  const sunTexUrl = '../../assets/textures/planets/2k_sun.jpg';

  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  loader.setDRACOLoader(draco);

  const gltfCache = new Map();
  const MAX_CONCURRENT = 2;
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
      loader.load(reqUrl, (g) => resolve(g.scene), undefined, reject);
    });
  }
  function loadGltf(url) {
    if (!gltfCache.has(url)) {
      const delays = [400, 1000, 2000];
      gltfCache.set(url, new Promise((resolve, reject) => {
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
  function withTimeout(promise, ms = 15000) {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error('GLTF load timeout')), ms))
    ]);
  }

  function fitModel(root, targetSize, nodeName = null, cloneMaterials = false) {
    const grp = new THREE.Group();
    const holder = new THREE.Group();
    const src = nodeName ? (root.getObjectByName(nodeName) || root) : root;
    const model = src.clone(true);
    if (nodeName) model.position.set(0, 0, 0);
    model.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (cloneMaterials && obj.material) {
          obj.material = Array.isArray(obj.material)
            ? obj.material.map((m) => (m ? m.clone() : m))
            : obj.material.clone();
        }
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          if (m.transparent || m.alphaTest > 0 || m.alphaMap) {
            m.transparent = false;
            m.alphaTest = 0.35;
            m.depthWrite = true;
            m.side = THREE.DoubleSide;
          }
          m.needsUpdate = true;
        });
      }
    });
    holder.add(model);
    grp.add(holder);
    grp.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(holder);
    const sz = box.getSize(new THREE.Vector3());
    holder.scale.setScalar(targetSize / Math.max(sz.x, sz.y, sz.z, 1e-4));
    grp.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(holder);
    const c2 = b2.getCenter(new THREE.Vector3());
    holder.position.x -= c2.x;
    holder.position.z -= c2.z;
    holder.position.y -= b2.min.y;
    return grp;
  }

  /* =======================================================================
     1. DIORAMA SAWAH 3D REALISTIK (MODEL 3D PBR + TANAH STRATA + GRAFIK)
     ======================================================================= */
  const vSawah = createViewer({
    stage: 'stage-sawah',
    dissectable: false,
    badge: '🌾 Diorama Sawah 3D Realistik · Padi, Tikus, Ular & Elang (Model 3D PBR)',
    cam: { pos: [0.35, 2.35, 5.2], target: [0, 0.2, 0] }
  });

  const soilBlock = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.72, 3.4),
    makeMaterial('soilStrata')
  );
  soilBlock.position.y = -0.45;
  soilBlock.receiveShadow = true;

  const paddyBed = new THREE.Mesh(
    new THREE.BoxGeometry(4.56, 0.08, 3.36),
    makeMaterial('soilStrata', { color: 0x3b4d23 })
  );
  paddyBed.position.y = -0.05;
  paddyBed.receiveShadow = true;

  // Pematang sawah (tanggul tanah berlapis rumput agar tikus & ular berada di daratan kering)
  const bundMat = makeMaterial('cellulose', { color: 0x4b6e29 });
  const bundSpecs = [
    [4.60, 0.14, 0.34, 0.0, 0.01, 1.53],   // Pematang depan
    [4.60, 0.14, 0.34, 0.0, 0.01, -1.53],  // Pematang belakang
    [0.36, 0.14, 3.40, -2.12, 0.01, 0.0],  // Pematang kiri
    [0.36, 0.14, 3.40, 2.12, 0.01, 0.0],   // Pematang kanan
    [4.12, 0.14, 0.38, 0.0, 0.01, 0.0]     // Pematang pemisah petak tengah
  ];
  bundSpecs.forEach(([w, h, d, bx, by, bz]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bundMat);
    b.position.set(bx, by, bz);
    b.castShadow = true;
    b.receiveShadow = true;
    vSawah.modelRoot.add(b);
  });

  const waterPatch = new THREE.Mesh(
    new THREE.BoxGeometry(4.06, 0.036, 2.86),
    new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      clearcoat: 0.65,
      depthWrite: false
    })
  );
  waterPatch.position.set(0, -0.002, 0);
  vSawah.modelRoot.add(soilBlock, paddyBed, waterPatch);

  const padiGroup = new THREE.Group();
  const tikusGroup = new THREE.Group();
  const ularGroup = new THREE.Group();
  const elangGroup = new THREE.Group();
  vSawah.modelRoot.add(padiGroup, tikusGroup, ularGroup, elangGroup);

  const ev = { buru: false, racun: false, kemarau: false };
  let ekPaused = false;
  const pop = { padi: 1.0, tikus: 1.0, ular: 1.0, elang: 1.0 };
  const hist = [];
  for (let i = 0; i < 40; i++) hist.push({ ...pop });

  const cEko = document.getElementById('g-eko');
  const ctxEko = cEko ? cEko.getContext('2d') : null;

  function drawEkoGraph() {
    if (!ctxEko) return;
    const w = cEko.width, h = cEko.height;
    ctxEko.fillStyle = '#07101f';
    ctxEko.fillRect(0, 0, w, h);
    ctxEko.strokeStyle = 'rgba(148,163,184,0.18)';
    ctxEko.beginPath();
    ctxEko.moveTo(42, 14);
    ctxEko.lineTo(42, h - 22);
    ctxEko.lineTo(w - 16, h - 22);
    ctxEko.stroke();
    ctxEko.fillStyle = '#94a3b8';
    ctxEko.font = '11px JetBrains Mono, monospace';
    ctxEko.fillText('100%', 6, (h - 22) - 0.5 * (h - 42));

    const series = [
      { k: 'padi', col: '#4ade80' },
      { k: 'tikus', col: '#facc15' },
      { k: 'ular', col: '#38bdf8' },
      { k: 'elang', col: '#f87171' }
    ];
    series.forEach((sr) => {
      ctxEko.strokeStyle = sr.col;
      ctxEko.lineWidth = 2.4;
      ctxEko.beginPath();
      hist.forEach((pt, idx) => {
        const px = 42 + (idx / Math.max(1, hist.length - 1)) * (w - 64);
        const py = (h - 22) - Math.min(1.9, pt[sr.k]) * 0.5 * (h - 42);
        if (idx === 0) ctxEko.moveTo(px, py);
        else ctxEko.lineTo(px, py);
      });
      ctxEko.stroke();
    });
  }

  const BASE_COUNT = { padi: 16, tikus: 6, ular: 5, elang: 4 };

  function calcCount(popVal, base, maxPool) {
    if (popVal <= 0.01) return 0;
    return Math.min(maxPool, Math.max(0, Math.round(popVal * base)));
  }

  function applyPoolVisibility(grp, showN) {
    grp.children.forEach((c, idx) => {
      c.userData.targetOn = idx < showN;
    });
  }

  function initItemVis(grp, targetN) {
    grp.children.forEach((c, idx) => {
      const on = idx < targetN;
      c.userData.targetOn = on;
      c.userData.visScale = on ? 1 : 0;
      c.visible = on;
      c.scale.setScalar(on ? 1 : 0.001);
    });
  }

  function syncEkoUI() {
    const nPadi = calcCount(pop.padi, BASE_COUNT.padi, padiGroup.children.length || 28);
    const nTikus = calcCount(pop.tikus, BASE_COUNT.tikus, tikusGroup.children.length || 11);
    const nUlar = calcCount(pop.ular, BASE_COUNT.ular, ularGroup.children.length || 8);
    const nElang = calcCount(pop.elang, BASE_COUNT.elang, elangGroup.children.length || 6);

    const set = (id, v, count, unit) => {
      const e = document.getElementById(id);
      if (e) e.textContent = `${Math.round(v * 100)}% (${count} ${unit})`;
    };
    set('rek-padi', pop.padi, nPadi, 'rumpun');
    set('rek-tikus', pop.tikus, nTikus, 'ekor');
    set('rek-ular', pop.ular, nUlar, 'ekor');
    set('rek-elang', pop.elang, nElang, 'ekor');

    applyPoolVisibility(padiGroup, nPadi);
    applyPoolVisibility(tikusGroup, nTikus);
    applyPoolVisibility(ularGroup, nUlar);
    applyPoolVisibility(elangGroup, nElang);

    waterPatch.visible = !ev.kemarau;
    paddyBed.material.color.setHex(ev.kemarau ? 0x6b5a34 : 0x3b4d23);

    const stEl = document.getElementById('ek-status');
    if (stEl) {
      const act = Object.keys(ev).filter((k) => ev[k]);
      if (!act.length) {
        stEl.classList.remove('warn');
        stEl.textContent = 'Ekosistem sawah seimbang: rantai makanan berjalan stabil.';
      } else {
        stEl.classList.add('warn');
        stEl.textContent = 'Gangguan aktif (' + act.join(', ') + '): amati pergeseran populasi di grafik!';
      }
    }
  }

  // Muat seluruh aset 3D PBR nyata secara paralel-independen (pool 28 padi, 11 tikus, 8 ular, 6 elang)
  loadGltf(`${ekoBase}rice_plant.glb`).then((riceRaw) => {
    const spots = [
      // 16 titik seimbang (100%) tersebar merata di petak belakang & depan
      [-1.58, -1.04], [-0.92, -0.98], [-0.26, -1.06], [0.42, -0.96], [1.08, -1.04], [1.62, -0.96],
      [-1.26, -0.52], [-0.46, -0.50], [0.48, -0.52], [1.34, -0.48],
      [-1.48, 0.56], [-0.62, 0.62], [0.22, 0.54], [1.04, 0.62], [1.60, 0.52], [-0.20, 1.06],
      // 12 titik tambahan (untuk kenaikan >100% hingga ~175%)
      [-1.56, 1.04], [-0.94, 1.06], [0.64, 1.04], [1.38, 1.08],
      [-0.64, -1.10], [0.10, -0.78], [0.80, -0.74], [-0.88, -0.74],
      [-1.08, 0.84], [-0.14, 0.82], [0.66, 0.80], [1.22, 0.84]
    ];
    spots.forEach(([px, pz], idx) => {
      const rp = fitModel(riceRaw, 0.72 + (idx % 3) * 0.06);
      rp.position.set(px, -0.01, pz);
      rp.rotation.y = idx * 0.95;
      rp.userData.phase = idx * 0.7;
      padiGroup.add(rp);
    });
    initItemVis(padiGroup, calcCount(pop.padi, BASE_COUNT.padi, padiGroup.children.length));
    syncEkoUI();
  }).catch((err) => console.error('Sawah rice_plant error:', err));

  loadGltf(`${ekoBase}grass_medium_02.glb`).then((grassRaw) => {
    [
      [-1.98, 0.08, 1.38], [-1.10, 0.08, 1.52], [1.25, 0.08, 1.50], [1.98, 0.08, -1.32],
      [-1.98, 0.08, -1.38], [0.75, 0.08, -1.52], [-1.62, 0.08, 0.02], [1.65, 0.08, -0.02]
    ].forEach(([gx, gy, gz], idx) => {
      const node = idx % 2 === 0 ? 'grass_medium_02_e' : 'grass_medium_02_d';
      const g = fitModel(grassRaw, 0.52, node);
      g.position.set(gx, gy, gz);
      g.rotation.y = idx * 1.1;
      vSawah.modelRoot.add(g);
    });
  }).catch((err) => console.error('Sawah grass error:', err));

  // Batu pematang sawah (geometri bertekstur rockCrust tanpa request tambahan)
  const rockMat = makeMaterial('rockCrust');
  [
    [-2.06, 0.14, 1.44, 0.22, 0.13, 0.18, 0.4],
    [2.04, 0.13, -1.42, 0.19, 0.11, 0.16, -0.9]
  ].forEach(([rx, ry, rz, sx, sy, sz, rot]) => {
    const rk = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), rockMat);
    rk.scale.set(sx, sy, sz);
    rk.position.set(rx, ry, rz);
    rk.rotation.set(0.2, rot, 0.1);
    rk.castShadow = true;
    rk.receiveShadow = true;
    vSawah.modelRoot.add(rk);
  });

  loadGltf(`${ekoBase}street_rat.glb`).then((ratRaw) => {
    const ratSpots = [
      // 6 titik dasar seimbang (100%)
      [-1.18, 0.08, 0.02, 0.65],
      [0.25, 0.08, 0.04, -0.85],
      [1.22, 0.08, 1.48, -2.35],
      [-0.65, 0.08, 1.48, 0.90],
      [-0.25, 0.08, -1.48, 0.35],
      [2.10, 0.08, 0.55, -1.45],
      // 5 titik tambahan (saat tikus melonjak ~165% -> 10 ekor!)
      [-2.10, 0.08, -0.62, 1.40],
      [0.45, 0.08, 1.52, 2.15],
      [-1.50, 0.08, -1.52, -0.40],
      [1.42, 0.08, -1.50, 2.75],
      [-2.10, 0.08, 0.68, 0.85]
    ];
    ratSpots.forEach(([rx, ry, rz, ryRot], idx) => {
      const rt = fitModel(ratRaw, 0.46, 'street_rat');
      rt.position.set(rx, ry, rz);
      rt.rotation.y = ryRot;
      rt.userData.baseY = ry;
      rt.userData.phase = idx * 1.3;
      tikusGroup.add(rt);
    });
    initItemVis(tikusGroup, calcCount(pop.tikus, BASE_COUNT.tikus, tikusGroup.children.length));
    syncEkoUI();
  }).catch((err) => console.error('Sawah street_rat error:', err));

  loadGltf(`${ekoBase}reticulated_python.glb`).then((snakeRaw) => {
    const snakeSpots = [
      // 5 titik dasar seimbang (100%)
      [-0.45, 0.08, 0.02, 0.5],
      [1.05, 0.08, -0.02, -1.1],
      [-1.45, 0.08, 1.46, 0.9],
      [0.85, 0.08, -1.48, -2.2],
      [2.10, 0.08, -0.58, 1.7],
      // 3 titik tambahan (jika >100%)
      [-2.10, 0.08, 0.10, -0.4],
      [-0.12, 0.08, 1.52, 2.8],
      [-0.92, 0.08, -1.52, -1.5]
    ];
    snakeSpots.forEach(([sx, sy, sz, rot], idx) => {
      const sn = fitModel(snakeRaw, 0.58);
      sn.position.set(sx, sy, sz);
      sn.rotation.y = rot;
      sn.userData.phase = idx * 1.5;
      ularGroup.add(sn);
    });
    initItemVis(ularGroup, calcCount(pop.ular, BASE_COUNT.ular, ularGroup.children.length));
    syncEkoUI();
  }).catch((err) => console.error('Sawah snake error:', err));

  loadGltf(`${ekoBase}flying_bald_eagle.glb`).then((eagleRaw) => {
    const eagleSpecs = [
      { rx: 1.32, rz: 0.88, y: 1.02 },
      { rx: 1.46, rz: 0.96, y: 1.14 },
      { rx: 1.20, rz: 0.80, y: 1.24 },
      { rx: 1.56, rz: 1.02, y: 1.32 },
      { rx: 1.38, rz: 0.92, y: 1.10 },
      { rx: 1.60, rz: 1.05, y: 1.28 }
    ];
    eagleSpecs.forEach((sp, i) => {
      const eg = fitModel(eagleRaw, 0.88);
      eg.rotation.order = 'YXZ';
      eg.userData.baseY = sp.y;
      eg.userData.rx = sp.rx;
      eg.userData.rz = sp.rz;
      eg.userData.phase = i * (Math.PI / 3);
      elangGroup.add(eg);
    });
    initItemVis(elangGroup, calcCount(pop.elang, BASE_COUNT.elang, elangGroup.children.length));
    syncEkoUI();
  }).catch((err) => console.error('Sawah eagle error:', err));

  document.querySelectorAll('#ek-event button').forEach((b) => b.addEventListener('click', () => {
    const k = b.getAttribute('data-e');
    ev[k] = !ev[k];
    b.setAttribute('aria-pressed', ev[k] ? 'true' : 'false');
    syncEkoUI();
  }));
  document.getElementById('ek-jeda')?.addEventListener('click', (e) => {
    ekPaused = !ekPaused;
    e.currentTarget.textContent = ekPaused ? '▶ Lanjutkan' : '⏸ Jeda';
  });
  document.getElementById('ek-ulang')?.addEventListener('click', () => {
    ev.buru = ev.racun = ev.kemarau = false;
    document.querySelectorAll('#ek-event button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    pop.padi = pop.tikus = pop.ular = pop.elang = 1.0;
    syncEkoUI();
    drawEkoGraph();
  });

  let lastEkT = 0;
  vSawah.onFrame((tNow) => {
    const stepScale = (obj) => {
      const tgt = obj.userData.targetOn ? 1 : 0;
      const cur = obj.userData.visScale !== undefined ? obj.userData.visScale : tgt;
      const next = cur + (tgt - cur) * 0.16;
      obj.userData.visScale = next;
      obj.visible = next > 0.03;
      return next;
    };

    elangGroup.children.forEach((e) => {
      const vs = stepScale(e);
      if (!e.visible) return;
      e.scale.setScalar(vs);
      const ph = e.userData.phase || 0;
      const a = tNow * 0.65 + ph;
      const rx = e.userData.rx || 1.38;
      const rz = e.userData.rz || 0.95;
      e.position.x = Math.sin(a) * rx;
      e.position.z = Math.cos(a) * rz;
      e.position.y = (e.userData.baseY || 1.55) + Math.sin(tNow * 1.6 + ph) * 0.08;
      const dx = rx * Math.cos(a);
      const dz = -rz * Math.sin(a);
      e.rotation.y = Math.atan2(dx, dz);
      e.rotation.z = -0.18;
    });

    padiGroup.children.forEach((rp) => {
      const vs = stepScale(rp);
      if (!rp.visible) return;
      rp.scale.set(vs, vs, vs);
      const ph = rp.userData.phase || 0;
      rp.rotation.z = Math.sin(tNow * 1.4 + ph) * 0.035;
    });

    tikusGroup.children.forEach((rt) => {
      const vs = stepScale(rt);
      if (!rt.visible) return;
      rt.scale.setScalar(vs);
      const ph = rt.userData.phase || 0;
      rt.position.y = (rt.userData.baseY || 0.08) + Math.abs(Math.sin(tNow * 3.1 + ph)) * 0.018;
    });

    ularGroup.children.forEach((sn) => {
      const vs = stepScale(sn);
      if (!sn.visible) return;
      const ph = sn.userData.phase || 0;
      const sc = 1 + Math.sin(tNow * 1.8 + ph) * 0.025;
      sn.scale.set(sc * vs, vs, sc * vs);
    });

    if (ekPaused) return;
    if (tNow - lastEkT > 0.25) {
      lastEkT = tNow;
      const tPadi = ev.kemarau ? 0.35 : (ev.racun ? 1.45 : (ev.buru ? 0.45 : 1.0));
      const tTikus = ev.racun ? 0.25 : (ev.kemarau ? 0.42 : (ev.buru ? 1.65 : 1.0));
      const tUlar = ev.buru ? 0.20 : (ev.racun || ev.kemarau ? 0.45 : 1.0);
      const tElang = (ev.buru || ev.racun || ev.kemarau) ? 0.38 : 1.0;
      pop.padi += (tPadi - pop.padi) * 0.14;
      pop.tikus += (tTikus - pop.tikus) * 0.14;
      pop.ular += (tUlar - pop.ular) * 0.14;
      pop.elang += (tElang - pop.elang) * 0.14;
      hist.push({ ...pop });
      if (hist.length > 60) hist.shift();
      syncEkoUI();
      drawEkoGraph();
    }
  });
  syncEkoUI();
  drawEkoGraph();

  /* =======================================================================
     2. PIRAMIDA ENERGI EKOLOGI 3D (5 TINGKAT TROFIK LEPAS-PASANG · MODEL PBR)
     ======================================================================= */
  const vPir = createViewer({
    stage: 'stage-piramida',
    toolbar: 'tb-piramida',
    challenge: 'chal-piramida',
    partList: 'parts-piramida',
    inspector: 'insp-piramida',
    badge: '🔺 Piramida Energi Ekologi 3D · 5 Tingkat Trofik Model 3D Realistik',
    cam: { pos: [1.55, 1.35, 5.1], target: [0, -0.05, 0] }
  });

  function makeTier(rTop, rBot, h, y, col) {
    const grp = new THREE.Group();
    const geo = new THREE.CylinderGeometry(rTop, rBot, h, 4);
    const shell = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({
        color: col,
        transparent: true,
        opacity: 0.24,
        roughness: 0.14,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    shell.rotation.y = Math.PI / 4;
    shell.position.y = y;
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: col })
    );
    edges.rotation.y = Math.PI / 4;
    edges.position.y = y;
    const shelf = new THREE.Mesh(
      new THREE.CylinderGeometry(rBot * 0.94, rBot * 0.96, 0.04, 4),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.78 })
    );
    shelf.rotation.y = Math.PI / 4;
    shelf.position.y = y - h * 0.5 + 0.02;
    shelf.receiveShadow = true;
    grp.add(shell, edges, shelf);
    return grp;
  }

  const pTier1 = makeTier(1.38, 1.75, 0.56, -0.78, 0x22c55e); // shelf top = -1.02
  const pTier2 = makeTier(0.98, 1.34, 0.52, -0.22, 0xfacc15); // shelf top = -0.44
  const pTier3 = makeTier(0.58, 0.94, 0.48, 0.30, 0xf97316);  // shelf top =  0.10
  const pTier4 = makeTier(0.05, 0.54, 0.52, 0.82, 0xef4444);  // shelf top =  0.60

  const pDek = new THREE.Group();
  const pDekRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.48, 0.045, 10, 36, Math.PI * 1.4),
    new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.45 })
  );
  pDekRing.rotation.x = Math.PI / 2;
  pDekRing.position.y = -1.14;
  pDek.add(pDekRing);

  const slEp = document.getElementById('ep-prod');
  function updatePirCalc() {
    const e0 = slEp ? Number(slEp.value) : 10000;
    const fmt = (n) => Math.round(n).toLocaleString('id-ID') + ' kkal';
    const set = (id, v) => {
      const e = document.getElementById(id);
      if (e) e.textContent = v;
    };
    set('o-epprod', fmt(e0));
    set('rep-p', fmt(e0));
    set('rep-k1', fmt(e0 * 0.1));
    set('rep-k2', fmt(e0 * 0.01));
    set('rep-k3', fmt(e0 * 0.001));
  }
  slEp?.addEventListener('input', updatePirCalc);
  updatePirCalc();

  Promise.allSettled([
    loadGltf(`${ekoBase}rice_plant.glb`),
    loadGltf(`${ekoBase}grass_medium_02.glb`),
    loadGltf(`${ekoBase}street_rat.glb`),
    loadGltf(`${ekoBase}reticulated_python.glb`),
    loadGltf(`${ekoBase}flying_bald_eagle.glb`),
    loadGltf(`${ekoBase}green_grasshopper.glb`),
    loadGltf(`${ekoBase}tree_stump_01.glb`),
    loadGltf(`${ekoBase}brown_bolete_mushroom.glb`)
  ].map((p) => withTimeout(p, 25000))).then((results) => {
    const val = (i) => (results[i].status === 'fulfilled' ? results[i].value : null);
    const [riceRaw, grassRaw, ratRaw, snakeRaw, eagleRaw, hopRaw, stumpRaw, mushRaw] = [
      val(0), val(1), val(2), val(3), val(4), val(5), val(6), val(7)
    ];

    if (riceRaw) {
      [[-0.68, -1.02, 0.34, 0.60], [0.68, -1.02, 0.30, 0.56], [-0.42, -1.02, -0.52, 0.54], [0.44, -1.02, -0.48, 0.56]]
        .forEach(([x, y, z, sz], idx) => {
          const m = fitModel(riceRaw, sz, null, true);
          m.position.set(x, y, z);
          m.rotation.y = idx * 1.1;
          pTier1.add(m);
        });
    }
    if (grassRaw) {
      [
        [-0.12, -1.02, 0.58, 'grass_medium_02_e'],
        [0.85, -1.02, -0.15, 'grass_medium_02_d'],
        [-0.86, -1.02, -0.18, 'grass_medium_02_e'],
        [0.20, -1.02, 0.56, 'grass_medium_02_d']
      ].forEach(([x, y, z, nd], idx) => {
        const g = fitModel(grassRaw, 0.48, nd, true);
        g.position.set(x, y, z);
        g.rotation.y = idx * 0.9;
        pTier1.add(g);
      });
    }

    if (ratRaw) {
      [[-0.36, -0.44, 0.24, 0.65], [0.40, -0.44, -0.18, -0.85]].forEach(([x, y, z, rot]) => {
        const r = fitModel(ratRaw, 0.50, 'street_rat', true);
        r.position.set(x, y, z);
        r.rotation.y = rot;
        pTier2.add(r);
      });
    }
    if (hopRaw) {
      [[0.34, -0.44, 0.28, -0.45], [-0.42, -0.44, -0.24, 0.85]].forEach(([x, y, z, rot]) => {
        const h = fitModel(hopRaw, 0.42, null, true);
        h.position.set(x, y, z);
        h.rotation.y = rot;
        pTier2.add(h);
      });
    }

    if (snakeRaw) {
      const sn = fitModel(snakeRaw, 0.64, null, true);
      sn.position.set(0, 0.10, 0.03);
      sn.rotation.y = 0.45;
      pTier3.add(sn);
    }

    if (eagleRaw) {
      const eg = fitModel(eagleRaw, 0.68, null, true);
      eg.position.set(0, 0.68, 0.04);
      eg.rotation.y = 0.25;
      pTier4.add(eg);
    }

    if (stumpRaw) {
      [[-1.25, -1.15, 0.42, 0.3], [1.25, -1.15, 0.42, -1.1]].forEach(([dx, dy, dz, rot]) => {
        const st = fitModel(stumpRaw, 0.46, 'tree_stump_01', true);
        st.scale.y = 0.55;
        st.position.set(dx, dy, dz);
        st.rotation.y = rot;
        pDek.add(st);
      });
    }
    if (mushRaw) {
      [
        [-1.34, -1.03, 0.46, 0.30],
        [-1.08, -1.15, 0.58, 0.26],
        [1.18, -1.03, 0.44, 0.32],
        [1.42, -1.15, 0.25, 0.28]
      ].forEach(([mx, my, mz, sz], idx) => {
        const ms = fitModel(mushRaw, sz, null, true);
        ms.position.set(mx, my, mz);
        ms.rotation.y = idx * 1.3;
        pDek.add(ms);
      });
    }

    vPir.registerPart({
      id: 'produsen', mesh: pTier1, nameId: 'Produsen (Trofik I · 100%)', nameLatin: 'Autotropha',
      layer: 'Dasar Piramida', color: '#22c55e', explodeVec: [0, -0.45, 0], detachVec: [-1.7, -0.85, 0.3], pinAnchor: [-0.95, -0.78, 0.65],
      structure: 'Tumbuhan hijau (padi, rumput, tumbuhan paku) yang menangkap cahaya Matahari.', func: 'Menyimpan energi kimia terbesar (100%) melalui fotosintesis.', clinical: '-'
    });
    vPir.registerPart({
      id: 'konsumen-1', mesh: pTier2, nameId: 'Konsumen I (Herbivora · 10%)', nameLatin: 'Trofik II',
      layer: 'Pemakan Produsen', color: '#facc15', explodeVec: [-0.55, 0.05, 0], detachVec: [-1.7, 0.45, 0.3], pinAnchor: [0.75, -0.22, 0.55],
      structure: 'Hewan pemakan tumbuhan (tikus sawah, belalang hijau, ulat).', func: 'Menerima ~10% energi dari produsen.', clinical: '-'
    });
    vPir.registerPart({
      id: 'konsumen-2', mesh: pTier3, nameId: 'Konsumen II (Karnivora I · 1%)', nameLatin: 'Trofik III',
      layer: 'Pemakan Konsumen I', color: '#f97316', explodeVec: [0.55, 0.35, 0], detachVec: [1.7, 0.55, 0.3], pinAnchor: [-0.48, 0.30, 0.4],
      structure: 'Predator tingkat menengah (ular sawah/sanca, katak).', func: 'Meneruskan ~1% sisa energi awal.', clinical: '-'
    });
    vPir.registerPart({
      id: 'konsumen-3', mesh: pTier4, nameId: 'Konsumen Puncak (0,1%)', nameLatin: 'Trofik IV',
      layer: 'Puncak Piramida', color: '#ef4444', explodeVec: [0, 0.9, 0], detachVec: [0, 1.55, 0.2], pinAnchor: [0.22, 0.88, 0.25],
      structure: 'Predator puncak (elang, harimau) dengan populasi paling sedikit.', func: 'Menjaga keseimbangan populasi dari puncak rantai makanan.', clinical: '-'
    });
    vPir.registerPart({
      id: 'dekomposer', mesh: pDek, nameId: 'Dekomposer (Jamur & Bakteri)', nameLatin: 'Saprotropha',
      layer: 'Pengurai Semua Trofik', color: '#a855f7', explodeVec: [0, -0.85, 0.5], detachVec: [1.6, -1.15, 0.5], pinAnchor: [1.05, -1.05, 0.85],
      structure: 'Jamur saprofit dan bakteri pengurai sisa makhluk hidup.', func: 'Mengembalikan unsur hara mineral ke tanah untuk produsen.', clinical: '-'
    });
    vPir.finalize();
  });

  /* =======================================================================
     3. JARING-JARING MAKANAN & ALIRAN ENERGI 3D (MODEL PBR & MATAHARI 2K)
     ======================================================================= */
  const vJar = createViewer({
    stage: 'stage-jaring',
    dissectable: false,
    badge: '🕸️ Jaring-Jaring Makanan 3D Realistik · Aliran Energi Matahari ke Dekomposer',
    cam: { pos: [0, 2.15, 5.6], target: [0, 0.15, 0] }
  });

  const sunTex = new THREE.TextureLoader().load(sunTexUrl);
  sunTex.colorSpace = THREE.SRGBColorSpace;
  const sunMat = new THREE.MeshStandardMaterial({
    map: sunTex,
    emissive: 0xf59e0b,
    emissiveMap: sunTex,
    emissiveIntensity: 0.72,
    roughness: 0.45
  });
  const sunNode = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 24), sunMat);
  sunNode.position.set(-2.15, 1.12, 0);

  const sunCoronaMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.BackSide
  });
  const sunCorona = new THREE.Mesh(new THREE.SphereGeometry(0.48, 24, 18), sunCoronaMat);
  sunNode.add(sunCorona);
  vJar.modelRoot.add(sunNode);
  vJar.addFloatingLabel('Matahari (Sumber Energi)', sunNode, -0.50);

  const jarNodes = {
    sun:  { name: 'Matahari', pos: [-2.15, 1.12, 0], col: 0xfacc15, labelY: -0.50 },
    padi: { name: 'Padi (Produsen)', pos: [-1.35, -0.58, 0.58], col: 0x22c55e, labelY: 0.76 },
    rump: { name: 'Rumput (Produsen)', pos: [-1.35, -0.58, -0.62], col: 0x4ade80, labelY: 0.64 },
    tiku: { name: 'Tikus (Konsumen I)', pos: [-0.10, 0.05, 0.72], col: 0xfbbf24, labelY: 0.52 },
    bela: { name: 'Belalang (Konsumen I)', pos: [-0.10, 0.05, -0.72], col: 0xa3e635, labelY: 0.50 },
    ular: { name: 'Ular (Konsumen II)', pos: [1.05, 0.32, 0.52], col: 0xf97316, labelY: 0.54 },
    elan: { name: 'Elang (Konsumen III)', pos: [2.05, 0.98, 0], col: 0xef4444, labelY: 0.62 },
    deko: { name: 'Dekomposer (Jamur)', pos: [0.55, -0.92, -0.15], col: 0xa855f7, labelY: 0.52 }
  };

  function makePedestal(pos, col, label, labelY) {
    const ped = new THREE.Group();
    ped.position.set(pos[0], pos[1], pos[2]);
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.40, 0.05, 28),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.2 })
    );
    disc.receiveShadow = true;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.015, 8, 32),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, roughness: 0.3 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.025;
    ped.add(disc, rim);
    vJar.modelRoot.add(ped);
    vJar.addFloatingLabel(label, ped, labelY);
    return ped;
  }

  const peds = {};
  Object.entries(jarNodes).forEach(([k, n]) => {
    if (k === 'sun') return;
    peds[k] = makePedestal(n.pos, n.col, n.name, n.labelY);
  });

  // Muat model 3D PBR masing-masing simpul ke atas pedestal
  loadGltf(`${ekoBase}rice_plant.glb`).then((raw) => {
    const m = fitModel(raw, 0.68);
    m.position.y = 0.025;
    peds.padi.add(m);
  }).catch((err) => console.error('Jaring rice error:', err));

  loadGltf(`${ekoBase}grass_medium_02.glb`).then((raw) => {
    const m = fitModel(raw, 0.58, 'grass_medium_02_e');
    m.position.y = 0.025;
    peds.rump.add(m);
  }).catch((err) => console.error('Jaring grass error:', err));

  loadGltf(`${ekoBase}street_rat.glb`).then((raw) => {
    const m = fitModel(raw, 0.48, 'street_rat');
    m.position.y = 0.025;
    m.rotation.y = 0.5;
    peds.tiku.add(m);
  }).catch((err) => console.error('Jaring rat error:', err));

  loadGltf(`${ekoBase}green_grasshopper.glb`).then((raw) => {
    const m = fitModel(raw, 0.52);
    m.position.y = 0.025;
    m.rotation.y = -0.35;
    peds.bela.add(m);
  }).catch((err) => console.error('Jaring grasshopper error:', err));

  loadGltf(`${ekoBase}reticulated_python.glb`).then((raw) => {
    const m = fitModel(raw, 0.58);
    m.position.y = 0.025;
    m.rotation.y = 0.45;
    peds.ular.add(m);
  }).catch((err) => console.error('Jaring snake error:', err));

  let jarEagleModel = null;
  loadGltf(`${ekoBase}flying_bald_eagle.glb`).then((raw) => {
    const m = fitModel(raw, 0.78);
    m.position.y = 0.14;
    m.rotation.y = -0.55;
    peds.elan.add(m);
    jarEagleModel = m;
  }).catch((err) => console.error('Jaring eagle error:', err));

  loadGltf(`${ekoBase}brown_bolete_mushroom.glb`).then((raw) => {
    const m1 = fitModel(raw, 0.36);
    m1.position.set(-0.08, 0.025, 0.05);
    const m2 = fitModel(raw, 0.28);
    m2.position.set(0.11, 0.025, -0.06);
    m2.rotation.y = 1.2;
    peds.deko.add(m1, m2);
  }).catch((err) => console.error('Jaring mushroom error:', err));

  const feedingLinks = [
    ['sun', 'padi'], ['sun', 'rump'],
    ['padi', 'tiku'], ['padi', 'bela'], ['rump', 'bela'],
    ['tiku', 'ular'], ['bela', 'ular'],
    ['tiku', 'elan'], ['ular', 'elan']
  ];
  const recycleLinks = [
    ['padi', 'deko'], ['tiku', 'deko'], ['ular', 'deko'], ['elan', 'deko'], ['deko', 'padi']
  ];

  const ePackets = [];
  function addLinkCurve(fromKey, toKey, col, packetCol, archY, idx) {
    const pA = new THREE.Vector3(...jarNodes[fromKey].pos);
    const pB = new THREE.Vector3(...jarNodes[toKey].pos);
    const mid = pA.clone().add(pB).multiplyScalar(0.5);
    mid.y += archY;
    const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.018, 6, false),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.42 })
    );
    vJar.modelRoot.add(tube);

    const pkt = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 8, 8),
      new THREE.MeshStandardMaterial({ color: packetCol, emissive: packetCol, emissiveIntensity: 0.85 })
    );
    vJar.modelRoot.add(pkt);
    ePackets.push({ mesh: pkt, curve, ph: (idx % 5) / 5 });
  }

  feedingLinks.forEach(([a, b], i) => addLinkCurve(a, b, 0x38bdf8, 0xfef08a, 0.22, i));
  recycleLinks.forEach(([a, b], i) => addLinkCurve(a, b, 0xa855f7, 0xd8b4fe, -0.18, i));

  let sunBright = true;
  document.querySelectorAll('#jr-sun button').forEach((b) => b.addEventListener('click', () => {
    sunBright = b.getAttribute('data-s') === 'terang';
    document.querySelectorAll('#jr-sun button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    sunMat.color.setHex(sunBright ? 0xffffff : 0x64748b);
    sunMat.emissiveIntensity = sunBright ? 0.72 : 0.14;
    sunCoronaMat.opacity = sunBright ? 0.28 : 0.05;
    const st = document.getElementById('jr-status');
    if (st) {
      st.textContent = sunBright
        ? 'Cahaya optimal: energi Matahari mengalir deras melalui fotosintesis ke seluruh jaring makanan.'
        : 'Cahaya redup berkepanjangan: fotosintesis melambat sehingga aliran energi ke seluruh konsumen berkurang!';
    }
  }));

  vJar.onFrame((tNow) => {
    sunNode.rotation.y = tNow * 0.18;
    if (jarEagleModel) {
      jarEagleModel.position.y = 0.14 + Math.sin(tNow * 2.2) * 0.045;
    }
    const spd = sunBright ? 0.45 : 0.14;
    ePackets.forEach((ep) => {
      const p = (tNow * spd + ep.ph) % 1;
      ep.mesh.position.copy(ep.curve.getPoint(p));
    });
  });
});
