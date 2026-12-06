/* =========================================================================
   LAB BIOLOGI 3D — BAKTERI & JAMUR (Kelas X · Fase E)
   1. Sel Prokariotik 3D (8 komponen lepas-pasang: Kapsul, Peptidoglikan, Membran+Mesosom, Nukleoid, Plasmid, Ribosom, Pili, Flagela)
   2. Simulasi 3D Pewarnaan Gram (Dinding Gram+ vs Gram− melalui 4 tahap reagen)
   3. Anatomi Jamur Basidiomycota & Hifa 3D (6 komponen lepas-pasang: Pileus, Lamela, Anulus, Stipe, Volva, Miselium+Spora)
   4. Mikroskop Binokuler 3D + Bidang Pandang Preparat Interaktif
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  /* =======================================================================
     1. SEL PROKARIOTIK 3D (BAKTERI BACILLUS CUTAWAY · 8 BAGIAN LEPAS-PASANG)
     ======================================================================= */
  const vBak = createViewer({
    stage: 'stage-bak',
    toolbar: 'tb-bak',
    challenge: 'chal-bak',
    partList: 'parts-bak',
    inspector: 'insp-bak',
    badge: '🦠 Sel Prokariotik 3D Cutaway · Klik kapsul, nukleoid, plasmid, atau flagela',
    cam: { pos: [0.4, 1.35, 5.65], target: [0.22, 0, 0] }
  });

  function makeCapsuleShellPoints(r, halfLen) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI * 0.5 + (i / 10) * Math.PI * 0.5;
      pts.push(new THREE.Vector2(Math.cos(a) * r, -halfLen + Math.sin(a) * r));
    }
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * Math.PI * 0.5;
      pts.push(new THREE.Vector2(Math.cos(a) * r, halfLen + Math.sin(a) * r));
    }
    return pts;
  }

  // 1. Kapsul Luar (Glikokaliks Transparan)
  const capBak = new THREE.Mesh(
    new THREE.LatheGeometry(makeCapsuleShellPoints(0.84, 0.9), 28, 0.6, Math.PI * 1.45),
    makeOrganicMaterial('cartilage', { color: 0x34d399, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide })
  );
  capBak.rotation.z = -Math.PI / 2;

  // 2. Dinding Sel Peptidoglikan
  const wallBak = new THREE.Mesh(
    new THREE.LatheGeometry(makeCapsuleShellPoints(0.76, 0.86), 28, 0.6, Math.PI * 1.45),
    makeOrganicMaterial('peptidoglycan', { side: THREE.DoubleSide })
  );
  wallBak.rotation.z = -Math.PI / 2;

  // 3. Membran Plasma + Lipatan Mesosom
  const memBakGrp = new THREE.Group();
  const memShell = new THREE.Mesh(
    new THREE.LatheGeometry(makeCapsuleShellPoints(0.68, 0.82), 28, 0.6, Math.PI * 1.45),
    makeOrganicMaterial('membrane', { color: 0xf59e0b, side: THREE.DoubleSide })
  );
  memShell.rotation.z = -Math.PI / 2;
  const mesosome = new THREE.Mesh(makeOrganicBlob(0.18, 0.22, 0.16, 16, 4, 0.14), makeOrganicMaterial('golgi', { color: 0xfbbf24 }));
  mesosome.position.set(0.35, 0.42, -0.05);
  memBakGrp.add(memShell, mesosome);

  // 4. Nukleoid (DNA Kromosom Sirkular Terpilin Tanpa Membran Inti)
  const nukleoid = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.36, 0.036, 72, 10, 3, 5),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35 })
  );
  nukleoid.scale.set(1.45, 0.72, 0.72);
  nukleoid.position.set(-0.22, 0, 0);

  // 5. Plasmid (Cincin DNA Ekstrakromosomal)
  const plasmidGrp = new THREE.Group();
  const plMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.6 });
  const pl1 = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.024, 10, 22), plMat);
  pl1.position.set(0.65, -0.15, 0.15); pl1.rotation.set(0.5, 0.4, 0);
  const pl2 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 18), plMat);
  pl2.position.set(0.82, 0.18, -0.1); pl2.rotation.set(-0.4, 0.6, 0.3);
  plasmidGrp.add(pl1, pl2);

  // 6. Ribosom 70S
  const riboBak = new THREE.Group();
  const rbMat = makeOrganicMaterial('ribosome');
  [[-0.95, 0.22, 0.15], [-0.85, -0.26, -0.12], [0.42, -0.32, 0.25], [0.95, -0.05, 0.2], [0.1, 0.35, 0.25], [-0.55, 0.3, -0.22]].forEach((rp) => {
    const r = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), rbMat);
    r.position.set(...rp);
    riboBak.add(r);
  });

  // 7. Pili / Fimbriae
  const piliGrp = new THREE.Group();
  const pilMat = makeOrganicMaterial('valve', { color: 0xa7f3d0 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x = -0.9 + (i % 5) * 0.45;
    const dir = new THREE.Vector3(0, Math.cos(a), Math.sin(a));
    if (dir.z > 0.3 && Math.abs(x) < 0.7) continue; // jaga bukaan depan
    const seg = new THREE.Mesh(makeTube([[x, dir.y * 0.82, dir.z * 0.82], [x + (i % 2 ? 0.1 : -0.1), dir.y * 1.18, dir.z * 1.18]], 0.016, 8, 6), pilMat);
    piliGrp.add(seg);
  }

  // 8. Flagela Heliks + Basal Body
  const flagGrp = new THREE.Group();
  const flMat = makeOrganicMaterial('artery', { color: 0x2dd4bf });
  const basal = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 12), makeOrganicMaterial('capsid'));
  basal.rotation.z = Math.PI / 2; basal.position.set(1.62, 0, 0);
  const flPts = [];
  for (let i = 0; i <= 32; i++) {
    const u = i / 32;
    const a = u * Math.PI * 5;
    flPts.push([1.68 + u * 1.25, Math.sin(a) * 0.26 * (0.3 + u * 0.7), Math.cos(a) * 0.26 * (0.3 + u * 0.7)]);
  }
  const flagTube = new THREE.Mesh(makeTube(flPts, 0.032, 48, 8), flMat);
  flagGrp.add(basal, flagTube);

  vBak.registerPart({
    id: 'kapsul-bak', mesh: capBak, nameId: 'Kapsul (Glikokaliks)', nameLatin: 'Capsula',
    layer: 'Pelindung Terluar', color: '#34d399', explodeVec: [0, 0.85, 0], detachVec: [-1.6, 1.45, 0.3], pinAnchor: [-1.1, 0.82, 0],
    structure: 'Lapisan lendir polisakarida kental di sebelah luar dinding sel (hanya ada pada bakteri tertentu).',
    func: 'Melindungi bakteri patogen dari fagositosis sel darah putih serta kekeringan.',
    clinical: 'Bakteri berkapsul (mis. Streptococcus pneumoniae) umumnya bersifat lebih virulen.'
  });
  vBak.registerPart({
    id: 'dinding-bak', mesh: wallBak, nameId: 'Dinding Sel Peptidoglikan', nameLatin: 'Paries cellularis',
    layer: 'Rangka Kaku Sel', color: '#7c3aed', explodeVec: [-0.7, 0.35, 0], detachVec: [-1.85, 0.45, 0.2], pinAnchor: [-0.4, 0.76, -0.1],
    structure: 'Rangkaian rantai gula NAG–NAM yang diikat silang rantai pendek asam amino (peptidoglikan).',
    func: 'Menjaga bentuk sel bakteri tetap kokoh dan mencegah sel meledak (lisis osmotik) di lingkungan hipotonik.',
    clinical: 'Antibiotik penisilin merusak ikatan silang peptidoglikan tanpa melukai sel manusia (karena sel manusia tidak punya peptidoglikan).'
  });
  vBak.registerPart({
    id: 'membran-mesosom', mesh: memBakGrp, nameId: 'Membran Plasma & Mesosom', nameLatin: 'Membrana & Mesosoma',
    layer: 'Transpor & Respirasi', color: '#f59e0b', explodeVec: [0, -0.75, 0], detachVec: [0, -1.5, 0.3], pinAnchor: [0.35, 0.55, 0.2],
    structure: 'Fosfolipid bilayer elastis dengan lekukan masuk ke sitoplasma bernama mesosom.',
    func: 'Mengatur keluar-masuk zat selektif; mesosom membawa enzim respirasi penghasil ATP dan membantu pembelahan nukleoid.',
    clinical: '-'
  });
  vBak.registerPart({
    id: 'nukleoid', mesh: nukleoid, nameId: 'Nukleoid (DNA Kromosom Utama)', nameLatin: 'Nucleoidum',
    layer: 'Pusat Genetik', color: '#38bdf8', explodeVec: [-0.3, 0.1, 0.9], detachVec: [-1.4, -1.0, 0.7], pinAnchor: [-0.35, 0.15, 0.3],
    structure: 'Satu molekul DNA sirkular untai ganda melilit rapat di sitoplasma tanpa selubung membran inti.',
    func: 'Mengendalikan seluruh sintesis protein esensial serta reproduksi pembelahan biner bakteri.',
    clinical: 'Tidak adanya membran inti memungkinkan transkripsi dan translasi berlangsung hampir bersamaan.'
  });
  vBak.registerPart({
    id: 'plasmid', mesh: plasmidGrp, nameId: 'Plasmid (DNA Sirkular Kecil)', nameLatin: 'Plasmidum',
    layer: 'Gen Tambahan & Rekayasa', color: '#facc15', explodeVec: [0.4, 0.3, 0.9], detachVec: [1.4, -1.1, 0.7], pinAnchor: [0.72, -0.15, 0.2],
    structure: 'Cincin DNA kecil ekstrakromosomal yang bereplikasi mandiri di sitoplasma.',
    func: 'Membawa gen tambahan seperti gen resistensi antibiotik atau toksin, serta dapat ditransfer antarbakteri lewat konjugasi.',
    clinical: 'Plasmid dijadikan vektor penyisipan gen insulin manusia dalam bioteknologi farmasi.'
  });
  vBak.registerPart({
    id: 'ribosom-bak', mesh: riboBak, nameId: 'Ribosom 70S', nameLatin: 'Ribosoma 70S',
    layer: 'Sintesis Protein', color: '#0f766e', explodeVec: [0, -0.5, 0.8], detachVec: [-0.6, -1.4, 0.8], pinAnchor: [0.42, -0.32, 0.3],
    structure: 'Butiran padat rRNA-protein berukuran lebih kecil (70S) dibanding ribosom eukariota (80S).',
    func: 'Menerjemahkan mRNA menjadi rantai polipeptida/enzim bakteri.',
    clinical: 'Antibiotik tetrasiklin & eritromisin bekerja spesifik memblokade ribosom 70S bakteri.'
  });
  vBak.registerPart({
    id: 'pili-bak', mesh: piliGrp, nameId: 'Pili / Fimbriae', nameLatin: 'Pili',
    layer: 'Alat Tempel & Konjugasi', color: '#a7f3d0', explodeVec: [0, 1.0, -0.4], detachVec: [0.9, 1.55, 0.2], pinAnchor: [-0.45, 1.15, -0.1],
    structure: 'Rambut protein pendek halus di permukaan tubuh; pilus seks berukuran lebih panjang.',
    func: 'Fimbriae melekatkan bakteri ke jaringan inang; Pilus seks membentuk jembatan pemindahan plasmid saat konjugasi.',
    clinical: '-'
  });
  vBak.registerPart({
    id: 'flagela-bak', mesh: flagGrp, nameId: 'Flagela & Basal Body', nameLatin: 'Flagellum',
    layer: 'Alat Gerak Rotasi', color: '#2dd4bf', explodeVec: [1.0, 0, 0], detachVec: [2.0, 0.2, 0.2], pinAnchor: [2.25, 0.1, 0.2],
    structure: 'Filamen protein flagelin berbentuk pilinan kaku dengan motor rotor basal body di membran.',
    func: 'Berputar seperti baling-baling (kemotaksis) untuk berenang mendekati nutrisi atau menjauhi racun.',
    clinical: '-'
  });
  vBak.finalize();

  vBak.onFrame((t) => {
    flagTube.rotation.x = t * 5.0;
  });

  /* =======================================================================
     2. LAB 3D PEWARNAAN GRAM (GRAM+ VS GRAM-)
     ======================================================================= */
  const vGram = createViewer({
    stage: 'stage-gram',
    dissectable: false,
    badge: '🧪 Perbandingan Dinding Sel Gram Positif (Kiri) vs Gram Negatif (Kanan)',
    cam: { pos: [0, 1.15, 4.7], target: [0, 0, 0] }
  });

  function makeCurvedWallBlock(w, h, d, mat, y0) {
    const s = new THREE.Shape();
    s.moveTo(-w * 0.5, 0);
    s.quadraticCurveTo(0, h * 0.16, w * 0.5, 0);
    s.lineTo(w * 0.5, h);
    s.quadraticCurveTo(0, h * 1.16, -w * 0.5, h);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02 });
    g.translate(0, y0, -d * 0.5);
    return new THREE.Mesh(g, mat);
  }

  // Kiri: Gram Positif (Membran + Peptidoglikan SANGAT TEBAL)
  const gramPosGrp = new THREE.Group();
  const gpMem = makeCurvedWallBlock(1.45, 0.22, 1.35, makeOrganicMaterial('membrane'), -0.65);
  const gpPepMat = makeOrganicMaterial('peptidoglycan', { color: 0xd6d3d1 });
  const gpPep = makeCurvedWallBlock(1.45, 0.78, 1.35, gpPepMat, -0.38);
  gramPosGrp.add(gpMem, gpPep);
  gramPosGrp.position.x = -1.0;

  // Kanan: Gram Negatif (Membran Dalam + Peptidoglikan TIPIS + Membran Luar LPS)
  const gramNegGrp = new THREE.Group();
  const gnMemIn = makeCurvedWallBlock(1.45, 0.22, 1.35, makeOrganicMaterial('membrane'), -0.65);
  const gnPepMat = makeOrganicMaterial('peptidoglycan', { color: 0xd6d3d1 });
  const gnPep = makeCurvedWallBlock(1.45, 0.18, 1.35, gnPepMat, -0.38);
  const gnLpsMat = makeOrganicMaterial('artery', { color: 0xfca5a5, transparent: true, opacity: 0.85 });
  const gnLps = makeCurvedWallBlock(1.45, 0.28, 1.35, gnLpsMat, -0.14);
  gramNegGrp.add(gnMemIn, gnPep, gnLps);
  gramNegGrp.position.x = 1.0;
  vGram.modelRoot.add(gramPosGrp, gramNegGrp);

  const GRAM_STATES = [
    { name: '0. Awal (Belum Diwarnai)', posCol: 0xd6d3d1, negCol: 0xd6d3d1, lpsOp: 0.85, posTxt: 'Transparan / Tak Berwarna', negTxt: 'Transparan / Tak Berwarna' },
    { name: '1. Kristal Violet (Pewarna Primer)', posCol: 0x6d28d9, negCol: 0x6d28d9, lpsOp: 0.85, posTxt: 'Ungu (Menyerap Kristal Violet)', negTxt: 'Ungu (Menyerap Kristal Violet)' },
    { name: '2. Larutan Lugol / Iodin (Mordan)', posCol: 0x4c1d95, negCol: 0x4c1d95, lpsOp: 0.85, posTxt: 'Ungu Pekat (Kompleks CV-I)', negTxt: 'Ungu Pekat (Kompleks CV-I)' },
    { name: '3. Alkohol–Aseton 95% (Dekolorisasi)', posCol: 0x5b21b6, negCol: 0xe2e8f0, lpsOp: 0.28, posTxt: 'Tetap Ungu (Pori Peptidoglikan Tertutup!)', negTxt: 'Luntur Bening (Membran LPS Larut!)' },
    { name: '4. Safranin (Pewarna Tandingan)', posCol: 0x5b21b6, negCol: 0xf43f5e, lpsOp: 0.35, posTxt: 'UNGU (Bakteri Gram Positif +)', negTxt: 'MERAH MUDA (Bakteri Gram Negatif −)' }
  ];

  function applyGramStep(idx) {
    const st = GRAM_STATES[idx];
    gpPepMat.color.setHex(st.posCol);
    gnPepMat.color.setHex(st.negCol);
    gnLpsMat.color.setHex(idx === 4 ? 0xfb7185 : (idx >= 1 && idx <= 2 ? 0x7c3aed : 0xfca5a5));
    gnLpsMat.opacity = st.lpsOp;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rg-reagen', st.name);
    set('rg-pos', st.posTxt);
    set('rg-neg', st.negTxt);
  }
  document.querySelectorAll('[data-gstep]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-gstep]').forEach((b) => b.classList.toggle('primary', b === btn));
      applyGramStep(Number(btn.getAttribute('data-gstep')));
    });
  });
  applyGramStep(0);

  /* =======================================================================
     3. ANATOMI JAMUR BASIDIOMYCOTA & HIFA 3D (6 BAGIAN LEPAS-PASANG)
     ======================================================================= */
  const vJamur = createViewer({
    stage: 'stage-jamur',
    toolbar: 'tb-jamur',
    challenge: 'chal-jamur',
    partList: 'parts-jamur',
    inspector: 'insp-jamur',
    badge: '🍄 Anatomi Jamur Basidiomycota 3D · Klik bagian tubuh buah & hifa',
    cam: { pos: [0.5, 1.05, 4.75], target: [0, 0.05, 0] }
  });

  // 1. Pileus (Tudung Jamur Berlipat Cutaway)
  const pilPts = [
    new THREE.Vector2(0.01, 0.56), new THREE.Vector2(0.55, 0.52),
    new THREE.Vector2(1.05, 0.32), new THREE.Vector2(1.22, 0.05),
    new THREE.Vector2(1.16, -0.04), new THREE.Vector2(0.25, 0.16), new THREE.Vector2(0.01, 0.22)
  ];
  const pileusMesh = new THREE.Mesh(
    new THREE.LatheGeometry(pilPts, 32, 0.4, Math.PI * 1.55),
    makeOrganicMaterial('myocardium', { color: 0xb94a3e })
  );
  pileusMesh.position.y = 0.65;

  // 2. Lamela (24 Bilah Insang Bawah Tudung)
  const lamGrp = new THREE.Group();
  const lamMat = makeOrganicMaterial('chitin', { color: 0xfde68a });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const bilah = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.92, 4), lamMat);
    bilah.rotation.z = Math.PI / 2;
    bilah.rotation.y = -a;
    bilah.scale.set(1, 0.22, 4.5);
    bilah.position.set(Math.cos(a) * 0.68, 0.70, Math.sin(a) * 0.68);
    lamGrp.add(bilah);
  }

  // 3. Anulus (Cincin Tudung pada Tangkai)
  const anulusMesh = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.052, 10, 22), makeOrganicMaterial('chitin', { color: 0xf5eadb }));
  anulusMesh.rotation.x = Math.PI / 2;
  anulusMesh.position.y = 0.35;

  // 4. Stipe (Tangkai Tubuh Buah)
  const stipePts = [
    new THREE.Vector2(0.14, 0.78), new THREE.Vector2(0.16, 0.35),
    new THREE.Vector2(0.21, -0.25), new THREE.Vector2(0.26, -0.68), new THREE.Vector2(0.01, -0.7)
  ];
  const stipeMesh = new THREE.Mesh(new THREE.LatheGeometry(stipePts, 24), makeOrganicMaterial('chitin'));

  // 5. Volva (Cawan Dasar)
  const volvaPts = [
    new THREE.Vector2(0.38, -0.32), new THREE.Vector2(0.42, -0.55),
    new THREE.Vector2(0.32, -0.74), new THREE.Vector2(0.01, -0.75)
  ];
  const volvaMesh = new THREE.Mesh(new THREE.LatheGeometry(volvaPts, 22, 0.5, Math.PI * 1.45), makeOrganicMaterial('chitin', { color: 0xc2b29b, side: THREE.DoubleSide }));

  // 6. Jalinan Hifa Bersekat / Miselium + Basidiospora jatuh
  const miselGrp = new THREE.Group();
  const hifaMat = makeOrganicMaterial('valve', { color: 0xfef9c3 });
  [
    [[0, -0.72, 0], [-0.55, -0.95, 0.25], [-1.15, -1.08, 0.45]],
    [[0, -0.72, 0], [0.58, -0.92, -0.2], [1.22, -1.05, -0.4]],
    [[0, -0.72, 0], [-0.25, -0.98, -0.55], [-0.72, -1.12, -0.85]],
    [[0, -0.72, 0], [0.35, -0.96, 0.55], [0.85, -1.1, 0.85]]
  ].forEach((pts) => {
    miselGrp.add(new THREE.Mesh(makeTube(pts, 0.036, 16, 8), hifaMat));
  });
  const spoBalls = [];
  const spoMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.65 });
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), spoMat);
    miselGrp.add(sp);
    spoBalls.push({ mesh: sp, a: (i / 8) * Math.PI * 2, ph: i / 8 });
  }

  vJamur.registerPart({
    id: 'pileus', mesh: pileusMesh, nameId: 'Pileus (Tudung Jamur)', nameLatin: 'Pileus',
    layer: 'Tubuh Buah Atas', color: '#b94a3e', explodeVec: [0, 0.95, 0], detachVec: [0, 1.75, 0.2], pinAnchor: [-0.85, 1.05, 0.3],
    structure: 'Bagian tudung berbentuk payung berdinding sel zat kitin tempat menggantungnya bilah-bilah lamela.',
    func: 'Melindungi lamela penghasil spora dari tetesan air hujan maupun radiasi matahari langsung.',
    clinical: 'Warna mencolok pada tudung jamur liar (mis. Amanita) sering menandakan adanya senyawa racun.'
  });
  vJamur.registerPart({
    id: 'lamela', mesh: lamGrp, nameId: 'Lamela / Bilah (Basidium & Basidiospora)', nameLatin: 'Lamellae (Hymenium)',
    layer: 'Penghasil Spora Seksual', color: '#fde68a', explodeVec: [0.85, 0.55, 0], detachVec: [1.8, 1.15, 0.2], pinAnchor: [0.75, 0.65, 0.2],
    structure: 'Lembaran-lembaran tipis radial di bawah tudung yang ujungnya mengandung basidium penghasil 4 basidiospora.',
    func: 'Menghasilkan jutaan basidiospora haploid (hasil kariogami & meiosis) untuk penyebaran jamur lewat angin.',
    clinical: 'Jamur tiram dan jamur kuping memanfaatkan bilah/permukaan bawahnya untuk melepas basidiospora.'
  });
  vJamur.registerPart({
    id: 'anulus', mesh: anulusMesh, nameId: 'Anulus (Cincin Tangkai)', nameLatin: 'Annulus',
    layer: 'Sisa Selaput Pelindung', color: '#f5eadb', explodeVec: [-0.8, 0.35, 0.4], detachVec: [-1.7, 0.65, 0.4], pinAnchor: [-0.25, 0.35, 0.2],
    structure: 'Cincin jaringan kitin di sekeliling tangkai yang tersisa setelah selaput parsial (velum) robek saat tudung mekar.',
    func: 'Pada jamur muda melindungi lamela sebelum tudung membuka sempurna.',
    clinical: '-'
  });
  vJamur.registerPart({
    id: 'stipe', mesh: stipeMesh, nameId: 'Stipe (Tangkai Jamur)', nameLatin: 'Stipes',
    layer: 'Penopang Tubuh Buah', color: '#d6bfa3', explodeVec: [0, 0, 0.7], detachVec: [1.65, -0.25, 0.4], pinAnchor: [0.22, -0.05, 0.18],
    structure: 'Kumpulan hifa rapat memanjang (pseudoparenkim) berdinding kitin yang menegakkan tudung.',
    func: 'Mengangkat tudung lebih tinggi dari permukaan tanah agar spora mudah tertiup arus udara.',
    clinical: '-'
  });
  vJamur.registerPart({
    id: 'volva', mesh: volvaMesh, nameId: 'Volva (Cawan Dasar)', nameLatin: 'Volva',
    layer: 'Pangkal Tubuh Buah', color: '#c2b29b', explodeVec: [-0.7, -0.45, 0.4], detachVec: [-1.65, -0.75, 0.4], pinAnchor: [-0.42, -0.55, 0.2],
    structure: 'Kelopak cawan di dasar tangkai sisa pembungkus universal saat tubuh buah masih berbentuk kancing.',
    func: 'Melindungi bakal tubuh buah muda serta menjadi ciri identifikasi taksonomi penting jamur beracun.',
    clinical: '-'
  });
  vJamur.registerPart({
    id: 'miselium-spora', mesh: miselGrp, nameId: 'Hifa, Miselium & Basidiospora', nameLatin: 'Hyphae & Mycelium',
    layer: 'Jaringan Vegetatif Penyerap', color: '#facc15', explodeVec: [0, -0.85, 0], detachVec: [0, -1.6, 0.3], pinAnchor: [0.75, -0.95, 0.45],
    structure: 'Benang-benang hifa bersekat bercabang di bawah substrat/tanah membentuk anyaman miselium.',
    func: 'Menyekresikan enzim hidrolitik ke luar tubuh untuk menguraikan sisa organik (saprofit) lalu menyerap sari makanannya.',
    clinical: 'Miselium dapat bertahan bertahun-tahun di tanah meski tubuh buah di atas tanah sudah dipetik.'
  });
  vJamur.finalize();

  vJamur.onFrame((t) => {
    spoBalls.forEach((b) => {
      const p = (t * 0.35 + b.ph) % 1;
      b.mesh.position.set(Math.cos(b.a) * (0.62 + p * 0.25), 0.65 - p * 1.45, Math.sin(b.a) * (0.62 + p * 0.25));
    });
  });

  /* =======================================================================
     4. MIKROSKOP BINOKULER 3D & PREPARAT INTERAKTIF
     ======================================================================= */
  const vMikro = createViewer({
    stage: 'stage-mikro',
    dissectable: false,
    badge: '🔬 Mikroskop Cahaya Majemuk 3D · Pilih Preparat & Atur Fokus',
    cam: { pos: [2.15, 1.15, 5.1], target: [0, 0.05, 0] }
  });

  const mMetal = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.45, roughness: 0.3 });
  const mDark = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.35, roughness: 0.4 });
  const mGlass = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });

  // Kaki & lengan melengkung mikroskop
  const baseM = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.18, 24), mMetal);
  baseM.position.y = -1.15;
  const armM = new THREE.Mesh(makeTube([[0, -1.1, -0.45], [0, -0.2, -0.68], [0, 0.68, -0.35], [0, 0.92, -0.05]], 0.14, 20, 12), mMetal);
  const headM = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.48, 16), mDark);
  headM.position.set(0, 0.95, 0.05);
  const eyeL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.42, 12), mDark);
  eyeL.rotation.x = 0.65; eyeL.position.set(-0.12, 1.25, 0.22);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.12;
  const stagePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 4), mDark);
  stagePlate.rotation.y = Math.PI / 4;
  stagePlate.position.set(0, -0.25, 0.05);
  const slideGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.02, 4), mGlass);
  slideGlass.rotation.y = Math.PI / 4;
  slideGlass.position.set(0, -0.20, 0.05);
  const objTurret = new THREE.Group();
  objTurret.position.set(0, 0.55, 0.05);
  [0, Math.PI * 0.66, Math.PI * 1.33].forEach((a, idx) => {
    const len = 0.22 + idx * 0.11;
    const objL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, len, 12), mMetal);
    objL.position.set(Math.sin(a) * 0.12, -len * 0.5, Math.cos(a) * 0.12);
    objTurret.add(objL);
  });
  vMikro.modelRoot.add(baseM, armM, headM, eyeL, eyeR, stagePlate, slideGlass, objTurret);

  let prepType = 'coccus';
  let magVal = 400;
  let fokusVal = 50;
  const mCanvas = document.getElementById('cv-mikro');
  const mPrepSel = document.getElementById('m-prep');
  const mFokusSl = document.getElementById('m-fokus');
  const mFokusOut = document.getElementById('o-fokus');

  const PREP_DESC = {
    coccus: 'Bakteri bulat bergerombol seperti buah anggur (±0,8–1 µm) · Penyebab infeksi kulit/bisul.',
    bacillus: 'Bakteri bentuk batang tunggal (±2 µm) Gram negatif · Hidup normal di usus besar & membantu sintesis vitamin K.',
    spirillum: 'Bakteri berbentuk spiral kaku dengan berkas flagel di kedua ujung kutub sel.',
    rhizopus: 'Hifa bening tanpa sekat (senositik) dengan sporangiofor & kotak spora bulat hitam · Pembuat tempe.',
    saccharomyces: 'Sel ragi lonjong eukariotik uniseluler membentuk tunas (budding) · Fermentasi roti & bioetanol.'
  };

  function drawMicroscopeView() {
    if (!mCanvas) return;
    const ctx = mCanvas.getContext('2d');
    const w = mCanvas.width, h = mCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Cahaya latar medan terang
    const bg = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    bg.addColorStop(0, '#f8fafc'); bg.addColorStop(0.85, '#e2e8f0'); bg.addColorStop(1, '#94a3b8');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    const blurPx = Math.abs(fokusVal - 50) * 0.16;
    ctx.save();
    ctx.filter = blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
    const sc = magVal / 400;
    ctx.translate(w / 2, h / 2);
    ctx.scale(sc, sc);

    if (prepType === 'coccus') {
      ctx.fillStyle = '#7c3aed';
      [[-24,-14],[-10,-22],[6,-16],[-14,2],[2,4],[16,-4],[-2,18],[-18,16]].forEach(([x,y]) => {
        ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
      });
    } else if (prepType === 'bacillus') {
      ctx.fillStyle = '#f43f5e';
      [[-45,-25,0.4],[18,-35,-0.5],[-15,15,0.2],[42,22,0.8]].forEach(([x,y,r]) => {
        ctx.save(); ctx.translate(x,y); ctx.rotate(r);
        ctx.beginPath(); ctx.roundRect(-18, -6, 36, 12, 6); ctx.fill(); ctx.restore();
      });
    } else if (prepType === 'spirillum') {
      ctx.strokeStyle = '#0d9488'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      [-28, 26].forEach((yy, idx) => {
        ctx.beginPath();
        for (let x = -55; x <= 55; x += 4) {
          const y = yy + Math.sin(x * 0.16 + idx) * 11;
          if (x === -55) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
    } else if (prepType === 'rhizopus') {
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-80, 55); ctx.lineTo(80, 55); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-25, 55); ctx.lineTo(-25, -25); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(30, 55); ctx.lineTo(35, -35); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(-25, -30, 22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(35, -40, 24, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#d97706';
      [[-32,-18],[24,-10],[-8,26]].forEach(([x,y]) => {
        ctx.beginPath(); ctx.ellipse(x, y, 16, 11, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 16, y - 6, 7, 0, Math.PI * 2); ctx.fill();
      });
    }
    ctx.restore();

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rm-mag', `${magVal}× (Okuler 10× · Objektif ${magVal / 10}×)`);
    set('rm-ket', PREP_DESC[prepType]);
    if (mFokusOut) mFokusOut.textContent = `${fokusVal} (${blurPx < 1.2 ? 'Tajam' : 'Buram'})`;
    stagePlate.position.y = -0.25 + ((fokusVal - 50) / 100) * 0.08;
    slideGlass.position.y = stagePlate.position.y + 0.04;
    objTurret.rotation.y = (magVal === 40 ? 0 : (magVal === 100 ? 2.1 : 4.2));
  }

  if (mPrepSel) mPrepSel.addEventListener('change', () => { prepType = mPrepSel.value; drawMicroscopeView(); });
  if (mFokusSl) mFokusSl.addEventListener('input', () => { fokusVal = Number(mFokusSl.value); drawMicroscopeView(); });
  document.querySelectorAll('[data-mag]').forEach((b) => {
    b.addEventListener('click', () => {
      magVal = Number(b.getAttribute('data-mag'));
      document.querySelectorAll('[data-mag]').forEach((x) => x.classList.toggle('primary', x === b));
      drawMicroscopeView();
    });
  });
  drawMicroscopeView();
});
