/* =========================================================================
   LAB BIOLOGI 3D — POLA PEWARISAN SIFAT / HEREDITAS (Kelas XII · Fase F)
   1. Hukum Mendel I & II: Nampan Punnett 3D Biji Pisum sativum (Lepas-Pasang)
   2. Penyimpangan Semu Hukum Mendel 3D (Kriptomeri Fotogrametri, Atavisme, Epistasis, Polimeri, Komplementer)
   3. Pautan Seks (Kromosom X/Y) & Pautan Gen / Nilai Pindah Silang (NPS) 3D
   4. Peta Silsilah (Pedigree) Klinis Manusia 3 Generasi 3D
   ========================================================================= */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  function makeBadgeSprite(text, bgHex = '#0f172a', borderHex = '#38bdf8', textHex = '#f8fafc', w = 220, h = 68) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex; ctx.strokeStyle = borderHex; ctx.lineWidth = 5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(4, 4, w - 8, h - 8, 16);
    else ctx.rect(4, 4, w - 8, h - 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = textHex;
    ctx.font = `bold ${Math.round(h * 0.36)}px Inter, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, w * 0.5, h * 0.52);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(0.38 * (w / h) * 0.42, 0.38 * 0.42, 1);
    return sp;
  }

  function makeSexGbandTex(baseCss) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseCss; ctx.fillRect(0, 0, 64, 256);
    ctx.fillStyle = 'rgba(15,23,42,0.38)';
    for (let y = 16; y < 245; y += 38) ctx.fillRect(0, y, 64, 15);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const gltfLoader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  gltfLoader.setDRACOLoader(dracoLoader);
  const gltfCache = new Map();
  function loadGltf(url) {
    if (!gltfCache.has(url)) {
      gltfCache.set(url, new Promise((resolve, reject) => {
        gltfLoader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
      }));
    }
    return gltfCache.get(url);
  }

  function fitModel(root, targetSize, nodeName = null) {
    const grp = new THREE.Group();
    const holder = new THREE.Group();
    const src = nodeName ? (root.getObjectByName(nodeName) || root) : root;
    const model = src.clone(true);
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

  function buildPeaBumpTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 240; i++) {
      const x = (i * 73) % 256, y = (i * 131) % 256, r = 6 + (i % 14);
      const g = ctx.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, i % 2 === 0 ? '#cfcfcf' : '#353535');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  const wrinkleBump = buildPeaBumpTex();

  function buildPeaSeed(isRound, isYellow, radius = 0.175) {
    const g = new THREE.Group();
    const colHex = isRound
      ? (isYellow ? 0xeab308 : 0x22c55e)
      : (isYellow ? 0xd99b16 : 0x1ea352);
    let geo;
    if (isRound) {
      geo = new THREE.SphereGeometry(radius, 28, 22);
      geo.scale(1.06, 0.96, 1.0);
    } else {
      geo = new THREE.IcosahedronGeometry(radius * 0.97, 4);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        const dimple =
          0.075 * Math.sin(vx * 22 + vy * 15) * Math.cos(vz * 19) -
          0.055 * Math.pow(Math.sin(vy * 26 + vx * 14), 2) -
          0.04 * Math.cos(vz * 31 - vy * 18);
        const rScale = 1 + dimple;
        pos.setXYZ(i, vx * rScale * 1.03, vy * rScale * 0.89, vz * rScale * 0.95);
      }
      geo.computeVertexNormals();
    }
    const mat = new THREE.MeshStandardMaterial({
      color: colHex,
      roughness: isRound ? 0.28 : 0.78,
      metalness: 0.03,
      bumpMap: isRound ? null : wrinkleBump,
      bumpScale: isRound ? 0 : 0.018
    });
    const seedMesh = new THREE.Mesh(geo, mat);
    seedMesh.castShadow = true; seedMesh.receiveShadow = true;
    // Hilum scar khas biji dikotil Pisum sativum
    const hilum = new THREE.Mesh(
      new THREE.CapsuleGeometry(radius * 0.10, radius * 0.24, 4, 8),
      new THREE.MeshStandardMaterial({ color: isYellow ? 0x713f12 : 0x14532d, roughness: 0.88 })
    );
    hilum.position.set(0, 0, radius * 0.93);
    hilum.rotation.z = Math.PI / 2;
    g.add(seedMesh, hilum);
    return g;
  }

  /* =======================================================================
     1. HUKUM MENDEL I & II — NAMPAN PUNNETT 3D PISUM SATIVUM
     ======================================================================= */
  const vMendel = createViewer({
    stage: 'stage-mendel',
    toolbar: 'tb-mendel',
    challenge: 'chal-mendel',
    partList: 'parts-mendel',
    inspector: 'insp-mendel',
    badge: '🌱 Nampan Punnett 3D · Segregasi (Mendel I) & Asortasi Bebas (Mendel II)',
    cam: { pos: [0, 2.85, 4.95], target: [-0.08, 0.05, 0.12] }
  });

  // Nampan laboratorium aluminium anodized gelap dengan 16 cekungan
  const trayBase = new THREE.Mesh(
    new THREE.BoxGeometry(3.48, 0.14, 3.48),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.55 })
  );
  trayBase.position.set(0, -0.34, 0.12);
  trayBase.receiveShadow = true;
  const trayTrim = new THREE.Mesh(
    new THREE.BoxGeometry(3.56, 0.06, 3.56),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.72 })
  );
  trayTrim.position.set(0, -0.39, 0.12);
  vMendel.modelRoot.add(trayBase, trayTrim);

  // Polong ercis P1 & P2 di atas latar nampan sebagai sumber gamet
  function makePeaPod(isYellow, xPos) {
    const pod = new THREE.Group();
    const hull = new THREE.Mesh(
      makeTube([[-0.55, 0.05, 0], [-0.18, -0.02, 0.02], [0.22, -0.01, 0], [0.58, 0.08, -0.02]], 0.125, 16, 12),
      makeOrganicMaterial('chloroplast', { color: isYellow ? 0xca8a04 : 0x15803d, roughness: 0.45 })
    );
    hull.scale.set(1, 0.85, 0.72);
    pod.add(hull);
    for (let i = -1; i <= 1; i++) {
      const s = buildPeaSeed(true, isYellow, 0.095);
      s.position.set(i * 0.24, -0.01, 0.06);
      pod.add(s);
    }
    pod.position.set(xPos, 1.05, -1.55);
    pod.rotation.x = 0.25;
    return pod;
  }
  const podP1 = makePeaPod(true, -0.82);
  const podP2 = makePeaPod(true, 0.82);
  vMendel.modelRoot.add(podP1, podP2);

  // 4 Part group berdasar fenotipe (agar bisa dilepas-pasang / diklik)
  const grpBK = new THREE.Group();
  const grpBH = new THREE.Group();
  const grpKK = new THREE.Group();
  const grpKH = new THREE.Group();
  vMendel.modelRoot.add(grpBK, grpBH, grpKK, grpKH);

  const wellGridGrp = new THREE.Group();
  vMendel.modelRoot.add(wellGridGrp);

  const MENDEL_CROSSES = {
    dihibrid: {
      law: 'Hukum Mendel II (Asortasi Bebas)',
      ratio: '9 : 3 : 3 : 1',
      gamet: 'BK, Bk, bK, bk  ×  BK, Bk, bK, bk (16 Kombinasi F₂)',
      desc: '9 Bulat-Kuning (B_K_), 3 Bulat-Hijau (B_kk), 3 Kisut-Kuning (bbK_), dan 1 Kisut-Hijau (bbkk).',
      cells: [
        // row-major 4x4 standar Punnett BbKk x BbKk
        ['BK', 'BK', 'BK', 'BK'],
        ['BK', 'BH', 'BK', 'BH'],
        ['BK', 'BK', 'KK', 'KK'],
        ['BK', 'BH', 'KK', 'KH']
      ]
    },
    monohibrid: {
      law: 'Hukum Mendel I (Segregasi Bebas)',
      ratio: '3 : 1',
      gamet: 'B (Bulat) & b (Kisut)  ×  B & b (4 Kombinasi F₂)',
      desc: 'Alel berpisah bebas saat meiosis: menghasilkan 3 biji Bulat (BB, 2 Bb) berbanding 1 biji Kisut (bb).',
      cells: [
        ['BK', 'BK'],
        ['BK', 'KK']
      ]
    },
    testcross: {
      law: 'Uji Silang (Testcross Dihibrid)',
      ratio: '1 : 1 : 1 : 1',
      gamet: 'BK, Bk, bK, bk (BbKk)  ×  bk (bbkk homozigot resesif)',
      desc: 'Menguji kemurnian genotipe BbKk: menghasilkan keempat fenotipe dengan proporsi sama besar (masing-masing 25%).',
      cells: [
        ['BK', 'BH'],
        ['KK', 'KH']
      ]
    },
    backcross: {
      law: 'Persilangan Balik (Backcross Dominan)',
      ratio: '100% Bulat Kuning',
      gamet: 'BK, Bk, bK, bk (BbKk)  ×  BK (induk homozigot dominan BBKK)',
      desc: 'Seluruh 4 genotipe anakan (BBKK, BBKk, BbKK, BbKk) membawa minimal satu alel dominan B dan K sehingga 100% Bulat Kuning.',
      cells: [
        ['BK', 'BK'],
        ['BK', 'BK']
      ]
    }
  };

  let curMendel = 'dihibrid';
  function rebuildMendelTray(modeKey) {
    curMendel = modeKey;
    [grpBK, grpBH, grpKK, grpKH, wellGridGrp].forEach((g) => {
      while (g.children.length) g.remove(g.children[0]);
    });
    const info = MENDEL_CROSSES[modeKey];
    const rows = info.cells.length;
    const cols = info.cells[0].length;
    const step = rows === 4 ? 0.78 : 1.18;
    const seedR = rows === 4 ? 0.21 : 0.30;

    const ringCols = { BK: 0xfacc15, BH: 0x22c55e, KK: 0xf97316, KH: 0x10b981 };
    const ringMatCache = {};
    Object.keys(ringCols).forEach((k) => {
      ringMatCache[k] = new THREE.MeshStandardMaterial({ color: ringCols[k], emissive: ringCols[k], emissiveIntensity: 0.38, roughness: 0.3 });
    });
    const wellMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.25 });

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const code = info.cells[r][c];
        const x = (c - (cols - 1) * 0.5) * step;
        const z = (r - (rows - 1) * 0.5) * step + 0.12;

        const well = new THREE.Mesh(new THREE.CylinderGeometry(seedR * 1.32, seedR * 1.18, 0.05, 24), wellMat);
        well.position.set(x, -0.25, z);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(seedR * 1.34, 0.015, 8, 28), ringMatCache[code]);
        halo.rotation.x = Math.PI / 2;
        halo.position.set(x, -0.222, z);
        wellGridGrp.add(well, halo);

        const isRound = code[0] === 'B';
        const isYellow = code[1] === 'K';
        const seed = buildPeaSeed(isRound, isYellow, seedR);
        seed.position.set(x, -0.21 + seedR * 0.85, z);
        seed.rotation.set(0.15 * r, 0.45 * c, 0.1);
        if (code === 'BK') grpBK.add(seed);
        else if (code === 'BH') grpBH.add(seed);
        else if (code === 'KK') grpKK.add(seed);
        else grpKH.add(seed);
      }
    }

    // Header gamet Punnett 3D pada tepi belakang (P2) & tepi kiri (P1)
    const rowHdrs = modeKey === 'dihibrid' ? ['BK', 'Bk', 'bK', 'bk'] : modeKey === 'monohibrid' ? ['B', 'b'] : ['BK', 'bK'];
    const colHdrs = modeKey === 'dihibrid' ? ['BK', 'Bk', 'bK', 'bk'] : modeKey === 'monohibrid' ? ['B', 'b'] : (modeKey === 'testcross' ? ['bk', 'bk'] : ['BK', 'BK']);
    colHdrs.forEach((lbl, c) => {
      const sp = makeBadgeSprite(lbl, '#0f172a', '#38bdf8', '#7dd3fc', 120, 64);
      sp.position.set((c - (cols - 1) * 0.5) * step, 0.10, -((rows - 1) * 0.5) * step - 0.36);
      wellGridGrp.add(sp);
    });
    rowHdrs.forEach((lbl, r) => {
      const sp = makeBadgeSprite(lbl, '#0f172a', '#facc15', '#fef08a', 120, 64);
      sp.position.set(-((cols - 1) * 0.5) * step - 0.46, 0.08, (r - (rows - 1) * 0.5) * step + 0.12);
      wellGridGrp.add(sp);
    });

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rme-law', info.law);
    set('rme-ratio', info.ratio);
    set('rme-gamet', info.gamet);
    set('rme-desc', info.desc);
  }

  rebuildMendelTray('dihibrid');
  vMendel.registerPart({
    id: 'bulat_kuning', name: 'Bulat Kuning (B_K_)', color: '#eab308', group: grpBK,
    explodeVec: [-0.9, 0.65, -0.6], pinAnchor: [-1.15, 0.25, -0.85],
    desc: 'Membawa minimal 1 alel dominan B (bulat licin karena enzim SBE1 aktif membentuk amilopektin) dan K (kotiledon kuning).'
  });
  vMendel.registerPart({
    id: 'bulat_hijau', name: 'Bulat Hijau (B_kk)', color: '#22c55e', group: grpBH,
    explodeVec: [0.9, 0.65, -0.6], pinAnchor: [1.18, 0.25, -0.45],
    desc: 'Berbiji bulat dominan (BB atau Bb) tetapi homozigot resesif kk sehingga klorofil kotiledon tidak terurai saat matang.'
  });
  vMendel.registerPart({
    id: 'kisut_kuning', name: 'Kisut Kuning (bbK_)', color: '#f97316', group: grpKK,
    explodeVec: [-0.9, 0.65, 0.7], pinAnchor: [-1.15, 0.25, 0.92],
    desc: 'Homozigot resesif bb (gagal sintesis amilopektin → biji kehilangan turgor & mengeriput) berpadu kotiledon kuning K_.'
  });
  vMendel.registerPart({
    id: 'kisut_hijau', name: 'Kisut Hijau (bbkk)', color: '#10b981', group: grpKH,
    explodeVec: [0.95, 0.72, 0.75], pinAnchor: [1.18, 0.25, 1.25],
    desc: 'Genotipe ganda resesif bbkk (proporsi 1/16 pada F₂ dihibrid): fenotipe kisut dengan kulit biji hijau.'
  });
  vMendel.finalize();

  document.querySelectorAll('[data-mcross]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-mcross]').forEach((b) => b.classList.remove('primary'));
      btn.classList.add('primary');
      rebuildMendelTray(btn.dataset.mcross);
    });
  });

  vMendel.onFrame((t) => {
    podP1.position.y = 1.05 + Math.sin(t * 1.4) * 0.04;
    podP2.position.y = 1.05 + Math.cos(t * 1.4) * 0.04;
  });

  /* =======================================================================
     2. PENYIMPANGAN SEMU HUKUM MENDEL (KRIPTOMERI, ATAVISME, EPISTASIS, POLIMERI, KOMPLEMENTER)
     ======================================================================= */
  const vSemu = createViewer({
    stage: 'stage-semu',
    dissectable: false,
    badge: '🌸 Rumah Kaca F₂ Penyimpangan Semu Hukum Mendel (Total Selalu = 16)',
    cam: { pos: [0, 2.55, 4.45], target: [0, 0.05, 0.1] }
  });

  const greenhouseTray = new THREE.Mesh(
    new THREE.BoxGeometry(3.62, 0.14, 3.62),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.35 })
  );
  greenhouseTray.position.set(0, -0.36, 0.08);
  greenhouseTray.receiveShadow = true;
  vSemu.modelRoot.add(greenhouseTray);

  const semuContentGrp = new THREE.Group();
  vSemu.modelRoot.add(semuContentGrp);

  const SEMU_MODES = {
    kriptomeri: {
      nama: 'Kriptomeri — Bunga Linaria maroccana',
      rasio: '9 Ungu : 3 Merah : 4 Putih',
      jml: '3 Fenotipe',
      geno: '9 A_B_ (Ungu) · 3 A_bb (Merah) · 3 aaB_ + 1 aabb (Putih)',
      mek: 'Gen A mensintesis antosianin (merah pada pH asam); gen B menaikkan pH vakuola menjadi basa (ungu), namun sifat B tersembunyi bila gen A tidak ada (aa).'
    },
    atavisme: {
      nama: 'Atavisme — Jengger Ayam (Gallus gallus)',
      rasio: '9 Walnut : 3 Rose : 3 Pea : 1 Single',
      jml: '4 Fenotipe',
      geno: '9 R_P_ (Walnut) · 3 R_pp (Rose) · 3 rrP_ (Pea) · 1 rrpp (Single)',
      mek: 'Interaksi dua lokus R dan P secara bersamaan memunculkan fenotipe baru (Walnut) atau mengembalikan bentuk liar leluhur (Single).'
    },
    epistasis: {
      nama: 'Epistasis–Hipostasis — Warna Kulit Biji Gandum',
      rasio: '12 Hitam : 3 Kuning : 1 Putih',
      jml: '3 Fenotipe',
      geno: '9 H_K_ + 3 H_kk (Hitam) · 3 hhK_ (Kuning) · 1 hhkk (Putih)',
      mek: 'Alel dominan H bersifat epistasis (menutupi ekspresi lokus K/k yang hipostasis); biji hanya tampak kuning jika hhK_.'
    },
    polimeri: {
      nama: 'Polimeri — Pigmentasi Gandum (Nilsson-Ehle)',
      rasio: '15 Merah (Bergradasi) : 1 Putih',
      jml: '2 Fenotipe Utama',
      geno: '1 M₁M₁M₂M₂ (Merah Tua) : 4 (3 dom) : 6 (2 dom) : 4 (1 dom) : 1 m₁m₁m₂m₂ (Putih)',
      mek: 'Banyak gen berbeda (M₁ dan M₂) bekerja aditif kumulatif mengatur sifat kuantitatif intensitas pigmen merah.'
    },
    komplementer: {
      nama: 'Gen Komplementer — Bunga Lathyrus odoratus',
      rasio: '9 Ungu : 7 Putih',
      jml: '2 Fenotipe',
      geno: '9 C_P_ (Ungu) · 3 C_pp + 3 ccP_ + 1 ccpp (7 Putih)',
      mek: 'Enzim dari gen C dan gen P saling melengkapi dalam jalur dua tahap sintesis antosianin; kehilangan salah satu gen memutus pembentukan pigmen.'
    }
  };

  let periScanRoot = null;
  loadGltf('../../assets/models3d/biodiv/periwinkle_plant/periwinkle_plant_1k.gltf')
    .then((scene) => {
      periScanRoot = scene;
      if (curSemu === 'kriptomeri' || curSemu === 'komplementer') buildSemuScene(curSemu);
    })
    .catch(() => { periScanRoot = null; });

  function buildFeatherPlumageTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const cb = document.createElement('canvas'); cb.width = 512; cb.height = 512;
    const ctxB = cb.getContext('2d');
    ctx.fillStyle = '#e7dcc8'; ctx.fillRect(0, 0, 512, 512);
    ctxB.fillStyle = '#707070'; ctxB.fillRect(0, 0, 512, 512);

    const rows = 20, cols = 14;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const cx = (col + (r % 2) * 0.5) * (512 / cols);
        const cy = r * (512 / rows);
        const w = 22, h = 34;
        ctx.save();
        ctx.translate(cx, cy);
        const g = ctx.createLinearGradient(0, -h * 0.4, 0, h * 0.8);
        g.addColorStop(0, '#cfc0a3');
        g.addColorStop(0.55, '#f2ead9');
        g.addColorStop(1, '#dfd2ba');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.35);
        ctx.quadraticCurveTo(w, h * 0.2, 0, h);
        ctx.quadraticCurveTo(-w, h * 0.2, 0, -h * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(110, 88, 58, 0.38)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        // Batang bulu (rachis) halus
        ctx.strokeStyle = 'rgba(255, 250, 240, 0.72)';
        ctx.beginPath(); ctx.moveTo(0, -h * 0.2); ctx.lineTo(0, h * 0.85); ctx.stroke();
        ctx.restore();

        ctxB.save();
        ctxB.translate(cx, cy);
        const gb = ctxB.createLinearGradient(0, 0, 0, h);
        gb.addColorStop(0, '#555555');
        gb.addColorStop(0.6, '#d8d8d8');
        gb.addColorStop(1, '#3a3a3a');
        ctxB.fillStyle = gb;
        ctxB.beginPath();
        ctxB.moveTo(0, -h * 0.35);
        ctxB.quadraticCurveTo(w, h * 0.2, 0, h);
        ctxB.quadraticCurveTo(-w, h * 0.2, 0, -h * 0.35);
        ctxB.closePath();
        ctxB.fill();
        ctxB.restore();
      }
    }
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(2, 2);
    const bumpMap = new THREE.CanvasTexture(cb);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(2, 2);
    return { map, bumpMap };
  }

  function buildCombFleshTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const cb = document.createElement('canvas'); cb.width = 256; cb.height = 256;
    const ctxB = cb.getContext('2d');
    ctx.fillStyle = '#b91c1c'; ctx.fillRect(0, 0, 256, 256);
    ctxB.fillStyle = '#7a7a7a'; ctxB.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) {
      const x = (i * 67) % 256, y = (i * 109) % 256, rad = 2 + (i % 5);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(239,68,68,0.42)' : (i % 2 === 0 ? 'rgba(127,29,29,0.45)' : 'rgba(185,28,28,0.35)');
      ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      ctxB.fillStyle = i % 2 === 0 ? '#cfcfcf' : '#404040';
      ctxB.beginPath(); ctxB.arc(x, y, rad * 0.85, 0, Math.PI * 2); ctxB.fill();
    }
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = new THREE.CanvasTexture(cb);
    return { map, bumpMap };
  }

  function buildMuseumPlaqueTex(title, geno, ratioTxt) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, 500, 180);
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 42px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(title, 256, 62);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 30px JetBrains Mono, monospace';
    ctx.fillText(geno, 256, 114);
    ctx.fillStyle = '#94a3b8'; ctx.font = '600 26px Inter, sans-serif';
    ctx.fillText(ratioTxt, 256, 158);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const featherTex = buildFeatherPlumageTex();
  const combTex = buildCombFleshTex();

  function makeFlowerPotSpecimen(petalHex) {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.17, 0.24, 18),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.78 })
    );
    pot.position.y = 0.12;
    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.02, 16),
      new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.92 })
    );
    soil.position.y = 0.235;
    g.add(pot, soil);

    if (periScanRoot) {
      const fl = fitModel(periScanRoot, 0.56, 'periwinkle_plant_01_LOD0');
      fl.position.y = 0.23;
      g.add(fl);
    } else {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.34, 8), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 }));
      stem.position.y = 0.40;
      g.add(stem);
    }

    // 5 helai kelopak tipis botani berbentuk obovat (bukan bola mengilap)
    const corolla = new THREE.Group();
    corolla.position.set(0, 0.54, 0.03);
    const petSh = new THREE.Shape();
    petSh.moveTo(0, 0);
    petSh.bezierCurveTo(0.055, 0.035, 0.085, 0.11, 0.038, 0.155);
    petSh.quadraticCurveTo(0, 0.175, -0.038, 0.155);
    petSh.bezierCurveTo(-0.085, 0.11, -0.055, 0.035, 0, 0);
    const petGeo = new THREE.ShapeGeometry(petSh, 10);
    const petMat = new THREE.MeshStandardMaterial({ color: petalHex, roughness: 0.58, metalness: 0.02, side: THREE.DoubleSide });
    for (let p = 0; p < 5; p++) {
      const ang = (p / 5) * Math.PI * 2;
      const piv = new THREE.Group();
      piv.rotation.y = ang;
      const pet = new THREE.Mesh(petGeo, petMat);
      pet.rotation.x = -Math.PI / 2 + 0.32;
      piv.add(pet);
      corolla.add(piv);
    }
    const centerEye = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.018, 0.018, 12),
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5 })
    );
    centerEye.position.y = 0.012;
    corolla.add(centerEye);
    corolla.rotation.x = 0.32;
    g.add(corolla);
    return g;
  }

  function makeRoosterCombSpecimen(type, countLabel, xPos) {
    const g = new THREE.Group();

    // Dudukan museum & plakat kuningan
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.42, 0.11, 28),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.45 })
    );
    plinth.position.y = 0.055;
    const brassRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.362, 0.012, 8, 32),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.72 })
    );
    brassRing.rotation.x = Math.PI / 2;
    brassRing.position.y = 0.11;

    const meta = {
      walnut: ['WALNUT', 'Genotipe R_P_', 'Rasio F₂: 9 / 16 (56%)'],
      rose:   ['ROSE', 'Genotipe R_pp', 'Rasio F₂: 3 / 16 (19%)'],
      pea:    ['PEA', 'Genotipe rrP_', 'Rasio F₂: 3 / 16 (19%)'],
      single: ['SINGLE', 'Genotipe rrpp', 'Rasio F₂: 1 / 16 (6%)']
    }[type];
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.23),
      new THREE.MeshStandardMaterial({ map: buildMuseumPlaqueTex(...meta), roughness: 0.42 })
    );
    plaque.position.set(0, 0.075, 0.43);
    plaque.rotation.x = -0.52;
    g.add(plinth, brassRing, plaque);

    // Grup busto anatomis ayam jantan (menghadap 3/4 ke depan-kanan agar profil paruh & jengger sangat jelas)
    const bust = new THREE.Group();
    bust.rotation.y = -0.42;
    bust.position.y = 0.11;
    g.add(bust);

    const plumMat = new THREE.MeshStandardMaterial({
      map: featherTex.map, bumpMap: featherTex.bumpMap, bumpScale: 0.025,
      roughness: 0.78, metalness: 0.02
    });
    const fleshMat = new THREE.MeshStandardMaterial({
      map: combTex.map, bumpMap: combTex.bumpMap, bumpScale: 0.028,
      roughness: 0.56, metalness: 0.02
    });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xd49b38, roughness: 0.44, metalness: 0.06 });

    // 1. Leher berbulu menyempit ke atas (profil Lathe anatomis ayam jantan)
    const neckPts = [
      new THREE.Vector2(0.27, 0.00),
      new THREE.Vector2(0.25, 0.09),
      new THREE.Vector2(0.21, 0.20),
      new THREE.Vector2(0.165, 0.31),
      new THREE.Vector2(0.145, 0.39),
      new THREE.Vector2(0.001, 0.42)
    ];
    const neck = new THREE.Mesh(new THREE.LatheGeometry(neckPts, 24), plumMat);
    neck.scale.set(1.06, 1.0, 0.88);
    bust.add(neck);

    // Kelopak bulu hackle di pangkal leher agar tampak tekstur berlapis
    const hackleSh = new THREE.Shape();
    hackleSh.moveTo(0, 0);
    hackleSh.quadraticCurveTo(0.055, 0.08, 0, 0.16);
    hackleSh.quadraticCurveTo(-0.055, 0.08, 0, 0);
    const hackleGeo = new THREE.ShapeGeometry(hackleSh, 6);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const piv = new THREE.Group();
      piv.position.set(Math.cos(a) * 0.24, 0.02, Math.sin(a) * 0.20);
      piv.rotation.y = -a + Math.PI / 2;
      const fh = new THREE.Mesh(hackleGeo, plumMat);
      fh.rotation.x = 0.22;
      piv.add(fh);
      bust.add(piv);
    }

    // 2. Tengkorak & wajah memanjang oval (bukan bola bulat)
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.168, 22, 18), plumMat);
    skull.scale.set(1.20, 0.96, 0.80);
    skull.position.set(0.03, 0.46, 0);
    bust.add(skull);

    // Topeng wajah kulit merah vaskular di pipi kiri & kanan
    [-1, 1].forEach((side) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), fleshMat);
      cheek.scale.set(1.18, 0.82, 0.38);
      cheek.position.set(0.08, 0.455, side * 0.095);
      bust.add(cheek);

      // Cuping telinga pucat khas Gallus gallus
      const ear = new THREE.Mesh(
        new THREE.SphereGeometry(0.038, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.48 })
      );
      ear.scale.set(0.85, 1.15, 0.35);
      ear.position.set(-0.02, 0.415, side * 0.125);
      bust.add(ear);

      // Mata burung berlapis (kelopak + iris kuning-keemasan + pupil hitam + kilau)
      const eyeRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.030, 0.007, 8, 18),
        new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55 })
      );
      eyeRim.position.set(0.095, 0.485, side * 0.128);
      const iris = new THREE.Mesh(
        new THREE.SphereGeometry(0.026, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.22 })
      );
      iris.position.set(0.095, 0.485, side * 0.124);
      const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.015, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.1 })
      );
      pupil.position.set(0.098, 0.485, side * 0.136);
      bust.add(eyeRim, iris, pupil);

      // Gelambir (wattle) menggantung berdaging ganda di bawah paruh
      const wattleSh = new THREE.Shape();
      wattleSh.moveTo(0, 0);
      wattleSh.bezierCurveTo(0.048, -0.02, 0.062, -0.11, 0.015, -0.14);
      wattleSh.quadraticCurveTo(-0.035, -0.11, -0.022, -0.02);
      wattleSh.closePath();
      const wattleGeo = new THREE.ExtrudeGeometry(wattleSh, { depth: 0.024, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.008, bevelSegments: 2 });
      wattleGeo.translate(0, 0, -0.012);
      const wattle = new THREE.Mesh(wattleGeo, fleshMat);
      wattle.position.set(0.145, 0.395, side * 0.036);
      wattle.rotation.y = side * 0.18;
      bust.add(wattle);
    });

    // 3. Paruh melengkung 2 bagian (mandibula atas berkait & rahang bawah)
    const upperBeakSh = new THREE.Shape();
    upperBeakSh.moveTo(0, 0.048);
    upperBeakSh.quadraticCurveTo(0.11, 0.042, 0.175, -0.024);
    upperBeakSh.quadraticCurveTo(0.08, -0.012, 0, -0.012);
    upperBeakSh.closePath();
    const uBeakGeo = new THREE.ExtrudeGeometry(upperBeakSh, { depth: 0.044, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.010, bevelSegments: 2 });
    uBeakGeo.translate(0, 0, -0.022);
    const uBeak = new THREE.Mesh(uBeakGeo, beakMat);
    uBeak.position.set(0.18, 0.445, 0);

    const lowerBeakSh = new THREE.Shape();
    lowerBeakSh.moveTo(0, 0.004);
    lowerBeakSh.lineTo(0.135, -0.012);
    lowerBeakSh.lineTo(0, -0.030);
    lowerBeakSh.closePath();
    const lBeakGeo = new THREE.ExtrudeGeometry(lowerBeakSh, { depth: 0.034, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.007, bevelSegments: 2 });
    lBeakGeo.translate(0, 0, -0.017);
    const lBeak = new THREE.Mesh(lBeakGeo, beakMat);
    lBeak.position.set(0.175, 0.432, 0);
    bust.add(uBeak, lBeak);

    // 4. Jengger anatomis spesifik genotipe di puncak tengkorak
    const comb = new THREE.Group();
    comb.position.set(0.02, 0.585, 0);
    if (type === 'walnut') {
      // Bantalan berdaging kompak berkerut seperti otak/kacang kenari di atas dahi
      const walGeo = new THREE.IcosahedronGeometry(0.105, 3);
      const wp = walGeo.attributes.position;
      for (let i = 0; i < wp.count; i++) {
        const vx = wp.getX(i), vy = wp.getY(i), vz = wp.getZ(i);
        const fold = 1 + 0.14 * Math.sin(vx * 55 + vz * 42) * Math.cos(vy * 48);
        wp.setXYZ(i, vx * 1.18 * fold, vy * 0.62 * fold, vz * 0.92 * fold);
      }
      walGeo.computeVertexNormals();
      const wal = new THREE.Mesh(walGeo, fleshMat);
      wal.position.set(0.05, 0.032, 0);
      comb.add(wal);
    } else if (type === 'rose') {
      // Mahkota lebar datar berpapila rapat meruncing ke taji belakang (leader)
      const basePad = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), fleshMat);
      basePad.scale.set(1.55, 0.44, 0.95);
      basePad.position.set(0.01, 0.02, 0);
      comb.add(basePad);
      for (let r = -2; r <= 2; r++) {
        for (let c = -3; c <= 2; c++) {
          const pap = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), fleshMat);
          pap.position.set(c * 0.036 + 0.02, 0.048 - Math.abs(r) * 0.005, r * 0.025);
          comb.add(pap);
        }
      }
      const leader = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.14, 12), fleshMat);
      leader.rotation.z = Math.PI / 2.15;
      leader.position.set(-0.16, 0.042, 0);
      comb.add(leader);
    } else if (type === 'pea') {
      // Tiga baris punggungan berdaging sejajar (baris tengah lebih tinggi)
      [-0.042, 0, 0.042].forEach((zOff, rowIdx) => {
        const hBoost = rowIdx === 1 ? 0.032 : 0.016;
        for (let i = -3; i <= 3; i++) {
          const bead = new THREE.Mesh(new THREE.SphereGeometry(rowIdx === 1 ? 0.028 : 0.021, 10, 8), fleshMat);
          bead.scale.set(1.1, 1.35, 0.9);
          bead.position.set(i * 0.036 + 0.02, hBoost - Math.abs(i) * 0.003, zOff);
          comb.add(bead);
        }
      });
    } else {
      // Single: bilah berdaging tegak memanjang dengan 5 gerigi melengkung alami
      const crestSh = new THREE.Shape();
      crestSh.moveTo(-0.16, 0);
      crestSh.quadraticCurveTo(-0.19, 0.08, -0.14, 0.13);
      crestSh.quadraticCurveTo(-0.10, 0.06, -0.075, 0.165);
      crestSh.quadraticCurveTo(-0.04, 0.07, -0.01, 0.185);
      crestSh.quadraticCurveTo(0.025, 0.075, 0.055, 0.175);
      crestSh.quadraticCurveTo(0.085, 0.075, 0.115, 0.145);
      crestSh.quadraticCurveTo(0.155, 0.09, 0.15, 0.01);
      crestSh.closePath();
      const crestGeo = new THREE.ExtrudeGeometry(crestSh, { depth: 0.026, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.008, bevelSegments: 2 });
      crestGeo.translate(0, 0, -0.013);
      const crest = new THREE.Mesh(crestGeo, fleshMat);
      crest.position.set(0.01, -0.005, 0);
      comb.add(crest);
    }
    bust.add(comb);

    g.scale.setScalar(0.96);
    g.position.set(xPos, -0.29, 0.18);
    return g;
  }

  function makeWheatGrain(colorHex, scale = 1.0) {
    const g = new THREE.Group();
    const grain = new THREE.Mesh(
      new THREE.SphereGeometry(0.16 * scale, 18, 14),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.42, metalness: 0.08 })
    );
    grain.scale.set(0.72, 1.38, 0.68);
    const crease = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02 * scale, 0.02 * scale, 0.36 * scale, 8),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 })
    );
    crease.position.z = 0.095 * scale;
    g.add(grain, crease);
    g.rotation.x = 0.72;
    return g;
  }

  let curSemu = 'kriptomeri';
  function buildSemuScene(mode) {
    curSemu = mode;
    while (semuContentGrp.children.length) semuContentGrp.remove(semuContentGrp.children[0]);
    const info = SEMU_MODES[mode];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rsm-nama', info.nama);
    set('rsm-rasio', info.rasio);
    set('rsm-jml', info.jml);
    set('rsm-geno', info.geno);
    set('rsm-mek', info.mek);

    if (mode === 'atavisme') {
      vSemu.camera.position.set(0, 1.05, 4.18);
      vSemu.controls.target.set(0, 0.14, 0.18);
      vSemu.controls.update();
      semuContentGrp.add(
        makeRoosterCombSpecimen('walnut', 9, -1.22),
        makeRoosterCombSpecimen('rose', 3, -0.41),
        makeRoosterCombSpecimen('pea', 3, 0.41),
        makeRoosterCombSpecimen('single', 1, 1.22)
      );
      return;
    }
    vSemu.camera.position.set(0, 2.55, 4.45);
    vSemu.controls.target.set(0, 0.05, 0.1);
    vSemu.controls.update();

    // 4x4 Punnett color maps untuk tiap penyimpangan semu
    const layouts = {
      kriptomeri: [
        0x9333ea, 0x9333ea, 0x9333ea, 0x9333ea,
        0x9333ea, 0xef4444, 0x9333ea, 0xef4444,
        0x9333ea, 0x9333ea, 0xf8fafc, 0xf8fafc,
        0x9333ea, 0xef4444, 0xf8fafc, 0xf8fafc
      ],
      komplementer: [
        0x7e22ce, 0x7e22ce, 0x7e22ce, 0x7e22ce,
        0x7e22ce, 0xf8fafc, 0x7e22ce, 0xf8fafc,
        0x7e22ce, 0x7e22ce, 0xf8fafc, 0xf8fafc,
        0x7e22ce, 0xf8fafc, 0xf8fafc, 0xf8fafc
      ],
      epistasis: [
        0x1f2937, 0x1f2937, 0x1f2937, 0x1f2937,
        0x1f2937, 0x1f2937, 0x1f2937, 0x1f2937,
        0x1f2937, 0x1f2937, 0xeab308, 0xeab308,
        0x1f2937, 0x1f2937, 0xeab308, 0xf8fafc
      ],
      polimeri: [
        0x7f1d1d, 0x991b1b, 0x991b1b, 0xdc2626,
        0x991b1b, 0xdc2626, 0xdc2626, 0xf87171,
        0x991b1b, 0xdc2626, 0xdc2626, 0xf87171,
        0xdc2626, 0xf87171, 0xf87171, 0xf8fafc
      ]
    };
    const arr = layouts[mode];
    const step = 0.80;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const colHex = arr[r * 4 + c];
        const x = (c - 1.5) * step;
        const z = (r - 1.5) * step + 0.08;
        if (mode === 'kriptomeri' || mode === 'komplementer') {
          const item = makeFlowerPotSpecimen(colHex);
          item.position.set(x, -0.29, z);
          semuContentGrp.add(item);
        } else {
          const well = new THREE.Mesh(
            new THREE.CylinderGeometry(0.24, 0.21, 0.05, 18),
            new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
          );
          well.position.set(x, -0.26, z);
          const grain = makeWheatGrain(colHex, 1.15);
          grain.position.set(x, -0.14, z);
          semuContentGrp.add(well, grain);
        }
      }
    }
    if (mode === 'epistasis' || mode === 'polimeri') {
      const leg = mode === 'epistasis'
        ? buildMuseumPlaqueTex('EPISTASIS GANDUM', '12 H_ : 3 hhK_ : 1 hhkk', 'Rasio 12 Hitam : 3 Kuning : 1 Putih')
        : buildMuseumPlaqueTex('POLIMERI GANDUM', '15 Merah (M_) : 1 m₁m₁m₂m₂', 'Gradasi 1:4:6:4 Merah : 1 Putih');
      const plq = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.44), new THREE.MeshStandardMaterial({ map: leg, roughness: 0.42 }));
      plq.position.set(0, -0.22, 1.92);
      plq.rotation.x = -0.58;
      semuContentGrp.add(plq);
    }
  }

  buildSemuScene('kriptomeri');
  document.querySelectorAll('[data-semu]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-semu]').forEach((b) => b.classList.remove('primary'));
      btn.classList.add('primary');
      buildSemuScene(btn.dataset.semu);
    });
  });

  /* =======================================================================
     3. PAUTAN SEKS (XX/XY) & PAUTAN GEN / NILAI PINDAH SILANG (NPS) 3D
     ======================================================================= */
  const vPautan = createViewer({
    stage: 'stage-pautan',
    dissectable: false,
    badge: '🧬 Pautan Seks (Kromosom X/Y) & Simulasi Nilai Pindah Silang',
    cam: { pos: [0, 0.85, 5.15], target: [0, -0.15, 0] }
  });

  const seksGrp = new THREE.Group();
  const npsGrp = new THREE.Group();
  npsGrp.visible = false;
  vPautan.modelRoot.add(seksGrp, npsGrp);

  function makeSexChrom(isY, hasMutantAllele, xOff = 0) {
    const g = new THREE.Group();
    const h = isY ? 0.42 : 0.78;
    const baseCss = isY ? '#38bdf8' : '#a855f7';
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.068, h, 8, 16),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: makeSexGbandTex(baseCss), roughness: 0.34, clearcoat: 0.22 })
    );
    const cent = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
    );
    cent.position.y = isY ? 0.08 : 0.14;
    g.add(body, cent);

    if (!isY) {
      // Pita G-band & lokus Xq28 (hemofilia / buta warna) di ujung lengan bawah
      const locus = new THREE.Mesh(
        new THREE.CylinderGeometry(0.078, 0.078, 0.11, 16),
        new THREE.MeshStandardMaterial({
          color: hasMutantAllele ? 0xef4444 : 0x22c55e,
          emissive: hasMutantAllele ? 0xdc2626 : 0x16a34a,
          emissiveIntensity: 0.48,
          roughness: 0.25
        })
      );
      locus.position.y = -h * 0.44;
      g.add(locus);
    }
    g.position.x = xOff;
    return g;
  }

  function makeKaryotypePair(c1Mut, c2IsY, c2Mut, statusType, posX, posY) {
    const grp = new THREE.Group();
    grp.add(makeSexChrom(false, c1Mut, -0.11));
    grp.add(makeSexChrom(c2IsY, c2Mut, 0.11));
    const ringCol = statusType === 'sick' ? 0xef4444 : statusType === 'carrier' ? 0xf59e0b : 0x22c55e;
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.018, 10, 32),
      new THREE.MeshStandardMaterial({ color: ringCol, emissive: ringCol, emissiveIntensity: 0.45 })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -0.52;
    grp.add(halo);
    grp.position.set(posX, posY, 0);
    return grp;
  }

  const SEKS_CROSSES = {
    carrier_normal: {
      p1: [false, false, true], // XH Xh
      p2: [false, true, false], // XH Y
      children: [
        [false, false, false, 'normal'],
        [false, false, true, 'carrier'],
        [false, true, false, 'normal'],
        [true, true, false, 'sick']
      ],
      kp: '75% Normal (25% ♀ normal, 25% ♀ carrier, 25% ♂ normal)',
      rk: '25% Penderita (50% dari seluruh anak laki-laki = XʰY)',
      desc: 'Sifat resesif terpaut X dari ibu carrier diturunkan bersilang (criss-cross inheritance) ke separuh anak laki-lakinya.'
    },
    carrier_hemo: {
      p1: [false, false, true],
      p2: [true, true, false],
      children: [
        [false, false, true, 'carrier'],
        [true, false, true, 'sick'],
        [false, true, false, 'normal'],
        [true, true, false, 'sick']
      ],
      kp: '50% Normal / Carrier (25% ♀ carrier, 25% ♂ normal)',
      rk: '50% Penderita (25% ♀ hemofilia XʰXʰ + 25% ♂ hemofilia XʰY)',
      desc: 'Seorang anak perempuan bisa menderita hemofilia (XʰXʰ) apabila ayahnya penderita (XʰY) dan ibunya minimal carrier.'
    },
    normal_hemo: {
      p1: [false, false, false],
      p2: [true, true, false],
      children: [
        [false, false, true, 'carrier'],
        [false, false, true, 'carrier'],
        [false, true, false, 'normal'],
        [false, true, false, 'normal']
      ],
      kp: '100% Fenotipe Normal (100% ♀ carrier, 100% ♂ normal)',
      rk: '0% Penderita pada generasi F₁',
      desc: 'Ayah hemofilia mewariskan kromosom Y ke semua anak laki-laki (bebas penyakit) dan Xʰ ke semua anak perempuan (carrier).'
    },
    hemo_normal: {
      p1: [true, false, true],
      p2: [false, true, false],
      children: [
        [true, false, false, 'carrier'],
        [true, false, false, 'carrier'],
        [true, true, false, 'sick'],
        [true, true, false, 'sick']
      ],
      kp: '50% Normal (100% anak perempuan menjadi carrier XᴴXʰ)',
      rk: '50% Penderita (100% anak laki-laki menderita XʰY)',
      desc: 'Ibu homozigot resesif XʰXʰ pasti mewariskan satu kromosom Xʰ ke seluruh anak laki-lakinya sehingga 100% putra menderita.'
    }
  };

  function rebuildSeksScene(key) {
    while (seksGrp.children.length) seksGrp.remove(seksGrp.children[0]);
    const c = SEKS_CROSSES[key];
    // Parental atas & badge
    seksGrp.add(makeKaryotypePair(c.p1[0], c.p1[1], c.p1[2], 'carrier', -0.95, 1.05));
    seksGrp.add(makeKaryotypePair(c.p2[0], c.p2[1], c.p2[2], 'normal', 0.95, 1.05));
    const lblIbu = makeBadgeSprite('Ibu (XX)', '#3b0764', '#a855f7', '#f8fafc', 180, 60);
    lblIbu.position.set(-1.72, 1.05, 0.1);
    const lblAyah = makeBadgeSprite('Ayah (XY)', '#0c4a6e', '#38bdf8', '#f8fafc', 180, 60);
    lblAyah.position.set(1.72, 1.05, 0.1);
    seksGrp.add(lblIbu, lblAyah);

    const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
    const xs = [-1.65, -0.55, 0.55, 1.65];
    xs.forEach((cx) => {
      seksGrp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0.55, 0), new THREE.Vector3(cx, 0.05, 0)
      ]), lineMat));
    });

    c.children.forEach((ch, idx) => {
      seksGrp.add(makeKaryotypePair(ch[0], ch[1], ch[2], ch[3], xs[idx], -0.42));
      const sexSym = ch[1] ? '♂' : '♀';
      const stTxt = ch[3] === 'sick' ? `${sexSym} Hemofilia` : (ch[3] === 'carrier' ? `${sexSym} Carrier` : `${sexSym} Normal`);
      const stCol = ch[3] === 'sick' ? '#ef4444' : (ch[3] === 'carrier' ? '#f59e0b' : '#22c55e');
      const sp = makeBadgeSprite(stTxt, '#0f172a', stCol, '#f8fafc', 210, 60);
      sp.position.set(xs[idx], -1.18, 0.15);
      seksGrp.add(sp);
    });

    if (curPMode === 'seks') {
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('rp-mode', 'Pewarisan Terpaut Kromosom X');
      set('rp-kp', c.kp);
      set('rp-rk', c.rk);
      set('rp-desc', c.desc);
    }
  }

  // Sub-mode 2: Pautan & Nilai Pindah Silang (NPS)
  const chromAB = new THREE.Group();
  const chromab = new THREE.Group();
  chromAB.position.set(-0.55, 0.35, 0);
  chromab.position.set(0.55, 0.35, 0);
  const segTop1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.85, 8, 16), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 }));
  const segTip1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.36, 8, 16), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 }));
  segTip1.position.y = -0.62;
  chromAB.add(segTop1, segTip1);

  const segTop2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.85, 8, 16), new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 }));
  const segTip2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.36, 8, 16), new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 }));
  segTip2.position.y = -0.62;
  chromab.add(segTop2, segTip2);

  // Tabung proporsi KP vs RK
  const kpBar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.0, 20), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.32 }));
  const rkBar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.0, 20), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.32 }));
  kpBar.position.set(-1.35, -0.55, 0.35);
  rkBar.position.set(1.35, -0.55, 0.35);
  const kpBadge = makeBadgeSprite('Parental (KP)', '#052e16', '#22c55e', '#4ade80', 220, 62);
  kpBadge.position.set(-1.35, -1.25, 0.35);
  const rkBadge = makeBadgeSprite('Rekombinan (RK)', '#451a03', '#f59e0b', '#fcd34d', 250, 62);
  rkBadge.position.set(1.35, -1.25, 0.35);
  npsGrp.add(chromAB, chromab, kpBar, rkBar, kpBadge, rkBadge);

  let curPMode = 'seks', curCm = 18;
  function updateNpsVisual(cm) {
    curCm = cm;
    const o = document.getElementById('o-cm');
    if (o) o.textContent = `${cm} cM`;
    const ratioRK = cm / 100;
    const ratioKP = 1 - ratioRK;
    // Animasi silang kiasma proporsional terhadap jarak cM
    const crossBlend = Math.min(1, cm / 50);
    chromAB.position.x = -0.52 + crossBlend * 0.28;
    chromab.position.x = 0.52 - crossBlend * 0.28;
    chromAB.rotation.z = -crossBlend * 0.24;
    chromab.rotation.z = crossBlend * 0.24;
    segTip1.material.color.setHex(cm > 0 ? 0xf59e0b : 0x0ea5e9);
    segTip2.material.color.setHex(cm > 0 ? 0x38bdf8 : 0xf43f5e);

    const hKP = Math.max(0.15, ratioKP * 1.45);
    const hRK = Math.max(0.08, ratioRK * 1.45);
    kpBar.scale.y = hKP; kpBar.position.y = -1.05 + hKP * 0.5;
    rkBar.scale.y = hRK; rkBar.position.y = -1.05 + hRK * 0.5;

    if (curPMode === 'nps') {
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('rp-mode', `Pautan Gen A–B (Jarak = ${cm} cM)`);
      set('rp-kp', `Kombinasi Parental (AB & ab) = ${(ratioKP * 100).toFixed(0)}%`);
      set('rp-rk', `Kombinasi Rekombinan (Ab & aB) = ${cm}%`);
      set('rp-desc', cm === 0
        ? 'Pautan sempurna (0% pindah silang): hanya terbentuk gamet parental AB dan ab.'
        : `Dengan NPS ${cm}% (jarak ${cm} cM), masing-masing gamet AB = ab = ${(ratioKP * 50).toFixed(1)}% dan Ab = aB = ${(cm / 2).toFixed(1)}%.`);
    }
  }

  rebuildSeksScene('carrier_normal');
  updateNpsVisual(18);

  document.querySelectorAll('[data-pmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-pmode]').forEach((b) => b.classList.remove('primary'));
      btn.classList.add('primary');
      curPMode = btn.dataset.pmode;
      seksGrp.visible = curPMode === 'seks';
      npsGrp.visible = curPMode === 'nps';
      const boxS = document.getElementById('ctrl-seks-box');
      const boxN = document.getElementById('ctrl-nps-box');
      if (boxS) boxS.style.display = curPMode === 'seks' ? '' : 'none';
      if (boxN) boxN.style.display = curPMode === 'nps' ? '' : 'none';
      if (curPMode === 'seks') rebuildSeksScene(document.getElementById('sel-seks')?.value || 'carrier_normal');
      else updateNpsVisual(curCm);
    });
  });

  document.getElementById('sel-seks')?.addEventListener('change', (e) => rebuildSeksScene(e.target.value));
  document.getElementById('sl-cm')?.addEventListener('input', (e) => updateNpsVisual(Number(e.target.value)));

  /* =======================================================================
     4. ANALISIS PETA SILSILAH (PEDIGREE) MANUSIA 3 GENERASI 3D
     ======================================================================= */
  const vPed = createViewer({
    stage: 'stage-pedigree',
    dissectable: false,
    badge: '👨‍👩‍👧‍👦 Peta Silsilah Klinis 3 Generasi (Kubus = ♂ · Bola = ♀ · Merah = Penderita)',
    cam: { pos: [0, 0.95, 5.15], target: [0, 0.05, 0] }
  });

  const pedTreeGrp = new THREE.Group();
  const pulseGrp = new THREE.Group();
  vPed.modelRoot.add(pedTreeGrp, pulseGrp);

  function makePedNode(sex, state, x, y, showCarriers) {
    const effective = (!showCarriers && state === 'carrier') ? 'normal' : state;
    const g = new THREE.Group();
    if (effective === 'carrier') {
      // Setengah hijau normal, setengah oranye pembawa (carrier)
      const geoL = sex === 'M' ? new THREE.BoxGeometry(0.16, 0.30, 0.28) : new THREE.SphereGeometry(0.175, 20, 16, 0, Math.PI);
      const geoR = sex === 'M' ? new THREE.BoxGeometry(0.16, 0.30, 0.28) : new THREE.SphereGeometry(0.175, 20, 16, Math.PI, Math.PI);
      const m1 = new THREE.Mesh(geoL, new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.28 }));
      const m2 = new THREE.Mesh(geoR, new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.4, roughness: 0.28 }));
      if (sex === 'M') { m1.position.x = -0.08; m2.position.x = 0.08; }
      g.add(m1, m2);
    } else {
      const geo = sex === 'M' ? new THREE.BoxGeometry(0.32, 0.30, 0.28) : new THREE.SphereGeometry(0.18, 22, 18);
      const col = effective === 'sick' ? 0xef4444 : 0x22c55e;
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: effective === 'sick' ? 0xdc2626 : 0x065f46,
        emissiveIntensity: effective === 'sick' ? 0.55 : 0.12,
        roughness: 0.28,
        metalness: 0.1
      });
      g.add(new THREE.Mesh(geo, mat));
    }
    const baseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.21, 0.24, 24),
      new THREE.MeshBasicMaterial({ color: effective === 'sick' ? 0xfca5a5 : 0x64748b, side: THREE.DoubleSide })
    );
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -0.17;
    g.add(baseRing);
    g.position.set(x, y, 0);
    return g;
  }

  const PED_CASES = {
    auto_res: {
      pola: 'Autosomal Resesif (contoh: Albino · aa)',
      ciri: 'Orang tua II-2 dan II-3 tampak normal (keduanya carrier Aa), tetapi melahirkan anak III-2 (♀) penderita (aa).',
      p1: 'Aa (Carrier) × Aa (Carrier) · tidak bergantung jenis kelamin',
      prob: '25% (1/4) anak berikutnya menderita albino (aa)',
      nodes: [
        // Gen I (y = 1.25)
        { sex: 'M', st: 'carrier', x: -0.55, y: 1.25 }, { sex: 'F', st: 'carrier', x: 0.55, y: 1.25 },
        // Gen II (y = 0.10)
        { sex: 'M', st: 'normal', x: -1.45, y: 0.10 },
        { sex: 'F', st: 'carrier', x: -0.45, y: 0.10 }, { sex: 'M', st: 'carrier', x: 0.55, y: 0.10 },
        { sex: 'F', st: 'sick', x: 1.50, y: 0.10 },
        // Gen III (y = -1.05)
        { sex: 'M', st: 'normal', x: -0.85, y: -1.05 },
        { sex: 'F', st: 'sick', x: 0.05, y: -1.05 },
        { sex: 'M', st: 'carrier', x: 0.95, y: -1.05 }
      ],
      links: [
        [[-0.55, 1.25], [0.55, 1.25]],
        [[0, 1.25], [0, 0.68]], [[-1.45, 0.68], [1.50, 0.68]],
        [[-1.45, 0.68], [-1.45, 0.10]], [[-0.45, 0.68], [-0.45, 0.10]], [[1.50, 0.68], [1.50, 0.10]],
        [[-0.45, 0.10], [0.55, 0.10]],
        [[0.05, 0.10], [0.05, -0.48]], [[-0.85, -0.48], [0.95, -0.48]],
        [[-0.85, -0.48], [-0.85, -1.05]], [[0.05, -0.48], [0.05, -1.05]], [[0.95, -0.48], [0.95, -1.05]]
      ]
    },
    auto_dom: {
      pola: 'Autosomal Dominan (contoh: Polidaktili / Brachydactyly · P_)',
      ciri: 'Sifat muncul di setiap generasi (vertikal tanpa melompati generasi); penderita memiliki minimal satu orang tua penderita.',
      p1: 'Pp (Penderita) × pp (Normal)',
      prob: '50% anak berikutnya mewarisi alel dominan P (penderita)',
      nodes: [
        { sex: 'M', st: 'sick', x: -0.55, y: 1.25 }, { sex: 'F', st: 'normal', x: 0.55, y: 1.25 },
        { sex: 'M', st: 'normal', x: -1.45, y: 0.10 },
        { sex: 'F', st: 'sick', x: -0.45, y: 0.10 }, { sex: 'M', st: 'normal', x: 0.55, y: 0.10 },
        { sex: 'F', st: 'sick', x: 1.50, y: 0.10 },
        { sex: 'M', st: 'sick', x: -0.85, y: -1.05 },
        { sex: 'F', st: 'normal', x: 0.05, y: -1.05 },
        { sex: 'F', st: 'sick', x: 0.95, y: -1.05 }
      ],
      links: [
        [[-0.55, 1.25], [0.55, 1.25]],
        [[0, 1.25], [0, 0.68]], [[-1.45, 0.68], [1.50, 0.68]],
        [[-1.45, 0.68], [-1.45, 0.10]], [[-0.45, 0.68], [-0.45, 0.10]], [[1.50, 0.68], [1.50, 0.10]],
        [[-0.45, 0.10], [0.55, 0.10]],
        [[0.05, 0.10], [0.05, -0.48]], [[-0.85, -0.48], [0.95, -0.48]],
        [[-0.85, -0.48], [-0.85, -1.05]], [[0.05, -0.48], [0.05, -1.05]], [[0.95, -0.48], [0.95, -1.05]]
      ]
    },
    x_res: {
      pola: 'Terpaut Kromosom X Resesif (contoh: Hemofilia / Buta Warna)',
      ciri: 'Penderita jauh lebih banyak laki-laki (♂); sifat melompat lewat ibu carrier (I-2 → II-2 → cucu ♂ III-2). Tidak diturunkan ayah → putra.',
      p1: 'XᴴY (Normal) × XᴴXʰ (Ibu Carrier)',
      prob: '25% total anak (atau 50% anak laki-laki) penderita XʰY',
      nodes: [
        { sex: 'M', st: 'normal', x: -0.55, y: 1.25 }, { sex: 'F', st: 'carrier', x: 0.55, y: 1.25 },
        { sex: 'M', st: 'sick', x: -1.45, y: 0.10 },
        { sex: 'F', st: 'carrier', x: -0.45, y: 0.10 }, { sex: 'M', st: 'normal', x: 0.55, y: 0.10 },
        { sex: 'M', st: 'normal', x: 1.50, y: 0.10 },
        { sex: 'F', st: 'normal', x: -0.85, y: -1.05 },
        { sex: 'M', st: 'sick', x: 0.05, y: -1.05 },
        { sex: 'F', st: 'carrier', x: 0.95, y: -1.05 }
      ],
      links: [
        [[-0.55, 1.25], [0.55, 1.25]],
        [[0, 1.25], [0, 0.68]], [[-1.45, 0.68], [1.50, 0.68]],
        [[-1.45, 0.68], [-1.45, 0.10]], [[-0.45, 0.68], [-0.45, 0.10]], [[1.50, 0.68], [1.50, 0.10]],
        [[-0.45, 0.10], [0.55, 0.10]],
        [[0.05, 0.10], [0.05, -0.48]], [[-0.85, -0.48], [0.95, -0.48]],
        [[-0.85, -0.48], [-0.85, -1.05]], [[0.05, -0.48], [0.05, -1.05]], [[0.95, -0.48], [0.95, -1.05]]
      ]
    }
  };

  let curPed = 'auto_res', showCarriers = true;
  function rebuildPedigree() {
    while (pedTreeGrp.children.length) pedTreeGrp.remove(pedTreeGrp.children[0]);
    while (pulseGrp.children.length) pulseGrp.remove(pulseGrp.children[0]);
    const c = PED_CASES[curPed];

    // Rak kaca generasi tipis sebagai acuan ruang 3D + badge Gen I, II, III
    const shelfMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.15, transparent: true, opacity: 0.12 });
    const genNames = ['Gen I (P)', 'Gen II (F₁)', 'Gen III (F₂)'];
    [1.04, -0.11, -1.26].forEach((sy, idx) => {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.03, 0.55), shelfMat);
      sh.position.set(0, sy, 0);
      pedTreeGrp.add(sh);
      const gl = makeBadgeSprite(genNames[idx], '#0f172a', '#38bdf8', '#bae6fd', 190, 58);
      gl.position.set(-1.85, sy + 0.22, 0.1);
      pedTreeGrp.add(gl);
    });

    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.72 });
    c.links.forEach(([a, b]) => {
      pedTreeGrp.add(new THREE.Mesh(makeTube([[a[0], a[1], 0], [b[0], b[1], 0]], 0.022, 6, 8), pipeMat));
    });
    c.nodes.forEach((n) => pedTreeGrp.add(makePedNode(n.sex, n.st, n.x, n.y, showCarriers)));

    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.85 })
    );
    pulseGrp.add(bead);

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rped-pola', c.pola);
    set('rped-ciri', c.ciri);
    set('rped-p1', c.p1);
    set('rped-prob', c.prob);
  }

  rebuildPedigree();
  document.querySelectorAll('[data-ped]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-ped]').forEach((b) => b.classList.remove('primary'));
      btn.classList.add('primary');
      curPed = btn.dataset.ped;
      rebuildPedigree();
    });
  });

  const btnCarrier = document.getElementById('ped-carrier');
  if (btnCarrier) {
    btnCarrier.addEventListener('click', () => {
      showCarriers = !showCarriers;
      btnCarrier.classList.toggle('primary', showCarriers);
      btnCarrier.textContent = showCarriers ? '👁️ Pembawa (Carrier) Ditampilkan' : '🙈 Pembawa (Carrier) Disembunyikan';
      rebuildPedigree();
    });
  }

  vPed.onFrame((t) => {
    if (pulseGrp.children.length) {
      const p = (t * 0.45) % 1;
      const y = 1.25 - p * 2.30;
      const x = Math.sin(p * Math.PI) * 0.05;
      pulseGrp.children[0].position.set(x, y, 0.06);
    }
  });
});
