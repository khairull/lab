/* =========================================================================
   LAB BIOLOGI 3D — SISTEM PERNAPASAN MANUSIA (Kelas XI · Fase F)
   1. Anatomi Paru & Saluran Napas 3D (Real BodyParts3D lungs.glb + Laring + Diafragma)
   2. Zoom Alveolus & Pertukaran Gas O2/CO2 3D (Difusi Tekanan Parsial)
   3. Mekanisme Pernapasan Dada vs Perut 3D (Sangkar Rusuk, Paru, Diafragma, Aliran Udara)
   4. Spirometer Virtual (Spirogram TV, IRV, ERV, RV, Kapasitas Vital & Total)
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  /* =======================================================================
     1. ANATOMI PARU & SALURAN NAPAS 3D (8 BAGIAN LEPAS-PASANG)
     ======================================================================= */
  const vParu = createViewer({
    stage: 'stage-paru',
    toolbar: 'tb-paru',
    challenge: 'chal-paru',
    partList: 'parts-paru',
    inspector: 'insp-paru',
    badge: '🫁 Anatomi Paru-paru Nyata (BodyParts3D) · Klik lobus/organ untuk lepas-pasang',
    cam: { pos: [0.2, 0.25, 5.35], target: [0, 0.18, 0] }
  });

  const LUNG_GROUPS = [
    {
      id: 'trakea', nameId: 'Trakea & Bronkus Primer', nameLatin: 'Trachea & Bronchi principales',
      layer: 'Saluran Napas', color: '#cbd5e1', mat: 'trachea',
      explode: [0, 0.85, 0], detach: [0, 1.7, 0.2],
      match: (n) => n === 'fma7394',
      structure: 'Tabung saluran napas (±11 cm) yang diperkuat 16–20 cincin tulang rawan hialin berbentuk huruf C dan dilapisi epitel bersilia.',
      func: 'Menghantarkan udara ke bronkus kanan dan kiri serta menyaring debu menggunakan lendir dan gerakan silia ke atas.',
      clinical: 'Cincin kartilago mencegah trakea kolaps saat tekanan intratoraks turun ketika inspirasi.'
    },
    {
      id: 'kanan-atas', nameId: 'Lobus Atas Paru Kanan', nameLatin: 'Lobus superior pulmonis dextri',
      layer: 'Paru Kanan (3 Lobus)', color: '#fda4af', mat: 'lung',
      explode: [-0.95, 0.6, 0], detach: [-1.95, 1.1, 0.2],
      match: (n) => ['fma7338', 'fma7339', 'fma7359'].includes(n),
      structure: 'Bagian puncak (apeks) paru kanan yang terletak di atas fisura horizontalis.',
      func: 'Menerima cabang bronkus lobaris superior kanan untuk pertukaran gas oksigen dan karbon dioksida.',
      clinical: 'Lobus atas paru sering menjadi lokasi awal lesi tuberkulosis (TBC) paru karena ventilasi oksigennya tinggi.'
    },
    {
      id: 'kanan-tengah', nameId: 'Lobus Tengah Paru Kanan', nameLatin: 'Lobus medius pulmonis dextri',
      layer: 'Paru Kanan (3 Lobus)', color: '#fb7185', mat: 'lung',
      explode: [-1.05, 0, 0.45], detach: [-2.1, 0.1, 0.6],
      match: (n) => ['fma7361', 'fma7360'].includes(n),
      structure: 'Lobus khas yang hanya dimiliki paru-paru kanan, terjepit di antara fisura horizontalis dan fisura oblik.',
      func: 'Berperan dalam ekspansi kapasitas udara sisi kanan rongga dada.',
      clinical: 'Paru kanan memiliki 3 lobus dan lebih lebar, sedangkan paru kiri hanya 2 lobus.'
    },
    {
      id: 'kanan-bawah', nameId: 'Lobus Bawah Paru Kanan', nameLatin: 'Lobus inferior pulmonis dextri',
      layer: 'Paru Kanan (3 Lobus)', color: '#f43f5e', mat: 'lung',
      explode: [-0.95, -0.55, -0.2], detach: [-1.9, -0.95, -0.2],
      match: (n) => ['fma7366', 'fma7364', 'fma7363', 'fma7362'].includes(n),
      structure: 'Lobus terbesar paru kanan yang dasarnya cekung menempel tepat di atas kubah diafragma kanan (di atas hati).',
      func: 'Menampung bagian terbesar aliran udara dan perfusi darah kapiler paru kanan.',
      clinical: 'Cairan efusi pleura cenderung menggenang terlebih dahulu di sudut bawah lobus ini.'
    },
    {
      id: 'kiri-atas', nameId: 'Lobus Atas Paru Kiri', nameLatin: 'Lobus superior pulmonis sinistri',
      layer: 'Paru Kiri (2 Lobus)', color: '#f9a8d4', mat: 'lung',
      explode: [0.95, 0.5, 0], detach: [1.95, 1.0, 0.2],
      match: (n) => ['fma7372', 'fma7373', 'fma7374', 'fma7375'].includes(n),
      structure: 'Lobus atas paru kiri yang tepi medialnya berlekuk membentuk takik jantung (cardiac notch) untuk ruang jantung.',
      func: 'Menjalankan pertukaran gas di sisi kiri atas sekaligus memberi ruang bagi ventrikel kiri jantung.',
      clinical: 'Paru kiri berukuran sedikit lebih sempit dan hanya berlobus dua karena berbagi ruang dengan jantung.'
    },
    {
      id: 'kiri-bawah', nameId: 'Lobus Bawah Paru Kiri', nameLatin: 'Lobus inferior pulmonis sinistri',
      layer: 'Paru Kiri (2 Lobus)', color: '#ec4899', mat: 'lung',
      explode: [0.95, -0.55, -0.2], detach: [1.95, -0.95, -0.2],
      match: (n) => ['fma7376', 'fma7378', 'fma7379', 'fma7380'].includes(n),
      structure: 'Lobus bawah paru kiri yang dipisahkan oleh fisura oblik dari lobus atas kiri.',
      func: 'Mengoptimalkan pertukaran O₂ dan CO₂ pada bagian dasar rongga toraks kiri.',
      clinical: 'Suara napas pada lobus ini didengarkan dokter lewat stetoskop di punggung kiri bawah.'
    },
    {
      id: 'pleura', nameId: 'Selaput Pleura (Kanan & Kiri)', nameLatin: 'Pleura visceralis & parietalis',
      layer: 'Pembungkus Paru', color: '#7dd3fc', mat: 'cartilage',
      explode: [0, 0.15, 0.9], detach: [0, 1.3, 1.3],
      match: (n) => ['fma26661', 'fma26662'].includes(n),
      structure: 'Selaput ganda licin berisi cairan pleura bertekanan negatif yang membungkus masing-masing paru.',
      func: 'Mengurangi gesekan saat paru mengembang-mengempis terhadap dinding dada dan menjaga paru tetap menempel mengembang.',
      clinical: 'Masuknya udara ke rongga pleura (pneumotoraks) menyebabkan paru kolaps (mengempis).'
    }
  ];

  function makeDoubleDomeDiaphragm() {
    const g = new THREE.Group();
    const musM = makeOrganicMaterial('muscle');
    const tendM = makeOrganicMaterial('valve');
    const domeR = new THREE.Mesh(new THREE.SphereGeometry(0.74, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), musM);
    domeR.scale.set(1.05, 0.52, 0.92); domeR.position.set(-0.52, -1.05, 0);
    const domeL = new THREE.Mesh(new THREE.SphereGeometry(0.70, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), musM);
    domeL.scale.set(1.02, 0.45, 0.90); domeL.position.set(0.50, -1.12, 0);
    const tendon = new THREE.Mesh(makeOrganicBlob(0.45, 0.08, 0.38, 18, 2, 0.05), tendM);
    tendon.position.set(0, -0.88, 0.05);
    g.add(domeR, domeL, tendon);
    return g;
  }

  let paruPending = 2;
  function paruStepDone() { paruPending--; if (paruPending <= 0) vParu.finalize(); }

  function addDiaphragmPart() {
    const diaMesh = makeDoubleDomeDiaphragm();
    vParu.registerPart({
      id: 'diafragma', mesh: diaMesh, nameId: 'Otot Diafragma (Kubah Ganda)', nameLatin: 'Diaphragma thoracis',
      layer: 'Otot Pernapasan Utama', color: '#dc2626', explodeVec: [0, -0.95, 0], detachVec: [0, -1.85, 0.3],
      pinAnchor: [0, -0.88, 0.35],
      structure: 'Sekat otot lurik berbentuk dua kubah (kanan sedikit lebih tinggi karena hati) dengan pusat tendon fibrosa.',
      func: 'Berkontraksi mendatar ke bawah saat inspirasi (menarik udara masuk) dan berelaksasi melengkung ke atas saat ekspirasi.',
      clinical: 'Kontraksi kejang mendadak diafragma menyebabkan cegukan.'
    });
  }

  vParu.loadGLB('../../assets/models/sistem-pernapasan/lungs.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.6 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);

    const groups = {};
    LUNG_GROUPS.forEach((lg) => { groups[lg.id] = new THREE.Group(); });

    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      const target = LUNG_GROUPS.find((lg) => lg.match(n));
      if (!target) return;
      const isPleura = target.id === 'pleura';
      m.material = makeOrganicMaterial(target.mat, isPleura ? { transparent: true, opacity: 0.24, depthWrite: false } : {});
      m.scale.setScalar(scale);
      m.position.copy(offset);
      groups[target.id].add(m);
    });

    LUNG_GROUPS.forEach((lg) => {
      const g = groups[lg.id];
      if (!g.children.length) return;
      const b = new THREE.Box3().setFromObject(g);
      const c = b.getCenter(new THREE.Vector3());
      vParu.registerPart({
        id: lg.id, mesh: g, nameId: lg.nameId, nameLatin: lg.nameLatin, layer: lg.layer, color: lg.color,
        explodeVec: lg.explode, detachVec: lg.detach, pinAnchor: [c.x, c.y, c.z],
        structure: lg.structure, func: lg.func, clinical: lg.clinical
      });
    });

    addDiaphragmPart();
    paruStepDone();
  }, function () {
    const rL = new THREE.Mesh(makeOrganicBlob(0.55, 0.95, 0.55, 24, 1), makeOrganicMaterial('lung')); rL.position.set(-0.65, 0, 0);
    const lL = new THREE.Mesh(makeOrganicBlob(0.5, 0.92, 0.52, 24, 2), makeOrganicMaterial('lung')); lL.position.set(0.65, 0, 0);
    vParu.registerPart({ id: 'kanan-atas', mesh: rL, ...LUNG_GROUPS[1] });
    vParu.registerPart({ id: 'kiri-atas', mesh: lL, ...LUNG_GROUPS[4] });
    addDiaphragmPart();
    paruStepDone();
  });

  // Muat Laring & Epiglotis asli dari larynx.glb di puncak trakea
  vParu.loadGLB('../../assets/models/sistem-pernapasan/larynx.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 0.72 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale).add(new THREE.Vector3(0, 1.48, -0.1));

    const larGrp = new THREE.Group();
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      m.material = makeOrganicMaterial(n.includes('muscle') ? 'muscle' : (n.includes('thyroid-gland') ? 'dermis' : 'trachea'));
      m.scale.setScalar(scale);
      m.position.copy(offset);
      larGrp.add(m);
    });
    const b = new THREE.Box3().setFromObject(larGrp);
    const c = b.getCenter(new THREE.Vector3());
    vParu.registerPart({
      id: 'laring-epiglotis', mesh: larGrp, nameId: 'Laring, Pita Suara & Epiglotis (BodyParts3D)', nameLatin: 'Larynx & Epiglottis',
      layer: 'Saluran Napas Atas', color: '#93c5fd', explodeVec: [0, 1.15, 0], detachVec: [-1.3, 1.75, 0.2],
      pinAnchor: [c.x, c.y, c.z],
      structure: 'Kotak suara bertulang rawan tiroid & krikoid dengan pita suara sejati serta katup epiglotis di puncaknya.',
      func: 'Epiglotis menutup saluran napas saat menelan makanan agar tidak tersedak, sementara pita suara bergetar menghasilkan suara.',
      clinical: 'Peradangan laring (laringitis) menyebabkan suara serak hingga hilang.'
    });
    paruStepDone();
  }, function () { paruStepDone(); });

  /* =======================================================================
     2. ZOOM ALVEOLUS & DIFUSI GAS O2/CO2 3D
     ======================================================================= */
  const vAlv = createViewer({
    stage: 'stage-alveolus',
    toolbar: 'tb-alveolus',
    challenge: 'chal-alveolus',
    partList: 'parts-alveolus',
    inspector: 'insp-alveolus',
    badge: '🫧 Alveolus & Kapiler Paru 3D · Biru = O₂ (Masuk Darah) · Oranye = CO₂ (Keluar)',
    cam: { pos: [0.6, 0.9, 4.2], target: [0, 0, 0] }
  });

  // Bronkiolus bercabang dengan otot polos melingkar
  const bronkMesh = new THREE.Group();
  const brM = makeOrganicMaterial('trachea');
  const stemBr = new THREE.Mesh(makeTube([[0, 1.35, 0], [0, 0.65, 0], [-0.32, 0.35, 0]], 0.12, 18, 12), brM);
  const brR = new THREE.Mesh(makeTube([[0, 0.65, 0], [0.32, 0.35, 0]], 0.10, 14, 12), brM);
  bronkMesh.add(stemBr, brR);

  // Gugus 14 kantung alveolus menyerupai anggur dengan 1 kantung depan terbelah memperlihatkan pori-pori Kohn
  const alvGrp = new THREE.Group();
  const alvMat = makeOrganicMaterial('lung', { color: 0xfecdd3, transparent: true, opacity: 0.78 });
  const alvCutMat = makeOrganicMaterial('lung', { color: 0xfecdd3, transparent: true, opacity: 0.42, depthWrite: false });
  const sacCoords = [
    [-0.55, 0.18, 0.08], [-0.32, 0.25, -0.2], [-0.48, -0.15, 0.25], [-0.18, -0.05, -0.32],
    [-0.28, -0.42, 0.05], [-0.55, -0.38, -0.15], [0.55, 0.18, -0.08], [0.32, 0.22, 0.2],
    [0.48, -0.15, -0.22], [0.18, -0.08, 0.32], [0.28, -0.42, -0.05], [0.55, -0.38, 0.15]
  ];
  sacCoords.forEach((p, idx) => {
    const s = new THREE.Mesh(makeOrganicBlob(0.24, 0.23, 0.24, 18, idx + 1, 0.06), alvMat);
    s.position.set(...p);
    alvGrp.add(s);
  });
  const frontCut = new THREE.Mesh(new THREE.SphereGeometry(0.30, 22, 16, 0, Math.PI * 1.4, 0, Math.PI), alvCutMat);
  frontCut.position.set(0, -0.12, 0.12);
  alvGrp.add(frontCut);

  // Anyaman kapiler darah paru (Arteriol biru miskin O2 -> jaring kapiler -> Venula merah kaya O2)
  const capAlv = new THREE.Group();
  const capBlue = new THREE.Mesh(makeTube([[-1.45, -0.65, 0.32], [-0.75, -0.25, 0.48], [-0.25, 0.08, 0.52], [0, 0.15, 0.48]], 0.065, 28, 10), makeOrganicMaterial('vein'));
  const capRed = new THREE.Mesh(makeTube([[0, 0.15, 0.48], [0.35, -0.05, 0.52], [0.78, -0.32, 0.44], [1.45, -0.65, 0.28]], 0.065, 28, 10), makeOrganicMaterial('artery'));
  const capNet = new THREE.Mesh(makeTube([[-0.52, -0.45, 0.35], [0, -0.35, 0.50], [0.52, -0.45, 0.35]], 0.042, 22, 8), makeOrganicMaterial('artery', { color: 0xa855f7 }));
  capAlv.add(capBlue, capRed, capNet);

  const gasGrp = new THREE.Group();
  const o2Balls = [], co2Balls = [];
  const o2M = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65 });
  const co2M = new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xea580c, emissiveIntensity: 0.65 });
  for (let i = 0; i < 6; i++) {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), o2M);
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), co2M);
    gasGrp.add(o, c);
    o2Balls.push({ mesh: o, ph: i / 6 });
    co2Balls.push({ mesh: c, ph: i / 6 });
  }

  vAlv.registerPart({
    id: 'bronkiolus', mesh: bronkMesh, nameId: 'Bronkiolus Respiratorius', nameLatin: 'Bronchiolus respiratorius',
    layer: 'Saluran Ujung', color: '#cbd5e1', explodeVec: [0, 0.85, 0], detachVec: [0, 1.65, 0], pinAnchor: [0, 1.05, 0],
    structure: 'Percabangan saluran udara paling halus tanpa cincin tulang rawan yang bermuara langsung ke kantung alveolus.',
    func: 'Menyalurkan udara segar dari bronkus menuju jutaan gelembung alveolus.',
    clinical: 'Penyempitan otot polos bronkiolus memicu sesak napas pada serangan asma.'
  });
  vAlv.registerPart({
    id: 'sakus-alveolus', mesh: alvGrp, nameId: 'Kantung Alveolus (Epitel Pipih)', nameLatin: 'Sacculus alveolaris',
    layer: 'Area Pertukaran Gas', color: '#fecdd3', explodeVec: [0, 0.2, -0.6], detachVec: [-1.6, 0.5, -0.3], pinAnchor: [-0.42, 0.25, 0.1],
    structure: 'Gugusan gelembung mikroskopik berdinding epitel pipih selapis super tipis (±0,5 µm) dilapisi cairan surfaktan.',
    func: 'Memungkinkan difusi gas O₂ dan CO₂ secara cepat menuruni gradien tekanan parsial; surfaktan menjaga alveolus tidak kuncup.',
    clinical: 'Kerusakan dinding alveolus akibat asap rokok memperkecil luas pertukaran gas (emfisema).'
  });
  vAlv.registerPart({
    id: 'kapiler-alveolus', mesh: capAlv, nameId: 'Kapiler Darah Paru', nameLatin: 'Vas capillare alveolare',
    layer: 'Pembuluh Darah Paru', color: '#ef4444', explodeVec: [0, -0.75, 0.6], detachVec: [1.65, -0.8, 0.5], pinAnchor: [0, -0.1, 0.65],
    structure: 'Pembuluh kapiler sempit yang memeluk erat permukaan luar setiap gelembung alveolus.',
    func: 'Melepaskan CO₂ dari darah menuju alveolus dan mengikat O₂ ke hemoglobin eritrosit menjadi HbO₂.',
    clinical: 'Penumpukan cairan di ruang alveolus (edema paru) memperlambat difusi O₂ ke kapiler.'
  });
  vAlv.registerPart({
    id: 'difusi-gas', mesh: gasGrp, nameId: 'Difusi Gas O₂ & CO₂', nameLatin: 'Diffusio gasorum',
    layer: 'Pertukaran Gas', color: '#38bdf8', explodeVec: [0, 0.1, 0.9], detachVec: [0, -1.4, 1.1], pinAnchor: [0.3, 0, 0.45],
    structure: 'Partikel biru = O₂ berdifusi dari pO₂ tinggi di alveolus (104 mmHg) ke kapiler (40 mmHg). Partikel oranye = CO₂ dari kapiler (45 mmHg) ke alveolus (40 mmHg).',
    func: 'Menjaga kadar oksigen arteri tetap optimal (±95–100 mmHg) dan membuang kelebihan CO₂ agar pH darah stabil.',
    clinical: 'Di puncak gunung bertekanan udara rendah, pO₂ alveolus turun sehingga laju difusi O₂ melambat.'
  });
  vAlv.finalize();

  let po2Val = 104;
  const po2Sl = document.getElementById('a-po2');
  const po2Out = document.getElementById('o-po2');
  if (po2Sl) {
    po2Sl.addEventListener('input', () => {
      po2Val = Number(po2Sl.value);
      if (po2Out) po2Out.textContent = po2Val + ' mmHg';
      const el = document.getElementById('ra-grad');
      if (el) el.textContent = (po2Val - 40) + ' mmHg (' + (po2Val > 85 ? 'Difusi Cepat' : 'Hipoksia / Lambat') + ')';
    });
  }

  vAlv.onFrame((t) => {
    const rate = Math.max(0.1, (po2Val - 40) / 64) * 0.35;
    for (let i = 0; i < o2Balls.length; i++) {
      const p1 = (t * rate + o2Balls[i].ph) % 1;
      o2Balls[i].mesh.position.set(-0.3 + i * 0.12, 0.25 - p1 * 0.55, 0.25 + p1 * 0.4);
      const p2 = (t * 0.28 + co2Balls[i].ph) % 1;
      co2Balls[i].mesh.position.set(0.3 - i * 0.12, -0.3 + p2 * 0.55, 0.65 - p2 * 0.4);
    }
  });

  /* =======================================================================
     3. MEKANISME PERNAPASAN DADA VS PERUT 3D (MENGGUNAKAN PARU BODYPARTS3D ASLI!)
     ======================================================================= */
  const vNapas = createViewer({
    stage: 'stage-napas',
    dissectable: false,
    badge: '🌬️ Simulasi Mekanisme Inspirasi & Ekspirasi 3D (Paru BodyParts3D)',
    cam: { pos: [0.4, 0.35, 4.4], target: [0, 0, 0] }
  });

  const ribGrp = new THREE.Group();
  const boneM = makeOrganicMaterial('bone');
  const sternum = new THREE.Mesh(makeOrganicBlob(0.11, 0.75, 0.06, 16, 1, 0.04), boneM);
  sternum.position.set(0, 0.12, 0.86);
  ribGrp.add(sternum);
  for (let i = 0; i < 6; i++) {
    const rad = 1.24 - Math.abs(i - 2.5) * 0.085;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.036, 8, 32, Math.PI * 1.55), boneM);
    rib.rotation.x = Math.PI / 2;
    rib.rotation.z = -Math.PI * 0.27;
    rib.scale.set(1.18, 0.88, 1);
    rib.position.y = 0.68 - i * 0.25;
    ribGrp.add(rib);
  }

  const realLungsNapas = new THREE.Group();
  vNapas.loadGLB('../../assets/models/sistem-pernapasan/lungs.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 1.88 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale).add(new THREE.Vector3(0, 0.14, 0));
    root.traverse((m) => {
      if (!m.isMesh) return;
      const n = (m.name || '').toLowerCase();
      if (n === 'fma26661' || n === 'fma26662') { m.visible = false; return; }
      m.material = makeOrganicMaterial(n === 'fma7394' ? 'trachea' : 'lung', { transparent: true, opacity: 0.78 });
      m.scale.setScalar(scale);
      m.position.copy(offset);
    });
    realLungsNapas.add(root);
  }, function () {
    const l1 = new THREE.Mesh(makeOrganicBlob(0.45, 0.75, 0.45, 20, 1), makeOrganicMaterial('lung')); l1.position.set(-0.48, 0.1, 0);
    const l2 = new THREE.Mesh(makeOrganicBlob(0.42, 0.72, 0.42, 20, 2), makeOrganicMaterial('lung')); l2.position.set(0.48, 0.1, 0);
    realLungsNapas.add(l1, l2);
  });

  const diaNapas = makeDoubleDomeDiaphragm();
  diaNapas.scale.setScalar(0.85);
  diaNapas.position.y = -0.05;

  const airBalls = [];
  const airMat = new THREE.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x0d9488, emissiveIntensity: 0.65 });
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), airMat);
    vNapas.modelRoot.add(b);
    airBalls.push(b);
  }
  vNapas.modelRoot.add(ribGrp, realLungsNapas, diaNapas);

  let breathMode = 'perut';
  let rrBpm = 16;
  const bModeSel = document.getElementById('n-mode');
  const bRrSl = document.getElementById('n-rr');
  const bRrOut = document.getElementById('o-nrr');
  if (bModeSel) bModeSel.addEventListener('change', () => { breathMode = bModeSel.value; });
  if (bRrSl) bRrSl.addEventListener('input', () => { rrBpm = Number(bRrSl.value); if (bRrOut) bRrOut.textContent = rrBpm + ' /mnt'; });

  vNapas.onFrame((t) => {
    const cyc = (t * (rrBpm / 60)) % 1;
    const insp = 0.5 - 0.5 * Math.cos(cyc * Math.PI * 2);
    const isInspirasi = cyc < 0.5;

    if (breathMode === 'dada') {
      ribGrp.rotation.x = -0.18 * insp;
      ribGrp.position.y = 0.12 * insp;
      diaNapas.position.y = -0.05 - 0.06 * insp;
      diaNapas.scale.y = 0.85 - 0.10 * insp;
    } else {
      ribGrp.rotation.x = -0.05 * insp;
      ribGrp.position.y = 0.03 * insp;
      diaNapas.position.y = -0.05 - 0.24 * insp;
      diaNapas.scale.y = 0.85 - 0.34 * insp;
    }
    const lScale = 1 + 0.14 * insp;
    realLungsNapas.scale.set(lScale, 1 + 0.11 * insp, lScale);

    for (let i = 0; i < airBalls.length; i++) {
      const f = ((t * (rrBpm / 60) * 2 + i / airBalls.length) % 1);
      const y = isInspirasi ? (1.45 - f * 1.15) : (0.30 + f * 1.15);
      airBalls[i].position.set((i % 2 - 0.5) * 0.04, y, -0.08);
    }

    const pInt = (760 - 2.5 * insp).toFixed(1);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rn-fase', isInspirasi ? 'Inspirasi (Udara Masuk)' : 'Ekspirasi (Udara Keluar)');
    set('rn-tekanan', pInt + ' mmHg');
    set('rn-otot', breathMode === 'dada' ? (isInspirasi ? 'Antar-rusuk luar kontraksi' : 'Antar-rusuk luar relaksasi')
                                         : (isInspirasi ? 'Diafragma kontraksi (mendatar)' : 'Diafragma relaksasi (melengkung)'));
  });

  /* =======================================================================
     4. SPIROMETER VIRTUAL (VOLUME & KAPASITAS PARU)
     ======================================================================= */
  const spCanvas = document.getElementById('cv-spiro');
  const spData = new Array(220).fill(2650);
  let spMode = 'tv';
  let spPhase = 0;

  document.querySelectorAll('[data-spiro]').forEach((btn) => {
    btn.addEventListener('click', () => {
      spMode = btn.getAttribute('data-spiro');
      spPhase = 0;
    });
  });

  function stepSpiro() {
    requestAnimationFrame(stepSpiro);
    if (!spCanvas || spCanvas.offsetParent === null) return;

    spPhase += 0.045;
    let vol = 2650 + Math.sin(spPhase) * 250; // TV 500 mL (2400..2900)
    if (spMode === 'irv') {
      vol = 2650 + Math.max(0, Math.sin(spPhase * 0.65)) * 3150;
      if (spPhase > Math.PI * 1.55) spMode = 'tv';
    } else if (spMode === 'erv') {
      vol = 2650 - Math.max(0, Math.sin(spPhase * 0.65)) * 1450;
      if (spPhase > Math.PI * 1.55) spMode = 'tv';
    } else if (spMode === 'vc') {
      vol = 2650 + Math.sin(spPhase * 0.6) * 1800 + 600;
      if (spPhase > Math.PI * 3.3) spMode = 'tv';
    }
    spData.push(vol);
    if (spData.length > 220) spData.shift();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = spCanvas.clientWidth, h = spCanvas.clientHeight;
    if (w < 20 || h < 20) return;
    if (spCanvas.width !== Math.round(w * dpr) || spCanvas.height !== Math.round(h * dpr)) {
      spCanvas.width = Math.round(w * dpr);
      spCanvas.height = Math.round(h * dpr);
    }
    const ctx = spCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#07101f';
    ctx.fillRect(0, 0, w, h);

    // Garis batas RV (1200 mL) dan TLC (6000 mL)
    const yOf = (ml) => h - 24 - ((ml - 500) / 5800) * (h - 50);
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(0, yOf(1200)); ctx.lineTo(w, yOf(1200)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fdba74'; ctx.font = '600 11px Inter, sans-serif';
    ctx.fillText('Volume Residu (RV) = 1.200 mL (Udara sisa tidak dapat diembuskan)', 12, yOf(1200) - 5);

    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < spData.length; i++) {
      const x = (i / (spData.length - 1)) * (w - 20) + 10;
      const y = yOf(spData[i]);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#99f6e4';
    ctx.font = '700 13px Inter, sans-serif';
    ctx.fillText('Spirogram Paru · Volume Aktif: ' + Math.round(vol) + ' mL', 12, 22);
  }
  requestAnimationFrame(stepSpiro);
});
