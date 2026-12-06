/* =========================================================================
   LAB BIOLOGI 3D — SISTEM GERAK MANUSIA (Kelas XI · Fase F)
   1. Rangka Manusia 3D (Real BodyParts3D skeleton.glb 242 tulang -> 8 bagian lepas-pasang)
   2. Penampang Tulang Pipa 3D (6 lapisan lepas-pasang: periosteum hingga sumsum)
   3. 6 Jenis Sendi Diartrosis 3D Interaktif (Engsel, Peluru, Putar, Pelana, Geser, Kondiloid)
   4. Otot Rangka & Kontraksi Sarkomer 3D (Sliding Filament Aktin-Miosin & Aktivasi Ca2+)
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  /* =======================================================================
     1. RANGKA MANUSIA 3D (LEPAS-PASANG 8 KELOMPOK TULANG)
     ======================================================================= */
  const vRangka = createViewer({
    stage: 'stage-rangka',
    toolbar: 'tb-rangka',
    challenge: 'chal-rangka',
    partList: 'parts-rangka',
    inspector: 'insp-rangka',
    badge: '🦴 Rangka Manusia Nyata (BodyParts3D 242 Tulang) · Klik bagian untuk bedah',
    cam: { pos: [0.35, 0.08, 5.25], target: [0, -0.02, 0] }
  });

  const SKEL_GROUPS = [
    {
      id: 'tengkorak', nameId: 'Tengkorak (Kranium & Wajah)', nameLatin: 'Cranium & Mandibula',
      layer: 'Rangka Aksial', color: '#f8fafc', mat: 'bone',
      explode: [0, 0.9, 0], detach: [0, 1.75, 0.3],
      match: (n) => /(frontal|parietal|occipital|temporal|sphenoid|ethmoid|nasal|lacrimal|zygomatic|maxilla|palatine|vomer|mandible|hyoid|concha|ossicle)/.test(n),
      structure: 'Tersusun atas 22 tulang pipih yang tersambung rapat oleh sendi mati (sutura), kecuali rahang bawah (mandibula) yang dapat bergerak.',
      func: 'Melindungi otak, organ penglihatan, pendengaran, penciuman, serta membentuk rongga mulut untuk mengunyah.',
      clinical: 'Benturan keras di daerah temporal dapat merusak arteri meningea media dan memicu perdarahan epidural.'
    },
    {
      id: 'tulang-belakang', nameId: 'Tulang Belakang (Vertebra)', nameLatin: 'Columna vertebralis',
      layer: 'Rangka Aksial', color: '#e2e8f0', mat: 'bone',
      explode: [0, 0, -0.8], detach: [0, 0.25, -1.65],
      match: (n) => /(atlas|axis|cervical|thoracic|lumbar|sacrum|coccyx|intervertebral)/.test(n),
      structure: 'Rangkaian 33 ruas tulang (7 serviks, 12 toraks, 5 lumbal, 5 sakrum fusi, 4 koksigis) dengan cakram tulang rawan antarrus.',
      func: 'Menopang tegaknya tubuh, melindungi sumsum tulang belakang (medula spinalis), dan menjadi poros kelenturan badan.',
      clinical: 'Kelainan lengkung tulang belakang meliputi kifosis (bungkuk), lordosis, dan skoliosis (melengkung ke samping).'
    },
    {
      id: 'sangkar-dada', nameId: 'Tulang Rusuk & Dada', nameLatin: 'Cavea thoracis & Sternum',
      layer: 'Rangka Aksial', color: '#bae6fd', mat: 'bone',
      explode: [0, 0.15, 0.85], detach: [0, 0.4, 1.6],
      match: (n) => /(sternum|rib|costal|xiphoid|manubrium)/.test(n),
      structure: 'Tulang dada (hulu, badan, taju pedang) bersama 12 pasang tulang rusuk (7 sejati, 3 palsu, 2 melayang) serta rawan kostal.',
      func: 'Membentuk sangkar pelindung bagi jantung dan paru-paru sekaligus bergerak naik-turun saat pernapasan dada.',
      clinical: 'Tulang rawan kostal menjaga kelenturan sangkar dada saat inspirasi dan meredam benturan.'
    },
    {
      id: 'gelang-bahu', nameId: 'Gelang Bahu (Klavikula & Skapula)', nameLatin: 'Cingulum pectorale',
      layer: 'Rangka Apendikular', color: '#fde68a', mat: 'bone',
      explode: [0, 0.55, 0.3], detach: [-1.4, 1.3, 0.2],
      match: (n) => /(clavicle|scapula)/.test(n),
      structure: 'Terdiri atas sepasang tulang selangka (klavikula) di depan dan sepasang tulang belikat (skapula) berbentuk segitiga di belakang.',
      func: 'Menghubungkan anggota gerak atas (lengan) dengan rangka aksial serta memberi ruang gerak luas bagi sendi peluru bahu.',
      clinical: 'Klavikula adalah tulang yang paling sering patah akibat jatuh bertumpu pada tangan yang terentang.'
    },
    {
      id: 'lengan-kanan', nameId: 'Anggota Gerak Atas Kanan', nameLatin: 'Membrum superius dextrum',
      layer: 'Rangka Apendikular', color: '#93c5fd', mat: 'bone',
      explode: [-0.95, 0.1, 0], detach: [-1.85, 0.2, 0.3],
      match: (n) => n.startsWith('right-') && /(humerus|radius|ulna|carpal|scaphoid|lunate|triquetrum|pisiform|trapez|capitate|hamate|metacarpal|phalanx|thumb|finger)/.test(n),
      structure: 'Tersusun dari tulang lengan atas (humerus), pengumpil (radius), hasta (ulna), 8 karpal, 5 metakarpal, dan 14 falang.',
      func: 'Melaksanakan gerak kompleks menggenggam, memutar telapak tangan (pronasi-supinasi), dan mengangkat beban.',
      clinical: 'Radius sejajar ibu jari dan dapat berputar menyilang ulna saat telapak tangan menelungkup.'
    },
    {
      id: 'lengan-kiri', nameId: 'Anggota Gerak Atas Kiri', nameLatin: 'Membrum superius sinistrum',
      layer: 'Rangka Apendikular', color: '#60a5fa', mat: 'bone',
      explode: [0.95, 0.1, 0], detach: [1.85, 0.2, 0.3],
      match: (n) => n.startsWith('left-') && /(humerus|radius|ulna|carpal|scaphoid|lunate|triquetrum|pisiform|trapez|capitate|hamate|metacarpal|phalanx|thumb|finger)/.test(n),
      structure: 'Tulang lengan kiri yang simetris: humerus, radius, ulna, pergelangan tangan (karpal), telapak (metakarpal), dan jari (falang).',
      func: 'Bekerja bersama otot bisep dan trisep secara antagonis untuk fleksi dan ekstensi siku.',
      clinical: 'Fraktur Colles sering terjadi pada ujung distal radius akibat menahan jatuh dengan telapak tangan.'
    },
    {
      id: 'gelang-panggul', nameId: 'Gelang Panggul (Pelvis)', nameLatin: 'Cingulum pelvicum',
      layer: 'Rangka Apendikular', color: '#fca5a5', mat: 'bone',
      explode: [0, -0.3, 0.55], detach: [1.45, -0.45, 0.9],
      match: (n) => /(hip|ilium|ischium|pubis|pelvis|coxal)/.test(n),
      structure: 'Fusi tulang usus (ilium), tulang duduk (iskium), dan tulang kemaluan (pubis) yang terhubung di simfisis pubis.',
      func: 'Menyalurkan berat badan bagian atas ke tungkai, melindungi organ reproduksi & kandung kemih, serta menjadi mangkuk sendi panggul.',
      clinical: 'Sudut arkus pubis pada wanita lebih lebar dibanding pria sebagai adaptasi proses melahirkan.'
    },
    {
      id: 'tungkai-bawah', nameId: 'Anggota Gerak Bawah (Kanan & Kiri)', nameLatin: 'Membrum inferius',
      layer: 'Rangka Apendikular', color: '#86efac', mat: 'bone',
      explode: [0, -0.85, 0], detach: [0, -1.65, 0.4],
      match: (n) => /(femur|patella|tibia|fibula|tarsal|calcaneus|talus|navicular|cuboid|cuneiform|metatarsal|toe|sesamoid)/.test(n),
      structure: 'Tulang paha (femur — tulang terpanjang & terkuat), tempurung lutut (patela), tulang kering (tibia), betis (fibula), serta tulang kaki.',
      func: 'Menopang seluruh berat tubuh saat berdiri, berjalan, melompat, dan berlari.',
      clinical: 'Penurunan kepadatan matriks kalsium tulang (osteoporosis) meningkatkan risiko patah leher femur pada lansia.'
    }
  ];

  function buildProceduralSkeletonFallback() {
    const bMat = makeOrganicMaterial('bone');
    const cMat = makeOrganicMaterial('cartilage');
    const skull = new THREE.Mesh(makeOrganicBlob(0.28, 0.34, 0.32, 24, 1), bMat); skull.position.set(0, 1.35, 0);
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.3, 14), bMat); spine.position.set(0, 0.45, -0.1);
    const ribs = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.25, 0.62, 16, 1, true), cMat); ribs.position.set(0, 0.65, 0.05);
    const pelvis = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 10, 20), bMat); pelvis.position.set(0, -0.15, 0);
    const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.95, 10), bMat); lArm.position.set(0.45, 0.45, 0);
    const rArm = lArm.clone(); rArm.position.set(-0.45, 0.45, 0);
    const legs = new THREE.Group();
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 1.25, 10), bMat); legL.position.set(0.18, -0.85, 0);
    const legR = legL.clone(); legR.position.set(-0.18, -0.85, 0);
    legs.add(legL, legR);

    const map = { tengkorak: skull, 'tulang-belakang': spine, 'sangkar-dada': ribs, 'lengan-kanan': rArm, 'lengan-kiri': lArm, 'gelang-panggul': pelvis, 'tungkai-bawah': legs };
    SKEL_GROUPS.forEach((sg) => {
      const m = map[sg.id];
      if (!m) return;
      vRangka.registerPart({
        id: sg.id, mesh: m, nameId: sg.nameId, nameLatin: sg.nameLatin, layer: sg.layer, color: sg.color,
        explodeVec: sg.explode, detachVec: sg.detach, structure: sg.structure, func: sg.func, clinical: sg.clinical
      });
    });
    vRangka.finalize();
  }

  vRangka.loadGLB('../../assets/models/sistem-gerak/skeleton.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.75 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);

    const groups = {};
    SKEL_GROUPS.forEach((sg) => { groups[sg.id] = new THREE.Group(); });
    const boneMat = makeOrganicMaterial('bone');
    const cartMat = makeOrganicMaterial('cartilage');

    const meshes = [];
    root.traverse((obj) => { if (obj.isMesh) meshes.push(obj); });

    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      let target = SKEL_GROUPS.find((sg) => sg.match(n));
      if (!target) target = SKEL_GROUPS[1]; // fallback ke aksial
      m.material = /(cartilage|disc|costal)/.test(n) ? cartMat : boneMat;
      m.scale.setScalar(scale);
      m.position.copy(offset);
      groups[target.id].add(m);
    });

    SKEL_GROUPS.forEach((sg) => {
      const g = groups[sg.id];
      if (!g.children.length) return;
      const b = new THREE.Box3().setFromObject(g);
      const c = b.getCenter(new THREE.Vector3());
      vRangka.registerPart({
        id: sg.id, mesh: g, nameId: sg.nameId, nameLatin: sg.nameLatin, layer: sg.layer, color: sg.color,
        explodeVec: sg.explode, detachVec: sg.detach, pinAnchor: [c.x, c.y, c.z],
        structure: sg.structure, func: sg.func, clinical: sg.clinical
      });
    });
    vRangka.finalize();
  }, buildProceduralSkeletonFallback);

  /* =======================================================================
     2. PENAMPANG TULANG PIPA 3D (ANATOMI FEMUR POTONGAN + OSTEON HAVERS)
     ======================================================================= */
  const vTulang = createViewer({
    stage: 'stage-tulang',
    toolbar: 'tb-tulang',
    challenge: 'chal-tulang',
    partList: 'parts-tulang',
    inspector: 'insp-tulang',
    badge: '🦴 Penampang Anatomis Tulang Pipa (Femur) & Sistem Havers 3D',
    cam: { pos: [2.4, 1.15, 4.55], target: [0, -0.05, 0] }
  });

  // Profil kontur tulang pipa nyata (epifisis melebar, metafisis meramping, diafisis silindris)
  function femurRadius(yNorm) {
    const a = Math.abs(yNorm);
    return 0.34 + 0.34 * Math.pow(Math.max(0, (a - 0.35) / 0.65), 1.8);
  }
  function makeBoneContourShell(thickIn, thickOut, yMin, yMax, arc, mat) {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const y = yMin + u * (yMax - yMin);
      const r = femurRadius(y / 1.35) + thickOut;
      pts.push(new THREE.Vector2(r, y));
    }
    for (let i = 20; i >= 0; i--) {
      const u = i / 20;
      const y = yMin + u * (yMax - yMin);
      const r = Math.max(0.14, femurRadius(y / 1.35) + thickIn);
      pts.push(new THREE.Vector2(r, y));
    }
    pts.push(pts[0].clone());
    return new THREE.Mesh(new THREE.LatheGeometry(pts, 36, 0.5, arc), mat);
  }

  const ARC = Math.PI * 1.45;
  const perioMesh = makeBoneContourShell(0.065, 0.095, -0.95, 0.95, ARC, makeOrganicMaterial('dermis', { color: 0xfca5a5, roughness: 0.45 }));

  // Tulang Kompak + berkas silinder Osteon (Sistem Havers) yang menonjol keluar di potongan
  const kompMesh = new THREE.Group();
  const kompShell = makeBoneContourShell(-0.08, 0.06, -1.18, 1.18, ARC, makeOrganicMaterial('bone'));
  kompMesh.add(kompShell);
  const ostMat = makeOrganicMaterial('bone', { color: 0xf5ebd6 });
  for (let i = 0; i < 6; i++) {
    const ost = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.65, 10), ostMat);
    const ang = 0.7 + (i / 5) * (ARC - 0.4);
    ost.position.set(Math.sin(ang) * 0.36, 0, Math.cos(ang) * 0.36);
    kompMesh.add(ost);
  }

  // Tulang Spons (Trabekula) di kedua epifisis dengan kondilus anatomis
  const sponsMesh = new THREE.Group();
  const spMat = makeOrganicMaterial('spongyBone');
  const epTop = new THREE.Mesh(makeOrganicBlob(0.54, 0.28, 0.42, 22, 2, 0.12), spMat); epTop.position.set(0.05, 1.15, 0);
  const epBot1 = new THREE.Mesh(makeOrganicBlob(0.28, 0.26, 0.36, 18, 4, 0.1), spMat); epBot1.position.set(-0.22, -1.18, 0);
  const epBot2 = new THREE.Mesh(makeOrganicBlob(0.28, 0.26, 0.36, 18, 5, 0.1), spMat); epBot2.position.set(0.22, -1.18, 0);
  sponsMesh.add(epTop, epBot1, epBot2);

  // Sumsum kuning mengisi rongga diafisis tengah dengan pembuluh nutrien
  const sumKuning = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 1.65, 22),
    makeOrganicMaterial('plaque', { color: 0xfacc15 })
  );
  // Sumsum merah mengisi celah trabekula epifisis atas
  const sumMerah = new THREE.Mesh(
    makeOrganicBlob(0.32, 0.22, 0.28, 20, 7, 0.12),
    makeOrganicMaterial('bloodRed')
  );
  sumMerah.position.y = 1.05;

  // Rawan hialin melapisi kedua ujung sendi (kepala femur + kondilus bawah)
  const rawanEp = new THREE.Group();
  const rcMat = makeOrganicMaterial('cartilage');
  const rTop = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), rcMat);
  rTop.scale.set(1.05, 0.6, 0.85); rTop.position.y = 1.24;
  const rBot = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16, 0, Math.PI * 2, Math.PI * 0.58, Math.PI * 0.42), rcMat);
  rBot.scale.set(1.08, 0.55, 0.82); rBot.position.y = -1.24;
  rawanEp.add(rTop, rBot);

  vTulang.registerPart({
    id: 'periosteum', mesh: perioMesh, nameId: 'Periosteum (Selaput Tulang)', nameLatin: 'Periosteum',
    layer: 'Lapisan Terluar', color: '#fca5a5', explodeVec: [0.8, 0, 0.6], detachVec: [1.8, 0.2, 0.6], pinAnchor: [0.68, 0.3, 0.2],
    structure: 'Membran jaringan ikat fibrosa tipis kaya pembuluh darah dan saraf yang membungkus diafisis tulang.',
    func: 'Menyuplai nutrisi ke sel tulang (osteoblas/osteosit) serta berperan dalam pertumbuhan menebal dan penyembuhan patah tulang.',
    clinical: 'Peradangan pada lapisan ini disebut periostitis, sering dialami pelari jarak jauh (shin splints).'
  });
  vTulang.registerPart({
    id: 'tulang-kompak', mesh: kompMesh, nameId: 'Tulang Kompak (Sistem Havers)', nameLatin: 'Substantia compacta',
    layer: 'Dinding Diafisis', color: '#ebe3d0', explodeVec: [-0.8, 0, 0.5], detachVec: [-1.75, 0.2, 0.5], pinAnchor: [-0.6, -0.2, 0.2],
    structure: 'Tulang keras padat tersusun atas unit silinder osteon (Sistem Havers) dengan saluran pusat pembuluh darah dan lamela kalsium-fosfat.',
    func: 'Memberikan kekuatan mekanis maksimal untuk menahan beban tekan dan puntiran pada batang tulang (diafisis).',
    clinical: 'Kekurangan vitamin D atau kalsium melemahkan mineralisasi tulang kompak (rakitis/osteomalasia).'
  });
  vTulang.registerPart({
    id: 'tulang-spons', mesh: sponsMesh, nameId: 'Tulang Spons (Trabekula)', nameLatin: 'Substantia spongiosa',
    layer: 'Epifisis Tulang', color: '#c97268', explodeVec: [0, 0.85, 0], detachVec: [1.5, 1.2, -0.4], pinAnchor: [0.38, 1.12, 0.2],
    structure: 'Anyaman rongga-rongga trabekula berpori yang banyak ditemukan di kedua ujung tulang pipa (epifisis).',
    func: 'Meredam guncangan mekanis dari sendi, meringankan bobot tulang, serta menampung sumsum tulang merah.',
    clinical: 'Osteoporosis paling cepat mengikis kepadatan trabekula tulang spons di ruas pinggang dan pangkal paha.'
  });
  vTulang.registerPart({
    id: 'sumsum-kuning', mesh: sumKuning, nameId: 'Sumsum Tulang Kuning', nameLatin: 'Medulla ossium flava',
    layer: 'Rongga Medula', color: '#facc15', explodeVec: [0, -0.4, 0.9], detachVec: [0, -0.7, 1.65], pinAnchor: [0, -0.35, 0.28],
    structure: 'Jaringan kaya sel lemak (adiposa) yang mengisi rongga tengah batang tulang pipa orang dewasa.',
    func: 'Menyimpan cadangan energi lemak dan dapat berubah kembali menjadi sumsum merah saat tubuh mengalami kehilangan darah berat.',
    clinical: 'Patah tulang pipa besar berisiko melepaskan butiran lemak sumsum kuning ke aliran darah (emboli lemak).'
  });
  vTulang.registerPart({
    id: 'sumsum-merah', mesh: sumMerah, nameId: 'Sumsum Tulang Merah', nameLatin: 'Medulla ossium rubra',
    layer: 'Epifisis Dalam', color: '#dc2626', explodeVec: [-0.6, 0.8, 0.6], detachVec: [-1.5, 1.1, 0.8], pinAnchor: [-0.35, 1.0, 0.2],
    structure: 'Jaringan hematopoietik lunak di celah trabekula epifisis tulang pipa serta tulang pipih (sternum, pelvis).',
    func: 'Tempat utama pembentukan sel darah (hematopoiesis): eritrosit, leukosit, dan trombosit dari sel punca.',
    clinical: 'Transplantasi sumsum tulang merah menjadi terapi utama bagi penderita leukemia dan anemia aplastik.'
  });
  vTulang.registerPart({
    id: 'rawan-epifisis', mesh: rawanEp, nameId: 'Tulang Rawan Hialin Sendi', nameLatin: 'Cartilago articularis',
    layer: 'Permukaan Sendi', color: '#7dd3fc', explodeVec: [0, 1.15, 0], detachVec: [0, 1.85, 0], pinAnchor: [0, -1.25, 0.3],
    structure: 'Lapisan tulang rawan hialin halus, licin, dan berkilau melapisi ujung epifisis yang bertemu sendi lain.',
    func: 'Mengurangi gesekan antartulang hingga mendekati nol saat bergerak dan melindungi ujung tulang dari aus.',
    clinical: 'Pengikisan rawan sendi akibat penuaan atau beban berlebih menimbulkan radang sendi (osteoartritis).'
  });
  vTulang.finalize();

  /* =======================================================================
     3. 6 JENIS SENDI DIARTROSIS 3D INTERAKTIF
     ======================================================================= */
  const vSendi = createViewer({
    stage: 'stage-sendi',
    dissectable: false,
    badge: '⚙️ Simulasi 6 Jenis Sendi Diartrosis 3D · Geser Sudut Gerak',
    cam: { pos: [0.5, 1.2, 4.2], target: [0, 0, 0] }
  });

  const jointRoot = new THREE.Group();
  vSendi.modelRoot.add(jointRoot);
  const jBoneMat = makeOrganicMaterial('bone');
  const jCartMat = makeOrganicMaterial('cartilage');
  const jLigMat = makeOrganicMaterial('valve');

  const fixedBone = new THREE.Group();
  const movingPivot = new THREE.Group();
  jointRoot.add(fixedBone, movingPivot);

  let jointType = 'engsel';
  let jointAngle = 35;

  const JOINT_INFO = {
    engsel: {
      poros: '1 Poros (Fleksi – Ekstensi)',
      contoh: 'Siku, Lutut, Ruas Jari',
      arah: 'Gerak membuka–menutup satu bidang (seperti engsel pintu)'
    },
    peluru: {
      poros: '3 Poros (Bebas ke Segala Arah)',
      contoh: 'Bahu (Humerus–Skapula) & Panggul',
      arah: 'Fleksi, ekstensi, abduksi, adduksi, dan rotasi penuh'
    },
    putar: {
      poros: '1 Poros Rotasi Aksial',
      contoh: 'Atlas–Axis (Leher) & Radius–Ulna',
      arah: 'Satu tulang berputar mengelilingi sumbu tulang lainnya'
    },
    pelana: {
      poros: '2 Poros (Bidang Saling Tegak Lurus)',
      contoh: 'Pangkal Ibu Jari (Karpal–Metakarpal I)',
      arah: 'Maju-mundur dan ke samping (memungkinkan oposisi ibu jari)'
    },
    geser: {
      poros: 'Non-aksial (Permukaan Datar)',
      contoh: 'Antar-tulang Pergelangan Tangan (Karpal) & Kaki',
      arah: 'Menggeser terbatas di antara dua permukaan tulang rata'
    },
    kondiloid: {
      poros: '2 Poros (Elipsoid)',
      contoh: 'Pergelangan Tangan (Radius–Karpal)',
      arah: 'Gerak dua arah tanpa rotasi aksial penuh'
    }
  };

  // Helper membuat batang tulang berkontur epifisis melebar (bukan silinder/kotak kaku)
  function makeBoneLimb(len, rMid, rEnd, mat) {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const y = (u - 0.5) * len;
      const flare = Math.pow(Math.abs(u - 0.5) * 2, 2.2);
      pts.push(new THREE.Vector2(rMid + (rEnd - rMid) * flare, y));
    }
    return new THREE.Mesh(new THREE.LatheGeometry(pts, 20), mat);
  }

  function rebuildJoint(type) {
    fixedBone.clear();
    movingPivot.clear();
    movingPivot.position.set(0, 0, 0);
    movingPivot.rotation.set(0, 0, 0);

    // Kapsula sinovial transparan halus membungkus area kontak sendi
    const synCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 20, 16),
      makeOrganicMaterial('cartilage', { transparent: true, opacity: 0.14, depthWrite: false })
    );
    fixedBone.add(synCap);

    if (type === 'peluru') {
      // Mangkuk glenoid skapula + leher skapula melengkung
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), jCartMat);
      socket.rotation.z = -Math.PI / 2;
      const scapBody = new THREE.Mesh(makeOrganicBlob(0.48, 0.65, 0.22, 20, 3, 0.08), jBoneMat);
      scapBody.position.set(-0.62, -0.1, 0);
      fixedBone.add(socket, scapBody);

      // Kepala humerus + tulang lengan atas berkontur
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 18), jCartMat);
      const humerus = makeBoneLimb(1.35, 0.13, 0.26, jBoneMat);
      humerus.rotation.z = -Math.PI / 2; humerus.position.set(0.82, 0, 0);
      movingPivot.add(ball, humerus);
    } else if (type === 'putar') {
      // Vertebra Axis (C2) dengan tonjolan dens (odontoid peg)
      const c2Body = new THREE.Mesh(makeOrganicBlob(0.36, 0.28, 0.34, 18, 2, 0.06), jBoneMat);
      c2Body.position.y = -0.35;
      const dens = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.38, 10, 16), jCartMat);
      dens.position.y = -0.02;
      const lig = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 10, 22), jLigMat);
      lig.rotation.x = Math.PI / 2;
      fixedBone.add(c2Body, dens, lig);

      // Vertebra Atlas (C1) berbentuk cincin dengan sayap prosesus transversus
      const atlas = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.11, 14, 24), jBoneMat);
      atlas.rotation.x = Math.PI / 2;
      const wingL = new THREE.Mesh(makeOrganicBlob(0.26, 0.1, 0.16, 14, 4), jBoneMat); wingL.position.set(-0.48, 0, 0);
      const wingR = wingL.clone(); wingR.position.set(0.48, 0, 0);
      movingPivot.add(atlas, wingL, wingR);
    } else if (type === 'pelana') {
      // Trapezium (permukaan pelana cekung-cembung) + tulang karpal
      const trap = new THREE.Mesh(makeOrganicBlob(0.36, 0.25, 0.32, 20, 5, 0.08), jBoneMat);
      trap.position.y = -0.38;
      const sPad1 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.56, 20, 1, false, -0.85, 1.7), jCartMat);
      sPad1.rotation.z = Math.PI / 2; sPad1.position.y = -0.22;
      fixedBone.add(trap, sPad1);

      const sPad2 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.54, 20, 1, false, -0.85, 1.7), jCartMat);
      sPad2.rotation.x = Math.PI / 2; sPad2.position.y = 0.2;
      const meta1 = makeBoneLimb(1.05, 0.12, 0.24, jBoneMat);
      meta1.position.y = 0.72;
      movingPivot.add(sPad2, meta1);
    } else if (type === 'geser') {
      // Tulang-tulang karpal membulat bersisi rata (bukan kotak kaku)
      const k1 = new THREE.Mesh(makeOrganicBlob(0.42, 0.24, 0.34, 18, 1, 0.05), jBoneMat); k1.position.set(-0.22, -0.22, 0);
      const k2 = new THREE.Mesh(makeOrganicBlob(0.38, 0.24, 0.32, 18, 2, 0.05), jBoneMat); k2.position.set(0.32, -0.22, 0);
      const cPad = new THREE.Mesh(makeOrganicBlob(0.65, 0.05, 0.32, 18, 3, 0.02), jCartMat); cPad.position.y = -0.02;
      fixedBone.add(k1, k2, cPad);

      const m1 = new THREE.Mesh(makeOrganicBlob(0.45, 0.24, 0.34, 18, 4, 0.05), jBoneMat); m1.position.set(0, 0.24, 0);
      const cPad2 = cPad.clone(); cPad2.position.y = 0.04;
      movingPivot.add(m1, cPad2);
    } else if (type === 'kondiloid') {
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.44, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), jCartMat);
      cup.scale.set(1.3, 0.75, 0.85); cup.rotation.x = Math.PI; cup.position.y = 0.1;
      const radBone = makeBoneLimb(1.15, 0.15, 0.34, jBoneMat); radBone.position.y = -0.68;
      fixedBone.add(cup, radBone);

      const oval = new THREE.Mesh(makeOrganicBlob(0.42, 0.25, 0.28, 20, 1, 0.02), jCartMat); oval.position.y = 0.14;
      const topB = makeBoneLimb(1.05, 0.13, 0.26, jBoneMat); topB.position.y = 0.72;
      movingPivot.add(oval, topB);
    } else {
      // Engsel: Troklea Humerus + Takik Olecranon Ulna
      const troch = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.72, 22), jCartMat);
      troch.rotation.x = Math.PI / 2;
      const humerus = makeBoneLimb(1.35, 0.15, 0.32, jBoneMat);
      humerus.position.y = -0.78;
      fixedBone.add(troch, humerus);

      const fork = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 14, 24, Math.PI * 1.25), jCartMat);
      const ulna = makeBoneLimb(1.35, 0.13, 0.28, jBoneMat);
      ulna.rotation.z = -Math.PI / 2; ulna.position.x = 0.82;
      movingPivot.add(fork, ulna);
    }

    const info = JOINT_INFO[type];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rj-poros', info.poros);
    set('rj-contoh', info.contoh);
    set('rj-arah', info.arah);
  }

  const jTypeSel = document.getElementById('j-type');
  const jAngSlider = document.getElementById('j-ang');
  const jAngOut = document.getElementById('o-jang');
  if (jTypeSel) {
    jTypeSel.addEventListener('change', () => {
      jointType = jTypeSel.value;
      rebuildJoint(jointType);
    });
  }
  if (jAngSlider) {
    jAngSlider.addEventListener('input', () => {
      jointAngle = Number(jAngSlider.value);
      if (jAngOut) jAngOut.textContent = jointAngle + '°';
    });
  }
  rebuildJoint(jointType);

  vSendi.onFrame((t) => {
    const rad = (jointAngle * Math.PI) / 180;
    const osc = Math.sin(t * 2.0) * 0.15;
    if (jointType === 'engsel') {
      movingPivot.rotation.z = rad * 0.75;
    } else if (jointType === 'peluru') {
      movingPivot.rotation.z = rad * 0.65;
      movingPivot.rotation.y = Math.sin(t * 1.6) * (rad * 0.55);
    } else if (jointType === 'putar') {
      movingPivot.rotation.y = rad * 1.1;
    } else if (jointType === 'pelana' || jointType === 'kondiloid') {
      movingPivot.rotation.z = (rad - 0.5) * 0.6;
      movingPivot.rotation.x = osc * 1.5;
    } else if (jointType === 'geser') {
      movingPivot.position.x = (jointAngle / 100 - 0.4) * 0.45;
    }
  });

  /* =======================================================================
     4. KONTRAKSI SARKOMER OTOT 3D (SLIDING FILAMENT AKTIN & MIOSIN)
     ======================================================================= */
  const vOtot = createViewer({
    stage: 'stage-otot',
    dissectable: false,
    badge: '💪 Model Filamen Geser Sarkomer 3D (Aktin & Miosin)',
    cam: { pos: [0, 1.0, 4.6], target: [0, 0, 0] }
  });

  const zMat = makeOrganicMaterial('trachea', { color: 0x38bdf8 });
  const aktinMat = makeOrganicMaterial('er', { color: 0x0ea5e9 });
  const miosinMat = makeOrganicMaterial('muscle', { color: 0xef4444 });
  const headMat = makeOrganicMaterial('golgi', { color: 0xfacc15 });

  // Garis Z zig-zag realistis (bukan BoxGeometry kaku)
  function makeZigzagZDisc() {
    const g = new THREE.Group();
    for (let zOff = -0.35; zOff <= 0.35; zOff += 0.35) {
      const pts = [];
      for (let i = 0; i <= 6; i++) {
        pts.push([(i % 2 === 0 ? -0.05 : 0.05), -0.66 + (i / 6) * 1.32, zOff]);
      }
      g.add(new THREE.Mesh(makeTube(pts, 0.026, 20, 8), zMat));
    }
    return g;
  }

  const zLeft = makeZigzagZDisc();
  const zRight = makeZigzagZDisc();
  vOtot.modelRoot.add(zLeft, zRight);

  // Filamen tipis Aktin berpilin ganda (helical F-aktin)
  const aktinLeft = new THREE.Group();
  const aktinRight = new THREE.Group();
  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col += 2) {
      const y = row * 0.44, z = col * 0.25;
      const ptsL = [], ptsR = [];
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        const off = Math.sin(u * Math.PI * 4) * 0.02;
        ptsL.push([u * 1.05, y + off, z]);
        ptsR.push([-u * 1.05, y + off, z]);
      }
      aktinLeft.add(new THREE.Mesh(makeTube(ptsL, 0.026, 24, 8), aktinMat));
      aktinRight.add(new THREE.Mesh(makeTube(ptsR, 0.026, 24, 8), aktinMat));
    }
  }
  vOtot.modelRoot.add(aktinLeft, aktinRight);

  // Filamen Miosin tebal tetap di tengah (Pita A konstan) + Garis M zig-zag + Kepala jembatan silang
  const miosinGrp = new THREE.Group();
  const mLinePts = [];
  for (let i = 0; i <= 6; i++) mLinePts.push([0, -0.55 + (i / 6) * 1.1, (i % 2 === 0 ? -0.18 : 0.18)]);
  miosinGrp.add(new THREE.Mesh(makeTube(mLinePts, 0.024, 18, 8), zMat));

  const crossBridges = [];
  for (let row = -1; row <= 1; row++) {
    if (row === 0) continue;
    const y = row * 0.22;
    const mRod = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 1.48, 8, 14), miosinMat);
    mRod.rotation.z = Math.PI / 2;
    mRod.position.set(0, y, 0);
    miosinGrp.add(mRod);

    for (let k = -3; k <= 3; k++) {
      if (k === 0) continue;
      const hd = new THREE.Group();
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 6), headMat);
      const knob1 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), headMat); knob1.position.set(-0.025, 0.05, 0);
      const knob2 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), headMat); knob2.position.set(0.025, 0.05, 0);
      hd.add(neck, knob1, knob2);
      hd.position.set(k * 0.21, y + (row > 0 ? 0.08 : -0.08), 0);
      if (row < 0) hd.rotation.z = Math.PI;
      miosinGrp.add(hd);
      crossBridges.push({ mesh: hd, y0: hd.position.y, phase: k });
    }
  }
  // Ion Ca2+ melayang di sekitar sarkomer saat aktivasi
  const caIons = [];
  const caMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x16a34a, emissiveIntensity: 0.7 });
  for (let i = 0; i < 8; i++) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), caMat);
    c.position.set((i - 3.5) * 0.35, ((i % 2) - 0.5) * 0.65, 0.45);
    miosinGrp.add(c);
    caIons.push({ mesh: c, ph: i });
  }
  vOtot.modelRoot.add(miosinGrp);

  let caAct = 20;
  const caSlider = document.getElementById('o-ca-in');
  const caOut = document.getElementById('o-ca');

  function updateOtotUI() {
    const f = caAct / 100;
    const sarkLen = (2.4 - f * 0.65).toFixed(2);
    const zonaH = Math.max(0.05, 0.65 - f * 0.60).toFixed(2);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('ro-sark', sarkLen + ' µm');
    set('ro-zonah', zonaH + ' µm');
    set('ro-pitaa', '1,55 µm (Konstan!)');
    set('ro-stat', f > 0.65 ? 'Kontraksi Maksimal' : (f > 0.2 ? 'Kontraksi Parsial' : 'Relaksasi'));
  }

  if (caSlider) {
    caSlider.addEventListener('input', () => {
      caAct = Number(caSlider.value);
      if (caOut) caOut.textContent = caAct + '%';
      updateOtotUI();
    });
  }
  updateOtotUI();

  vOtot.onFrame((t) => {
    const f = caAct / 100;
    const zPos = 1.65 - f * 0.48;
    zLeft.position.x = -zPos;
    zRight.position.x = zPos;
    aktinLeft.position.x = -zPos;
    aktinRight.position.x = zPos;

    // Kepala miosin mengayuh menarik aktin & ion Ca2+ berkilau saat aktivasi tinggi
    for (let i = 0; i < crossBridges.length; i++) {
      const cb = crossBridges[i];
      cb.mesh.position.y = cb.y0 + (f > 0.15 ? Math.sin(t * 7 + cb.phase) * 0.03 * f : 0);
      cb.mesh.rotation.z = (cb.y0 > 0 ? 0 : Math.PI) + (f > 0.15 ? Math.cos(t * 7 + cb.phase) * 0.28 * f : 0);
    }
    for (let i = 0; i < caIons.length; i++) {
      caIons[i].mesh.visible = f > 0.15;
      caIons[i].mesh.position.y = Math.sin(t * 3 + caIons[i].ph) * 0.45;
    }
  });
});
