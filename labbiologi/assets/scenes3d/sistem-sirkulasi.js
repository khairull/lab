/* =========================================================================
   LAB BIOLOGI 3D — SISTEM SIRKULASI (Kelas XI · Fase F)
   1. Anatomi Jantung 3D (Real BodyParts3D heart.glb 11 mesh + 2 rakitan katup = 13 bagian lepas-pasang)
   2. Siklus Jantung & EKG Real-Time (Detak BPM, aliran darah O2/CO2, gelombang PQRST)
   3. Pembuluh Darah & Aterosklerosis (Arteri/Vena/Kapiler cutaway + plak 0–75%)
   4. Komponen Darah 3D + Simulasi Uji Golongan Darah ABO & Rhesus
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  /* -----------------------------------------------------------------------
     Helper: Rakitan Katup Jantung 3D Realistik (Daun Katup Scalloped + Korda + Papilaris)
     ----------------------------------------------------------------------- */
  function buildValveAssembly(leafCount, radius, matLeaf, matRing) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.13, 14, 32), matRing);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);

    const papMat = makeOrganicMaterial('myocardium');
    for (let i = 0; i < leafCount; i++) {
      const ang = (i / leafCount) * Math.PI * 2;
      // Daun katup lengkung berbentuk kantong semilunar / kuspis
      const cusp = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.56, 16, 12, 0, Math.PI, 0, Math.PI * 0.58),
        matLeaf
      );
      cusp.scale.set(1.0, 1.25, 0.55);
      cusp.position.set(Math.cos(ang) * radius * 0.42, -radius * 0.12, Math.sin(ang) * radius * 0.42);
      cusp.rotation.y = -ang + Math.PI / 2;
      cusp.rotation.x = Math.PI * 0.88;
      g.add(cusp);

      // Dua serabut korda tendinea menyebar menuju otot papilaris kerucut
      for (let c = -1; c <= 1; c += 2) {
        const a2 = ang + c * 0.24;
        const pTop = [Math.cos(ang) * radius * 0.26, -radius * 0.46, Math.sin(ang) * radius * 0.26];
        const pBot = [Math.cos(a2) * radius * 0.65, -radius * 1.15, Math.sin(a2) * radius * 0.65];
        const chord = new THREE.Mesh(makeTube([pTop, pBot], 0.011, 8, 6), matLeaf);
        g.add(chord);
      }
      const pap = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.18, radius * 0.45, 10), papMat);
      pap.position.set(Math.cos(ang) * radius * 0.65, -radius * 1.32, Math.sin(ang) * radius * 0.65);
      g.add(pap);
    }
    return g;
  }

  /* =======================================================================
     1. ANATOMI JANTUNG 3D (LEPAS-PASANG 13 BAGIAN)
     ======================================================================= */
  const vJantung = createViewer({
    stage: 'stage-jantung',
    toolbar: 'tb-jantung',
    challenge: 'chal-jantung',
    partList: 'parts-jantung',
    inspector: 'insp-jantung',
    badge: '🫀 Model Anatomi Nyata (BodyParts3D) · Klik organ untuk lepas-pasang',
    cam: { pos: [0.2, 0.35, 5.1], target: [0, 0.05, 0.05] }
  });

  const HEART_META = {
    'right-atrium': {
      nameId: 'Atrium Kanan',
      nameLatin: 'Atrium dextrum',
      layer: 'Ruang Jantung',
      color: '#3b82f6',
      mat: 'vein',
      explode: [-1.15, 0.35, 0.2],
      detach: [-2.35, 0.65, 0.3],
      pin: [-0.85, -0.15, 0.35],
      structure: 'Ruang kanan atas jantung berdinding otot relatif tipis dengan aurikula kanan serta nodus sinoatrial (SA node) sebagai pacu jantung alami.',
      func: 'Menerima darah miskin O₂ (kaya CO₂) dari seluruh tubuh melalui Vena Cava Superior & Inferior lalu memompanya ke Ventrikel Kanan.',
      clinical: 'Pembesaran atrium kanan dapat terjadi pada hipertensi pulmonal atau kelainan katup trikuspidalis.'
    },
    'left-atrium': {
      nameId: 'Atrium Kiri',
      nameLatin: 'Atrium sinistrum',
      layer: 'Ruang Jantung',
      color: '#ef4444',
      mat: 'artery',
      explode: [0.95, 0.55, -0.75],
      detach: [2.25, 0.95, -0.6],
      pin: [0.25, 0.05, -0.35],
      structure: 'Ruang kiri atas di bagian posterior jantung yang menerima muara empat vena pulmonalis dari paru-paru kanan dan kiri.',
      func: 'Menerima darah kaya O₂ dari paru-paru dan menyalurkannya melewati katup bikuspidalis (mitral) menuju Ventrikel Kiri.',
      clinical: 'Fibrilasi atrium sering menimbulkan genangan darah di aurikula kiri yang berisiko memicu bekuan darah (trombus).'
    },
    'ventricular-wall': {
      nameId: 'Dinding Miokardium Ventrikel',
      nameLatin: 'Myocardium ventriculare',
      layer: 'Dinding Otot Jantung',
      color: '#b91c1c',
      mat: 'myocardium',
      explode: [0.1, -0.85, 0.65],
      detach: [0.0, -1.95, 1.35],
      pin: [0.35, -0.88, 0.85],
      structure: 'Lapisan otot lurik jantung tebal dengan serat spiral bercabang dan diskus interkalaris; lebih tebal 3× di sisi kiri dibanding kanan.',
      func: 'Menghasilkan gaya kontraksi utama (sistol) untuk memompa darah keluar jantung ke sirkulasi paru dan seluruh tubuh.',
      clinical: 'Penyumbatan arteri koroner menyebabkan iskemia hingga infark miokard (serangan jantung) pada otot dinding ini.'
    },
    'right-ventricle': {
      nameId: 'Rongga Ventrikel Kanan',
      nameLatin: 'Ventriculus dexter',
      layer: 'Ruang Jantung (Dalam)',
      color: '#60a5fa',
      mat: 'vein',
      explode: [-0.75, -0.55, 0.85],
      detach: [-1.85, -1.25, 0.8],
      pin: [-0.25, -0.55, 0.68],
      structure: 'Ruang bawah kanan berbentuk bulan sabit dengan otot dinding lebih tipis (±4 mm) dan trabekula karnea di dalamnya.',
      func: 'Memompa darah deoksigenasi melalui katup semilunaris pulmonal menuju Arteri Pulmonalis (sirkulasi kecil ke paru-paru).',
      clinical: 'Bekerja pada tekanan lebih rendah (~25 mmHg) dibanding ventrikel kiri sehingga rentan gagal bila resistensi paru naik.'
    },
    'left-ventricle': {
      nameId: 'Rongga Ventrikel Kiri',
      nameLatin: 'Ventriculus sinister',
      layer: 'Ruang Jantung (Dalam)',
      color: '#dc2626',
      mat: 'septum',
      explode: [0.95, -0.65, -0.25],
      detach: [2.15, -1.25, 0.2],
      pin: [0.48, -0.58, 0.2],
      structure: 'Ruang bawah kiri berbentuk kerucut dengan dinding otot paling tebal (10–15 mm) dan dua otot papilaris besar.',
      func: 'Memompa darah beroksigen bertekanan tinggi (~120 mmHg) ke seluruh tubuh melewati katup aorta menuju Aorta.',
      clinical: 'Hipertensi kronis memicu hipertrofi ventrikel kiri (penebalan berlebih) yang dapat berujung gagal jantung.'
    },
    'ascending-aorta': {
      nameId: 'Aorta Asendens',
      nameLatin: 'Aorta ascendens',
      layer: 'Pembuluh Besar',
      color: '#f87171',
      mat: 'artery',
      explode: [0.1, 0.85, 0.25],
      detach: [-0.7, 1.85, 0.3],
      pin: [-0.2, 0.3, 0.22],
      structure: 'Pangkal arteri terbesar tubuh yang keluar langsung dari Ventrikel Kiri dengan dinding elastis tebal dan pangkal arteri koroner.',
      func: 'Menyalurkan darah kaya O₂ bertekanan tinggi dari ventrikel kiri sekaligus memasok cabang awal ke arteri koroner jantung.',
      clinical: 'Pelebaran dinding aorta (aneurisma) atau robekan lapisan intima (diseksi aorta) merupakan kondisi gawat darurat.'
    },
    'aortic-arch': {
      nameId: 'Arkus Aorta',
      nameLatin: 'Arcus aortae',
      layer: 'Pembuluh Besar',
      color: '#ef4444',
      mat: 'artery',
      explode: [0.25, 1.25, -0.45],
      detach: [0.85, 2.05, -0.4],
      pin: [-0.15, 1.15, -0.25],
      structure: 'Lengkungan aorta bagian atas yang bercabang menjadi arteri brakiosefalika, karotis komunis kiri, dan subklavia kiri.',
      func: 'Mendistribusikan darah kaya O₂ ke kepala, otak, kedua lengan, lalu berlanjut sebagai aorta desendens ke badan dan kaki.',
      clinical: 'Baroreseptor di dinding arkus aorta mendeteksi tekanan darah untuk refleks pengaturan detak jantung oleh medula oblongata.'
    },
    'pulmonary-trunk': {
      nameId: 'Arteri Pulmonalis',
      nameLatin: 'Truncus pulmonalis',
      layer: 'Pembuluh Besar',
      color: '#6366f1',
      mat: 'vein',
      explode: [0.45, 0.95, 0.75],
      detach: [1.55, 1.55, 0.95],
      pin: [0.12, 0.65, 0.55],
      structure: 'Batang arteri utama dari ventrikel kanan yang segera bercabang menjadi arteri pulmonalis kanan dan kiri.',
      func: 'Satu-satunya arteri dalam tubuh dewasa yang membawa darah miskin O₂ (kaya CO₂) menuju kapiler alveolus paru-paru.',
      clinical: 'Sumbatan bekuan darah pada pembuluh ini disebut emboli paru dan menghambat pertukaran gas secara fatal.'
    },
    'superior-vena-cava': {
      nameId: 'Vena Cava Superior',
      nameLatin: 'Vena cava superior',
      layer: 'Pembuluh Besar',
      color: '#2563eb',
      mat: 'vein',
      explode: [-1.05, 1.05, 0.05],
      detach: [-2.05, 1.75, 0.0],
      pin: [-0.74, 0.96, 0.1],
      structure: 'Pembuluh balik besar berdinding lebih tipis dan berdiameter lebar yang bermuara langsung ke bagian atas Atrium Kanan.',
      func: 'Mengembalikan darah kaya CO₂ dari kepala, leher, dada, dan kedua ekstremitas atas ke atrium kanan jantung.',
      clinical: 'Penekanan vena cava superior (SVC syndrome) menyebabkan pembengkakan vena leher dan wajah.'
    },
    'left-coronary': {
      nameId: 'Arteri Koroner Kiri',
      nameLatin: 'Arteria coronaria sinistra',
      layer: 'Sirkulasi Koroner',
      color: '#fb7185',
      mat: 'coronary',
      explode: [1.2, -0.25, 0.65],
      detach: [2.45, -0.25, 0.8],
      pin: [0.62, -0.35, 0.45],
      structure: 'Percabangan pembuluh darah halus di permukaan otot ventrikel kiri (termasuk cabang LAD & sirkumfleksa).',
      func: 'Memasok oksigen dan glukosa langsung bagi jaringan otot miokardium ventrikel kiri yang bekerja tanpa henti.',
      clinical: 'Penyumbatan cabang LAD sering dijuluki "widow-maker" karena menghentikan suplai darah sebagian besar ventrikel kiri.'
    },
    'right-coronary': {
      nameId: 'Arteri Koroner Kanan',
      nameLatin: 'Arteria coronaria dextra',
      layer: 'Sirkulasi Koroner',
      color: '#f43f5e',
      mat: 'coronary',
      explode: [-0.95, -0.45, 0.95],
      detach: [-2.25, -0.55, 1.1],
      pin: [0.05, -0.42, 0.62],
      structure: 'Pembuluh darah di alur atrioventrikular kanan yang melingkar memberi cabang ke atrium kanan, ventrikel kanan, dan nodus SA/AV.',
      func: 'Menyuplai oksigen untuk miokardium sisi kanan serta sistem konduksi listrik nodus sinoatrial dan atrioventrikular.',
      clinical: 'Sumbatan arteri koroner kanan dapat mengganggu nodus SA/AV sehingga memicu bradikardia atau blok jantung.'
    }
  };

  function addHeartValves(scaleFactor, offsetVec) {
    const matLeaf = makeOrganicMaterial('valve');
    const matRing = makeOrganicMaterial('valve', { color: 0xdfd3c3, roughness: 0.48 });

    // Katup AV (Trikuspidalis + Bikuspidalis/Mitral)
    const avGroup = new THREE.Group();
    const tri = buildValveAssembly(3, 0.22, matLeaf, matRing);
    tri.position.set(-0.36, -0.22, 0.28);
    tri.rotation.z = -0.35;
    const mit = buildValveAssembly(2, 0.21, matLeaf.clone(), matRing.clone());
    mit.position.set(0.24, -0.18, 0.05);
    mit.rotation.z = 0.25;
    avGroup.add(tri, mit);
    if (scaleFactor !== 1) {
      avGroup.scale.setScalar(scaleFactor);
      avGroup.position.copy(offsetVec);
    }

    vJantung.registerPart({
      id: 'katup-av',
      mesh: avGroup,
      nameId: 'Katup Trikuspidalis & Mitral',
      nameLatin: 'Valva atrioventricularis',
      layer: 'Katup Jantung (Dalam)',
      color: '#f5f5f4',
      explodeVec: [0, 0.2, 1.3],
      detachVec: [-1.45, 1.1, 1.55],
      pinAnchor: [-0.08, -0.2, 0.2],
      structure: 'Katup berdaun tiga (kanan) dan dua (kiri) dengan korda tendinea yang tertambat pada otot papilaris ventrikel.',
      func: 'Membuka saat diastol agar darah mengalir dari atrium ke ventrikel, lalu menutup rapat saat sistol (bunyi jantung "LUB").',
      clinical: 'Prolaps katup mitral atau stenosis menyebabkan aliran balik (regurgitasi) dan suara bising jantung (murmur).'
    });

    // Katup Semilunaris (Aorta & Pulmonal)
    const slGroup = new THREE.Group();
    const pulV = buildValveAssembly(3, 0.16, matLeaf.clone(), matRing.clone());
    pulV.position.set(0.05, 0.26, 0.36);
    pulV.rotation.x = 0.25;
    const aoV = buildValveAssembly(3, 0.16, matLeaf.clone(), matRing.clone());
    aoV.position.set(-0.18, 0.16, 0.14);
    aoV.rotation.z = -0.2;
    slGroup.add(pulV, aoV);
    if (scaleFactor !== 1) {
      slGroup.scale.setScalar(scaleFactor);
      slGroup.position.copy(offsetVec);
    }

    vJantung.registerPart({
      id: 'katup-semilunar',
      mesh: slGroup,
      nameId: 'Katup Semilunaris',
      nameLatin: 'Valva aortae & trunci pulmonalis',
      layer: 'Katup Jantung (Dalam)',
      color: '#e7e5e4',
      explodeVec: [0.3, 0.75, 1.05],
      detachVec: [1.55, 0.65, 1.45],
      pinAnchor: [-0.05, 0.22, 0.26],
      structure: 'Katup berbentuk tiga bulan sabit (semilunar) di pangkal Arteri Pulmonalis dan Aorta Asendens.',
      func: 'Mencegah darah yang sudah dipompa ke aorta dan arteri pulmonalis mengalir kembali ke ventrikel saat relaksasi (bunyi "DUB").',
      clinical: 'Stenosis katup aorta memaksa ventrikel kiri bekerja ekstra keras hingga berisiko pingsan saat beraktivitas.'
    });
  }

  function buildProceduralHeartFallback() {
    // Fallback jika GLB tidak bisa dimuat (mis. file:// tanpa server)
    const wall = new THREE.Mesh(makeOrganicBlob(0.85, 1.05, 0.75, 36, 3, 0.09), makeOrganicMaterial('myocardium'));
    wall.position.set(0.1, -0.45, 0.2);
    vJantung.registerPart({ id: 'ventricular-wall', mesh: wall, ...HEART_META['ventricular-wall'] });

    const ra = new THREE.Mesh(makeOrganicBlob(0.45, 0.55, 0.42, 24, 1), makeOrganicMaterial('vein'));
    ra.position.set(-0.68, 0.22, 0.15);
    vJantung.registerPart({ id: 'right-atrium', mesh: ra, ...HEART_META['right-atrium'] });

    const la = new THREE.Mesh(makeOrganicBlob(0.46, 0.48, 0.45, 24, 2), makeOrganicMaterial('artery'));
    la.position.set(0.45, 0.3, -0.15);
    vJantung.registerPart({ id: 'left-atrium', mesh: la, ...HEART_META['left-atrium'] });

    const ao = new THREE.Mesh(makeTube([[-0.15, 0.2, 0.1], [-0.1, 0.95, 0.05], [0.2, 1.25, -0.35], [0.25, 0.75, -0.75]], 0.2, 32, 16), makeOrganicMaterial('artery'));
    vJantung.registerPart({ id: 'aortic-arch', mesh: ao, ...HEART_META['aortic-arch'] });

    const pt = new THREE.Mesh(makeTube([[0.05, 0.1, 0.35], [0.15, 0.75, 0.35], [-0.35, 0.95, 0.2]], 0.17, 28, 16), makeOrganicMaterial('vein'));
    vJantung.registerPart({ id: 'pulmonary-trunk', mesh: pt, ...HEART_META['pulmonary-trunk'] });

    const svc = new THREE.Mesh(makeTube([[-0.7, 0.45, 0.05], [-0.72, 1.25, 0.0]], 0.18, 20, 14), makeOrganicMaterial('vein'));
    vJantung.registerPart({ id: 'superior-vena-cava', mesh: svc, ...HEART_META['superior-vena-cava'] });

    addHeartValves(1, new THREE.Vector3(0, 0, 0));
    vJantung.finalize();
  }

  vJantung.loadGLB(
    '../../assets/models/sistem-sirkulasi/heart.glb',
    function (root) {
      // Hitung skala agar pas di panggung (panjang ~2.8 unit)
      const box = new THREE.Box3().setFromObject(root);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const scale = 2.75 / Math.max(size.x, size.y, size.z);
      const offsetVec = center.clone().multiplyScalar(-scale);

      const meshes = [];
      root.traverse((obj) => {
        if (obj.isMesh) meshes.push(obj);
      });

      meshes.forEach((m) => {
        const key = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
        const meta = HEART_META[key];
        if (!meta) return;

        // Upgrade material ke PBR jaringan biologis nyata
        m.material = makeOrganicMaterial(meta.mat);
        const holder = new THREE.Group();
        m.scale.setScalar(scale);
        m.position.copy(offsetVec);
        holder.add(m);

        // Hitung posisi pin dari bounding box setelah diskala
        const mb = new THREE.Box3().setFromObject(holder);
        const mc = mb.getCenter(new THREE.Vector3());

        vJantung.registerPart({
          id: key,
          mesh: holder,
          nameId: meta.nameId,
          nameLatin: meta.nameLatin,
          layer: meta.layer,
          color: meta.color,
          explodeVec: meta.explode,
          detachVec: meta.detach,
          pinAnchor: [mc.x, mc.y, mc.z],
          structure: meta.structure,
          func: meta.func,
          clinical: meta.clinical
        });
      });

      addHeartValves(scale, offsetVec);
      vJantung.finalize();
    },
    buildProceduralHeartFallback
  );

  /* =======================================================================
     2. SIKLUS JANTUNG & GRAFIK EKG REAL-TIME
     ======================================================================= */
  const vSiklus = createViewer({
    stage: 'stage-siklus',
    dissectable: false,
    badge: '📈 Simulasi Detak Jantung 3D & Aliran Darah O₂/CO₂',
    cam: { pos: [0.3, 0.35, 4.4], target: [0, -0.05, 0] }
  });

  const beatGroup = new THREE.Group();
  vSiklus.modelRoot.add(beatGroup);
  const beatNodes = { atria: [], ventricles: [], vessels: [] };

  // Partikel arah aliran darah 3D di dalam lumen pembuluh & ruang (merah = kaya O2, biru = kaya CO2)
  const flowRed = [];
  const flowBlue = [];
  const UP_VEC = new THREE.Vector3(0, 1, 0);
  const tmpTan = new THREE.Vector3();

  function makeFlowBead(colorHex, emissiveHex) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: emissiveHex,
      emissiveIntensity: 0.65,
      roughness: 0.2
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), mat);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.085, 10), mat);
    tip.position.y = 0.055;
    g.add(body, tip);
    return g;
  }

  // Jalur lumen tepat pada heart.glb (skala 0.9272): Vena Cava Superior -> Atrium Kanan -> Ventrikel Kanan -> Arteri Pulmonalis
  const curveBlue = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.68,  1.18,  0.07),
    new THREE.Vector3(-0.67,  0.78,  0.03),
    new THREE.Vector3(-0.66,  0.48,  0.06),
    new THREE.Vector3(-0.63,  0.08,  0.24),
    new THREE.Vector3(-0.45, -0.32,  0.38),
    new THREE.Vector3(-0.08, -0.78,  0.58),
    new THREE.Vector3( 0.04, -0.22,  0.60),
    new THREE.Vector3( 0.08,  0.22,  0.55),
    new THREE.Vector3( 0.07,  0.46,  0.43),
    new THREE.Vector3( 0.14,  0.66,  0.27),
    new THREE.Vector3( 0.09,  0.84,  0.16)
  ]);

  // Jalur lumen tepat pada heart.glb (skala 0.9272): Atrium Kiri -> Ventrikel Kiri -> Aorta Asendens -> Arkus Aorta
  const curveRed = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, -0.22, -0.58),
    new THREE.Vector3( 0.08,  0.04, -0.18),
    new THREE.Vector3( 0.16, -0.14,  0.04),
    new THREE.Vector3( 0.36, -0.72,  0.15),
    new THREE.Vector3( 0.14, -0.26,  0.11),
    new THREE.Vector3(-0.09, -0.05,  0.11),
    new THREE.Vector3(-0.18,  0.28,  0.17),
    new THREE.Vector3(-0.31,  0.64,  0.21),
    new THREE.Vector3(-0.29,  0.86,  0.16),
    new THREE.Vector3(-0.16,  1.02, -0.04),
    new THREE.Vector3(-0.01,  1.13, -0.40),
    new THREE.Vector3( 0.05,  0.94, -0.82),
    new THREE.Vector3( 0.05,  0.72, -1.10)
  ]);

  // Pipa panduan transparan di dalam lumen agar jalur aliran terlihat jelas
  const guideBlue = new THREE.Mesh(
    new THREE.TubeGeometry(curveBlue, 64, 0.026, 8, false),
    new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.3, depthWrite: false })
  );
  const guideRed = new THREE.Mesh(
    new THREE.TubeGeometry(curveRed, 64, 0.026, 8, false),
    new THREE.MeshBasicMaterial({ color: 0xf87171, transparent: true, opacity: 0.3, depthWrite: false })
  );
  beatGroup.add(guideBlue, guideRed);

  for (let i = 0; i < 14; i++) {
    const sr = makeFlowBead(0xef4444, 0xdc2626);
    const sb = makeFlowBead(0x3b82f6, 0x1d4ed8);
    beatGroup.add(sr, sb);
    flowRed.push({ mesh: sr, phase: i / 14 });
    flowBlue.push({ mesh: sb, phase: i / 14 });
  }

  vSiklus.loadGLB('../../assets/models/sistem-sirkulasi/heart.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.65 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);

    root.traverse((obj) => {
      if (!obj.isMesh) return;
      const k = (obj.name || '').toLowerCase();
      obj.scale.setScalar(scale);
      obj.position.copy(offset);
      if (k.includes('ventricular-wall')) {
        obj.material = makeOrganicMaterial('myocardium', { transparent: true, opacity: 0.24, depthWrite: false });
        beatNodes.ventricles.push(obj);
      } else if (k.includes('ventricle')) {
        obj.material = makeOrganicMaterial(k.includes('left') ? 'artery' : 'vein', { transparent: true, opacity: 0.32, depthWrite: false });
        beatNodes.ventricles.push(obj);
      } else if (k.includes('atrium')) {
        obj.material = makeOrganicMaterial(k.includes('left') ? 'artery' : 'vein', { transparent: true, opacity: 0.38, depthWrite: false });
        beatNodes.atria.push(obj);
      } else if (k.includes('coronary')) {
        obj.material = makeOrganicMaterial('coronary', { transparent: true, opacity: 0.65 });
        beatNodes.ventricles.push(obj);
      } else {
        obj.material = makeOrganicMaterial(k.includes('aort') ? 'artery' : 'vein', { transparent: true, opacity: 0.44, depthWrite: false });
        beatNodes.vessels.push(obj);
      }
    });
    beatGroup.add(root);
  }, function () {
    const m = new THREE.Mesh(makeOrganicBlob(0.8, 1.0, 0.72, 28, 2), makeOrganicMaterial('myocardium', { transparent: true, opacity: 0.4 }));
    beatGroup.add(m);
    beatNodes.ventricles.push(m);
  });

  // Kontrol Siklus & Grafik EKG 2D
  let bpm = 72;
  let siklusPlay = true;
  let phase = 0;
  let lastTickT = null;
  const ekgHistory = new Array(220).fill(0);

  const bpmSlider = document.getElementById('s-bpm');
  const bpmOut = document.getElementById('o-bpm');
  const btnSiklusPlay = document.getElementById('btn-siklus-play');
  const ekgCanvas = document.getElementById('cv-ekg');

  function ekgSample(phi) {
    // Gelombang P-Q-R-S-T realistis pada fase 0..1
    const g = (mu, sig, amp) => amp * Math.exp(-Math.pow((phi - mu) / sig, 2));
    return (
      g(0.14, 0.028, 0.16) +   // Gelombang P (depolarisasi atrium)
      g(0.26, 0.011, -0.18) +  // Q
      g(0.29, 0.013, 1.00) +   // R (puncak sistol ventrikel)
      g(0.32, 0.012, -0.28) +  // S
      g(0.56, 0.048, 0.28)     // Gelombang T (repolarisasi ventrikel)
    );
  }

  function updateSiklusUI(phi, sv) {
    const co = ((bpm * sv) / 1000).toFixed(2);
    const sys = Math.round(108 + (bpm - 60) * 0.38);
    const dia = Math.round(72 + (bpm - 60) * 0.16);
    let faseTxt = 'Diastol (Pengisian)';
    let katupTxt = 'AV Buka · Semilunar Tutup';
    if (phi >= 0.10 && phi < 0.25) {
      faseTxt = 'Sistol Atrium (Gel. P)';
      katupTxt = 'AV Terbuka Penuh';
    } else if (phi >= 0.25 && phi < 0.50) {
      faseTxt = 'Sistol Ventrikel (QRS)';
      katupTxt = 'AV Tutup (LUB) · Semilunar Buka';
    } else if (phi >= 0.50 && phi < 0.65) {
      faseTxt = 'Awal Diastol (Gel. T)';
      katupTxt = 'Semilunar Tutup (DUB)';
    }

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rs-hr', bpm + ' bpm');
    set('rs-sv', sv + ' mL');
    set('rs-co', co + ' L/mnt');
    set('rs-bp', sys + '/' + dia + ' mmHg');
    set('rs-fase', faseTxt);
    set('rs-katup', katupTxt);
  }

  function drawEKG() {
    if (!ekgCanvas || ekgCanvas.offsetParent === null) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = ekgCanvas.clientWidth, h = ekgCanvas.clientHeight;
    if (w < 20 || h < 20) return;
    if (ekgCanvas.width !== Math.round(w * dpr) || ekgCanvas.height !== Math.round(h * dpr)) {
      ekgCanvas.width = Math.round(w * dpr);
      ekgCanvas.height = Math.round(h * dpr);
    }
    const ctx = ekgCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#07101f';
    ctx.fillRect(0, 0, w, h);

    // Kertas kotak EKG
    ctx.strokeStyle = 'rgba(20, 184, 166, 0.13)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < w; x += 20) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = 0; y < h; y += 20) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();

    // Garis baseline
    const baseY = h * 0.64;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.beginPath(); ctx.moveTo(0, baseY); ctx.lineTo(w, baseY); ctx.stroke();

    // Jejak sinyal EKG
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#14b8a6';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    const len = ekgHistory.length;
    for (let i = 0; i < len; i++) {
      const x = (i / (len - 1)) * (w - 16) + 8;
      const y = baseY - ekgHistory[i] * (h * 0.48);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#99f6e4';
    ctx.font = '700 12px Inter, sans-serif';
    ctx.fillText('Lead II EKG · Gelombang P (Atrium) · Kompleks QRS (Sistol Ventrikel) · Gelombang T (Repolarisasi)', 12, 20);
  }

  if (bpmSlider) {
    bpmSlider.addEventListener('input', () => {
      bpm = Number(bpmSlider.value);
      if (bpmOut) bpmOut.textContent = bpm + ' BPM';
    });
  }
  document.querySelectorAll('[data-bpm]').forEach((btn) => {
    btn.addEventListener('click', () => {
      bpm = Number(btn.getAttribute('data-bpm'));
      if (bpmSlider) bpmSlider.value = String(bpm);
      if (bpmOut) bpmOut.textContent = bpm + ' BPM';
    });
  });
  if (btnSiklusPlay) {
    btnSiklusPlay.addEventListener('click', () => {
      siklusPlay = !siklusPlay;
      btnSiklusPlay.textContent = siklusPlay ? '⏸ Jeda Siklus' : '▶ Putar Siklus';
    });
  }

  vSiklus.onFrame((t) => {
    if (lastTickT === null) lastTickT = t;
    const dt = Math.min(0.05, t - lastTickT);
    lastTickT = t;

    if (siklusPlay) {
      phase = (phase + dt * (bpm / 60)) % 1;
      ekgHistory.push(ekgSample(phase));
      if (ekgHistory.length > 220) ekgHistory.shift();
    }

    // Animasi kontraksi atrium (phase 0.1..0.25) dan ventrikel (phase 0.25..0.5)
    const atrPulse = (phase > 0.1 && phase < 0.26) ? Math.sin(((phase - 0.1) / 0.16) * Math.PI) : 0;
    const venPulse = (phase > 0.25 && phase < 0.52) ? Math.sin(((phase - 0.25) / 0.27) * Math.PI) : 0;
    const aScale = 1 - atrPulse * 0.08;
    const vScale = 1 - venPulse * 0.11;

    beatGroup.scale.set(vScale, 1 - venPulse * 0.04, vScale);
    if (beatNodes.atria.length) {
      beatGroup.rotation.z = atrPulse * 0.03 - venPulse * 0.03;
    }
    const _unused = aScale; void _unused;

    // Gerak partikel darah mengikuti denyut & arah lumen pembuluh
    const baseStep = siklusPlay ? 0.24 * (bpm / 72) * dt : 0;
    for (let i = 0; i < flowRed.length; i++) {
      const surgeR = flowRed[i].phase > 0.42 ? (1 + venPulse * 1.45) : (1 + atrPulse * 0.9);
      const surgeB = flowBlue[i].phase > 0.42 ? (1 + venPulse * 1.45) : (1 + atrPulse * 0.9);

      flowRed[i].phase = (flowRed[i].phase + baseStep * surgeR) % 1;
      flowBlue[i].phase = (flowBlue[i].phase + baseStep * surgeB) % 1;

      flowRed[i].mesh.position.copy(curveRed.getPointAt(flowRed[i].phase));
      tmpTan.copy(curveRed.getTangentAt(flowRed[i].phase)).normalize();
      flowRed[i].mesh.quaternion.setFromUnitVectors(UP_VEC, tmpTan);

      flowBlue[i].mesh.position.copy(curveBlue.getPointAt(flowBlue[i].phase));
      tmpTan.copy(curveBlue.getTangentAt(flowBlue[i].phase)).normalize();
      flowBlue[i].mesh.quaternion.setFromUnitVectors(UP_VEC, tmpTan);
    }

    const sv = Math.round(74 - Math.max(0, bpm - 130) * 0.18);
    updateSiklusUI(phase, sv);
    drawEKG();
  });

  /* =======================================================================
     3. PEMBULUH DARAH & ATEROSKLEROSIS 3D (DINDING TEBAL ANULAR + RBC BIKONKAF)
     ======================================================================= */
  const vPembuluh = createViewer({
    stage: 'stage-pembuluh',
    toolbar: 'tb-pembuluh',
    challenge: 'chal-pembuluh',
    partList: 'parts-pembuluh',
    inspector: 'insp-pembuluh',
    badge: '🩸 Penampang Dinding Pembuluh Darah 3D · Tebal Tunika Nyata & Plak',
    cam: { pos: [2.6, 1.35, 3.8], target: [0, 0, 0] }
  });

  function makeThickTubeShell(rIn, rOut, len, thetaStart, thetaLen, mat) {
    const half = len / 2;
    const pts = [
      new THREE.Vector2(rIn, -half),
      new THREE.Vector2(rOut, -half),
      new THREE.Vector2(rOut, half),
      new THREE.Vector2(rIn, half),
      new THREE.Vector2(rIn, -half)
    ];
    const geo = new THREE.LatheGeometry(pts, 36, thetaStart, thetaLen);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.z = Math.PI / 2;
    return mesh;
  }

  function makeBiconcaveGeo(radius, segs = 28) {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16, r = u * radius;
      const y = (0.12 + 0.22 * Math.sin(u * Math.PI) * (0.32 + 0.68 * u)) * radius;
      pts.push(new THREE.Vector2(r, y));
    }
    for (let i = 16; i >= 0; i--) {
      const u = i / 16, r = u * radius;
      const y = -(0.12 + 0.22 * Math.sin(u * Math.PI) * (0.32 + 0.68 * u)) * radius;
      pts.push(new THREE.Vector2(r, y));
    }
    return new THREE.LatheGeometry(pts, segs);
  }

  const SEG_ARC = Math.PI * 1.48;
  const VESSEL_LEN = 3.2;

  const matEks = makeOrganicMaterial('artery', { color: 0xe5a3a3, roughness: 0.48, clearcoat: 0.35 });
  const matMed = makeOrganicMaterial('myocardium', { color: 0xc2343d, roughness: 0.36, clearcoat: 0.55 });
  const matInt = makeOrganicMaterial('artery', { color: 0xf47272, roughness: 0.25, clearcoat: 0.72 });
  const matVal = makeOrganicMaterial('valve');
  const matPlaq = makeOrganicMaterial('plaque');

  const mEks = makeThickTubeShell(0.98, 1.12, VESSEL_LEN, 0.5, SEG_ARC, matEks);
  const mMed = makeThickTubeShell(0.76, 0.97, VESSEL_LEN - 0.06, 0.5, SEG_ARC, matMed);
  const mInt = makeThickTubeShell(0.68, 0.75, VESSEL_LEN - 0.12, 0.5, SEG_ARC, matInt);

  const katupVenaGrp = new THREE.Group();
  const flap1 = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 12, 0, Math.PI, 0, Math.PI * 0.55), matVal);
  flap1.scale.set(0.85, 1.0, 0.42);
  flap1.position.set(0.18, 0.22, 0);
  flap1.rotation.set(0.45, 0, -0.65);
  const flap2 = flap1.clone();
  flap2.position.set(0.18, -0.22, 0);
  flap2.rotation.set(-0.45, Math.PI, -0.65);
  katupVenaGrp.add(flap1, flap2);

  // Plak ateroma organik berbenjol-benjol menonjol ke dalam lumen
  const plakMesh = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const ang = 0.9 + (i / 5) * Math.PI * 0.95;
    const lobe = new THREE.Mesh(makeOrganicBlob(0.42, 0.2, 0.2, 18, i + 2, 0.18), matPlaq);
    lobe.position.set((i % 2 - 0.5) * 0.28, Math.sin(ang) * 0.56, Math.cos(ang) * 0.56);
    plakMesh.add(lobe);
  }
  plakMesh.visible = false;

  vPembuluh.registerPart({
    id: 'tunika-eksterna',
    mesh: mEks,
    nameId: 'Tunika Eksterna (Adventisia)',
    nameLatin: 'Tunica externa',
    layer: 'Lapisan Luar Pembuluh',
    color: '#fca5a5',
    explodeVec: [0, 0.85, 0],
    detachVec: [0, 1.75, -0.4],
    pinAnchor: [0, 1.05, 0],
    structure: 'Lapisan terluar tersusun atas jaringan ikat kolagen dan serat elastin yang membungkus pembuluh darah.',
    func: 'Melindungi pembuluh darah, menambatkan posisi ke jaringan sekitar, serta menahan regangan berlebih akibat tekanan darah.',
    clinical: 'Mengandung vasa vasorum (pembuluh darah kecil penyuplai dinding arteri besar).'
  });
  vPembuluh.registerPart({
    id: 'tunika-media',
    mesh: mMed,
    nameId: 'Tunika Media (Otot Polos)',
    nameLatin: 'Tunica media',
    layer: 'Lapisan Tengah Pembuluh',
    color: '#dc2626',
    explodeVec: [0, 0.35, -0.7],
    detachVec: [0, 0.65, -1.7],
    pinAnchor: [-0.6, 0.75, -0.5],
    structure: 'Lapisan otot polos melingkar dan jaringan elastis; sangat tebal pada Arteri, tipis pada Vena, tidak ada pada Kapiler.',
    func: 'Melakukan vasokonstriksi (menyempit) dan vasodilatasi (melebar) untuk mengatur tekanan dan distribusi aliran darah.',
    clinical: 'Kekakuan otot dan serat elastis pada lansia menyebabkan hipertensi sistolik.'
  });
  vPembuluh.registerPart({
    id: 'tunika-intima',
    mesh: mInt,
    nameId: 'Tunika Intima (Endotelium)',
    nameLatin: 'Tunica intima',
    layer: 'Lapisan Dalam Lumen',
    color: '#fb7185',
    explodeVec: [0, -0.45, 0.5],
    detachVec: [0, -1.45, 0.7],
    pinAnchor: [0.6, -0.5, 0.45],
    structure: 'Selapis sel endotel gepeng yang sangat licin melapisi rongga dalam (lumen) pembuluh darah; satu-satunya lapisan utama pada Kapiler.',
    func: 'Menjaga kelancaran aliran darah tanpa gesekan berlebih dan mencegah pembekuan darah spontan; pada kapiler menjadi tempat difusi O₂, CO₂, dan nutrien.',
    clinical: 'Cedera endotelium memicu penumpukan kolesterol LDL di bawah lapisan ini sehingga terbentuk plak aterosklerosis.'
  });
  vPembuluh.registerPart({
    id: 'katup-vena',
    mesh: katupVenaGrp,
    nameId: 'Katup Vena & Plak Lumen',
    nameLatin: 'Valvula venosa / Atheroma',
    layer: 'Struktur Khusus Lumen',
    color: '#eab308',
    explodeVec: [0, -0.85, -0.4],
    detachVec: [1.8, -1.1, 0.4],
    pinAnchor: [0.25, 0.25, 0.2],
    structure: 'Pada Vena terdapat lipatan endotel berbentuk bulan sabit (katup satu arah); pada Arteri berplak muncul timbunan lemak (ateroma) kuning.',
    func: 'Katup vena mencegah aliran balik darah akibat gravitasi saat darah kembali ke jantung. Sebaliknya, plak ateroma menyumbat lumen arteri.',
    clinical: 'Katup vena yang melemah menimbulkan varises; plak ateroma di arteri koroner memicu serangan jantung atau stroke.'
  });
  vPembuluh.modelRoot.add(plakMesh);

  // Sel darah merah bikonkaf asli mengalir di dalam lumen pembuluh
  const vesselRBCs = [];
  const rbcMat = makeOrganicMaterial('bloodRed');
  const rbcGeo = makeBiconcaveGeo(0.145, 22);
  for (let i = 0; i < 16; i++) {
    const r = new THREE.Mesh(rbcGeo, rbcMat);
    r.position.set(-1.5 + (i / 16) * 3.0, (Math.sin(i * 2.1) * 0.25), (Math.cos(i * 1.7) * 0.25));
    r.rotation.set(i * 0.5, i * 0.7, 0);
    vPembuluh.modelRoot.add(r);
    vesselRBCs.push({ mesh: r, y0: r.position.y, z0: r.position.z });
  }

  let vesselType = 'arteri';
  let plaquePct = 0;

  function refreshVesselState() {
    const isArteri = vesselType === 'arteri';
    const isVena = vesselType === 'vena';
    const isKapiler = vesselType === 'kapiler';

    mEks.visible = !isKapiler;
    mMed.visible = !isKapiler;
    mMed.scale.set(isArteri ? 1.0 : 0.88, 1, isArteri ? 1.0 : 0.88);
    matMed.color.setHex(isVena ? 0x5b6eb5 : 0xffffff);
    matEks.color.setHex(isVena ? 0x93a8d8 : 0xffffff);
    matInt.color.setHex(isVena ? 0x60a5fa : (isKapiler ? 0xfbbf24 : 0xffffff));

    katupVenaGrp.children.forEach((ch) => { ch.visible = isVena; });
    plakMesh.visible = isArteri && plaquePct > 0;
    if (plakMesh.visible) {
      const f = plaquePct / 75;
      plakMesh.scale.set(1.0, 0.55 + f * 0.7, 0.55 + f * 0.7);
    }

    const lumenDia = isKapiler ? '0,008 mm (1 sel)' : (isArteri ? (4.0 * (1 - plaquePct / 100)).toFixed(2) + ' mm' : '5,50 mm');
    const vel = isKapiler ? '0,5 mm/dtk (lambat, difusi)'
              : isVena ? '15 cm/dtk'
              : (35 / Math.max(0.25, 1 - plaquePct / 100)).toFixed(0) + ' cm/dtk';
    const tek = isKapiler ? '15–30 mmHg'
              : isVena ? '5–15 mmHg (rendah)'
              : Math.round(120 + plaquePct * 0.95) + ' mmHg';
    const dinding = isKapiler ? '1 lapis endotelium'
                  : isVena ? 'Tipis, elastisitas sedang'
                  : 'Tebal & sangat elastis';

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rp-lumen', lumenDia);
    set('rp-vel', vel);
    set('rp-tek', tek);
    set('rp-din', dinding);
  }

  const pTypeSel = document.getElementById('p-type');
  const pPlakSlider = document.getElementById('p-plak');
  const pPlakOut = document.getElementById('o-plak');

  if (pTypeSel) {
    pTypeSel.addEventListener('change', () => {
      vesselType = pTypeSel.value;
      if (pPlakSlider) pPlakSlider.disabled = vesselType !== 'arteri';
      refreshVesselState();
    });
  }
  if (pPlakSlider) {
    pPlakSlider.addEventListener('input', () => {
      plaquePct = Number(pPlakSlider.value);
      if (pPlakOut) pPlakOut.textContent = plaquePct + '%';
      refreshVesselState();
    });
  }
  refreshVesselState();

  vPembuluh.onFrame((t) => {
    const baseSpd = vesselType === 'kapiler' ? 0.008 : (vesselType === 'vena' ? 0.018 : 0.032);
    const constrict = vesselType === 'arteri' ? (1 - (plaquePct / 100) * 0.65) : 1;
    for (let i = 0; i < vesselRBCs.length; i++) {
      const b = vesselRBCs[i];
      const nearPlaque = Math.abs(b.mesh.position.x) < 0.55;
      const spd = baseSpd * (nearPlaque ? (1 / constrict) : 1);
      b.mesh.position.x += spd;
      if (b.mesh.position.x > 1.55) b.mesh.position.x = -1.55;
      const squeeze = nearPlaque ? constrict : 1;
      b.mesh.position.y = b.y0 * squeeze;
      b.mesh.position.z = b.z0 * squeeze;
      b.mesh.rotation.x += 0.015;
      b.mesh.rotation.y += 0.02;
    }
    void t;
  });
  refreshVesselState();
  vPembuluh.finalize();

  /* =======================================================================
     4. KOMPONEN DARAH 3D + SIMULASI UJI GOLONGAN DARAH ABO & RHESUS
     ======================================================================= */
  const vDarah = createViewer({
    stage: 'stage-darah',
    toolbar: 'tb-darah',
    challenge: 'chal-darah',
    partList: 'parts-darah',
    inspector: 'insp-darah',
    badge: '🧪 Sel Darah 3D Realistik (Lepas-Pasang) + Uji Serum ABO/Rh',
    cam: { pos: [0, 0.7, 4.6], target: [0, 0, 0] }
  });

  // Eritrosit (Gugus 3 cakram bikonkaf nyata via LatheGeometry)
  const eritrositMesh = new THREE.Group();
  const rbcUnitGeo = makeBiconcaveGeo(0.54, 40);
  const rbcUnitMat = makeOrganicMaterial('bloodRed');
  const rbcMain = new THREE.Mesh(rbcUnitGeo, rbcUnitMat);
  rbcMain.rotation.set(0.55, 0.2, -0.35);
  const rbcMini1 = new THREE.Mesh(makeBiconcaveGeo(0.28, 28), rbcUnitMat);
  rbcMini1.position.set(-0.55, -0.38, -0.25); rbcMini1.rotation.set(0.9, -0.4, 0.3);
  const rbcMini2 = new THREE.Mesh(makeBiconcaveGeo(0.26, 28), rbcUnitMat);
  rbcMini2.position.set(0.48, -0.35, 0.22); rbcMini2.rotation.set(-0.4, 0.6, 0.5);
  eritrositMesh.add(rbcMain, rbcMini1, rbcMini2);
  eritrositMesh.position.set(-1.15, 0.15, 0.25);

  // Neutrofil (Leukosit transparan berinti 4 lobus dihubungkan benang kromatin + granula sitoplasma)
  const neutroGrp = new THREE.Group();
  const neutroBody = new THREE.Mesh(makeOrganicBlob(0.58, 0.56, 0.58, 32, 4, 0.1), makeOrganicMaterial('bloodWhite', { transparent: true, opacity: 0.45, depthWrite: false }));
  const nucMat = makeOrganicMaterial('nucleus');
  const lobePts = [[-0.22, 0.12, 0.06], [-0.04, -0.14, 0.1], [0.16, 0.08, 0.04], [0.24, -0.1, -0.1]];
  lobePts.forEach((lp, idx) => {
    const lb = new THREE.Mesh(makeOrganicBlob(0.14, 0.12, 0.13, 16, idx + 1, 0.12), nucMat);
    lb.position.set(...lp);
    neutroGrp.add(lb);
  });
  const nucBridge = new THREE.Mesh(makeTube(lobePts, 0.028, 24, 8), nucMat);
  const granMat = makeOrganicMaterial('lysosome', { color: 0xf472b6 });
  for (let g = 0; g < 14; g++) {
    const gr = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), granMat);
    const a = g * 2.3, r = 0.25 + (g % 3) * 0.08;
    gr.position.set(Math.cos(a) * r, Math.sin(a * 1.3) * 0.25, Math.sin(a) * r);
    neutroGrp.add(gr);
  }
  neutroGrp.add(neutroBody, nucBridge);
  neutroGrp.position.set(0.1, 0.45, -0.1);

  // Limfosit (Leukosit berinti besar sedikit berlekuk + sitoplasma tipis)
  const limfoGrp = new THREE.Group();
  const limfoBody = new THREE.Mesh(makeOrganicBlob(0.48, 0.48, 0.48, 28, 7, 0.06), makeOrganicMaterial('bloodWhite', { transparent: true, opacity: 0.48, depthWrite: false }));
  const limfoNuc = new THREE.Mesh(makeOrganicBlob(0.36, 0.35, 0.34, 24, 8, 0.06), makeOrganicMaterial('nucleolus'));
  limfoNuc.position.set(-0.04, 0.02, 0);
  limfoGrp.add(limfoBody, limfoNuc);
  limfoGrp.position.set(1.25, 0.1, 0.2);

  // Trombosit teraktivasi (keping darah berbentuk bintang dengan pseudopodia penangkap fibrin)
  const tromboGrp = new THREE.Group();
  const tMat = makeOrganicMaterial('platelet');
  const tCore = new THREE.Mesh(makeOrganicBlob(0.24, 0.12, 0.22, 18, 10, 0.18), tMat);
  tromboGrp.add(tCore);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const arm = new THREE.Mesh(makeTube([[0, 0, 0], [Math.cos(a) * 0.36, (i % 2 - 0.5) * 0.12, Math.sin(a) * 0.36]], 0.032, 10, 8), tMat);
    tromboGrp.add(arm);
  }
  tromboGrp.position.set(-0.25, -0.55, 0.5);

  // Aliran Plasma Darah di dasar palung pembuluh transparan (halus tanpa garis tengah)
  const plasmaMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.75, 3.6, 36, 1, true, 0.45, Math.PI * 1.1),
    makeOrganicMaterial('membrane', { color: 0xfde68a, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })
  );
  plasmaMesh.rotation.z = Math.PI / 2;
  plasmaMesh.rotation.x = Math.PI * 0.5;
  plasmaMesh.position.set(0, -0.15, 0);

  vDarah.registerPart({
    id: 'eritrosit',
    mesh: eritrositMesh,
    nameId: 'Eritrosit (Sel Darah Merah)',
    nameLatin: 'Erythrocytus',
    layer: 'Sel Darah (45% Volume)',
    color: '#dc2626',
    explodeVec: [-0.8, 0.4, 0.2],
    detachVec: [-1.8, 1.1, 0.5],
    pinAnchor: [-1.15, 0.45, 0.25],
    structure: 'Berbentuk cakram bikonkaf berdiameter ~7,5 µm tanpa inti sel pada mamalia dewasa, mengandung ±250 juta molekul hemoglobin.',
    func: 'Mengangkut O₂ dari paru-paru ke jaringan sebagai oksihemoglobin (HbO₂) serta membantu transpor CO₂.',
    clinical: 'Kekurangan eritrosit atau Hb menyebabkan anemia; mutasi genetik mengubah bentuknya menjadi sabit (sickle cell).'
  });
  vDarah.registerPart({
    id: 'neutrofil',
    mesh: neutroGrp,
    nameId: 'Neutrofil (Leukosit Granulosit)',
    nameLatin: 'Leucocytus neutrophilus',
    layer: 'Sistem Imun Bawaan',
    color: '#8b5cf6',
    explodeVec: [0, 0.85, 0],
    detachVec: [0, 1.55, 0.3],
    pinAnchor: [0.1, 0.92, -0.1],
    structure: 'Sel darah putih terbanyak (55–70% leukosit) dengan inti berlobus 3–5 yang dihubungkan benang kromatin.',
    func: 'Garis pertahanan pertama yang melakukan fagositosis (menelan & menghancurkan bakteri) di jaringan terinfeksi.',
    clinical: 'Lonjakan jumlah neutrofil (neutrofilia) menjadi penanda khas infeksi bakteri akut.'
  });
  vDarah.registerPart({
    id: 'limfosit',
    mesh: limfoGrp,
    nameId: 'Limfosit (Sel B & Sel T)',
    nameLatin: 'Lymphocytus',
    layer: 'Sistem Imun Adaptif',
    color: '#6d28d9',
    explodeVec: [0.85, 0.35, 0.2],
    detachVec: [1.85, 1.0, 0.4],
    pinAnchor: [1.25, 0.52, 0.2],
    structure: 'Leukosit agranulosit berukuran kompak dengan satu inti bulat sangat besar yang hampir memenuhi sitoplasma.',
    func: 'Limfosit B menghasilkan antibodi spesifik (imunitas humoral); Limfosit T menghancurkan sel terinfeksi virus (imunitas seluler).',
    clinical: 'Virus HIV menyerang dan menurunkan jumlah sel T CD4+ sehingga memicu imunodefisiensi (AIDS).'
  });
  vDarah.registerPart({
    id: 'trombosit',
    mesh: tromboGrp,
    nameId: 'Trombosit (Keping Darah)',
    nameLatin: 'Thrombocytus',
    layer: 'Pembekuan Darah',
    color: '#f59e0b',
    explodeVec: [-0.2, -0.5, 0.8],
    detachVec: [-1.4, -1.2, 0.9],
    pinAnchor: [-0.25, -0.52, 0.55],
    structure: 'Fragmen sitoplasma megakariosit berbentuk cakram kecil tidak beraturan dan tidak memiliki inti sel.',
    func: 'Melepaskan enzim trombokinase saat luka untuk mengubah protrombin menjadi trombin hingga terbentuk benang fibrin.',
    clinical: 'Infeksi Demam Berdarah Dengue (DBD) menurunkan trombosit drastis (trombositopenia) yang memicu perdarahan.'
  });
  vDarah.registerPart({
    id: 'plasma',
    mesh: plasmaMesh,
    nameId: 'Plasma Darah',
    nameLatin: 'Plasma sanguinis',
    layer: 'Matriks Cair (55% Volume)',
    color: '#fbbf24',
    explodeVec: [0, -0.75, 0],
    detachVec: [1.6, -1.3, 0],
    pinAnchor: [0.55, -0.95, 0.5],
    structure: 'Cairan kekuningan terdiri atas 91% air, 7% protein plasma (albumin, globulin, fibrinogen), serta ion & nutrien.',
    func: 'Pelarut utama hormon, glukosa, asam amino, sisa metabolisme (urea), serta pembawa antibodi dan faktor pembekuan.',
    clinical: 'Plasma tanpa fibrinogen disebut serum, yang dimanfaatkan untuk pengujian aglutinasi golongan darah.'
  });
  vDarah.finalize();

  // Simulasi Uji Golongan Darah ABO & Rhesus (2D Lab Plate Interaktif)
  const BLOOD_TYPES = {
    'O+':  { a: false, b: false, rh: true,  anti: 'Anti-A & Anti-B', rec: 'O+, A+, B+, AB+', don: 'O+, O−' },
    'O-':  { a: false, b: false, rh: false, anti: 'Anti-A & Anti-B', rec: 'Semua golongan (Donor Universal)', don: 'O− saja' },
    'A+':  { a: true,  b: false, rh: true,  anti: 'Anti-B',          rec: 'A+, AB+',          don: 'A+, A−, O+, O−' },
    'A-':  { a: true,  b: false, rh: false, anti: 'Anti-B',          rec: 'A+, A−, AB+, AB−', don: 'A−, O−' },
    'B+':  { a: false, b: true,  rh: true,  anti: 'Anti-A',          rec: 'B+, AB+',          don: 'B+, B−, O+, O−' },
    'B-':  { a: false, b: true,  rh: false, anti: 'Anti-A',          rec: 'B+, B−, AB+, AB−', don: 'B−, O−' },
    'AB+': { a: true,  b: true,  rh: true,  anti: 'Tidak ada',       rec: 'AB+ saja',         don: 'Semua golongan (Resipien Universal)' },
    'AB-': { a: true,  b: true,  rh: false, anti: 'Tidak ada',       rec: 'AB+, AB−',         don: 'AB−, A−, B−, O−' }
  };

  let curSample = 'AB+';
  let drops = { a: false, b: false, rh: false };
  const sampleSel = document.getElementById('d-sample');
  const guessSel = document.getElementById('d-guess');
  const dFb = document.getElementById('d-fb');

  function renderSlideWell(id, dropped, agglutinated, serumColor) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!dropped) {
      el.innerHTML = `<div style="width:68px;height:68px;border-radius:50%;background:radial-gradient(circle,#dc2626 25%,#991b1b 90%);margin:0 auto;box-shadow:inset 0 2px 6px rgba(0,0,0,0.4)"></div><small style="display:block;margin-top:6px;color:var(--muted)">Belum ditetesi</small>`;
      return;
    }
    if (agglutinated) {
      // Gambar gumpalan aglutinasi realistis
      el.innerHTML = `<div style="width:68px;height:68px;border-radius:50%;background:${serumColor};margin:0 auto;position:relative;overflow:hidden;border:2px solid #991b1b">` +
        `<span style="position:absolute;width:16px;height:14px;background:#7f1d1d;border-radius:45%;top:12px;left:14px"></span>` +
        `<span style="position:absolute;width:18px;height:13px;background:#991b1b;border-radius:40%;top:32px;left:28px"></span>` +
        `<span style="position:absolute;width:13px;height:15px;background:#7f1d1d;border-radius:50%;top:18px;left:38px"></span>` +
        `<span style="position:absolute;width:14px;height:12px;background:#991b1b;border-radius:45%;top:42px;left:12px"></span>` +
        `</div><small style="display:block;margin-top:6px;color:#b91c1c;font-weight:700">Menggumpal (+)</small>`;
    } else {
      el.innerHTML = `<div style="width:68px;height:68px;border-radius:50%;background:radial-gradient(circle,#ef4444 35%,#b91c1c 95%);margin:0 auto;border:2px solid #fecaca"></div><small style="display:block;margin-top:6px;color:#0f766e;font-weight:700">Homogen (−)</small>`;
    }
  }

  function refreshBloodTest() {
    const info = BLOOD_TYPES[curSample];
    renderSlideWell('well-a', drops.a, info.a, '#dbeafe');
    renderSlideWell('well-b', drops.b, info.b, '#fef3c7');
    renderSlideWell('well-rh', drops.rh, info.rh, '#f1f5f9');
  }

  if (sampleSel) {
    sampleSel.addEventListener('change', () => {
      if (sampleSel.value === 'RAND') {
        const keys = Object.keys(BLOOD_TYPES);
        curSample = keys[Math.floor(Math.random() * keys.length)];
      } else {
        curSample = sampleSel.value;
      }
      drops = { a: false, b: false, rh: false };
      if (dFb) { dFb.textContent = ''; dFb.style.color = ''; }
      refreshBloodTest();
    });
  }

  document.querySelectorAll('[data-drop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.getAttribute('data-drop');
      drops[k] = true;
      refreshBloodTest();
    });
  });

  const btnDropAll = document.getElementById('btn-drop-all');
  if (btnDropAll) {
    btnDropAll.addEventListener('click', () => {
      drops = { a: true, b: true, rh: true };
      refreshBloodTest();
    });
  }

  const btnCheckBlood = document.getElementById('btn-check-blood');
  if (btnCheckBlood) {
    btnCheckBlood.addEventListener('click', () => {
      if (!drops.a || !drops.b || !drops.rh) {
        dFb.textContent = '⚠️ Teteskan ketiga serum (Anti-A, Anti-B, dan Anti-D) terlebih dahulu!';
        dFb.style.color = '#b45309';
        return;
      }
      const g = guessSel ? guessSel.value : '';
      const info = BLOOD_TYPES[curSample];
      if (g === curSample) {
        dFb.innerHTML = `✅ <b>Benar!</b> Sampel ini adalah <b>${curSample}</b> (Antibodi plasma: ${info.anti} · Bisa mendonor ke: ${info.rec}).`;
        dFb.style.color = '#059669';
      } else {
        dFb.innerHTML = `❌ Belum tepat (pilihanmu ${g}). Amati gumpalan: Anti-A (${info.a ? '+' : '−'}), Anti-B (${info.b ? '+' : '−'}), Anti-D (${info.rh ? '+' : '−'}).`;
        dFb.style.color = '#dc2626';
      }
    });
  }

  refreshBloodTest();
});
