/* =========================================================================
   LAB BIOLOGI 3D — REPRODUKSI & SISTEM IMUN (Kelas XI · Fase F)
   1. Organ Reproduksi 3D Edukatif (BodyParts3D reproductive.glb Wanita + Model Pria)
   2. Siklus Menstruasi 28 Hari 3D + Grafik 4 Hormon (FSH, LH, Estrogen, Progesteron)
   3. Mekanisme Imunitas 3D (5 komponen lepas-pasang: Patogen, Makrofag, T-Helper, Sel B, Antibodi IgG)
   4. Respons Imun Primer vs Sekunder & Vaksinasi (Grafik Titer Antibodi Interaktif)
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  /* =======================================================================
     1A. ORGAN REPRODUKSI WANITA 3D (BodyParts3D reproductive.glb)
     ======================================================================= */
  const vWanita = createViewer({
    stage: 'stage-wanita',
    toolbar: 'tb-wanita',
    challenge: 'chal-wanita',
    partList: 'parts-wanita',
    inspector: 'insp-wanita',
    badge: '🧬 Anatomi Reproduksi Wanita 3D (BodyParts3D) · Lepas-Pasang',
    cam: { pos: [0, 0.35, 4.3], target: [0, 0, 0] }
  });

  const FEM_GROUPS = [
    { id: 'ovarium', nameId: 'Ovarium (Indung Telur)', nameLatin: 'Ovarium', layer: 'Gonad Penghasil Ovum', color: '#facc15', mat: 'golgi', explode: [-0.9, 0.3, 0], detach: [-1.9, 0.6, 0.3], match: (n) => n.includes('ovary'),
      structure: 'Sepasang kelenjar berbentuk oval seukuran kacang almon di sisi kanan dan kiri rongga panggul.',
      func: 'Menghasilkan sel telur (ovum) melalui oogenesis serta menyekresikan hormon Estrogen dan Progesteron.',
      clinical: 'Gangguan pematangan folikel di ovarium dapat menyebabkan sindrom ovarium polikistik (PCOS).' },
    { id: 'tuba-fallopi', nameId: 'Tuba Fallopi (Oviduk & Fimbria)', nameLatin: 'Tuba uterina', layer: 'Saluran Fertilisasi', color: '#f472b6', mat: 'uterus', explode: [0, 0.75, 0], detach: [1.85, 1.1, 0.3], match: (n) => /(isthmus|ampulla|infundibulum|fimbriae|cornua|tubal)/.test(n),
      structure: 'Sepasang saluran bersilia dengan ujung berjumbai (fimbriae) yang menyapu ovum dari ovarium ke rahim.',
      func: 'Tempat terjadinya pembuahan (fertilisasi) antara sperma dan ovum di bagian ampula sebelum zigot menuju rahim.',
      clinical: 'Implantasi embrio yang tersangkut di tuba fallopi menyebabkan kehamilan ektopik.' },
    { id: 'uterus', nameId: 'Uterus (Rahim: Fundus & Korpus)', nameLatin: 'Uterus (Corpus & Fundus)', layer: 'Tempat Perkembangan Embrio', color: '#c95e66', mat: 'uterus', explode: [0, 0.2, 0.7], detach: [0, 1.35, 0.9], match: (n) => /(fundus|body|lower-segment)/.test(n),
      structure: 'Organ berotot polos tebal (miometrium) berbentuk buah pir terbalik dengan lapisan dalam kaya pembuluh darah (endometrium).',
      func: 'Tempat implantasi blastokista serta tumbuh kembang janin hingga persalinan.',
      clinical: 'Peluruhan lapisan endometrium secara berkala saat tidak terjadi pembuahan menimbulkan menstruasi.' },
    { id: 'serviks', nameId: 'Serviks (Leher Rahim)', nameLatin: 'Cervix uteri', layer: 'Mulut Rahim', color: '#fb7185', mat: 'stomach', explode: [0, -0.45, 0.5], detach: [-1.4, -1.1, 0.6], match: (n) => /(cervix|internal-os|external-os|cervicovaginal)/.test(n),
      structure: 'Bagian sempit berotot di ujung bawah rahim yang menghasilkan mukus serviks.',
      func: 'Menjaga rahim tetap steril dan menutup rapat selama kehamilan, lalu melebar saat persalinan.',
      clinical: 'Infeksi virus HPV risiko tinggi pada serviks dapat dicegah dengan vaksinasi HPV dan deteksi dini Pap smear.' },
    { id: 'vagina', nameId: 'Saluran Vagina', nameLatin: 'Vagina', layer: 'Saluran Akhir', color: '#e58e88', mat: 'dermis', explode: [0, -0.95, 0], detach: [0, -1.75, 0.2], match: (n) => n === 'vagina',
      structure: 'Saluran otot elastis berlipat-lipat dengan flora bakteri Lactobacillus yang menjaga pH asam (3,8–4,5).',
      func: 'Jalan keluar darah menstruasi dan jalan lahir bayi secara normal.',
      clinical: 'Keasaman alami (pH asam) melindungi saluran reproduksi dari infeksi jamur dan bakteri patogen.' },
    { id: 'ligamen', nameId: 'Ligamen Penyangga & Pembuluh Uterina', nameLatin: 'Ligamenta & Arteriae uterinae', layer: 'Jaringan Penopang', color: '#cbd5e1', mat: 'valve', explode: [0, 0, -0.8], detach: [1.75, -0.7, -0.6], match: (n) => /(ligament|meso|arteries|veins)/.test(n),
      structure: 'Jaringan ikat lebar dan pembuluh darah pemasok rahim–ovarium.',
      func: 'Menahan posisi uterus tetap stabil di rongga panggul serta menyuplai nutrisi saat kehamilan.',
      clinical: 'Aliran arteri uterina meningkat berkali lipat selama kehamilan untuk menyuplai plasenta.' }
  ];

  vWanita.loadGLB('../../assets/models/reproduksi-imun/reproductive.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.65 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);
    const groups = {};
    FEM_GROUPS.forEach((fg) => { groups[fg.id] = new THREE.Group(); });
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      const target = FEM_GROUPS.find((fg) => fg.match(n));
      if (!target) return;
      const transp = target.id === 'ligamen' ? { transparent: true, opacity: 0.35, depthWrite: false } : {};
      m.material = makeOrganicMaterial(target.mat, transp);
      m.scale.setScalar(scale);
      m.position.copy(offset);
      groups[target.id].add(m);
    });
    FEM_GROUPS.forEach((fg) => {
      const g = groups[fg.id];
      if (!g.children.length) return;
      const b = new THREE.Box3().setFromObject(g);
      const c = b.getCenter(new THREE.Vector3());
      vWanita.registerPart({ id: fg.id, mesh: g, nameId: fg.nameId, nameLatin: fg.nameLatin, layer: fg.layer, color: fg.color, explodeVec: fg.explode, detachVec: fg.detach, pinAnchor: [c.x, c.y, c.z], structure: fg.structure, func: fg.func, clinical: fg.clinical });
    });
    vWanita.finalize();
  }, function () {
    const ut = new THREE.Mesh(makeOrganicBlob(0.45, 0.6, 0.35, 20, 1), makeOrganicMaterial('uterus'));
    vWanita.registerPart({ id: 'uterus', mesh: ut, ...FEM_GROUPS[2] });
    vWanita.finalize();
  });

  /* =======================================================================
     1B. ORGAN REPRODUKSI PRIA 3D (Real BodyParts3D prostate.glb · Edukatif)
     ======================================================================= */
  const vPria = createViewer({
    stage: 'stage-pria',
    toolbar: 'tb-pria',
    challenge: 'chal-pria',
    partList: 'parts-pria',
    inspector: 'insp-pria',
    badge: '🧬 Anatomi Reproduksi Internal Pria 3D (BodyParts3D) · Lepas-Pasang',
    cam: { pos: [2.6, 0.65, 3.85], target: [0, -0.05, 0] }
  });

  const MALE_GROUPS = [
    {
      id: 'testis', nameId: 'Testis (Tubulus Seminiferus)', nameLatin: 'Testis', layer: 'Gonad Pria', color: '#fde68a', mat: 'valve',
      explode: [0, -0.75, 0.35], detach: [-1.6, -1.25, 0.5], match: (n) => n.includes('testes') || n.includes('testis'),
      structure: 'Sepasang kelenjar oval dalam skrotum yang tersusun atas ratusan gulungan tubulus seminiferus dan sel Leydig.',
      func: 'Menghasilkan sel sperma melalui spermatogenesis (sel Sertoli memberi nutrisi) dan memproduksi hormon testosteron (sel Leydig).',
      clinical: 'Suhu skrotum dijaga ±2°C lebih rendah dari suhu inti tubuh agar spermatogenesis optimal.'
    },
    {
      id: 'epididimis', nameId: 'Epididimis', nameLatin: 'Epididymis', layer: 'Pematangan Sperma', color: '#d97706', mat: 'golgi',
      explode: [0, -0.45, -0.65], detach: [-1.85, 0.15, -0.35], match: (n) => n.includes('epididym'),
      structure: 'Saluran sangat berkelok-kelok sepanjang ±6 meter yang menempel di sisi belakang atas testis.',
      func: 'Menyimpan sementara dan mematangkan sperma hingga memiliki kemampuan bergerak (motilitas) dan membuahi.',
      clinical: 'Peradangan epididimis (epididimitis) dapat menghambat aliran sperma.'
    },
    {
      id: 'vas-deferens', nameId: 'Vas Deferens (Duktus Deferens)', nameLatin: 'Ductus deferens', layer: 'Saluran Transpor', color: '#0284c7', mat: 'er',
      explode: [0, 0.8, 0], detach: [0, 1.55, 0], match: (n) => n.includes('deferent'),
      structure: 'Saluran berotot polos panjang yang mengarah ke rongga panggul melingkari belakang kandung kemih.',
      func: 'Mengangkut sperma matang dari epididimis menuju duktus ejakulatorius saat ejakulasi.',
      clinical: 'Prosedur kontrasepsi mantap pria (vasektomi) dilakukan dengan memotong dan mengikat saluran vas deferens.'
    },
    {
      id: 'vesikula-prostat', nameId: 'Vesikula Seminalis & Kelenjar Prostat', nameLatin: 'Glandula vesiculosa & Prostata', layer: 'Kelenjar Aksesoris', color: '#e5b869', mat: 'pancreas',
      explode: [0.65, 0.35, -0.6], detach: [1.75, 0.85, -0.3], match: (n) => n.includes('prostate') || n.includes('seminal'),
      structure: 'Kelenjar penghasil komponen cairan semen yang terletak di bawah dan belakang kandung kemih.',
      func: 'Vesikula seminalis menghasilkan cairan kaya fruktosa (sumber ATP sperma); Prostat menyekresikan cairan basa pelindung sperma dari asam vagina.',
      clinical: 'Pembesaran prostat jinak (BPH) pada pria lanjut usia menekan uretra sehingga buang air kecil terhambat.'
    },
    {
      id: 'uretra', nameId: 'Uretra', nameLatin: 'Urethra masculina', layer: 'Saluran Keluar', color: '#ef4444', mat: 'artery',
      explode: [0.45, -0.35, 0.75], detach: [1.55, -0.95, 0.75], match: (n) => n.includes('urethra'),
      structure: 'Saluran bersama di bagian akhir yang menembus prostat untuk mengalirkan urin atau cairan semen secara bergantian.',
      func: 'Menyalurkan semen keluar tubuh pada sistem reproduksi sekaligus menyalurkan urin dari kandung kemih.',
      clinical: 'Katup sfingter mencegah urin dan semen keluar bersamaan.'
    }
  ];

  vPria.loadGLB('../../assets/models/reproduksi-imun/prostate.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.75 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);
    const groups = {};
    MALE_GROUPS.forEach((mg) => { groups[mg.id] = new THREE.Group(); });

    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      if (n.includes('urinary-bladder')) {
        m.material = makeOrganicMaterial('valve', { color: 0xe2e8f0, transparent: true, opacity: 0.2, depthWrite: false });
        m.scale.setScalar(scale);
        m.position.copy(offset);
        vPria.modelRoot.add(m);
        return;
      }
      const target = MALE_GROUPS.find((mg) => mg.match(n));
      if (!target) return;
      const extra = target.id === 'testis' ? { color: 0xfde68a } : {};
      m.material = makeOrganicMaterial(target.mat, extra);
      m.scale.setScalar(scale);
      m.position.copy(offset);
      groups[target.id].add(m);
    });

    MALE_GROUPS.forEach((mg) => {
      const g = groups[mg.id];
      if (!g.children.length) return;
      const b = new THREE.Box3().setFromObject(g);
      const c = b.getCenter(new THREE.Vector3());
      vPria.registerPart({
        id: mg.id, mesh: g, nameId: mg.nameId, nameLatin: mg.nameLatin, layer: mg.layer, color: mg.color,
        explodeVec: mg.explode, detachVec: mg.detach, pinAnchor: [c.x, c.y, c.z],
        structure: mg.structure, func: mg.func, clinical: mg.clinical
      });
    });
    vPria.finalize();
  }, function () {
    const tMesh = new THREE.Mesh(makeOrganicBlob(0.28, 0.38, 0.26, 20, 2), makeOrganicMaterial('valve', { color: 0xfde68a }));
    vPria.registerPart({ id: 'testis', mesh: tMesh, ...MALE_GROUPS[0], explodeVec: MALE_GROUPS[0].explode, detachVec: MALE_GROUPS[0].detach });
    vPria.finalize();
  });

  document.querySelectorAll('[data-rep]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const w = btn.getAttribute('data-rep');
      document.querySelectorAll('[data-rep]').forEach((b) => b.classList.toggle('primary', b === btn));
      document.getElementById('wrap-wanita').style.display = w === 'wanita' ? 'grid' : 'none';
      document.getElementById('wrap-pria').style.display = w === 'pria' ? 'grid' : 'none';
      setTimeout(() => window.dispatchEvent(new Event('resize')), 30);
    });
  });

  /* =======================================================================
     2. SIKLUS MENSTRUASI 28 HARI 3D + GRAFIK 4 HORMON
     ======================================================================= */
  const vMens = createViewer({
    stage: 'stage-mens',
    dissectable: false,
    badge: '📅 Siklus Ovarium & Endometrium Cutaway 3D (Hari 1–28)',
    cam: { pos: [0, 0.75, 4.85], target: [0.05, 0, 0] }
  });

  // Ovarium cutaway + folikel primordial + fimbriae tuba fallopi
  const ovBox = new THREE.Mesh(makeOrganicBlob(0.76, 0.56, 0.44, 24, 1, 0.05), makeOrganicMaterial('uterus', { transparent: true, opacity: 0.34, depthWrite: false }));
  ovBox.position.set(-1.12, 0.14, 0);
  [[-1.42, 0.28, 0.06], [-1.36, -0.08, -0.05], [-1.22, 0.36, -0.08]].forEach((pf) => {
    const prim = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), makeOrganicMaterial('golgi', { color: 0xfde68a }));
    prim.position.set(pf[0], pf[1], pf[2]);
    vMens.modelRoot.add(prim);
  });
  // Corong Fimbriae menyambut ovum saat ovulasi
  const fimbriaGrp = new THREE.Group();
  const fimbMat = makeOrganicMaterial('uterus', { color: 0xf472b6 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const finger = new THREE.Mesh(makeTube([[-0.12, 0.52, 0], [Math.cos(a) * 0.12 - 0.32, 0.46 + Math.sin(a) * 0.12, Math.sin(a) * 0.1]], 0.032, 10, 8), fimbMat);
    fimbriaGrp.add(finger);
  }
  fimbriaGrp.add(new THREE.Mesh(makeTube([[-0.15, 0.52, 0], [0.42, 0.62, -0.08]], 0.068, 12, 10), fimbMat));

  // Folikel de Graaf (antrum cincin + sel teka) vs Korpus Luteum berlipat
  const folGrp = new THREE.Group();
  const folMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), makeOrganicMaterial('golgi', { color: 0xf59e0b, transparent: true, opacity: 0.72 }));
  const antrumRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 10, 18), makeOrganicMaterial('er', { color: 0x38bdf8 }));
  folGrp.add(folMesh, antrumRing);
  folGrp.position.set(-0.98, 0.14, 0.08);

  const corpLuteum = new THREE.Group();
  const clMat = makeOrganicMaterial('golgi', { color: 0xfacc15 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const lobe = new THREE.Mesh(makeOrganicBlob(0.11, 0.09, 0.08, 12, i + 2), clMat);
    lobe.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0);
    corpLuteum.add(lobe);
  }
  corpLuteum.position.set(-0.98, 0.14, 0.08);
  corpLuteum.visible = false;

  // Ovum + Zona Pelusida + Corona Radiata
  const ovumMesh = new THREE.Group();
  const ovCore = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xeab308, emissiveIntensity: 0.75 }));
  const corMat = makeOrganicMaterial('golgi', { color: 0xfde047 });
  ovumMesh.add(ovCore);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const gran = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), corMat);
    gran.position.set(Math.cos(a) * 0.088, Math.sin(a) * 0.088, 0);
    ovumMesh.add(gran);
  }

  // Dinding Uterus Berlapis (Miometrium + Endometrium Bergelombang + Arteri Spiralis)
  const uterusCutGrp = new THREE.Group();
  const myoShape = new THREE.Shape();
  myoShape.moveTo(0.25, -0.75);
  myoShape.quadraticCurveTo(0.95, -0.82, 1.75, -0.72);
  myoShape.lineTo(1.75, -0.48);
  myoShape.quadraticCurveTo(0.95, -0.56, 0.25, -0.48);
  myoShape.closePath();
  const myoWall = new THREE.Mesh(
    new THREE.ExtrudeGeometry(myoShape, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }),
    makeOrganicMaterial('muscle', { color: 0xb04352 })
  );
  myoWall.position.z = -0.45;
  uterusCutGrp.add(myoWall);

  const endoShape = new THREE.Shape();
  endoShape.moveTo(0.28, 0);
  endoShape.lineTo(1.72, 0);
  endoShape.lineTo(1.72, 0.26);
  endoShape.bezierCurveTo(1.35, 0.32, 1.1, 0.21, 0.85, 0.28);
  endoShape.bezierCurveTo(0.6, 0.33, 0.42, 0.22, 0.28, 0.26);
  endoShape.closePath();
  const endoWall = new THREE.Mesh(
    new THREE.ExtrudeGeometry(endoShape, { depth: 0.84, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 2 }),
    makeOrganicMaterial('myocardium', { color: 0xe65c6e })
  );
  endoWall.position.set(0, -0.52, -0.42);
  uterusCutGrp.add(endoWall);

  // Arteri Spiralis bercabang di dalam endometrium
  const spiralGrp = new THREE.Group();
  const spArtMat = makeOrganicMaterial('artery');
  for (let i = 0; i < 6; i++) {
    const x0 = 0.42 + i * 0.23;
    const z0 = (i % 2 === 0 ? -0.18 : 0.18);
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const f = k / 8;
      pts.push([x0 + Math.sin(f * Math.PI * 3) * 0.035, -0.5 + f * 0.35, z0 + Math.cos(f * Math.PI * 3) * 0.035]);
    }
    spiralGrp.add(new THREE.Mesh(makeTube(pts, 0.015, 16, 6), spArtMat));
  }
  uterusCutGrp.add(spiralGrp);

  vMens.modelRoot.add(ovBox, fimbriaGrp, folGrp, corpLuteum, ovumMesh, uterusCutGrp);

  let mensDay = 14;
  let mensPlay = false;
  const mensCanvas = document.getElementById('cv-hormon');
  const daySl = document.getElementById('m-day');
  const dayOut = document.getElementById('o-mday');
  const btnMensPlay = document.getElementById('btn-mens-play');

  function getHormones(d) {
    const g = (mu, sig, amp) => amp * Math.exp(-Math.pow((d - mu) / sig, 2));
    const fsh = 25 + g(5, 3.2, 24) + g(14, 1.3, 35);
    const lh  = 18 + g(14, 1.1, 78);
    const est = 20 + g(13, 2.4, 62) + g(22, 3.8, 32);
    const pro = 12 + g(21.5, 3.6, 75);
    return { fsh, lh, est, pro };
  }

  function updateMensUI() {
    const d = Math.round(mensDay);
    if (dayOut) dayOut.textContent = 'Hari ke-' + d;
    const fase = d <= 5 ? 'Fase Menstruasi (Peluruhan)'
               : d <= 13 ? 'Fase Folikuler / Pra-Ovulasi'
               : d === 14 ? 'OVULASI (Lonjakan LH!)'
               : 'Fase Luteal / Pasca-Ovulasi';
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const h = getHormones(d);
    set('rm-fase', fase);
    set('rm-ov', d < 14 ? 'Folikel Tumbuh (FSH)' : (d === 14 ? 'Ovum Dilepas!' : 'Korpus Luteum'));
    set('rm-endo', d <= 5 ? 'Meluruh (Tipis)' : (d <= 14 ? 'Menebal (Estrogen)' : 'Tebal & Kaya Pembuluh (Progesteron)'));
    set('rm-lh', Math.round(h.lh) + ' IU/L');

    // Update 3D Folikel, Korpus Luteum, Ovum & Ketebalan Endometrium
    if (d <= 13) {
      folGrp.visible = true;
      corpLuteum.visible = false;
      const s = 0.45 + (d / 13) * 1.1;
      folGrp.scale.setScalar(s);
      folMesh.material.color.setHex(0xf59e0b);
      ovumMesh.position.set(-0.98, 0.14, 0.08);
      ovumMesh.visible = true;
    } else if (d === 14) {
      folGrp.visible = true;
      corpLuteum.visible = false;
      folGrp.scale.setScalar(1.38);
      ovumMesh.position.set(-0.34, 0.46, 0.12);
      ovumMesh.visible = true;
    } else {
      folGrp.visible = false;
      corpLuteum.visible = true;
      corpLuteum.scale.setScalar(Math.max(0.45, 1.35 - ((d - 14) / 14) * 0.8));
      ovumMesh.visible = false;
    }
    const thick = d <= 5 ? (0.95 - (d / 5) * 0.65) : (0.3 + ((d - 5) / 23) * 1.75);
    endoWall.scale.y = thick;
    spiralGrp.scale.y = thick;
    spiralGrp.position.y = -0.52 * (1 - thick);
  }

  function drawHormonChart() {
    if (!mensCanvas || mensCanvas.offsetParent === null) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = mensCanvas.clientWidth, h = mensCanvas.clientHeight;
    if (w < 20 || h < 20) return;
    if (mensCanvas.width !== Math.round(w * dpr) || mensCanvas.height !== Math.round(h * dpr)) {
      mensCanvas.width = Math.round(w * dpr);
      mensCanvas.height = Math.round(h * dpr);
    }
    const ctx = mensCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#07101f';
    ctx.fillRect(0, 0, w, h);

    const xOf = (day) => 16 + ((day - 1) / 27) * (w - 32);
    const yOf = (val) => h - 22 - (val / 105) * (h - 48);

    const curves = [
      { key: 'fsh', col: '#38bdf8', lbl: 'FSH' },
      { key: 'lh',  col: '#facc15', lbl: 'LH' },
      { key: 'est', col: '#f472b6', lbl: 'Estrogen' },
      { key: 'pro', col: '#4ade80', lbl: 'Progesteron' }
    ];
    curves.forEach((c) => {
      ctx.strokeStyle = c.col;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let day = 1; day <= 28; day += 0.5) {
        const val = getHormones(day)[c.key];
        const x = xOf(day), y = yOf(val);
        if (day === 1) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    // Garis penanda hari aktif
    const curX = xOf(mensDay);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(curX, 16); ctx.lineTo(curX, h - 18); ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 11px Inter, sans-serif';
    let lx = 14;
    curves.forEach((c) => {
      ctx.fillStyle = c.col;
      ctx.fillText('● ' + c.lbl, lx, 18);
      lx += 82;
    });
  }

  if (daySl) daySl.addEventListener('input', () => { mensDay = Number(daySl.value); updateMensUI(); drawHormonChart(); });
  if (btnMensPlay) btnMensPlay.addEventListener('click', () => { mensPlay = !mensPlay; btnMensPlay.textContent = mensPlay ? '⏸ Jeda Siklus' : '▶ Putar Hari 1–28'; });
  updateMensUI();

  vMens.onFrame((t) => {
    if (mensPlay) {
      mensDay += 0.06;
      if (mensDay > 28) mensDay = 1;
      if (daySl) daySl.value = String(Math.round(mensDay));
      updateMensUI();
    }
    drawHormonChart();
    void t;
  });

  /* =======================================================================
     3. MEKANISME IMUNITAS 3D (5 KOMPONEN LEPAS-PASANG)
     ======================================================================= */
  const vImun = createViewer({
    stage: 'stage-imun',
    toolbar: 'tb-imun',
    challenge: 'chal-imun',
    partList: 'parts-imun',
    inspector: 'insp-imun',
    badge: '🛡️ Mekanisme Sistem Imun 3D · Patogen, Makrofag, T-Helper, Sel B & Antibodi',
    cam: { pos: [0, 0.7, 5.2], target: [0, 0, 0] }
  });

  // 1. PATOGEN BERSELUBUNG + PROYEKSI EPITOP TRIMERIK + INTI RNA
  const patoGrp = new THREE.Group();
  const patCapsid = new THREE.Mesh(new THREE.IcosahedronGeometry(0.39, 2), makeOrganicMaterial('myocardium', { color: 0x991b1b, transparent: true, opacity: 0.72 }));
  const rnaCore = new THREE.Mesh(makeTube([[0, -0.18, 0], [0.09, -0.06, 0.08], [-0.09, 0.06, -0.08], [0, 0.18, 0]], 0.032, 18, 8), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xca8a04, emissiveIntensity: 0.4 }));
  patoGrp.add(patCapsid, rnaCore);
  const epiM = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.45 });
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 14; i++) {
    const y = 1 - (i / 13) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const th = phi * i;
    const dir = new THREE.Vector3(Math.cos(th) * rad, y, Math.sin(th) * rad).normalize();
    const spikeGrp = new THREE.Group();
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.15, 8), epiM);
    stalk.position.y = 0.075;
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), epiM);
    head.position.y = 0.16;
    spikeGrp.add(stalk, head);
    spikeGrp.position.copy(dir).multiplyScalar(0.37);
    spikeGrp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    patoGrp.add(spikeGrp);
  }
  patoGrp.position.set(-1.35, 0.15, 0);

  // 2. MAKROFAG AMEBOID (Pseudopodia + Lisosom Internal + Kompleks MHC-II)
  const makroMesh = new THREE.Group();
  const makBody = new THREE.Mesh(makeOrganicBlob(0.58, 0.48, 0.5, 24, 5, 0.15), makeOrganicMaterial('bloodWhite', { transparent: true, opacity: 0.65, depthWrite: false }));
  const makNuc = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.065, 10, 16, Math.PI * 1.3), makeOrganicMaterial('nucleus', { color: 0x475569 }));
  makNuc.rotation.set(0.4, 0.2, 0.8);
  makNuc.position.set(-0.08, -0.05, -0.04);
  const lysoM = makeOrganicMaterial('lysosome');
  [[-0.2, 0.1, 0.16], [0.16, -0.14, 0.12], [0.05, 0.18, -0.12]].forEach((lp) => {
    const ly = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), lysoM);
    ly.position.set(lp[0], lp[1], lp[2]);
    makroMesh.add(ly);
  });
  // Pseudopodia + MHC-II presenter di atas menuju Sel T
  makroMesh.add(new THREE.Mesh(makeTube([[-0.18, 0.08, 0.12], [-0.52, 0.28, 0.08], [-0.68, 0.34, 0.02]], 0.085, 12, 10), makeOrganicMaterial('bloodWhite')));
  const mhcStick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.22, 8), makeOrganicMaterial('er', { color: 0x94a3b8 }));
  mhcStick.position.set(0.18, 0.48, 0);
  mhcStick.rotation.z = -0.35;
  const presentedAntigen = new THREE.Mesh(new THREE.DodecahedronGeometry(0.052, 0), epiM);
  presentedAntigen.position.set(0.22, 0.59, 0);
  makroMesh.add(makBody, makNuc, mhcStick, presentedAntigen);
  makroMesh.position.set(-0.35, -0.55, 0.08);

  // 3. SEL T HELPER CD4+ (Mikrovili + Nukleus Besar + Reseptor TCR)
  const tCell = new THREE.Group();
  const tCyto = new THREE.Mesh(makeOrganicBlob(0.38, 0.38, 0.38, 22, 7, 0.06), makeOrganicMaterial('er', { color: 0x38bdf8, transparent: true, opacity: 0.78 }));
  const tNuc = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), makeOrganicMaterial('nucleus', { color: 0x2563eb }));
  const tcrMat = makeOrganicMaterial('membrane', { color: 0x38bdf8 });
  const tcrArm = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.2, 8), tcrMat);
  tcrArm.position.set(-0.18, -0.34, 0.06);
  tcrArm.rotation.z = -0.45;
  tCell.add(tCyto, tNuc, tcrArm);
  tCell.position.set(0.35, 0.62, -0.05);

  // 4. SEL B PLASMA (RE Kasar Konsentris + Nukleus Roda Pedati + BCR)
  const bCell = new THREE.Group();
  const bCyto = new THREE.Mesh(makeOrganicBlob(0.45, 0.4, 0.4, 22, 8, 0.05), makeOrganicMaterial('nucleus', { color: 0xa78bfa, transparent: true, opacity: 0.75 }));
  const bNuc = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), makeOrganicMaterial('nucleolus', { color: 0x6d28d9 }));
  bNuc.position.set(0.14, 0.04, 0);
  const bErRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 18), makeOrganicMaterial('golgi', { color: 0xc4b5fd }));
  bErRing.position.set(-0.1, -0.02, 0.05);
  bCell.add(bCyto, bNuc, bErRing);
  bCell.position.set(1.28, 0.15, 0);

  // 5. ANTIBODI IgG 4-RANTAI (2 Rantai Berat + 2 Rantai Ringan + Engsel Disulfida)
  function makeIgGMolecule() {
    const g = new THREE.Group();
    const heavyMat = makeOrganicMaterial('antibody', { color: 0x38bdf8 });
    const lightMat = makeOrganicMaterial('membrane', { color: 0xa5f3fc });
    // 2 rantai berat membentuk Fc stem dan bercabang menjadi lengan Fab
    g.add(new THREE.Mesh(makeTube([[-0.03, -0.22, 0], [-0.03, 0.04, 0], [-0.18, 0.26, 0]], 0.032, 14, 10), heavyMat));
    g.add(new THREE.Mesh(makeTube([[0.03, -0.22, 0], [0.03, 0.04, 0], [0.18, 0.26, 0]], 0.032, 14, 10), heavyMat));
    // 2 rantai ringan mendampingi ujung Fab
    g.add(new THREE.Mesh(makeTube([[-0.12, 0.08, 0], [-0.25, 0.23, 0]], 0.028, 8, 8), lightMat));
    g.add(new THREE.Mesh(makeTube([[0.12, 0.08, 0], [0.25, 0.23, 0]], 0.028, 8, 8), lightMat));
    return g;
  }
  const igGrp = new THREE.Group();
  const ig1 = makeIgGMolecule();
  ig1.position.set(-0.65, 0.56, 0.22);
  ig1.rotation.z = 0.85;
  const ig2 = makeIgGMolecule();
  ig2.position.set(-0.32, 0.82, -0.1);
  ig2.rotation.z = 0.35;
  ig2.scale.setScalar(0.85);
  igGrp.add(ig1, ig2);

  vImun.registerPart({ id: 'patogen', mesh: patoGrp, nameId: 'Patogen & Antigen (Epitop)', nameLatin: 'Antigenum', layer: 'Pemicu Imun', color: '#dc2626', explodeVec: [-0.8, 0.3, 0], detachVec: [-1.9, 0.8, 0.3], pinAnchor: [-1.35, 0.5, 0],
    structure: 'Bakteri atau virus dengan protein permukaan khas bernama antigen/epitop.', func: 'Dikenali sebagai benda asing oleh reseptor sel imun untuk memicu respon pertahanan spesifik.', clinical: 'Mutasi cepat epitop virus (mis. influenza) membuat antibodi lama kurang efektif.' });
  vImun.registerPart({ id: 'makrofag', mesh: makroMesh, nameId: 'Makrofag (Fagosit & APC)', nameLatin: 'Macrophagocytus', layer: 'Imunitas Bawaan', color: '#cbd5e1', explodeVec: [-0.2, -0.8, 0], detachVec: [-0.9, -1.5, 0.4], pinAnchor: [-0.35, -0.55, 0.3],
    structure: 'Sel darah putih berukuran besar dengan juluran pseudopodia dan banyak lisosom.', func: 'Menelan patogen (fagositosis) lalu mempresentasikan potongan antigennya ke Sel T Helper (berperan sebagai APC).', clinical: 'Makrofag jaringan di paru membersihkan debu dan bakteri yang lolos ke alveolus.' });
  vImun.registerPart({ id: 'sel-t-helper', mesh: tCell, nameId: 'Sel T Helper (CD4⁺)', nameLatin: 'Lymphocytus T auxiliaris', layer: 'Komandan Imun Adaptif', color: '#0284c7', explodeVec: [0, 0.85, 0], detachVec: [0, 1.55, 0], pinAnchor: [0.35, 0.8, 0],
    structure: 'Limfosit T yang matang di kelenjar timus dan memiliki reseptor CD4.', func: 'Menerima sinyal dari makrofag lalu melepas sitokin untuk mengaktifkan Sel B penghasil antibodi dan Sel T Sitotoksik.', clinical: 'Virus HIV menyerang sel T CD4⁺ sehingga melumpuhkan sistem imun adaptif.' });
  vImun.registerPart({ id: 'sel-b', mesh: bCell, nameId: 'Sel B Plasma', nameLatin: 'Lymphocytus B', layer: 'Imunitas Humoral', color: '#7c3aed', explodeVec: [0.85, 0.2, 0], detachVec: [1.85, 0.6, 0.3], pinAnchor: [1.25, 0.45, 0],
    structure: 'Limfosit yang matang di sumsum tulang merah dan berkembang menjadi sel plasma kaya RE Kasar.', func: 'Memproduksi dan menyekresikan ribuan molekul antibodi spesifik serta membentuk Sel B Memori.', clinical: 'Sel B Memori menjadi dasar kekebalan jangka panjang setelah sembuh atau vaksinasi.' });
  vImun.registerPart({ id: 'antibodi', mesh: igGrp, nameId: 'Antibodi (Imunoglobulin IgG)', nameLatin: 'Immunoglobulinum G', layer: 'Senjata Molekuler', color: '#38bdf8', explodeVec: [-0.4, 0.8, 0.4], detachVec: [1.4, -1.2, 0.6], pinAnchor: [-0.55, 0.9, 0.25],
    structure: 'Protein glikoprotein berbentuk huruf Y dengan dua lengan pengikat antigen yang sangat spesifik.', func: 'Mengikat epitop patogen untuk menetralkan racun, menggumpalkan (aglutinasi), dan mempermudah fagositosis makrofag.', clinical: 'Prinsip "kunci dan gembok" membuat satu jenis antibodi hanya mengikat satu jenis antigen.' });
  vImun.finalize();

  /* =======================================================================
     4. GRAFIK RESPONS IMUN PRIMER VS SEKUNDER & VAKSINASI
     ======================================================================= */
  const vakCanvas = document.getElementById('cv-vaksin');
  let vakStage = 0; // 0: belum, 1: primer/vaksin, 2: sekunder/booster
  document.querySelectorAll('[data-vak]').forEach((b) => {
    b.addEventListener('click', () => {
      vakStage = Number(b.getAttribute('data-vak'));
      const el = document.getElementById('rv-stat');
      if (el) el.textContent = vakStage === 1 ? 'Respons Primer (Lag 7 hari · Titer Sedang)'
                             : vakStage === 2 ? 'Respons Sekunder (Cepat <2 hari · Titer 10× Lebih Tinggi!)'
                             : 'Belum Ada Paparan Antigen';
      drawVakChart();
    });
  });

  function drawVakChart() {
    if (!vakCanvas || vakCanvas.offsetParent === null) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = vakCanvas.clientWidth, h = vakCanvas.clientHeight;
    if (w < 20 || h < 20) return;
    if (vakCanvas.width !== Math.round(w * dpr) || vakCanvas.height !== Math.round(h * dpr)) {
      vakCanvas.width = Math.round(w * dpr);
      vakCanvas.height = Math.round(h * dpr);
    }
    const ctx = vakCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#07101f';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148,163,184,0.2)';
    ctx.beginPath(); ctx.moveTo(40, 20); ctx.lineTo(40, h - 30); ctx.lineTo(w - 20, h - 30); ctx.stroke();

    const curveAt = (day) => {
      let y = 0;
      if (vakStage >= 1 && day > 5) {
        y += 28 * Math.exp(-Math.pow((day - 15) / 5.5, 2));
      }
      if (vakStage >= 2 && day > 29) {
        y += 92 * Math.exp(-Math.pow((day - 35) / 5.0, 2));
      }
      return y;
    };

    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let d = 0; d <= 50; d += 0.5) {
      const x = 40 + (d / 50) * (w - 70);
      const y = h - 30 - (curveAt(d) / 105) * (h - 65);
      if (d === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0'; ctx.font = '700 12px Inter, sans-serif';
    ctx.fillText('Konsentrasi Antibodi (Titer IgG)', 50, 22);
    if (vakStage >= 1) { ctx.fillStyle = '#fde68a'; ctx.fillText('▲ Paparan 1 / Vaksin (Hari 0)', 45, h - 10); }
    if (vakStage >= 2) { ctx.fillStyle = '#5eead4'; ctx.fillText('▲ Paparan 2 / Booster (Hari 28 · Sel Memori Aktif!)', 40 + (28 / 50) * (w - 70) - 40, h - 10); }
  }
  window.addEventListener('resize', drawVakChart);
  window.addEventListener('bio3d:tabchange', () => setTimeout(drawVakChart, 50));
  drawVakChart();
});
