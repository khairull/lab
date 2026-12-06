/* =========================================================================
   LAB BIOLOGI 3D — VIRUS & PERANANNYA (Kelas X · Fase E)
   1. Bakteriofag T4 3D (6 komponen lepas-pasang: Kapsid, dsDNA, Leher, Selubung Ekor, Lempeng Dasar, Serabut)
   2. Virus Bersampul SARS-CoV-2 3D (5 komponen lepas-pasang: Spike S, Amplop Lipid, Protein M/E, Nukleokapsid, ssRNA)
   3. Simulasi 3D Siklus Litik vs Lisogenik (5 Tahap di Sel E. coli)
   4. Mekanisme Vaksin & Netralisasi Spike–ACE2 oleh Antibodi IgG 3D
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  /* =======================================================================
     1. BAKTERIOFAG T4 3D (6 KOMPONEN LEPAS-PASANG)
     ======================================================================= */
  const vFag = createViewer({
    stage: 'stage-fag',
    toolbar: 'tb-fag',
    challenge: 'chal-fag',
    partList: 'parts-fag',
    inspector: 'insp-fag',
    badge: '🦠 Struktur Bakteriofag T4 3D Realistik · Klik bagian untuk bedah',
    cam: { pos: [1.3, 0.7, 5.5], target: [0, 0.06, 0] }
  });

  // 1. Kapsid Ikosahedral Memanjang (Cutaway transparan untuk lihat dsDNA)
  const kapFag = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.56, 0),
    makeOrganicMaterial('capsid', { transparent: true, opacity: 0.56, depthWrite: false, flatShading: true })
  );
  kapFag.scale.set(1.0, 1.32, 1.0);
  kapFag.position.y = 1.05;

  // 2. Kumparan DNA Untai Ganda (dsDNA) di dalam kapsid
  const dnaPts = [];
  for (let i = 0; i <= 48; i++) {
    const u = i / 48;
    const a = u * Math.PI * 8;
    const r = 0.24 * Math.sin(u * Math.PI);
    dnaPts.push([Math.cos(a) * r, 0.72 + u * 0.66, Math.sin(a) * r]);
  }
  const dnaFag = new THREE.Mesh(makeTube(dnaPts, 0.032, 64, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.35 }));

  // 3. Leher (Collar) + Cincin Serabut Kerah
  const leherFag = new THREE.Group();
  const colDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.11, 12), makeOrganicMaterial('membrane', { color: 0x38bdf8 }));
  colDisk.position.y = 0.32;
  leherFag.add(colDisk);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const wh = new THREE.Mesh(makeTube([[Math.cos(a) * 0.22, 0.32, Math.sin(a) * 0.22], [Math.cos(a) * 0.42, 0.22, Math.sin(a) * 0.42]], 0.015, 6, 6), makeOrganicMaterial('valve'));
    leherFag.add(wh);
  }

  // 4. Selubung Ekor Kontraktil Heliks (11 Cincin Susun) + Sumbu Inti Dalam
  const ekorFag = new THREE.Group();
  const shMat = makeOrganicMaterial('er', { color: 0x0284c7 });
  const coreTube = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.05, 14), makeOrganicMaterial('capsid', { color: 0x7dd3fc }));
  coreTube.position.y = -0.22;
  ekorFag.add(coreTube);
  for (let i = 0; i < 11; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.038, 10, 18), shMat);
    ring.rotation.x = Math.PI / 2;
    ring.rotation.y = i * 0.35;
    ring.position.y = 0.22 - i * 0.088;
    ekorFag.add(ring);
  }

  // 5. Lempeng Dasar Heksagonal + Duri Penjangkar
  const baseGrp = new THREE.Group();
  const bpMat = makeOrganicMaterial('peptidoglycan');
  const hexPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.12, 6), bpMat);
  hexPlate.position.y = -0.76;
  baseGrp.add(hexPlate);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 6), makeOrganicMaterial('valve'));
    pin.rotation.x = Math.PI;
    pin.position.set(Math.cos(a) * 0.24, -0.88, Math.sin(a) * 0.24);
    baseGrp.add(pin);
  }

  // 6. Enam Serabut Ekor Bersegmen Dua (Kaki Laba-laba)
  const serabutGrp = new THREE.Group();
  const fibMat = makeOrganicMaterial('valve', { color: 0xa5f3fc });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const leg = new THREE.Mesh(makeTube([
      [Math.cos(a) * 0.30, -0.76, Math.sin(a) * 0.30],
      [Math.cos(a) * 0.85, -0.35, Math.sin(a) * 0.85],
      [Math.cos(a) * 1.18, -1.25, Math.sin(a) * 1.18]
    ], 0.028, 18, 8), fibMat);
    serabutGrp.add(leg);
  }

  vFag.registerPart({
    id: 'kapsid-fag', mesh: kapFag, nameId: 'Kapsid Kepala (Ikosahedral)', nameLatin: 'Capsida icosahedralis',
    layer: 'Selubung Protein', color: '#0ea5e9', explodeVec: [0, 0.9, 0], detachVec: [0, 1.75, 0.2], pinAnchor: [0.45, 1.35, 0.2],
    structure: 'Selubung protein bersegi dua puluh memanjang yang tersusun dari ratusan subunit kapsomer.',
    func: 'Melindungi molekul DNA untai ganda dari enzim nuklease, sinar UV, dan perubahan kimia lingkungan.',
    clinical: 'Bentuk kapsid heliks/ikosahedral menjadi ciri utama pengelompokan morfologi virus.'
  });
  vFag.registerPart({
    id: 'dna-fag', mesh: dnaFag, nameId: 'Genom DNA Untai Ganda (dsDNA)', nameLatin: 'Acidum deoxyribonucleicum',
    layer: 'Materi Genetik Inti', color: '#facc15', explodeVec: [-0.85, 0.85, 0.3], detachVec: [-1.8, 1.25, 0.4], pinAnchor: [-0.25, 1.05, 0.2],
    structure: 'Rantai DNA linear untai ganda (±169 ribu pasang basa) tergulung rapat bertekanan tinggi di dalam kapsid.',
    func: 'Membawa instruksi genetik untuk membajak ribosom bakteri agar menyintesis ratusan kapsid dan enzim virion baru.',
    clinical: 'Saat injeksi, hanya DNA inilah yang masuk ke sel inang, sementara seluruh cangkang protein tertinggal di luar.'
  });
  vFag.registerPart({
    id: 'leher-fag', mesh: leherFag, nameId: 'Leher (Collar & Kerah)', nameLatin: 'Collum',
    layer: 'Penghubung Kepala–Ekor', color: '#38bdf8', explodeVec: [0.85, 0.45, 0], detachVec: [1.75, 0.95, 0.2], pinAnchor: [0.35, 0.32, 0.1],
    structure: 'Cakram penghubung antara pangkal kapsid dan saluran ekor lengkap dengan filamen kerah halus.',
    func: 'Menstabilkan sambungan kepala–ekor serta membantu pelipatan serabut ekor selama perakitan.',
    clinical: '-'
  });
  vFag.registerPart({
    id: 'selubung-ekor', mesh: ekorFag, nameId: 'Selubung Ekor Kontraktil & Inti Ekor', nameLatin: 'Vagina caudae',
    layer: 'Alat Injeksi Mekanis', color: '#0284c7', explodeVec: [-0.75, -0.1, 0.4], detachVec: [-1.75, -0.25, 0.4], pinAnchor: [-0.22, -0.22, 0.15],
    structure: 'Tabung heliks pegas protein yang membungkus pipa pusat berongga (tail tube) dari leher hingga lempeng dasar.',
    func: 'Berkontraksi memendek seperti jarum suntik untuk mendorong pipa inti menembus dinding peptidoglikan bakteri.',
    clinical: 'Memungkinkan penembusan sel bakteri meskipun sel inang memiliki dinding sel kaku.'
  });
  vFag.registerPart({
    id: 'lempeng-dasar', mesh: baseGrp, nameId: 'Lempeng Dasar & Duri Ekor', nameLatin: 'Lamina basalis',
    layer: 'Ujung Penempel', color: '#7c3aed', explodeVec: [0, -0.75, 0.4], detachVec: [1.55, -0.95, 0.4], pinAnchor: [0.3, -0.82, 0.2],
    structure: 'Pelat heksagonal di dasar ekor lengkap dengan enzim lisozim (T4 lysozyme) dan enam duri pendek.',
    func: 'Menjangkarkan faga tegak lurus di permukaan bakteri dan melisiskan sedikit peptidoglikan agar pipa injeksi menembus masuk.',
    clinical: 'Lisozim faga diteliti sebagai alternatif pembunuh bakteri kebal antibiotik.'
  });
  vFag.registerPart({
    id: 'serabut-ekor', mesh: serabutGrp, nameId: 'Serabut Ekor (Reseptor Adsorpsi)', nameLatin: 'Fibrae caudae',
    layer: 'Sensor Inang Spesifik', color: '#a5f3fc', explodeVec: [0.8, -0.75, 0], detachVec: [1.8, -1.35, 0.3], pinAnchor: [1.05, -0.85, 0.3],
    structure: 'Enam kaki beruas dua dari protein panjang yang berengsel pada lempeng dasar.',
    func: 'Mendeteksi dan mencengkeram molekul LPS/protein spesifik dinding sel bakteri E. coli saat tahap adsorpsi.',
    clinical: 'Ketidakcocokan kunci–gembok antara ujung serabut ekor dan reseptor dinding sel membuat virus tidak bisa menginfeksi sel manusia.'
  });
  vFag.finalize();

  /* =======================================================================
     2. VIRUS BERSAMPUL SARS-CoV-2 3D (5 KOMPONEN LEPAS-PASANG)
     ======================================================================= */
  const vCov = createViewer({
    stage: 'stage-cov',
    toolbar: 'tb-cov',
    challenge: 'chal-cov',
    partList: 'parts-cov',
    inspector: 'insp-cov',
    badge: '🧬 Virus Bersampul SARS-CoV-2 3D · Amplop Lipid, Spike S & ssRNA',
    cam: { pos: [1.2, 0.7, 4.35], target: [0, 0, 0] }
  });

  // 1. Glikoprotein Spike (S) Trimerik pada Kisi Fibonacci
  const spikeGrp = new THREE.Group();
  const sMat = makeOrganicMaterial('artery', { color: 0xef4444 });
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 16; i++) {
    const y = 1 - (i / 15) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const th = phi * i;
    const dir = new THREE.Vector3(Math.cos(th) * rad, y, Math.sin(th) * rad).normalize();
    if (dir.z > 0.35 && dir.x > -0.2 && dir.x < 0.55) continue; // sisakan bukaan cutaway depan
    const sp = new THREE.Group();
    const stalkS = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.024, 0.24, 8), sMat);
    stalkS.position.y = 0.12;
    for (let k = 0; k < 3; k++) {
      const ka = (k / 3) * Math.PI * 2;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), sMat);
      crown.position.set(Math.cos(ka) * 0.045, 0.25, Math.sin(ka) * 0.045);
      sp.add(crown);
    }
    sp.add(stalkS);
    sp.position.copy(dir).multiplyScalar(0.84);
    sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    spikeGrp.add(sp);
  }

  // 2. Amplop Fosfolipid (Cutaway berlubang depan)
  const ampMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.86, 30, 22, 0.65, Math.PI * 1.48, 0, Math.PI),
    makeOrganicMaterial('membrane', { color: 0xf59e0b, side: THREE.DoubleSide })
  );
  ampMesh.rotation.y = Math.PI * 0.58;

  // 3. Protein Membran (M) & Envelope (E)
  const meGrp = new THREE.Group();
  const meMat = makeOrganicMaterial('er', { color: 0x38bdf8 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 1.4 + 0.7;
    const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.09, 6, 8), meMat);
    p.position.set(Math.sin(a) * 0.86, (i % 3 - 1) * 0.35, Math.cos(a) * 0.86);
    p.lookAt(0, p.position.y, 0);
    meGrp.add(p);
  }

  // 4. Kapsid Heliks Nukleoprotein (Protein N) + 5. ssRNA (+)
  const nucCovGrp = new THREE.Group();
  const rnaCovGrp = new THREE.Group();
  const covHelixPts = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const a = u * Math.PI * 6;
    const rad = 0.42 * Math.sin(u * Math.PI) + 0.08;
    covHelixPts.push([Math.cos(a) * rad, -0.45 + u * 0.9, Math.sin(a) * rad]);
  }
  const rnaStrand = new THREE.Mesh(makeTube(covHelixPts, 0.036, 56, 8), new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0d9488, emissiveIntensity: 0.45 }));
  rnaCovGrp.add(rnaStrand);
  const nMat = makeOrganicMaterial('nucleus', { color: 0xa855f7 });
  for (let i = 0; i < 14; i++) {
    const pt = covHelixPts[i * 3] || covHelixPts[covHelixPts.length - 1];
    const bead = new THREE.Mesh(makeOrganicBlob(0.085, 0.075, 0.085, 10, i + 1), nMat);
    bead.position.set(...pt);
    nucCovGrp.add(bead);
  }

  vCov.registerPart({
    id: 'spike-s', mesh: spikeGrp, nameId: 'Glikoprotein Spike (Protein S)', nameLatin: 'Peplomerus S (Trimer)',
    layer: 'Pengikat Reseptor Inang', color: '#ef4444', explodeVec: [0.85, 0.45, 0], detachVec: [1.85, 0.9, 0.3], pinAnchor: [0.95, 0.55, 0.1],
    structure: 'Protein mahkota berbentuk gada berlobus tiga (trimer) yang menonjol dari amplop membentuk gambaran korona.',
    func: 'Berikatan spesifik seperti kunci–gembok dengan reseptor ACE2 pada sel epitel saluran napas manusia agar virus bisa masuk.',
    clinical: 'Mutasi pada domain pengikat reseptor (RBD) Protein S memunculkan varian virus baru dengan daya tular berbeda.'
  });
  vCov.registerPart({
    id: 'amplop-lipid', mesh: ampMesh, nameId: 'Amplop Fosfolipid Bilayer', nameLatin: 'Involucrum lipoideum',
    layer: 'Sampul Luar Virus', color: '#f59e0b', explodeVec: [-0.85, 0.25, 0], detachVec: [-1.85, 0.6, 0.2], pinAnchor: [-0.86, 0.15, 0.2],
    structure: 'Lapisan ganda lemak (fosfolipid) yang dicuri virus saat bertunas keluar dari membran retikulum endoplasma/Golgi sel inang.',
    func: 'Menambatkan protein S, M, dan E sekaligus melindungi kompleks genom di bagian dalam.',
    clinical: 'Sifatnya yang berupa lemak menyebabkan virus bersampul cepat luruh oleh sabun cuci tangan atau hand sanitizer berbasis alkohol.'
  });
  vCov.registerPart({
    id: 'protein-me', mesh: meGrp, nameId: 'Protein Membran (M) & Envelope (E)', nameLatin: 'Proteina M & E',
    layer: 'Protein Struktural Amplop', color: '#38bdf8', explodeVec: [0, 0.85, 0], detachVec: [0, 1.6, 0.3], pinAnchor: [0.1, 0.72, -0.5],
    structure: 'Protein struktural paling melimpah (M) serta protein pembentuk kanal ion kecil (E) di permukaan amplop.',
    func: 'Memberi bentuk bulat amplop dan mengatur proses perakitan tunas virion baru di dalam sel inang.',
    clinical: '-'
  });
  vCov.registerPart({
    id: 'nukleokapsid', mesh: nucCovGrp, nameId: 'Nukleokapsid Heliks (Protein N)', nameLatin: 'Nucleocapsida',
    layer: 'Pelindung Genom Dalam', color: '#a855f7', explodeVec: [0, -0.75, 0.5], detachVec: [-1.5, -1.2, 0.5], pinAnchor: [-0.25, -0.35, 0.35],
    structure: 'Butiran-butiran protein N yang memeluk erat untaian RNA menjadi struktur nukleokapsid berpilin.',
    func: 'Menstabilkan RNA virus dan membantu menghentikan produksi protein pertahanan sel inang (interferon).',
    clinical: 'Protein N sering menjadi target deteksi cepat pada tes Rapid Antigen.'
  });
  vCov.registerPart({
    id: 'rna-virus', mesh: rnaCovGrp, nameId: 'Genom RNA Untai Tunggal (+ssRNA)', nameLatin: 'Acidum ribonucleicum',
    layer: 'Materi Genetik Virus', color: '#2dd4bf', explodeVec: [0, 0, 0.95], detachVec: [1.55, -1.0, 0.6], pinAnchor: [0.2, 0.15, 0.35],
    structure: 'RNA untai tunggal bermuatan positif (±30 kilobasa) — dapat langsung dibaca seperti mRNA oleh ribosom sel manusia.',
    func: 'Langsung diterjemahkan menjadi enzim RNA-dependent RNA polymerase dan protein struktural baru untuk menggandakan virus.',
    clinical: 'Polimerase RNA virus tidak memiliki koreksi kesalahan akurat sehingga virus RNA lebih cepat bermutasi dibanding virus DNA.'
  });
  vCov.finalize();

  /* =======================================================================
     3. SIKLUS LITIK VS LISOGENIK 3D (SEL INANG E. COLI CUTAWAY)
     ======================================================================= */
  const vSiklus = createViewer({
    stage: 'stage-siklus',
    dissectable: false,
    badge: '🔄 Simulasi 5 Tahap Replikasi Faga di Sel Bakteri E. coli 3D',
    cam: { pos: [0, 1.1, 5.35], target: [0, 0.12, 0] }
  });

  // Sel inang E. coli cutaway transparan
  const hostBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.88, 1.85, 16, 28),
    makeOrganicMaterial('phloem', { color: 0x10b981, transparent: true, opacity: 0.28, depthWrite: false })
  );
  hostBody.rotation.z = Math.PI / 2;
  hostBody.position.y = -0.35;
  // Kromosom sirkular bakteri
  const bactDna = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.38, 0.032, 64, 8, 2, 3),
    makeOrganicMaterial('er', { color: 0x38bdf8 })
  );
  bactDna.scale.set(1.3, 0.85, 0.7);
  bactDna.position.set(0, -0.35, 0);

  // Profag tersisip pada kromosom (siklus lisogenik)
  const profagSeg = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.045, 10, 20, Math.PI * 0.65),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.6 })
  );
  profagSeg.position.set(0.05, -0.35, 0.15);

  // Helper miniatur bakteriofag untuk animasi siklus
  function makeMiniPhage(withDna = true) {
    const g = new THREE.Group();
    const h = new THREE.Mesh(new THREE.IcosahedronGeometry(0.20, 0), makeOrganicMaterial('capsid'));
    h.scale.set(1, 1.25, 1); h.position.y = 0.42;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.36, 10), makeOrganicMaterial('er'));
    t.position.y = 0.08;
    g.add(h, t);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const f = new THREE.Mesh(makeTube([[Math.cos(a) * 0.06, -0.1, Math.sin(a) * 0.06], [Math.cos(a) * 0.22, -0.25, Math.sin(a) * 0.22]], 0.015, 6, 6), makeOrganicMaterial('valve'));
      g.add(f);
    }
    if (withDna) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.7 }));
      d.position.y = 0.42;
      g.add(d);
    }
    return g;
  }

  const mainPhage = makeMiniPhage(true);
  mainPhage.position.set(0, 1.1, 0);
  const injectedStrand = new THREE.Mesh(
    makeTube([[0, 0.45, 0], [0.05, 0.1, 0.05], [-0.05, -0.2, 0]], 0.028, 16, 8),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.65 })
  );

  // Anak virion (untuk perakitan & lisis) + sel anakan kedua (untuk pembelahan lisogenik)
  const progenyGrp = new THREE.Group();
  [[-0.55, -0.35, 0.15], [0, -0.28, -0.15], [0.58, -0.35, 0.1]].forEach((pp, idx) => {
    const vp = makeMiniPhage(true);
    vp.scale.setScalar(0.75);
    vp.position.set(...pp);
    vp.rotation.z = (idx - 1) * 0.4;
    progenyGrp.add(vp);
  });
  const daughterCell = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.72, 1.35, 14, 24),
    makeOrganicMaterial('phloem', { color: 0x34d399, transparent: true, opacity: 0.3, depthWrite: false })
  );
  daughterCell.rotation.z = Math.PI / 2;
  daughterCell.position.set(1.25, -0.35, 0);

  vSiklus.modelRoot.add(hostBody, bactDna, profagSeg, mainPhage, injectedStrand, progenyGrp, daughterCell);

  let cycMode = 'litik';
  let cycStep = 1;
  let cycPlay = false;

  const LITIK_INFO = [
    ['1. Adsorpsi', 'Serabut ekor menempel spesifik pada reseptor dinding sel E. coli.'],
    ['2. Penetrasi (Injeksi)', 'Selubung ekor berkontraksi menyuntikkan dsDNA virus menembus membran sel inang.'],
    ['3. Sintesis (Eklifase)', 'DNA bakteri dihancurkan; ribosom inang dibajak menyintesis kapsid & DNA virus.'],
    ['4. Perakitan', 'Komponen kepala, ekor, dan DNA dirakit menjadi ratusan virion faga T4 baru.'],
    ['5. Lisis (Pecahnya Sel)', 'Enzim lisozim virus melarutkan dinding bakteri hingga sel pecah dan faga menyebar!']
  ];
  const LISO_INFO = [
    ['1. Adsorpsi', 'Faga menempel pada reseptor dinding sel bakteri inang.'],
    ['2. Penetrasi (Injeksi)', 'Materi genetik DNA faga disuntikkan ke dalam sitoplasma bakteri.'],
    ['3. Penggabungan (Profag)', 'DNA virus menyisip ke dalam kromosom sirkular bakteri membentuk Profag tidak aktif.'],
    ['4. Pembelahan Biner Inang', 'Sel bakteri tetap hidup & membelah, mewariskan salinan Profag ke semua sel anak!'],
    ['5. Induksi / Pelepasan Profag', 'Jika terpicu stres (mis. sinar UV), profag terlepas dari kromosom & masuk ke siklus litik.']
  ];

  const vStepSl = document.getElementById('v-step');
  const vStepOut = document.getElementById('o-vstep');
  const btnCycPlay = document.getElementById('btn-cyc-play');

  function updateCycleVisual() {
    const s = Math.round(cycStep);
    if (vStepOut) vStepOut.textContent = `Tahap ${s} / 5`;
    const info = (cycMode === 'litik' ? LITIK_INFO : LISO_INFO)[s - 1];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rv-tahap', info[0]);
    set('rv-desc', info[1]);

    // Update 3D stage state
    hostBody.position.x = (cycMode === 'lisogenik' && s >= 4) ? -1.15 : 0;
    hostBody.scale.setScalar((cycMode === 'litik' && s === 5) ? 1.18 : (cycMode === 'lisogenik' && s >= 4 ? 0.84 : 1.0));
    hostBody.material.opacity = (cycMode === 'litik' && s === 5) ? 0.14 : 0.30;

    bactDna.visible = !(cycMode === 'litik' && s >= 4);
    bactDna.position.x = hostBody.position.x;
    bactDna.scale.set(cycMode === 'litik' && s === 3 ? 0.65 : 1.25, 0.85, 0.7);

    mainPhage.visible = s <= 3;
    mainPhage.position.set(0, s === 1 ? 0.85 : 0.76, 0);
    injectedStrand.visible = s === 2;
    profagSeg.visible = cycMode === 'lisogenik' && s >= 3;
    profagSeg.position.x = hostBody.position.x + 0.05;

    progenyGrp.visible = cycMode === 'litik' && s >= 4;
    progenyGrp.children.forEach((vp, i) => {
      const burst = s === 5 ? 0.85 : 0;
      vp.position.set((i - 1) * (0.55 + burst), -0.3 + (i === 1 ? burst * 0.9 : burst * 0.4), (i % 2 - 0.5) * 0.35);
    });
    daughterCell.visible = cycMode === 'lisogenik' && s >= 4;
  }

  document.querySelectorAll('[data-cyc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      cycMode = btn.getAttribute('data-cyc');
      document.querySelectorAll('[data-cyc]').forEach((b) => b.classList.toggle('primary', b === btn));
      updateCycleVisual();
    });
  });
  if (vStepSl) vStepSl.addEventListener('input', () => { cycStep = Number(vStepSl.value); updateCycleVisual(); });
  if (btnCycPlay) btnCycPlay.addEventListener('click', () => { cycPlay = !cycPlay; btnCycPlay.textContent = cycPlay ? '⏸ Jeda Siklus' : '▶ Putar Siklus 1–5'; });
  updateCycleVisual();

  vSiklus.onFrame(() => {
    if (cycPlay) {
      cycStep += 0.015;
      if (cycStep > 5.4) cycStep = 1;
      if (vStepSl) vStepSl.value = String(Math.min(5, Math.floor(cycStep)));
      updateCycleVisual();
    }
  });

  /* =======================================================================
     4. MEKANISME VAKSIN & NETRALISASI SPIKE–ACE2 3D
     ======================================================================= */
  const vVaksin = createViewer({
    stage: 'stage-vaksin',
    dissectable: false,
    badge: '🛡️ Mekanisme Blokade Reseptor ACE2 oleh Antibodi IgG Hasil Vaksin',
    cam: { pos: [0, 0.95, 4.5], target: [0, 0, 0] }
  });

  // Membran sel epitel napas host + 4 reseptor ACE2 hijau
  const hostMem = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.35),
    makeOrganicMaterial('membrane', { color: 0x0284c7, transparent: true, opacity: 0.72 })
  );
  hostMem.scale.set(1.15, 0.35, 0.75);
  hostMem.position.y = -1.18;
  const aceMat = makeOrganicMaterial('chloroplast');
  [-0.85, -0.28, 0.28, 0.85].forEach((ax) => {
    const ace = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.055, 0.38, 12), aceMat);
    ace.position.set(ax, -0.62, 0);
    const cup = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.025, 8, 14, Math.PI), aceMat);
    cup.rotation.z = Math.PI;
    cup.position.set(ax, -0.43, 0);
    vVaksin.modelRoot.add(ace, cup);
  });

  // Virus target mendekati membran host
  const vakVirus = new THREE.Group();
  const vvBody = new THREE.Mesh(new THREE.SphereGeometry(0.48, 22, 18), makeOrganicMaterial('membrane', { color: 0x7c3aed }));
  vakVirus.add(vvBody);
  const vvSpikeMat = makeOrganicMaterial('artery');
  const spikeDirs = [];
  for (let i = 0; i < 10; i++) {
    const y = 1 - (i / 9) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const th = phi * i;
    const d = new THREE.Vector3(Math.cos(th) * rad, y, Math.sin(th) * rad).normalize();
    spikeDirs.push(d);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.02, 0.2, 8), vvSpikeMat);
    st.position.copy(d).multiplyScalar(0.56);
    st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), vvSpikeMat);
    hd.position.copy(d).multiplyScalar(0.68);
    vakVirus.add(st, hd);
  }
  vakVirus.position.set(0, 0.45, 0);

  // 6 Antibodi IgG berbentuk Y mengepung protein Spike saat netralisasi aktif
  const abGroup = new THREE.Group();
  const abMat = makeOrganicMaterial('antibody');
  const abItems = [];
  for (let i = 0; i < 6; i++) {
    const ig = new THREE.Group();
    const sL = new THREE.Mesh(makeTube([[0, -0.14, 0], [0, 0.02, 0], [-0.11, 0.16, 0]], 0.022, 10, 8), abMat);
    const sR = new THREE.Mesh(makeTube([[0, 0.02, 0], [0.11, 0.16, 0]], 0.022, 8, 8), abMat);
    ig.add(sL, sR);
    abGroup.add(ig);
    abItems.push({ mesh: ig, dir: spikeDirs[i * 1 % spikeDirs.length] || new THREE.Vector3(0, 1, 0), home: new THREE.Vector3((i - 2.5) * 0.65, 1.35, -0.35) });
  }
  vVaksin.modelRoot.add(hostMem, vakVirus, abGroup);

  let isNeutralized = false;
  const selVak = document.getElementById('v-vaktype');
  const btnNet = document.getElementById('btn-netral');
  const VAK_MECH = {
    mrna: 'mRNA diterjemahkan ribosom tubuh → ekspresi Protein Spike aman → aktivasi Sel T & Sel B.',
    inactivated: 'Partikel virus utuh mati mengenalkan beragam antigen ke makrofag APC tanpa bereplikasi.',
    subunit: 'Fragmen Protein Spike murni memicu pembentukan antibodi IgG spesifik berpresisi tinggi.'
  };

  function updateVakUI() {
    const vt = selVak ? selVak.value : 'mrna';
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rv-mech', VAK_MECH[vt]);
    set('rv-prot', isNeutralized ? 'DIBLOKIR! Antibodi IgG mengikat Spike → Gagal masuk sel!' : 'RENTAN! Protein Spike menempel pada reseptor ACE2.');
    if (btnNet) btnNet.textContent = isNeutralized ? '🔄 Lepas Antibodi (Ulangi Simulasi)' : '🛡️ Aktivasi Netralisasi Antibodi IgG';
  }
  if (selVak) selVak.addEventListener('change', updateVakUI);
  if (btnNet) btnNet.addEventListener('click', () => { isNeutralized = !isNeutralized; updateVakUI(); });
  updateVakUI();

  vVaksin.onFrame((t) => {
    const targetY = isNeutralized ? 0.65 + Math.sin(t * 2) * 0.05 : 0.18 + Math.sin(t * 2.2) * 0.08;
    vakVirus.position.y += (targetY - vakVirus.position.y) * 0.08;
    vakVirus.rotation.y += 0.008;
    abItems.forEach((ab, idx) => {
      const targetPos = isNeutralized
        ? spikeDirs[idx + 2].clone().applyEuler(vakVirus.rotation).multiplyScalar(0.84).add(vakVirus.position)
        : ab.home.clone().add(new THREE.Vector3(0, Math.sin(t * 2 + idx) * 0.08, 0));
      ab.mesh.position.lerp(targetPos, 0.1);
      if (isNeutralized) ab.mesh.lookAt(vakVirus.position);
      else ab.mesh.rotation.set(0, 0, Math.PI);
    });
  });
});
