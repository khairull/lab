/* =========================================================================
   LAB BIOLOGI 3D — SISTEM KOORDINASI & INDRA (Kelas XI · Fase F)
   1. Otak Manusia 3D (Real BodyParts3D brain.glb 19 mesh -> 7 bagian lepas-pasang)
   2. Neuron, Impuls Saltatori & Sinapsis 3D (6 bagian lepas-pasang + Picu Impuls)
   3. Indra Mata 3D (eye.glb) & Telinga 3D (ear.glb) — Keduanya lepas-pasang!
   4. Sistem Endokrin & Homeostasis Glukosa (Insulin vs Glukagon)
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  /* =======================================================================
     1. OTAK MANUSIA 3D (Real BodyParts3D brain.glb -> 7 Bagian Lepas-Pasang)
     ======================================================================= */
  const vOtak = createViewer({
    stage: 'stage-otak',
    toolbar: 'tb-otak',
    challenge: 'chal-otak',
    partList: 'parts-otak',
    inspector: 'insp-otak',
    badge: '🧠 Otak Manusia Nyata (BodyParts3D) · Klik lobus untuk lepas-pasang',
    cam: { pos: [2.2, 1.15, 3.6], target: [0, 0, 0] }
  });

  const BRAIN_GROUPS = [
    {
      id: 'frontal', nameId: 'Lobus Frontal (Dahi)', nameLatin: 'Lobus frontalis', layer: 'Serebrum (Otak Besar)', color: '#f472b6', mat: 'brain',
      explode: [0, 0.35, 0.95], detach: [0, 0.9, 1.75], match: (n) => n.includes('frontal'),
      structure: 'Bagian depan serebrum yang paling berkembang pada manusia, mencakup korteks motorik primer dan area Broca.',
      func: 'Pusat berpikir logis, perencanaan, pengambilan keputusan, emosi, gerakan sadar otot rangka, dan kemampuan berbicara.',
      clinical: 'Kerusakan area Broca di lobus frontal kiri menyebabkan kesulitan mengucap kata (afasia motorik).'
    },
    {
      id: 'parietal', nameId: 'Lobus Parietal (Ubun-ubun)', nameLatin: 'Lobus parietalis', layer: 'Serebrum (Otak Besar)', color: '#fb923c', mat: 'brain',
      explode: [0, 0.95, 0.1], detach: [0, 1.75, 0.1], match: (n) => n.includes('parietal'),
      structure: 'Terletak di belakang lobus frontal (di puncak kepala), memuat korteks somatosensorik primer.',
      func: 'Mengolah sensasi sentuhan, tekanan, suhu, nyeri dari kulit serta orientasi ruang (navigasi tubuh).',
      clinical: 'Cedera lobus parietal mengganggu pengenalan bentuk benda lewat rabaan.'
    },
    {
      id: 'temporal', nameId: 'Lobus Temporal (Pelipis)', nameLatin: 'Lobus temporalis', layer: 'Serebrum (Otak Besar)', color: '#facc15', mat: 'brain',
      explode: [0, -0.35, 0.75], detach: [-1.8, -0.5, 0.7], match: (n) => n.includes('temporal'),
      structure: 'Terletak di sisi samping kanan dan kiri di atas telinga, berisi korteks auditori dan area Wernicke.',
      func: 'Pusat pendengaran, pemahaman bahasa lisan/tulisan, serta pengenalan wajah dan memori bunyi.',
      clinical: 'Kerusakan area Wernicke membuat seseorang dapat berbicara lancar tetapi kalimatnya tidak bermakna.'
    },
    {
      id: 'oksipital', nameId: 'Lobus Oksipital (Belakang)', nameLatin: 'Lobus occipitalis', layer: 'Serebrum (Otak Besar)', color: '#38bdf8', mat: 'brain',
      explode: [0, 0.1, -0.95], detach: [0, 0.5, -1.85], match: (n) => n.includes('occipital'),
      structure: 'Bagian paling belakang otak besar berisi korteks penglihatan (visual) primer.',
      func: 'Menerima dan menerjemahkan impuls saraf optik dari retina mata menjadi bentuk, warna, dan gerak.',
      clinical: 'Benturan keras di belakang kepala dapat memicu kebutaan kortikal meski mata sehat.'
    },
    {
      id: 'serebelum', nameId: 'Serebelum (Otak Kecil)', nameLatin: 'Cerebellum', layer: 'Koordinasi Gerak', color: '#a78bfa', mat: 'dermis',
      explode: [0, -0.65, -0.85], detach: [1.65, -1.1, -0.9], match: (n) => n.includes('cerebellum'),
      structure: 'Terletak di bawah lobus oksipital dengan lipatan korteks yang sangat rapat (arbor vitae).',
      func: 'Mengatur keseimbangan tubuh, postur, serta kehalusan dan ketepatan koordinasi gerak otot.',
      clinical: 'Gangguan serebelum atau pengaruh alkohol menyebabkan jalan sempoyongan (ataksia).'
    },
    {
      id: 'batang-otak', nameId: 'Batang Otak (Pons & Medula Oblongata)', nameLatin: 'Truncus encephali', layer: 'Otak Bawah (Vital)', color: '#4ade80', mat: 'valve',
      explode: [0, -0.95, 0], detach: [0, -1.75, 0], match: (n) => /(midbrain|pons|medulla)/.test(n),
      structure: 'Penghubung dasar otak dengan sumsum tulang belakang, terdiri dari otak tengah, pons, dan medula oblongata.',
      func: 'Pusat refleks otonom penentu nyawa: mengatur ritme napas, detak jantung, tekanan darah, menelan, dan batuk.',
      clinical: 'Cedera berat pada medula oblongata berakibat fatal karena menghentikan pernapasan dan jantung.'
    },
    {
      id: 'limbik', nameId: 'Hipokampus & Ventrikel Otak', nameLatin: 'Hippocampus & Ventriculi', layer: 'Struktur Dalam', color: '#2dd4bf', mat: 'er',
      explode: [0.85, 0.2, 0], detach: [1.85, 0.4, 0.4], match: (n) => /(hippocampus|ventricle|aqueduct)/.test(n),
      structure: 'Struktur sistem limbik di bagian dalam hemisfer otak beserta rongga penghasil cairan serebrospinal.',
      func: 'Hipokampus membentuk memori jangka panjang; cairan serebrospinal melindungi otak dari guncangan mekanis.',
      clinical: 'Degenerasi hipokampus adalah ciri awal penyakit Alzheimer (hilang ingatan).'
    }
  ];

  vOtak.loadGLB('../../assets/models/sistem-koordinasi/brain.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.6 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);

    const groups = {};
    BRAIN_GROUPS.forEach((bg) => { groups[bg.id] = new THREE.Group(); });

    const lobeTints = {
      frontal: 0xe8b4bf,
      parietal: 0xe6beaa,
      temporal: 0xdec49b,
      oksipital: 0xbcd3e6,
      serebelum: 0xcab5dc,
      'batang-otak': 0xd8dfd0,
      limbik: 0x38bdf8
    };
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      const target = BRAIN_GROUPS.find((bg) => bg.match(n));
      if (!target) return;
      const matOpts = { color: lobeTints[target.id] };
      if (target.id === 'limbik') {
        matOpts.emissive = 0x0284c7;
        matOpts.emissiveIntensity = 0.22;
      }
      m.material = makeOrganicMaterial(target.mat, matOpts);
      m.scale.setScalar(scale);
      m.position.copy(offset);
      groups[target.id].add(m);
    });

    BRAIN_GROUPS.forEach((bg) => {
      const g = groups[bg.id];
      if (!g.children.length) return;
      const b = new THREE.Box3().setFromObject(g);
      const c = b.getCenter(new THREE.Vector3());
      vOtak.registerPart({
        id: bg.id, mesh: g, nameId: bg.nameId, nameLatin: bg.nameLatin, layer: bg.layer, color: bg.color,
        explodeVec: bg.explode, detachVec: bg.detach, pinAnchor: [c.x, c.y, c.z],
        structure: bg.structure, func: bg.func, clinical: bg.clinical
      });
    });
    vOtak.finalize();
  }, function () {
    const f = new THREE.Mesh(makeOrganicBlob(0.75, 0.65, 0.65, 22, 1), makeOrganicMaterial('brain'));
    vOtak.registerPart({ id: 'frontal', mesh: f, ...BRAIN_GROUPS[0] });
    vOtak.finalize();
  });

  /* =======================================================================
     2. NEURON, IMPULS SALTATORI & SINAPSIS 3D (LEPAS-PASANG + ANIMASI)
     ======================================================================= */
  const vNeuron = createViewer({
    stage: 'stage-neuron',
    toolbar: 'tb-neuron',
    challenge: 'chal-neuron',
    partList: 'parts-neuron',
    inspector: 'insp-neuron',
    badge: '⚡ Neuron & Sinapsis 3D · Klik "Picu Impuls" untuk konduksi saltatori',
    cam: { pos: [0, 0.85, 5.55], target: [-0.08, 0, 0] }
  });

  function makeTaperedBranch(p0, p1, r0, r1, mat) {
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const len = dir.length();
    const geom = new THREE.CylinderGeometry(r1, r0, len, 10, 4);
    const m = new THREE.Mesh(geom, mat);
    m.position.copy(p0).add(p1).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return m;
  }

  // 1. SOMA (Badan Sel Multipolar Cutaway: Membran, Nukleus, Nukleolus & Badan Nissl)
  const somaMesh = new THREE.Group();
  const somaCytoMat = makeOrganicMaterial('er', { color: 0x38bdf8, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });
  const somaShell = new THREE.Mesh(makeOrganicBlob(0.46, 0.44, 0.36, 28, 2, 0.08), somaCytoMat);
  somaShell.position.set(-1.38, 0, 0);
  // Kerucut pangkal akson (axon hillock)
  const hillock = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 0.34, 16), makeOrganicMaterial('er', { color: 0x0ea5e9 }));
  hillock.rotation.z = Math.PI / 2;
  hillock.position.set(-0.96, 0, 0);
  // Nukleus & Nukleolus
  const somaNuc = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 16), makeOrganicMaterial('nucleus', { color: 0x6366f1 }));
  somaNuc.position.set(-1.42, 0.02, 0);
  const somaNucl = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), makeOrganicMaterial('nucleolus'));
  somaNucl.position.set(-1.44, 0.04, 0.06);
  somaMesh.add(somaShell, hillock, somaNuc, somaNucl);
  // Badan Nissl (tumpukan RE Kasar) & mitokondria soma
  const nisslMat = makeOrganicMaterial('golgi', { color: 0x7dd3fc });
  [[-1.62, 0.14, 0.14], [-1.58, -0.18, 0.12], [-1.22, 0.2, 0.1], [-1.2, -0.16, -0.1]].forEach((pos, idx) => {
    const nis = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 14, Math.PI * 1.1), nisslMat);
    nis.position.set(pos[0], pos[1], pos[2]);
    nis.rotation.set(idx * 0.8, idx * 0.6, idx);
    somaMesh.add(nis);
  });

  // 2. DENDRIT (Pohon Dendrit Bercabang 3 Tingkat + Duri Dendritik)
  const dendGrp = new THREE.Group();
  const dMat = makeOrganicMaterial('er', { color: 0x38bdf8 });
  const dendRoots = [
    { a: [-1.62, 0.28, 0.08], b: [-2.05, 0.62, 0.18], sub: [[-2.32, 0.82, 0.32], [-2.22, 0.72, -0.08]] },
    { a: [-1.72, 0.06, -0.12], b: [-2.18, 0.12, -0.28], sub: [[-2.48, 0.25, -0.42], [-2.38, -0.1, -0.35]] },
    { a: [-1.64, -0.26, 0.12], b: [-2.06, -0.58, 0.22], sub: [[-2.34, -0.82, 0.34], [-2.22, -0.66, -0.05]] },
    { a: [-1.46, 0.34, -0.14], b: [-1.72, 0.76, -0.24], sub: [[-1.92, 0.98, -0.36], [-1.62, 0.96, -0.06]] },
    { a: [-1.42, -0.34, -0.12], b: [-1.66, -0.74, -0.22], sub: [[-1.85, -0.95, -0.32], [-1.52, -0.92, 0.02]] }
  ];
  dendRoots.forEach((tr) => {
    const pA = new THREE.Vector3(...tr.a);
    const pB = new THREE.Vector3(...tr.b);
    dendGrp.add(makeTaperedBranch(pA, pB, 0.075, 0.036, dMat));
    tr.sub.forEach((sp) => {
      const pS = new THREE.Vector3(...sp);
      dendGrp.add(makeTaperedBranch(pB, pS, 0.035, 0.015, dMat));
      const spine = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), dMat);
      spine.position.copy(pS);
      dendGrp.add(spine);
    });
  });

  // 3. AKSON (Serabut Panjang + Nodus Ranvier Ion Channels + Percabangan Telodendria)
  const aksonMesh = new THREE.Group();
  const axMat = makeOrganicMaterial('nerve');
  const axCore = new THREE.Mesh(makeTube([[-0.84, 0, 0], [0.1, 0, 0], [1.05, 0, 0]], 0.056, 24, 14), axMat);
  aksonMesh.add(axCore);
  // Kanal ion Na+ di Nodus Ranvier (-0.25, +0.35, +0.92)
  const nodMat = makeOrganicMaterial('membrane', { color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.25 });
  [-0.25, 0.35, 0.92].forEach((nx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.013, 8, 18), nodMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(nx, 0, 0);
    aksonMesh.add(ring);
  });
  // Percabangan terminal (telodendria)
  aksonMesh.add(new THREE.Mesh(makeTube([[1.02, 0, 0], [1.18, 0.03, 0], [1.3, 0, 0]], 0.048, 12, 10), axMat));
  aksonMesh.add(new THREE.Mesh(makeTube([[1.02, 0, 0], [1.16, 0.26, 0.16], [1.32, 0.36, 0.22]], 0.026, 10, 8), axMat));
  aksonMesh.add(new THREE.Mesh(makeTube([[1.02, 0, 0], [1.16, -0.24, -0.14], [1.3, -0.34, -0.2]], 0.026, 10, 8), axMat));

  // 4. SELUBUNG MIELIN (3 Segmen Sel Schwann Berlapis + Nukleus Sel Schwann)
  const mielinGrp = new THREE.Group();
  const miMat = makeOrganicMaterial('plaque', { color: 0xfef08a });
  const miBandMat = makeOrganicMaterial('plaque', { color: 0xfde047 });
  const schwNucMat = makeOrganicMaterial('nucleus', { color: 0xd97706 });
  // Profil segmen mielin membungkus akson dengan ujung membulat alami
  const miPts = [
    new THREE.Vector2(0.062, -0.21),
    new THREE.Vector2(0.135, -0.18),
    new THREE.Vector2(0.15, -0.09),
    new THREE.Vector2(0.152, 0.09),
    new THREE.Vector2(0.135, 0.18),
    new THREE.Vector2(0.062, 0.21)
  ];
  const miLathe = new THREE.LatheGeometry(miPts, 22);
  [-0.56, 0.05, 0.65].forEach((x) => {
    const seg = new THREE.Mesh(miLathe, miMat);
    seg.rotation.z = -Math.PI / 2;
    seg.position.set(x, 0, 0);
    mielinGrp.add(seg);
    // Garis lamelar lapisan lemak + inti sel Schwann menonjol di sisi luar
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.151, 0.008, 6, 22), miBandMat);
    collar.rotation.y = Math.PI / 2;
    collar.position.set(x, 0, 0);
    const swNuc = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), schwNucMat);
    swNuc.scale.set(1.6, 0.55, 0.9);
    swNuc.position.set(x, 0.145, 0.03);
    mielinGrp.add(collar, swNuc);
  });

  // 5. TERMINAL AKSON & CELAH SINAPSIS CUTAWAY (Vesikula, Mitokondria & Reseptor Pascasinaps)
  const sinapsGrp = new THREE.Group();
  const preShellMat = makeOrganicMaterial('er', { color: 0xf59e0b, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
  const bulbPts = [
    new THREE.Vector2(0.045, -0.22),
    new THREE.Vector2(0.12, -0.08),
    new THREE.Vector2(0.24, 0.08),
    new THREE.Vector2(0.22, 0.17),
    new THREE.Vector2(0.01, 0.18)
  ];
  const bulb = new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 22), preShellMat);
  bulb.rotation.z = -Math.PI / 2;
  bulb.position.set(1.36, 0, 0);
  // Mitokondria + 6 vesikula asetilkolin di dalam bonggol prasinaps
  const synMito = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.09, 8, 12), makeOrganicMaterial('mitochondria'));
  synMito.rotation.z = 0.7;
  synMito.position.set(1.32, 0.08, -0.02);
  const vesMat = makeOrganicMaterial('golgi', { color: 0x2dd4bf });
  [[1.43, 0.04, 0.06], [1.44, -0.07, 0.04], [1.42, 0.01, -0.08], [1.38, -0.09, -0.04], [1.46, 0.09, -0.02]].forEach((vp) => {
    const ves = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), vesMat);
    ves.position.set(vp[0], vp[1], vp[2]);
    sinapsGrp.add(ves);
  });
  // Duri dendrit pascasinaps + 5 reseptor protein transmembran
  const postMat = makeOrganicMaterial('golgi', { color: 0xa855f7 });
  const postPts = [
    new THREE.Vector2(0.01, -0.18),
    new THREE.Vector2(0.25, -0.16),
    new THREE.Vector2(0.26, -0.04),
    new THREE.Vector2(0.14, 0.14),
    new THREE.Vector2(0.055, 0.28)
  ];
  const postDend = new THREE.Mesh(new THREE.LatheGeometry(postPts, 22), postMat);
  postDend.rotation.z = -Math.PI / 2;
  postDend.position.set(1.94, 0, 0);
  const recMat = makeOrganicMaterial('membrane', { color: 0x38bdf8 });
  [[-0.12, 0.06], [0, 0.09], [0.12, 0.05], [-0.07, -0.08], [0.08, -0.09]].forEach((rp) => {
    const rec = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.07, 8), recMat);
    rec.rotation.z = Math.PI / 2;
    rec.position.set(1.75, rp[0], rp[1]);
    sinapsGrp.add(rec);
  });
  sinapsGrp.add(bulb, synMito, postDend);

  // Partikel impuls listrik + neurotransmiter
  const impBall = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.9 }));
  impBall.visible = false;
  const ntBalls = [];
  const ntMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0d9488, emissiveIntensity: 0.8 });
  for (let i = 0; i < 6; i++) {
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), ntMat);
    n.visible = false;
    vNeuron.modelRoot.add(n);
    ntBalls.push(n);
  }
  vNeuron.modelRoot.add(impBall);

  vNeuron.registerPart({
    id: 'dendrit', mesh: dendGrp, nameId: 'Dendrit', nameLatin: 'Dendritum', layer: 'Penerima Rangsang', color: '#38bdf8',
    explodeVec: [-0.9, 0.3, 0], detachVec: [-1.85, 0.9, 0], pinAnchor: [-1.85, 0.3, 0],
    structure: 'Juluran sitoplasma pendek bercabang-cabang di sekitar badan sel neuron.',
    func: 'Menerima impuls saraf dari reseptor atau neuron lain lalu menghantarkannya menuju Badan Sel (Soma).',
    clinical: 'Percabangan dendrit terus bertambah saat proses belajar berlangsung (plastisitas sinapsis).'
  });
  vNeuron.registerPart({
    id: 'soma', mesh: somaMesh, nameId: 'Badan Sel (Soma)', nameLatin: 'Perikaryon', layer: 'Pusat Metabolik', color: '#0284c7',
    explodeVec: [-0.5, -0.5, 0], detachVec: [-1.3, -1.2, 0.3], pinAnchor: [-1.35, 0.35, 0],
    structure: 'Bagian utama neuron berisi nukleus besar dan badan Nissl (RE Kasar) penghasil neurotransmiter.',
    func: 'Mengolah informasi gabungan dari dendrit dan memelihara metabolisme sel saraf.',
    clinical: 'Kumpulan badan sel di otak membentuk substansi abu-abu (grey matter).'
  });
  vNeuron.registerPart({
    id: 'akson', mesh: aksonMesh, nameId: 'Akson (Neurit)', nameLatin: 'Axon', layer: 'Penghantar Impuls', color: '#facc15',
    explodeVec: [0, -0.65, 0], detachVec: [0, -1.45, 0], pinAnchor: [0.35, -0.1, 0],
    structure: 'Serabut panjang tunggal yang membawa potensial aksi menjauhi badan sel menuju ujung saraf.',
    func: 'Menghantarkan impuls listrik (depolarisasi Na⁺ masuk, repolarisasi K⁺ keluar) secara satu arah.',
    clinical: 'Akson saraf skiatik dapat mencapai panjang lebih dari 1 meter dari pinggang hingga kaki.'
  });
  vNeuron.registerPart({
    id: 'mielin', mesh: mielinGrp, nameId: 'Selubung Mielin & Nodus Ranvier', nameLatin: 'Stratum myelini', layer: 'Insulator Akson', color: '#fef08a',
    explodeVec: [0, 0.85, 0], detachVec: [0, 1.55, 0], pinAnchor: [0.05, 0.25, 0],
    structure: 'Lapisan lemak insulator yang dibentuk Sel Schwann dengan celah terbuka berkala (Nodus Ranvier) di antaranya.',
    func: 'Mempercepat rambatan impuls hingga 120 m/detik melalui loncatan potensial aksi antar-Nodus Ranvier (konduksi saltatori).',
    clinical: 'Kerusakan mielin akibat autoimun (Multiple Sclerosis) memperlambat impuls saraf.'
  });
  vNeuron.registerPart({
    id: 'sinapsis', mesh: sinapsGrp, nameId: 'Terminal Akson & Celah Sinapsis', nameLatin: 'Synapsis', layer: 'Transmisi Kimiawi', color: '#d97706',
    explodeVec: [0.85, 0, 0], detachVec: [1.85, 0.4, 0], pinAnchor: [1.62, 0.25, 0],
    structure: 'Bonggol sinapsis prasinaps (berisi vesikula asetilkolin/dopamin), celah sempit 20 nm, dan reseptor pascasinaps.',
    func: 'Mengubah sinyal listrik menjadi sinyal kimia (pelepasan neurotransmiter) untuk meneruskan impuls ke neuron atau otot berikutnya.',
    clinical: 'Banyak obat anestesi dan racun saraf bekerja dengan memblokir reseptor di celah sinapsis.'
  });
  vNeuron.finalize();

  let impProg = -1;
  const btnImp = document.getElementById('btn-impuls');
  if (btnImp) btnImp.addEventListener('click', () => { impProg = 0; });

  vNeuron.onFrame((t) => {
    if (impProg >= 0) {
      impProg += 0.014;
      if (impProg <= 0.65) {
        const u = impProg / 0.65;
        impBall.visible = true;
        // Loncatan saltatori di celah Nodus Ranvier!
        const jumpY = Math.abs(Math.sin(u * Math.PI * 3)) * 0.24;
        impBall.position.set(-1.35 + u * 2.67, jumpY, 0);
        ntBalls.forEach((n) => { n.visible = false; });
      } else if (impProg <= 1.05) {
        impBall.visible = false;
        const u = (impProg - 0.65) / 0.4;
        ntBalls.forEach((n, i) => {
          n.visible = true;
          n.position.set(1.48 + u * 0.34, ((i % 3) - 1) * 0.08, (i > 2 ? 0.05 : -0.05));
        });
      } else {
        impProg = -1;
        impBall.visible = false;
        ntBalls.forEach((n) => { n.visible = false; });
      }
    }
    void t;
  });

  /* =======================================================================
     3. INDRA MATA 3D (eye.glb) & TELINGA 3D (ear.glb) — LEPAS-PASANG
     ======================================================================= */
  const vMata = createViewer({
    stage: 'stage-mata',
    toolbar: 'tb-mata',
    challenge: 'chal-mata',
    partList: 'parts-mata',
    inspector: 'insp-mata',
    badge: '👁️ Anatomi Bola Mata 3D (BodyParts3D) · Lepas-Pasang',
    cam: { pos: [2.1, 0.85, 3.6], target: [0, 0, 0] }
  });

  const EYE_GROUPS = [
    { id: 'kornea', nameId: 'Kornea', nameLatin: 'Cornea', layer: 'Pembias Depan', color: '#e0f2fe', mat: 'eyeLens', explode: [0, 0, 1.0], detach: [0, 0.9, 1.65], match: (n) => n === 'cornea' || n === 'anterior-chamber',
      structure: 'Selaput bening cembung avaskular di bagian depan bola mata.', func: 'Menerima dan membiaskan cahaya pertama kali (±70% daya bias mata).', clinical: 'Kelengkungan kornea tidak rata menyebabkan astigmatisme (mata silinder).' },
    { id: 'iris', nameId: 'Iris & Pupil', nameLatin: 'Iris', layer: 'Pengatur Cahaya', color: '#0d9488', mat: 'iris', explode: [0, 0.4, 0.75], detach: [-1.6, 0.9, 1.0], match: (n) => n === 'iris',
      structure: 'Cincin berpigmen yang memiliki lubang pupil di tengahnya.', func: 'Mengatur banyaknya cahaya masuk (pupil mengecil saat terang, membesar saat gelap).', clinical: 'Refleks pupil digunakan dokter untuk menilai fungsi saraf otak.' },
    { id: 'lensa', nameId: 'Lensa Kristalin', nameLatin: 'Lens', layer: 'Akomodasi', color: '#bae6fd', mat: 'eyeLens', explode: [0, 0, 0.45], detach: [1.6, 0.9, 0.9], match: (n) => /(lens|suspensory)/.test(n),
      structure: 'Lensa bikonveks bening elastis yang ditambat ligamen suspensori ke otot siliaris.', func: 'Memfokuskan bayangan tepat di retina melalui daya akomodasi (menebal saat melihat dekat).', clinical: 'Kekeruhan lensa disebut katarak; hilangnya elastisitas di usia tua disebut presbiopi.' },
    { id: 'sklera', nameId: 'Sklera, Koroid & Badan Kaca', nameLatin: 'Sclera & Choroidea', layer: 'Dinding Bola Mata', color: '#f8fafc', mat: 'sclera', explode: [-0.7, 0.3, -0.3], detach: [-1.8, -0.7, -0.3], match: (n) => /(sclera|choroid|vitreous|rectus|oblique|levator|lacrimal|tarsal|trochlea)/.test(n),
      structure: 'Sklera putih kuat pelindung luar, koroid kaya pembuluh darah pencegah pantulan cahaya, dan cairan vitreus.', func: 'Menjaga bentuk bulat bola mata serta menutrisi retina.', clinical: 'Bola mata terlalu lonjong memicu rabun jauh (miopi); terlalu pipih memicu rabun dekat (hipermetropi).' },
    { id: 'retina', nameId: 'Retina (Sel Batang & Kerucut)', nameLatin: 'Retina', layer: 'Fotoreseptor', color: '#facc15', mat: 'golgi', explode: [0.7, -0.2, -0.4], detach: [1.8, -0.6, 0.2], match: (n) => n === 'retina',
      structure: 'Lapisan terdalam bola mata berisi sel batang (cahaya redup) dan sel kerucut (warna RGB) dengan bintik kuning (fovea).', func: 'Mengubah energi cahaya menjadi sinyal listrik saraf untuk dikirim ke otak.', clinical: 'Ablasio retina (lepasnya retina) dapat menyebabkan kebutaan mendadak.' },
    { id: 'saraf-optik', nameId: 'Saraf Optik (N. II)', nameLatin: 'Nervus opticus', layer: 'Jalur Visual', color: '#fde047', mat: 'nerve', explode: [0, -0.3, -1.0], detach: [0, -1.2, -1.5], match: (n) => n === 'optic-nerve',
      structure: 'Berkas akson sel ganglion yang keluar dari bagian belakang retina (membentuk bintik buta).', func: 'Menghantarkan impuls visual dari retina menuju lobus oksipital otak.', clinical: 'Tekanan bola mata tinggi (glaukoma) merusak serabut saraf optik secara permanen.' }
  ];

  vMata.loadGLB('../../assets/models/sistem-koordinasi/eye.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.4 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);
    const groups = {};
    EYE_GROUPS.forEach((eg) => { groups[eg.id] = new THREE.Group(); });
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      const target = EYE_GROUPS.find((eg) => eg.match(n));
      if (!target) return;
      const transp = (target.id === 'kornea' || target.id === 'sklera') ? { transparent: true, opacity: target.id === 'kornea' ? 0.45 : 0.35, depthWrite: false } : {};
      m.material = makeOrganicMaterial(target.mat, transp);
      m.scale.setScalar(scale);
      m.position.copy(offset);
      groups[target.id].add(m);
    });
    EYE_GROUPS.forEach((eg) => {
      const g = groups[eg.id];
      if (!g.children.length) return;
      const b = new THREE.Box3().setFromObject(g);
      const c = b.getCenter(new THREE.Vector3());
      vMata.registerPart({ id: eg.id, mesh: g, nameId: eg.nameId, nameLatin: eg.nameLatin, layer: eg.layer, color: eg.color, explodeVec: eg.explode, detachVec: eg.detach, pinAnchor: [c.x, c.y, c.z], structure: eg.structure, func: eg.func, clinical: eg.clinical });
    });
    vMata.finalize();
  }, function () {
    const sk = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 20), makeOrganicMaterial('sclera', { transparent: true, opacity: 0.4 }));
    vMata.registerPart({ id: 'sklera', mesh: sk, ...EYE_GROUPS[3] });
    vMata.finalize();
  });

  const vTelinga = createViewer({
    stage: 'stage-telinga',
    toolbar: 'tb-telinga',
    challenge: 'chal-telinga',
    partList: 'parts-telinga',
    inspector: 'insp-telinga',
    badge: '👂 Anatomi Telinga 3D (BodyParts3D) · Lepas-Pasang',
    cam: { pos: [0.35, 0.45, 4.55], target: [0, 0, 0] }
  });

  const EAR_GROUPS = [
    { id: 'daun-telinga', nameId: 'Daun & Liang Telinga (Luar)', nameLatin: 'Auricula & Meatus', layer: 'Telinga Luar', color: '#eab897', mat: 'skin', explode: [-0.95, 0.2, 0], detach: [-1.95, 0.6, 0.3], match: (n) => /(helix|concha|tragus|lobule|auricle|scapha)/.test(n),
      structure: 'Tulang rawan elastis berbentuk corong di sisi kepala.', func: 'Menangkap dan mengarahkan gelombang bunyi masuk menuju membran timpani.', clinical: 'Serumen (kotoran telinga) berlebih di liang telinga dapat meredam suara (tuli konduktif).' },
    { id: 'timpani', nameId: 'Membran Timpani (Gendang Telinga)', nameLatin: 'Membrana tympanica', layer: 'Batas Luar–Tengah', color: '#e0f2fe', mat: 'valve', explode: [-0.35, 0.4, 0.5], detach: [-1.1, 1.3, 0.4], match: (n) => n.includes('tympanic'),
      structure: 'Selaput tipis elastis yang memisahkan telinga luar dan telinga tengah.', func: 'Bergetar sinkron mengikuti frekuensi gelombang suara yang datang.', clinical: 'Bunyi ledakan sangat keras atau korek telinga terlalu dalam berisiko merobek gendang telinga.' },
    { id: 'osikula', nameId: 'Tulang Pendengaran (Martil–Landasan–Sanggurdi)', nameLatin: 'Malleus, Incus & Stapes', layer: 'Telinga Tengah', color: '#ebe3d0', mat: 'bone', explode: [0, 0.8, 0], detach: [0, 1.55, 0.4], match: (n) => /(malleus|incus|stapes|auditory-tube|chorda)/.test(n),
      structure: 'Tiga tulang terkecil di tubuh manusia yang bersambung berurutan bersama saluran Eustachius.', func: 'Memperkuat energi getaran suara dari gendang telinga menuju tingkap oval koklea; saluran Eustachius menyeimbangkan tekanan udara.', clinical: 'Infeksi tenggorokan dapat menjalar naik lewat saluran Eustachius memicu radang telinga tengah.' },
    { id: 'koklea', nameId: 'Koklea (Rumah Siput)', nameLatin: 'Cochlea', layer: 'Telinga Dalam (Pendengaran)', color: '#38bdf8', mat: 'er', explode: [0.75, -0.35, 0.4], detach: [1.75, -0.7, 0.6], match: (n) => n === 'cochlea',
      structure: 'Saluran melingkar seperti rumah siput berisi cairan perilimfe, endolimfe, dan Organ Korti bersel rambut.', func: 'Mengubah getaran mekanis cairan menjadi impuls saraf pendengaran sesuai tinggi-rendah nada.', clinical: 'Paparan bising >85 dB merusak sel rambut koklea secara permanen.' },
    { id: 'vestibula', nameId: 'Vestibula & Saluran Setengah Lingkaran', nameLatin: 'Vestibulum & Canales semicirculares', layer: 'Telinga Dalam (Keseimbangan)', color: '#facc15', mat: 'golgi', explode: [0.75, 0.65, -0.3], detach: [1.75, 1.15, -0.3], match: (n) => n === 'vestibule',
      structure: 'Tiga saluran setengah lingkaran saling tegak lurus beserta sakulus–utrikulus berisi otolit.', func: 'Mendeteksi posisi kepala, percepatan gravitasi, dan putaran tubuh untuk menjaga keseimbangan.', clinical: 'Gangguan cairan endolimfe di saluran ini memicu pusing berputar (vertigo).' },
    { id: 'saraf-auditori', nameId: 'Saraf Vestibulokoklearis (N. VIII)', nameLatin: 'Nervus vestibulocochlearis', layer: 'Jalur Saraf', color: '#fde047', mat: 'nerve', explode: [1.05, 0, -0.7], detach: [2.05, 0.1, -0.8], match: (n) => n.includes('nerve'),
      structure: 'Gabungan serabut saraf koklearis (pendengaran) dan vestibularis (keseimbangan).', func: 'Mengirim impuls bunyi ke lobus temporal otak serta impuls keseimbangan ke serebelum.', clinical: 'Tumor jinak pada saraf ini menyebabkan tinnitus (telinga berdenging) dan gangguan seimbang.' }
  ];

  vTelinga.loadGLB('../../assets/models/sistem-koordinasi/ear.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.6 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);
    const groups = {};
    EAR_GROUPS.forEach((eg) => { groups[eg.id] = new THREE.Group(); });
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      const target = EAR_GROUPS.find((eg) => eg.match(n));
      if (!target) return;
      m.material = makeOrganicMaterial(target.mat);
      m.scale.setScalar(scale);
      m.position.copy(offset);
      groups[target.id].add(m);
    });
    EAR_GROUPS.forEach((eg) => {
      const g = groups[eg.id];
      if (!g.children.length) return;
      const b = new THREE.Box3().setFromObject(g);
      const c = b.getCenter(new THREE.Vector3());
      vTelinga.registerPart({ id: eg.id, mesh: g, nameId: eg.nameId, nameLatin: eg.nameLatin, layer: eg.layer, color: eg.color, explodeVec: eg.explode, detachVec: eg.detach, pinAnchor: [c.x, c.y, c.z], structure: eg.structure, func: eg.func, clinical: eg.clinical });
    });
    vTelinga.finalize();
  }, function () {
    const k = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.12, 12, 24), makeOrganicMaterial('er'));
    vTelinga.registerPart({ id: 'koklea', mesh: k, ...EAR_GROUPS[3] });
    vTelinga.finalize();
  });

  // Switcher Mata vs Telinga
  document.querySelectorAll('[data-indra]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const which = btn.getAttribute('data-indra');
      document.querySelectorAll('[data-indra]').forEach((b) => b.classList.toggle('primary', b === btn));
      document.getElementById('wrap-mata').style.display = which === 'mata' ? 'grid' : 'none';
      document.getElementById('wrap-telinga').style.display = which === 'telinga' ? 'grid' : 'none';
      setTimeout(() => window.dispatchEvent(new Event('resize')), 30);
    });
  });

  /* =======================================================================
     4. SISTEM ENDOKRIN & HOMEOSTASIS GLUKOSA DARAH (REAL GLB PANCREAS + LIVER)
     ======================================================================= */
  const vEndo = createViewer({
    stage: 'stage-endo',
    dissectable: false,
    badge: '🧪 Umpan Balik Hormon Insulin (Sel β) vs Glukagon (Sel α) · Model Anatomi Nyata',
    cam: { pos: [0, 0.65, 4.75], target: [0, 0.05, 0] }
  });

  // Pembuluh Vena Porta Hepatika penghubung Pankreas (kiri tubuh = kanan layar) -> Hati (kanan tubuh = kiri layar)
  const portalPts = [
    [0.52, -0.04, 0.14],
    [0.12, 0.12, 0.22],
    [-0.25, 0.18, 0.18],
    [-0.58, 0.16, 0.06]
  ];
  const portalCurve = new THREE.CatmullRomCurve3(portalPts.map((p) => new THREE.Vector3(...p)));
  const portalVein = new THREE.Mesh(
    new THREE.TubeGeometry(portalCurve, 28, 0.072, 14, false),
    makeOrganicMaterial('vein', { transparent: true, opacity: 0.48, depthWrite: false })
  );
  vEndo.modelRoot.add(portalVein);

  // Gugus Sel Pulau Langerhans pada ekor pankreas
  const isletGrp = new THREE.Group();
  const isletBeta = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7 });
  const isletAlpha = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.7 });
  [[0.92, 0.08, 0.18], [1.08, 0.15, 0.14], [0.82, 0.0, 0.16], [1.02, 0.02, 0.22]].forEach((ip, idx) => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), idx % 2 === 0 ? isletBeta : isletAlpha);
    dot.position.set(ip[0], ip[1], ip[2]);
    isletGrp.add(dot);
  });
  vEndo.modelRoot.add(isletGrp);

  vEndo.loadGLB('../../assets/models/sistem-pencernaan/pancreas.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 1.55 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);
    const pGrp = new THREE.Group();
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      if (n.includes('spleen')) {
        m.material = makeOrganicMaterial('myocardium', { color: 0x9f1239, transparent: true, opacity: 0.42, depthWrite: false });
      } else if (n.includes('duodenum')) {
        m.material = makeOrganicMaterial('intestine', { transparent: true, opacity: 0.38, depthWrite: false });
      } else if (n.includes('vein') || n.includes('portal')) {
        m.material = makeOrganicMaterial('vein');
      } else if (n.includes('artery') || n.includes('celiac')) {
        m.material = makeOrganicMaterial('artery');
      } else {
        m.material = makeOrganicMaterial('pancreas');
      }
      m.scale.setScalar(scale);
      m.position.copy(offset);
      pGrp.add(m);
    });
    pGrp.position.set(0.92, -0.05, 0);
    vEndo.modelRoot.add(pGrp);
  }, function () {
    const pancFb = new THREE.Mesh(makeOrganicBlob(0.8, 0.24, 0.22, 18, 3), makeOrganicMaterial('pancreas'));
    pancFb.position.set(0.92, -0.05, 0);
    vEndo.modelRoot.add(pancFb);
  });

  vEndo.loadGLB('../../assets/models/sistem-pencernaan/liver.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 1.65 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);
    const lGrp = new THREE.Group();
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      if (n.includes('gallbladder')) m.material = makeOrganicMaterial('gallbladder');
      else if (n.includes('portal') || n.includes('vein')) m.material = makeOrganicMaterial('vein');
      else if (n.includes('biliary')) m.material = makeOrganicMaterial('golgi');
      else if (n.includes('artery')) m.material = makeOrganicMaterial('artery');
      else m.material = makeOrganicMaterial('liver', { color: 0xb23a35, transparent: true, opacity: 0.85 });
      m.scale.setScalar(scale);
      m.position.copy(offset);
      lGrp.add(m);
    });
    lGrp.position.set(-0.92, 0.25, 0);
    vEndo.modelRoot.add(lGrp);
  }, function () {
    const livFb = new THREE.Mesh(makeOrganicBlob(0.75, 0.45, 0.4, 20, 1), makeOrganicMaterial('liver', { color: 0xb23a35 }));
    livFb.position.set(-0.92, 0.25, 0);
    vEndo.modelRoot.add(livFb);
  });

  const hormBalls = [];
  const insM = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.75 });
  const gluM = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.75 });
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), insM);
    vEndo.modelRoot.add(s);
    hormBalls.push({ mesh: s, ph: i / 7 });
  }

  let glukosa = 95;
  const gSl = document.getElementById('e-glu');
  const gOut = document.getElementById('o-eglu');
  function updateEndoUI() {
    const high = glukosa > 125;
    const low = glukosa < 70;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('re-horm', high ? 'Insulin Naik (Sel β Pankreas)' : (low ? 'Glukagon Naik (Sel α Pankreas)' : 'Seimbang (Homeostasis)'));
    set('re-aksi', high ? 'Glukosa → Glikogen di Hati & Otot' : (low ? 'Glikogen Hati → Glukosa Darah' : 'Kadar Gula Normal (70–110 mg/dL)'));
    hormBalls.forEach((b) => { b.mesh.material = low ? gluM : insM; b.mesh.visible = high || low; });
  }
  if (gSl) gSl.addEventListener('input', () => { glukosa = Number(gSl.value); if (gOut) gOut.textContent = glukosa + ' mg/dL'; updateEndoUI(); });
  updateEndoUI();

  vEndo.onFrame((t) => {
    for (let i = 0; i < hormBalls.length; i++) {
      const p = (t * 0.35 + hormBalls[i].ph) % 1;
      const pt = portalCurve.getPointAt(p);
      hormBalls[i].mesh.position.copy(pt);
    }
  });
});
