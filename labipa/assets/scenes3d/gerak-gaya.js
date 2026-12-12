/* =========================================================================
   LAB IPA 3D — GERAK & GAYA (Kelas VII · Fisika)
   1. Lintasan Gesek 3D (Es, Kayu, Karpet PBR + Panah Vektor Gaya + Grafik v-t)
   2. Bidang Miring 3D (Atlas Lepas-Pasang 5 Vektor Gaya + Sudut Dinamis)
   3. Demonstrasi Hukum Newton I, II, III 3D
   ========================================================================= */
import { IPA3D } from '../ipa3d-engine.js?v=5';

IPA3D.ready(function ({ THREE, createViewer, makeMaterial, makeForceArrow, loadLabGLB }) {
  const G = 9.8;
  const MOD = '../../assets/models/lab/';

  /* =======================================================================
     1. LINTASAN GESEK 3D + GRAFIK v-t
     ======================================================================= */
  const vDor = createViewer({
    stage: 'stage-dorong',
    dissectable: false,
    badge: '🧱 Lintasan Dinamika 3D · Es, Kayu, Karpet PBR + Vektor Gaya',
    cam: { pos: [0.2, 3.4, 10.4], target: [0.1, 0.45, 0] }
  });

  // Meja lab & rel lintasan panjang (x: -5.5 .. +5.5)
  const baseBench = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.35, 3.6), makeMaterial('castIron'));
  baseBench.position.set(0, -0.35, 0);
  baseBench.receiveShadow = true;

  const trackMats = {
    iceFrozen: makeMaterial('iceFrozen', { repeat: [4, 1] }),
    woodOak: makeMaterial('woodOak', { repeat: [4, 1] }),
    carpetWoven: makeMaterial('carpetWoven', { repeat: [4, 1] })
  };
  const trackMesh = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.22, 2.3), trackMats.woodOak);
  trackMesh.position.set(0, -0.07, 0);
  trackMesh.receiveShadow = true;

  // Penanda jarak setiap 1 m di tepi rel
  const tickGrp = new THREE.Group();
  const tickMat = makeMaterial('brushedBrass');
  for (let i = -4; i <= 4; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.18), tickMat);
    post.position.set(i * 1.15, 0.05, 1.05);
    tickGrp.add(post);
  }
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 2.2), makeMaterial('bakelite'));
  bumper.position.set(5.75, 0.38, 0);

  // Peti kayu nyata 3D + pemberat kuningan kalibrasi
  const blockGrp = new THREE.Group();
  const blockFallback = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.78, 0.95), makeMaterial('woodBench'));
  blockFallback.position.y = 0.43;
  blockFallback.castShadow = true;
  const weightCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.18, 20), makeMaterial('brushedBrass'));
  weightCap.position.y = 0.90;
  weightCap.castShadow = true;
  blockGrp.add(blockFallback, weightCap);

  loadLabGLB(MOD + 'wooden_crate.glb', { size: 1.15, anchorBottom: true }).then((crate) => {
    crate.position.y = 0.04;
    const h = new THREE.Box3().setFromObject(crate).getSize(new THREE.Vector3()).y;
    weightCap.position.y = 0.04 + h + 0.09;
    blockGrp.remove(blockFallback);
    blockGrp.add(crate);
  });

  // Panah vektor gaya 3D
  const arrDorong = makeForceArrow(0x38bdf8, 0.055);
  arrDorong.position.set(-0.62, 0.44, 0);
  const arrGesek = makeForceArrow(0xef4444, 0.05);
  arrGesek.rotation.z = Math.PI / 2; // mengarah ke -X
  arrGesek.position.set(0.62, 0.14, 0.55);
  blockGrp.add(arrDorong, arrGesek);

  vDor.modelRoot.add(baseBench, trackMesh, tickGrp, bumper, blockGrp);

  const st = {
    F: 30, m: 5, mu: 0.30,
    pushing: false, running: false,
    t: 0, s: 0, v: 0, a: 0, f: 0, R: 0,
    hist: [{ t: 0, v: 0 }]
  };

  const elF = document.getElementById('gg-f');
  const elM = document.getElementById('gg-m');
  const outF = document.getElementById('o-ggf');
  const outM = document.getElementById('o-ggm');
  const elStatus = document.getElementById('gg-status');
  const gCanvas = document.getElementById('g-vt');
  const gCtx = gCanvas ? gCanvas.getContext('2d') : null;

  function updateMassScale() {
    const sc = 0.82 + (st.m / 10) * 0.45;
    weightCap.scale.set(sc, 0.6 + (st.m / 10) * 1.1, sc);
  }

  function drawVTGraph() {
    if (!gCtx) return;
    const w = gCanvas.width, h = gCanvas.height;
    gCtx.fillStyle = '#07101f';
    gCtx.fillRect(0, 0, w, h);

    // Grid
    gCtx.strokeStyle = 'rgba(148,163,184,0.16)';
    gCtx.lineWidth = 1;
    for (let x = 50; x < w; x += 60) {
      gCtx.beginPath(); gCtx.moveTo(x, 16); gCtx.lineTo(x, h - 28); gCtx.stroke();
    }
    for (let y = 24; y < h - 28; y += 34) {
      gCtx.beginPath(); gCtx.moveTo(46, y); gCtx.lineTo(w - 16, y); gCtx.stroke();
    }

    // Axes
    gCtx.strokeStyle = '#64748b';
    gCtx.lineWidth = 1.5;
    gCtx.beginPath();
    gCtx.moveTo(46, 14); gCtx.lineTo(46, h - 28); gCtx.lineTo(w - 14, h - 28);
    gCtx.stroke();

    gCtx.fillStyle = '#94a3b8';
    gCtx.font = '12px JetBrains Mono, monospace';
    gCtx.fillText('v (m/s)', 8, 22);
    gCtx.fillText('t (s)', w - 52, h - 8);

    const maxT = Math.max(5, st.t + 0.5);
    let maxV = 4;
    for (const p of st.hist) if (p.v > maxV) maxV = p.v * 1.15;

    gCtx.strokeStyle = '#2dd4bf';
    gCtx.lineWidth = 3;
    gCtx.beginPath();
    st.hist.forEach((p, idx) => {
      const px = 46 + (p.t / maxT) * (w - 66);
      const py = (h - 28) - (p.v / maxV) * (h - 48);
      if (idx === 0) gCtx.moveTo(px, py); else gCtx.lineTo(px, py);
    });
    gCtx.stroke();
  }

  function refreshDorongReadouts() {
    const set = (id, txt) => { const e = document.getElementById(id); if (e) e.textContent = txt; };
    set('r-t', st.t.toFixed(1).replace('.', ',') + ' s');
    set('r-s', st.s.toFixed(1).replace('.', ',') + ' m');
    set('r-v', st.v.toFixed(1).replace('.', ',') + ' m/s');
    set('r-a', st.a.toFixed(1).replace('.', ',') + ' m/s²');
    set('r-f', Math.round(st.f) + ' N');
    set('r-r', Math.round(st.R) + ' N');

    const activeF = st.pushing ? st.F : 0;
    const lenDor = Math.min(1.55, activeF / 34);
    arrDorong.setLength(lenDor);
    arrDorong.position.x = -0.62 - lenDor - 0.12;
    const lenGes = Math.min(1.4, Math.abs(st.f) / 34);
    arrGesek.setLength(lenGes);
    arrGesek.position.x = 0.62 + lenGes + 0.12;
  }

  function resetDorong() {
    st.pushing = false;
    st.running = false;
    st.t = 0; st.s = 0; st.v = 0; st.a = 0; st.f = 0; st.R = 0;
    st.hist = [{ t: 0, v: 0 }];
    blockGrp.position.x = -3.6;
    if (elStatus) {
      elStatus.classList.remove('warn');
      elStatus.textContent = 'Balok diam. Tekan Dorong untuk mulai.';
    }
    refreshDorongReadouts();
    drawVTGraph();
  }

  if (elF) elF.addEventListener('input', () => {
    st.F = Number(elF.value);
    if (outF) outF.textContent = st.F + ' N';
    refreshDorongReadouts();
  });
  if (elM) elM.addEventListener('input', () => {
    st.m = Number(elM.value);
    if (outM) outM.textContent = st.m + ' kg';
    updateMassScale();
    refreshDorongReadouts();
  });
  document.querySelectorAll('#gg-surf button').forEach((b) => {
    b.addEventListener('click', () => {
      st.mu = Number(b.getAttribute('data-mu'));
      const texKey = b.getAttribute('data-tex');
      trackMesh.material = trackMats[texKey];
      document.querySelectorAll('#gg-surf button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      resetDorong();
    });
  });

  document.getElementById('btn-dorong')?.addEventListener('click', () => {
    st.pushing = true;
    st.running = true;
    const fMax = st.mu * st.m * G;
    if (st.v === 0 && st.F <= fMax) {
      st.f = st.F;
      st.R = 0;
      st.a = 0;
      if (elStatus) {
        elStatus.classList.add('warn');
        elStatus.textContent = `Balok belum bergerak! F (${st.F} N) ≤ gaya gesek maks (${fMax.toFixed(1)} N).`;
      }
      refreshDorongReadouts();
    } else if (elStatus) {
      elStatus.classList.remove('warn');
      elStatus.textContent = 'Gaya dorong aktif — balok meluncur!';
    }
  });
  document.getElementById('btn-lepas')?.addEventListener('click', () => {
    st.pushing = false;
    if (elStatus && st.v > 0.01) {
      elStatus.classList.remove('warn');
      elStatus.textContent = 'Gaya dorong dilepas — balok melambat akibat gaya gesek.';
    }
  });
  document.getElementById('btn-ulang-gg')?.addEventListener('click', resetDorong);

  let lastFrameT = null;
  vDor.onFrame((tNow) => {
    if (lastFrameT === null) lastFrameT = tNow;
    const dt = Math.min(0.04, Math.max(0.001, tNow - lastFrameT));
    lastFrameT = tNow;

    if (st.running) {
      const fMax = st.mu * st.m * G;
      const Fapp = st.pushing ? st.F : 0;

      if (st.v <= 0.001 && Fapp <= fMax) {
        st.v = 0; st.a = 0; st.f = Fapp; st.R = 0;
      } else {
        st.f = fMax;
        st.R = Fapp - st.f;
        st.a = st.R / st.m;
        st.v = Math.max(0, st.v + st.a * dt);
        st.s += st.v * dt;
        st.t += dt;
        if (st.hist.length < 300) st.hist.push({ t: st.t, v: st.v });

        const worldX = -3.6 + st.s * 0.45;
        blockGrp.position.x = Math.min(4.95, worldX);

        if (st.v <= 0.001 && !st.pushing) {
          st.v = 0; st.a = 0; st.f = 0; st.R = 0;
          st.running = false;
          if (elStatus) elStatus.textContent = `Balok berhenti setelah menempuh ${st.s.toFixed(1)} m.`;
        } else if (worldX >= 4.95) {
          st.v = 0; st.a = 0; st.running = false; st.pushing = false;
          if (elStatus) elStatus.textContent = `Balok mencapai ujung lintasan (${st.s.toFixed(1)} m).`;
        }
        drawVTGraph();
      }
      refreshDorongReadouts();
    }
  });
  updateMassScale();
  resetDorong();

  /* =======================================================================
     2. BIDANG MIRING 3D (DISSECTION ATLAS VEKTOR GAYA)
     ======================================================================= */
  const vMir = createViewer({
    stage: 'stage-miring',
    toolbar: 'tb-miring',
    challenge: 'chal-miring',
    partList: 'parts-miring',
    inspector: 'insp-miring',
    badge: '📐 Bedah Vektor Bidang Miring 3D · Klik tiap komponen gaya',
    cam: { pos: [0.25, 1.95, 6.4], target: [-0.15, 0.42, 0] }
  });

  // Lantai penopang gelap terpisah di modelRoot (tidak menghalangi bidang miring atau peti!)
  const baseFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 2.2), makeMaterial('castIron'));
  baseFloor.position.set(-0.2, -0.66, 0);
  vMir.modelRoot.add(baseFloor);

  // Pivot berengsel di ujung KANAN-BAWAH (x=+2.0, y=-0.58) sehingga sisi kiri terangkat KE ATAS
  const rampGrp = new THREE.Group();
  const rampPivot = new THREE.Group();
  rampPivot.position.set(2.0, -0.58, 0);
  const rampBoard = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 1.7), makeMaterial('woodOak'));
  rampBoard.position.set(-2.2, 0.08, 0); // permukaan atas papan di lokal y = +0.16
  rampPivot.add(rampBoard);

  // Pilar penyangga vertikal di bawah ujung kiri papan
  const rampSupport = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.0, 1.3), makeMaterial('steelPolished'));
  rampSupport.position.set(-1.75, -0.1, 0);
  rampGrp.add(rampPivot, rampSupport);

  const mirBlock = new THREE.Group();
  mirBlock.position.set(-2.2, 0.16, 0); // tepat DI ATAS permukaan papan
  const mirFallback = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.56, 0.78), makeMaterial('brushedBrass'));
  mirFallback.position.y = 0.28;
  mirBlock.add(mirFallback);
  rampPivot.add(mirBlock);
  vMir.modelRoot.add(rampGrp);

  // 5 Komponen lepas-pasang untuk Atlas Bidang Miring
  const vecW = makeForceArrow(0xf59e0b, 0.048); vecW.rotation.z = Math.PI; // -Y
  const vecWx = makeForceArrow(0x38bdf8, 0.045); // +X sepanjang lereng ke kanan-bawah
  const vecN = makeForceArrow(0x10b981, 0.046); vecN.rotation.z = 0; // tegak lurus keluar dari papan
  const vecF = makeForceArrow(0xef4444, 0.044); vecF.rotation.z = Math.PI / 2; // menanjak ke kiri-atas

  function registerMiringParts() {
    vMir.registerPart({
      id: 'bidang', mesh: rampGrp, nameId: 'Papan Bidang Miring & Balok', nameLatin: 'Planum inclinatum',
      layer: 'Pesawat Sederhana', color: '#a46b39', explodeVec: [0, -0.55, 0], detachVec: [-1.6, -0.7, 0],
      pinAnchor: [-1.25, 0.45, 0.75],
      structure: 'Lintasan kayu bersudut θ terhadap bidang datar yang mengurangi gaya angkat dibanding mengangkat tegak lurus.',
      func: 'Keuntungan mekanis ideal KM = panjang papan / tinggi papan = 1 / sin θ.',
      clinical: 'Tangga, jalan berkelok di pegunungan, dan ram kursi roda memakai prinsip bidang miring.'
    });
    vMir.registerPart({
      id: 'gaya-berat', mesh: vecW, nameId: 'Gaya Berat (W = m·g)', nameLatin: 'Pondus',
      layer: 'Vektor Gravitasi', color: '#f59e0b', explodeVec: [0, -0.6, 0.5], detachVec: [0, -1.3, 0.8],
      structure: 'Gaya tarik gravitasi Bumi pada balok yang selalu mengarah tegak lurus ke pusat Bumi (vertikal ke bawah).',
      func: 'Menjadi sumber gaya penggerak balok menuruni bidang miring sebesar W sin θ.',
      clinical: '-'
    });
    vMir.registerPart({
      id: 'w-sejajar', mesh: vecWx, nameId: 'Komponen Sejajar (W sin θ)', nameLatin: 'F_paralel',
      layer: 'Gaya Penggerak', color: '#38bdf8', explodeVec: [0.6, 0.1, 0.5], detachVec: [1.5, 0.4, 0.8],
      structure: 'Proyeksi gaya berat sepanjang permukaan bidang miring ke arah bawah lereng.',
      func: 'Makin besar sudut θ, makin besar nilai sin θ sehingga dorongan turun makin kuat.',
      clinical: '-'
    });
    vMir.registerPart({
      id: 'gaya-normal', mesh: vecN, nameId: 'Gaya Normal (N = W cos θ)', nameLatin: 'Vis normalis',
      layer: 'Gaya Penahan Bidang', color: '#10b981', explodeVec: [0.3, 0.8, 0.3], detachVec: [0.5, 1.5, 0.5],
      structure: 'Gaya kontak yang tegak lurus terhadap permukaan papan untuk menahan balok agar tidak menembus bidang.',
      func: 'Menentukan besar gaya gesek maksimum f_maks = μ · N.',
      clinical: '-'
    });
    vMir.registerPart({
      id: 'gaya-gesek', mesh: vecF, nameId: 'Gaya Gesek (f = μ·N)', nameLatin: 'Frictio',
      layer: 'Gaya Penghambat', color: '#ef4444', explodeVec: [-0.7, 0.3, 0.4], detachVec: [-1.6, 0.8, 0.6],
      structure: 'Gaya hambat antara alas balok dan permukaan kayu yang mengarah ke atas lereng.',
      func: 'Menahan balok agar tidak meluncur jika W sin θ ≤ μ · N.',
      clinical: '-'
    });
  }

  const bmSl = document.getElementById('bm-deg');
  const bmOut = document.getElementById('o-bmdeg');
  function updateMiring() {
    const deg = bmSl ? Number(bmSl.value) : 25;
    if (bmOut) bmOut.textContent = deg + '°';
    const rad = (deg * Math.PI) / 180;
    rampPivot.rotation.z = -rad; // Mengangkat sisi kiri ke atas!

    // Sesuaikan tinggi pilar penyangga tepat di bawah papan pada x = -1.75 (dx = 3.75 dari pivot)
    const hSup = Math.max(0.14, 3.75 * Math.sin(rad));
    rampSupport.scale.y = hSup;
    rampSupport.position.set(2.0 - 3.75 * Math.cos(rad), -0.58 + hSup * 0.5, 0);

    // Pusat visual peti kayu di atas bidang miring
    rampPivot.updateMatrixWorld(true);
    const blkPos = new THREE.Vector3(-2.2, 0.16 + 0.38, 0);
    rampPivot.localToWorld(blkPos);
    vMir.modelRoot.worldToLocal(blkPos);

    const W = 5 * G; // 49 N
    const wx = W * Math.sin(rad);
    const nVal = W * Math.cos(rad);
    const fMax = 0.30 * nVal;

    const pW = vMir.parts.find((p) => p.id === 'gaya-berat');
    const pWx = vMir.parts.find((p) => p.id === 'w-sejajar');
    const pN = vMir.parts.find((p) => p.id === 'gaya-normal');
    const pF = vMir.parts.find((p) => p.id === 'gaya-gesek');

    if (pW && !pW.detached) { pW.homePos.copy(blkPos); vecW.position.copy(blkPos); vecW.setLength(1.45); pW.pinAnchor.set(blkPos.x - 0.15, blkPos.y - 1.15, blkPos.z + 0.2); }
    if (pWx && !pWx.detached) {
      pWx.homePos.copy(blkPos); vecWx.position.copy(blkPos); vecWx.rotation.z = -Math.PI / 2 - rad;
      vecWx.setLength(Math.max(0.32, (wx / W) * 1.45));
      pWx.pinAnchor.set(blkPos.x + Math.cos(rad) * 0.92, blkPos.y - Math.sin(rad) * 0.92, blkPos.z + 0.15);
    }
    if (pN && !pN.detached) {
      pN.homePos.copy(blkPos); vecN.position.copy(blkPos); vecN.rotation.z = -rad;
      vecN.setLength((nVal / W) * 1.45);
      pN.pinAnchor.set(blkPos.x + Math.sin(rad) * 1.05, blkPos.y + Math.cos(rad) * 1.05, blkPos.z);
    }
    if (pF && !pF.detached) {
      pF.homePos.copy(blkPos); vecF.position.copy(blkPos); vecF.rotation.z = Math.PI / 2 - rad;
      vecF.setLength(Math.max(0.32, (Math.min(wx, fMax) / W) * 1.45));
      pF.pinAnchor.set(blkPos.x - Math.cos(rad) * 0.95, blkPos.y + Math.sin(rad) * 0.95, blkPos.z + 0.15);
    }

    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('rb-wx', wx.toFixed(1).replace('.', ',') + ' N');
    set('rb-n', nVal.toFixed(1).replace('.', ',') + ' N');
    set('rb-stat', wx > fMax ? `Meluncur! (W sin θ > f_maks ${fMax.toFixed(1)} N)` : `Diam tertahan gesekan (f_maks ${fMax.toFixed(1)} N)`);
  }
  if (bmSl) bmSl.addEventListener('input', updateMiring);
  loadLabGLB(MOD + 'wooden_crate.glb', { size: 0.86, anchorBottom: true }).then((crate) => {
    crate.position.y = 0;
    mirBlock.remove(mirFallback);
    mirBlock.add(crate);
    registerMiringParts();
    updateMiring();
    vMir.finalize();
  }).catch(() => {
    registerMiringParts();
    updateMiring();
    vMir.finalize();
  });

  /* =======================================================================
     3. HUKUM NEWTON I, II, III 3D
     ======================================================================= */
  const vNw = createViewer({
    stage: 'stage-newton',
    dissectable: false,
    badge: '⚡ Lab Hukum Newton I–III 3D · Klik tombol Jalankan Aksi',
    cam: { pos: [0.4, 2.5, 6.2], target: [0, 0.3, 0] }
  });

  const nwTable = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.25, 2.8), makeMaterial('woodBench'));
  nwTable.position.y = -0.35;
  nwTable.receiveShadow = true;
  vNw.modelRoot.add(nwTable);

  // Grup Hukum I: Gelas Kaca Nyata 3D, Kartu, Koin Emas
  const grp1 = new THREE.Group();
  let cardHomeY = 0.75, coinHomeY = 0.80;
  const cupFallback = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.36, 0.95, 24, 1, true),
    makeMaterial('glassLab', { transparent: true, opacity: 0.38 })
  );
  cupFallback.position.y = 0.25;
  const card = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.03, 0.95), makeMaterial('porcelain'));
  card.position.y = cardHomeY;
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 20), makeMaterial('brushedBrass'));
  coin.position.y = coinHomeY;
  grp1.add(cupFallback, card, coin);
  loadLabGLB(MOD + 'clear_glass.glb', { size: 0.95, anchorBottom: true, glassOverride: true }).then((glass) => {
    glass.position.y = -0.22;
    const gh = new THREE.Box3().setFromObject(glass).getSize(new THREE.Vector3()).y;
    cardHomeY = -0.22 + gh + 0.02;
    coinHomeY = cardHomeY + 0.05;
    if (!nwAnim) { card.position.y = cardHomeY; coin.position.y = coinHomeY; }
    grp1.remove(cupFallback);
    grp1.add(glass);
  });

  // Grup Hukum II: Kereta mainan kayu nyata (1 kg ringan vs 3 kg bermuatan)
  const grp2 = new THREE.Group();
  const cartA = new THREE.Group();
  const cartAFallback = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.4, 0.65), makeMaterial('brushedAluminum'));
  cartA.add(cartAFallback);
  cartA.position.set(-2.4, -0.22, -0.55);

  const cartB = new THREE.Group();
  const cartBFallback = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 0.8), makeMaterial('castIron'));
  cartB.add(cartBFallback);
  const heavyLoad = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.42), makeMaterial('castIron'));
  heavyLoad.position.y = 0.56;
  cartB.add(heavyLoad);
  cartB.position.set(-2.4, -0.22, 0.55);

  loadLabGLB(MOD + 'wooden_toy_car.glb', { size: 0.92, anchorBottom: true }).then((car1) => {
    const b = new THREE.Box3().setFromObject(car1).getSize(new THREE.Vector3());
    if (b.z > b.x) car1.rotation.y = Math.PI / 2;
    cartA.remove(cartAFallback);
    cartA.add(car1);
  });
  loadLabGLB(MOD + 'wooden_toy_car.glb', { size: 1.25, anchorBottom: true, tint: 0xb08b6a }).then((car2) => {
    const b = new THREE.Box3().setFromObject(car2).getSize(new THREE.Vector3());
    if (b.z > b.x) car2.rotation.y = Math.PI / 2;
    const hb = new THREE.Box3().setFromObject(car2).getSize(new THREE.Vector3()).y;
    heavyLoad.position.y = hb + 0.04;
    cartB.remove(cartBFallback);
    cartB.add(car2);
  });
  grp2.add(cartA, cartB);
  grp2.visible = false;

  // Grup Hukum III: Dua kereta dengan pegas koil nyata & panah aksi-reaksi di tengah
  const grp3 = new THREE.Group();
  const c3L = new THREE.Group();
  const c3LFallback = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.7), makeMaterial('brushedCopper'));
  c3L.add(c3LFallback);
  c3L.position.set(-0.56, -0.22, 0);

  const c3R = new THREE.Group();
  const c3RFallback = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.7), makeMaterial('brushedAluminum'));
  c3R.add(c3RFallback);
  c3R.position.set(0.56, -0.22, 0);

  const springCoil = new THREE.Group();
  const springFallback = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.3, 12), makeMaterial('brushedBrass'));
  springFallback.rotation.z = Math.PI / 2;
  springCoil.add(springFallback);
  springCoil.position.set(0, -0.02, 0);

  const arrAksi = makeForceArrow(0xef4444, 0.045);
  arrAksi.rotation.z = Math.PI / 2; // mengarah ke kiri (-X)
  arrAksi.setLength(0.68);
  arrAksi.position.set(-0.25, 0.35, 0);
  arrAksi.visible = false;
  const arrReaksi = makeForceArrow(0x38bdf8, 0.045);
  arrReaksi.rotation.z = -Math.PI / 2; // mengarah ke kanan (+X)
  arrReaksi.setLength(0.68);
  arrReaksi.position.set(0.25, 0.35, 0);
  arrReaksi.visible = false;

  loadLabGLB(MOD + 'wooden_toy_car.glb', { size: 0.95, anchorBottom: true, tint: 0xd98050 }).then((carL) => {
    const b = new THREE.Box3().setFromObject(carL).getSize(new THREE.Vector3());
    if (b.z > b.x) carL.rotation.y = -Math.PI / 2;
    else carL.rotation.y = Math.PI;
    c3L.remove(c3LFallback);
    c3L.add(carL);
  });
  loadLabGLB(MOD + 'wooden_toy_car.glb', { size: 0.95, anchorBottom: true }).then((carR) => {
    const b = new THREE.Box3().setFromObject(carR).getSize(new THREE.Vector3());
    if (b.z > b.x) carR.rotation.y = Math.PI / 2;
    c3R.remove(c3RFallback);
    c3R.add(carR);
  });
  loadLabGLB(MOD + 'coil_spring.glb', { size: 0.42, center: true }).then((spr) => {
    const b = new THREE.Box3().setFromObject(spr).getSize(new THREE.Vector3());
    if (b.y >= b.x && b.y >= b.z) spr.rotation.z = Math.PI / 2;
    else if (b.z > b.x) spr.rotation.y = Math.PI / 2;
    springCoil.remove(springFallback);
    springCoil.add(spr);
  });

  grp3.add(c3L, c3R, springCoil, arrAksi, arrReaksi);
  grp3.visible = false;

  vNw.modelRoot.add(grp1, grp2, grp3);

  let nwLaw = 1, nwAnim = false, nwT = 0;
  const nwStatus = document.getElementById('nw-status');
  const nwFormula = document.getElementById('nw-formula');

  function resetNewton() {
    nwAnim = false; nwT = 0;
    card.position.set(0, cardHomeY, 0);
    coin.position.set(0, coinHomeY, 0);
    cartA.position.x = -2.4;
    cartB.position.x = -2.4;
    c3L.position.x = -0.56;
    c3R.position.x = 0.56;
    springCoil.scale.set(1, 1, 1);
    arrAksi.visible = arrReaksi.visible = false;
  }

  function selectNewton(n) {
    nwLaw = n;
    grp1.visible = n === 1;
    grp2.visible = n === 2;
    grp3.visible = n === 3;
    resetNewton();
    document.querySelectorAll('#nw-mode button').forEach((b) => b.setAttribute('aria-pressed', Number(b.getAttribute('data-nw')) === n ? 'true' : 'false'));
    if (n === 1) {
      if (nwStatus) nwStatus.textContent = 'Hukum I Newton: Koin di atas kartu mempertahankan keadaan diam saat kartu disentil cepat!';
      if (nwFormula) nwFormula.innerHTML = '<small>Hukum I Newton (Kelembaman / Inersia)</small>ΣF = 0 → Benda cenderung mempertahankan gerak atau diamnya.';
    } else if (n === 2) {
      if (nwStatus) nwStatus.textContent = 'Hukum II Newton: Gaya sama mendorong kereta 1 kg (perak) & 3 kg (besi). Yang mana lebih cepat?';
      if (nwFormula) nwFormula.innerHTML = '<small>Hukum II Newton (Percepatan)</small>a = ΣF / m → Massa kecil menghasilkan percepatan jauh lebih besar.';
    } else {
      if (nwStatus) nwStatus.textContent = 'Hukum III Newton: Pegas melepas gaya aksi–reaksi sama besar ke dua kereta yang berlawanan arah!';
      if (nwFormula) nwFormula.innerHTML = '<small>Hukum III Newton (Aksi–Reaksi)</small>F_aksi = −F_reaksi → Bekerja pada dua benda berbeda dengan arah berlawanan.';
    }
  }

  document.querySelectorAll('#nw-mode button').forEach((b) => {
    b.addEventListener('click', () => selectNewton(Number(b.getAttribute('data-nw'))));
  });
  document.getElementById('nw-run')?.addEventListener('click', () => { resetNewton(); nwAnim = true; });
  document.getElementById('nw-reset')?.addEventListener('click', resetNewton);

  let lastNwT = null;
  vNw.onFrame((tNow) => {
    if (lastNwT === null) lastNwT = tNow;
    const dt = Math.min(0.04, Math.max(0.001, tNow - lastNwT));
    lastNwT = tNow;
    if (!nwAnim) return;
    nwT += dt;
    if (nwLaw === 1) {
      card.position.x = Math.min(3.5, nwT * 10);
      if (nwT > 0.08) coin.position.y = Math.max(-0.14, coinHomeY - 0.5 * 9.8 * Math.pow(nwT - 0.08, 2));
      if (nwT > 1.2) nwAnim = false;
    } else if (nwLaw === 2) {
      cartA.position.x = Math.min(2.8, -2.4 + 0.5 * 5.2 * nwT * nwT);
      cartB.position.x = Math.min(2.8, -2.4 + 0.5 * 1.7 * nwT * nwT);
      if (nwT > 1.8) nwAnim = false;
    } else {
      c3L.position.x = Math.max(-2.35, -0.56 - 2.0 * nwT);
      c3R.position.x = Math.min(2.35, 0.56 + 2.0 * nwT);
      springCoil.scale.x = Math.min(2.4, 1 + nwT * 3.6);
      arrAksi.visible = arrReaksi.visible = nwT < 1.1;
      arrAksi.position.x = c3L.position.x + 0.42;
      arrReaksi.position.x = c3R.position.x - 0.42;
      if (nwT > 1.3) nwAnim = false;
    }
  });
});
