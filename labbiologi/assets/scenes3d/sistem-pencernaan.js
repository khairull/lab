/* =========================================================================
   LAB BIOLOGI 3D — SISTEM PENCERNAAN MANUSIA (Kelas XI · Fase F)
   1. Organ Pencernaan 3D (Real BodyParts3D stomach.glb + Usus Halus, Usus Besar, Hati)
   2. Vili Usus Halus 3D (5 bagian lepas-pasang + animasi penyerapan kapiler & lakteal)
   3. Hati, Kantung Empedu & Saluran Empedu 3D (Real BodyParts3D liver.glb 7 mesh)
   4. Lab Virtual Uji Zat Makanan & Aktivitas Enzim (Lugol, Benedict, Biuret, Lemak + pH/Suhu)
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  /* =======================================================================
     1. ORGAN PENCERNAAN 3D (LEPAS-PASANG 8 ORGAN)
     ======================================================================= */
  const vDig = createViewer({
    stage: 'stage-pencernaan',
    toolbar: 'tb-pencernaan',
    challenge: 'chal-pencernaan',
    partList: 'parts-pencernaan',
    inspector: 'insp-pencernaan',
    badge: '🍽️ Traktus Digestivus 3D (BodyParts3D + Usus Lengkap) · Lepas-Pasang',
    cam: { pos: [0.25, 0.15, 5.45], target: [0, -0.05, 0] }
  });

  function addLowerIntestines() {
    // Hati ringkas (kanan atas)
    const liverM = new THREE.Mesh(makeOrganicBlob(0.55, 0.34, 0.36, 24, 2, 0.08), makeOrganicMaterial('liver'));
    liverM.position.set(-0.55, 0.45, 0.25);
    vDig.registerPart({
      id: 'hati-ringkas', mesh: liverM, nameId: 'Hati & Kantung Empedu', nameLatin: 'Hepar & Vesica biliaris',
      layer: 'Kelenjar Pencernaan', color: '#7c2d23', explodeVec: [-0.95, 0.65, 0.5], detachVec: [-1.95, 1.15, 0.5],
      pinAnchor: [-0.55, 0.52, 0.25],
      structure: 'Kelenjar terbesar di rongga perut kanan atas dengan kantung empedu hijau di bawah lobus kanannya.',
      func: 'Menghasilkan cairan empedu (tanpa enzim) untuk mengemulsikan lemak agar mudah dicerna lipase di usus halus.',
      clinical: 'Batu empedu menyumbat saluran empedu sehingga feses pucat dan kulit menguning (ikterus).'
    });

    // Usus Halus (lilitan jejunum–ileum)
    const smallPts = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const x = Math.sin(t * Math.PI * 5) * 0.48;
      const y = -0.35 - t * 0.85;
      const z = Math.cos(t * Math.PI * 5) * 0.14 + 0.12;
      smallPts.push([x, y, z]);
    }
    const ususHalus = new THREE.Mesh(makeTube(smallPts, 0.085, 72, 12), makeOrganicMaterial('intestine'));
    vDig.registerPart({
      id: 'usus-halus', mesh: ususHalus, nameId: 'Usus Halus (Jejunum & Ileum)', nameLatin: 'Intestinum tenue',
      layer: 'Saluran Pencernaan', color: '#f4a293', explodeVec: [0, -0.45, 0.9], detachVec: [0, -1.05, 1.55],
      pinAnchor: [0, -0.75, 0.25],
      structure: 'Saluran panjang berlipat-lipat (±6 meter) terbagi atas duodenum, jejunum, dan ileum dengan jutaan jonjot vili.',
      func: 'Tempat utama pencernaan kimiawi enzimatik oleh getah pankreas–usus dan penyerapan sari makanan (glukosa, asam amino, asam lemak).',
      clinical: 'Infeksi atau alergi gluten (penyakit celiac) merusak vili usus halus dan memicu malabsorpsi.'
    });

    // Usus Besar (Kolon asendens -> transversum -> desendens -> rektum + apendiks)
    const colonPts = [
      [-0.65, -1.25, 0.08],
      [-0.72, -0.28, 0.08],
      [0.0, -0.15, 0.22],
      [0.72, -0.28, 0.08],
      [0.68, -1.18, 0.05],
      [0.25, -1.42, -0.05],
      [0.0, -1.72, -0.08]
    ];
    const colonGrp = new THREE.Group();
    const colonMesh = new THREE.Mesh(makeTube(colonPts, 0.135, 56, 14), makeOrganicMaterial('stomach', { color: 0xc27c75 }));
    const appendix = new THREE.Mesh(makeTube([[-0.65, -1.25, 0.08], [-0.76, -1.48, 0.18]], 0.045, 12, 8), makeOrganicMaterial('stomach', { color: 0xb91c1c }));
    colonGrp.add(colonMesh, appendix);
    vDig.registerPart({
      id: 'usus-besar', mesh: colonGrp, nameId: 'Usus Besar, Apendiks & Rektum', nameLatin: 'Intestinum crassum & Rectum',
      layer: 'Saluran Pencernaan Akhir', color: '#c27c75', explodeVec: [0.85, -0.55, 0.4], detachVec: [1.85, -0.95, 0.6],
      pinAnchor: [0.7, -0.65, 0.1],
      structure: 'Saluran berdiameter lebih lebar terdiri dari sekum + umbai cacing (apendiks), kolon naik–melintang–turun, sigmoid, dan rektum.',
      func: 'Menyerap kembali air dan elektrolit sisa pencernaan, membusukkan sisa makanan dengan bantuan bakteri E. coli (penghasil vitamin K), serta membentuk feses.',
      clinical: 'Kurangnya penyerapan air memicu diare; pergerakan lambat memicu sembelit (konstipasi); sumbatan umbai cacing menyebabkan apendisitis.'
    });
  }

  const STOMACH_META = {
    esophagus: {
      nameId: 'Esofagus (Kerongkongan)', nameLatin: 'Oesophagus', layer: 'Saluran Atas', color: '#f87171', mat: 'stomach',
      explode: [0, 0.95, 0], detach: [0, 1.75, 0],
      structure: 'Tabung otot sepanjang ±25 cm yang menghubungkan faring di tenggorokan menuju lambung dengan sfingter kardia.',
      func: 'Mendorong bolus makanan turun ke lambung melalui gerak peristaltik otot polos tanpa bergantung pada gravitasi.',
      clinical: 'Melemahnya sfingter esofagus bawah memicu naiknya asam lambung ke kerongkongan (GERD).'
    },
    stomach: {
      nameId: 'Lambung (Ventrikulus)', nameLatin: 'Gaster / Ventriculus', layer: 'Saluran Utama', color: '#fb7185', mat: 'stomach',
      explode: [0.65, 0.35, 0.55], detach: [1.65, 0.65, 0.7],
      structure: 'Kantong berotot bentuk huruf J (kardia, fundus, korpus, pilorus) dengan dinding berlipat (rugae) dan 3 lapis otot polos.',
      func: 'Mengaduk makanan secara mekanis menjadi kimus, membunuh kuman dengan HCl (pH 1,5–2), serta memecah protein oleh pepsin dan mengendapkan kasein susu oleh renin.',
      clinical: 'Infeksi Helicobacter pylori atau iritasi asam berlebih menyebabkan luka mukosa lambung (gastritis/tukak lambung).'
    },
    duodenum: {
      nameId: 'Duodenum (Usus 12 Jari)', nameLatin: 'Duodenum', layer: 'Pangkal Usus Halus', color: '#fbbf24', mat: 'intestine',
      explode: [-0.65, 0.1, 0.45], detach: [-1.55, 0.15, 0.6],
      structure: 'Bagian awal usus halus berbentuk huruf C yang menjadi muara saluran empedu dari hati dan saluran pankreas.',
      func: 'Menetralkan kimus asam dengan natrium bikarbonat serta memulai pencernaan karbohidrat, protein, dan lemak oleh enzim pankreas.',
      clinical: 'Tukak duodenum sering timbul akibat paparan kimus yang terlalu asam.'
    },
    pancreas: {
      nameId: 'Pankreas', nameLatin: 'Pancreas', layer: 'Kelenjar Pencernaan', color: '#eab308', mat: 'pancreas',
      explode: [0.75, 0.1, -0.65], detach: [1.85, 0.15, -0.7],
      structure: 'Kelenjar memanjang di belakang lambung dengan bagian eksokrin (asini) dan endokrin (pulau Langerhans).',
      func: 'Menghasilkan getah pankreas berisi bikarbonat serta enzim Amilase (amilum → maltosa), Tripsin (pepton → peptida), dan Lipase (lemak → asam lemak + gliserol).',
      clinical: 'Peradangan pankreas (pankreatitis) menyebabkan enzim mencerna jaringan pankreas sendiri.'
    },
    spleen: {
      nameId: 'Limpa & Pembuluh Perut', nameLatin: 'Splen & Tractus vascularis', layer: 'Organ Sekitar', color: '#991b1b', mat: 'liver',
      explode: [1.1, 0.45, -0.35], detach: [2.1, 0.85, -0.4],
      structure: 'Organ limfoid ungu gelap di kiri atas perut dekat fundus lambung beserta cabang arteri seliaka.',
      func: 'Menyaring darah dan merombak sel darah merah tua (bukan saluran makanan, namun berdampingan erat secara anatomis dengan lambung dan pankreas).',
      clinical: 'Limpa mudah robek bila terjadi benturan keras di perut kiri atas.'
    }
  };

  // Muat 3 model BodyParts3D asli sekaligus: stomach.glb + liver.glb + intestines.glb
  let digPending = 3;
  function digStepDone() {
    digPending--;
    if (digPending <= 0) vDig.finalize();
  }

  vDig.loadGLB('../../assets/models/sistem-pencernaan/stomach.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 1.65 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale).add(new THREE.Vector3(0.18, 0.55, 0));

    const groups = { esophagus: new THREE.Group(), stomach: new THREE.Group(), duodenum: new THREE.Group(), pancreas: new THREE.Group(), spleen: new THREE.Group() };
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });

    meshes.forEach((m) => {
      const n = (m.name || '').toLowerCase();
      let key = 'spleen';
      if (n.includes('esophagus')) key = 'esophagus';
      else if (n.includes('stomach')) key = 'stomach';
      else if (n.includes('duodenum')) key = 'duodenum';
      else if (n.includes('pancreas')) key = 'pancreas';

      m.material = makeOrganicMaterial(STOMACH_META[key].mat);
      m.scale.setScalar(scale);
      m.position.copy(offset);
      groups[key].add(m);
    });

    Object.keys(groups).forEach((k) => {
      const g = groups[k];
      if (!g.children.length) return;
      const meta = STOMACH_META[k];
      const b = new THREE.Box3().setFromObject(g);
      const c = b.getCenter(new THREE.Vector3());
      vDig.registerPart({
        id: k, mesh: g, nameId: meta.nameId, nameLatin: meta.nameLatin, layer: meta.layer, color: meta.color,
        explodeVec: meta.explode, detachVec: meta.detach, pinAnchor: [c.x, c.y, c.z],
        structure: meta.structure, func: meta.func, clinical: meta.clinical
      });
    });
    digStepDone();
  }, function () {
    const esof = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.85, 14), makeOrganicMaterial('stomach'));
    esof.position.set(0.05, 0.95, 0);
    vDig.registerPart({ id: 'esophagus', mesh: esof, ...STOMACH_META.esophagus });
    digStepDone();
  });

  // Muat Hati & Kantung Empedu asli dari liver.glb
  vDig.loadGLB('../../assets/models/sistem-pencernaan/liver.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 1.45 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale).add(new THREE.Vector3(-0.42, 0.58, 0.18));

    const livGrp = new THREE.Group();
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      m.material = makeOrganicMaterial(n.includes('gallbladder') || n.includes('biliary') ? 'gallbladder' : 'liver');
      m.scale.setScalar(scale);
      m.position.copy(offset);
      livGrp.add(m);
    });
    const b = new THREE.Box3().setFromObject(livGrp);
    const c = b.getCenter(new THREE.Vector3());
    vDig.registerPart({
      id: 'hati-ringkas', mesh: livGrp, nameId: 'Hati & Kantung Empedu', nameLatin: 'Hepar & Vesica biliaris',
      layer: 'Kelenjar Pencernaan', color: '#7c2d23', explodeVec: [-0.95, 0.65, 0.5], detachVec: [-1.95, 1.15, 0.5],
      pinAnchor: [c.x, c.y, c.z],
      structure: 'Kelenjar terbesar di rongga perut kanan atas dengan kantung empedu hijau di bawah lobus kanannya.',
      func: 'Menghasilkan cairan empedu (tanpa enzim) untuk mengemulsikan lemak agar mudah dicerna lipase di usus halus.',
      clinical: 'Batu empedu menyumbat saluran empedu sehingga feses pucat dan kulit menguning (ikterus).'
    });
    digStepDone();
  }, function () { digStepDone(); });

  // Muat Usus Halus & Usus Besar asli dari intestines.glb
  vDig.loadGLB('../../assets/models/sistem-pencernaan/intestines.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.05 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale).add(new THREE.Vector3(0.0, -0.55, 0.08));

    const smallGrp = new THREE.Group();
    const largeGrp = new THREE.Group();
    const sMat = makeOrganicMaterial('intestine');
    const lMat = makeOrganicMaterial('stomach', { color: 0xc27c75 });

    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      m.scale.setScalar(scale);
      m.position.copy(offset);
      if (n.includes('jejunum') || n.includes('ileum') || n.includes('duodenum')) {
        m.material = sMat;
        smallGrp.add(m);
      } else {
        m.material = lMat;
        largeGrp.add(m);
      }
    });

    if (smallGrp.children.length) {
      const b = new THREE.Box3().setFromObject(smallGrp);
      const c = b.getCenter(new THREE.Vector3());
      vDig.registerPart({
        id: 'usus-halus', mesh: smallGrp, nameId: 'Usus Halus (Jejunum & Ileum)', nameLatin: 'Intestinum tenue',
        layer: 'Saluran Pencernaan', color: '#f4a293', explodeVec: [0, -0.45, 0.9], detachVec: [0, -1.05, 1.55],
        pinAnchor: [c.x, c.y, c.z],
        structure: 'Saluran panjang berlipat-lipat (±6 meter) terbagi atas duodenum, jejunum, dan ileum dengan jutaan jonjot vili.',
        func: 'Tempat utama pencernaan kimiawi enzimatik oleh getah pankreas–usus dan penyerapan sari makanan (glukosa, asam amino, asam lemak).',
        clinical: 'Infeksi atau alergi gluten (penyakit celiac) merusak vili usus halus dan memicu malabsorpsi.'
      });
    }
    if (largeGrp.children.length) {
      const b = new THREE.Box3().setFromObject(largeGrp);
      const c = b.getCenter(new THREE.Vector3());
      vDig.registerPart({
        id: 'usus-besar', mesh: largeGrp, nameId: 'Usus Besar, Apendiks & Rektum', nameLatin: 'Intestinum crassum & Rectum',
        layer: 'Saluran Pencernaan Akhir', color: '#c27c75', explodeVec: [0.85, -0.55, 0.4], detachVec: [1.85, -0.95, 0.6],
        pinAnchor: [c.x, c.y, c.z],
        structure: 'Saluran berdiameter lebih lebar terdiri dari sekum + umbai cacing (apendiks), kolon naik–melintang–turun, sigmoid, dan rektum.',
        func: 'Menyerap kembali air dan elektrolit sisa pencernaan, membusukkan sisa makanan dengan bantuan bakteri E. coli (penghasil vitamin K), serta membentuk feses.',
        clinical: 'Kurangnya penyerapan air memicu diare; pergerakan lambat memicu sembelit (konstipasi); sumbatan umbai cacing menyebabkan apendisitis.'
      });
    }
    digStepDone();
  }, function () {
    addLowerIntestines();
    digStepDone();
  });

  /* =======================================================================
     2. PENAMPANG VILI USUS HALUS 3D (LEPAS-PASANG + PENYERAPAN NUTRIEN)
     ======================================================================= */
  const vVili = createViewer({
    stage: 'stage-vili',
    toolbar: 'tb-vili',
    challenge: 'chal-vili',
    partList: 'parts-vili',
    inspector: 'insp-vili',
    badge: '🔬 Jonjot Vili Usus Halus 3D · Penyerapan Kapiler vs Lakteal',
    cam: { pos: [1.4, 1.35, 4.1], target: [0, 0.1, 0] }
  });

  // 1. Tiga Jonjot Vili Epitel Kolumnar (2 utuh di kiri-kanan + 1 terbelah di tengah)
  const epitelMesh = new THREE.Group();
  const epMatCut = makeOrganicMaterial('intestine', { transparent: true, opacity: 0.42, depthWrite: false });
  const epMatSolid = makeOrganicMaterial('intestine');
  // Jonjot tengah (cutaway)
  const vMid = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.35, 16, 28), epMatCut);
  vMid.position.set(0, 0.2, 0);
  // Dua jonjot tetangga utuh menunjukkan barisan rapat lipatan mukosa usus
  const vLeft = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.15, 14, 24), epMatSolid);
  vLeft.position.set(-0.92, 0.1, -0.15);
  const vRight = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.15, 14, 24), epMatSolid);
  vRight.position.set(0.92, 0.1, -0.15);
  epitelMesh.add(vMid, vLeft, vRight);

  // 2. Pembuluh Lakteal buntu ujung membulat (Hijau-kuning di sumbu tengah vili)
  const lakMat = makeOrganicMaterial('gallbladder', { color: 0x84cc16 });
  const laktealMesh = new THREE.Group();
  const lakStem = new THREE.Mesh(makeTube([[0, -0.75, 0], [0, 0.15, 0], [0, 0.85, 0]], 0.082, 24, 12), lakMat);
  const lakBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), lakMat);
  lakBulb.position.set(0, 0.88, 0);
  laktealMesh.add(lakStem, lakBulb);

  // 3. Anyaman Kapiler Arteri-Vena melingkari lakteal + pembuluh basal
  const kapilerMesh = new THREE.Group();
  const artCap = new THREE.Mesh(makeTube([[-0.32, -0.78, 0.1], [-0.28, 0.15, 0.22], [-0.14, 0.75, 0.12], [0, 0.96, 0]], 0.048, 36, 10), makeOrganicMaterial('artery'));
  const venCap = new THREE.Mesh(makeTube([[0, 0.96, 0], [0.18, 0.68, -0.12], [0.3, 0.05, -0.16], [0.32, -0.78, -0.1]], 0.048, 36, 10), makeOrganicMaterial('vein'));
  const crossCap = new THREE.Mesh(makeTube([[-0.22, 0.38, 0.18], [0, 0.45, 0.24], [0.22, 0.35, -0.14]], 0.032, 20, 8), makeOrganicMaterial('artery'));
  kapilerMesh.add(artCap, venCap, crossCap);

  // 4. Lapisan Submukosa berlekuk + Kripta Lieberkuhn (bukan kotak kaku)
  const subPts = [
    new THREE.Vector2(0, -1.05),
    new THREE.Vector2(1.42, -1.05),
    new THREE.Vector2(1.45, -0.72),
    new THREE.Vector2(1.28, -0.62),
    new THREE.Vector2(0.55, -0.68),
    new THREE.Vector2(0, -0.65)
  ];
  const submukosa = new THREE.Mesh(new THREE.LatheGeometry(subPts, 32), makeOrganicMaterial('dermis'));

  // 5. Partikel Nutrien (Glukosa ke Kapiler, Asam Lemak ke Lakteal)
  const nutGrp = new THREE.Group();
  const gluParts = [], fatParts = [];
  const gMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 });
  const fMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.6 });
  for (let i = 0; i < 6; i++) {
    const gm = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), gMat);
    const fm = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), fMat);
    nutGrp.add(gm, fm);
    gluParts.push({ mesh: gm, phase: i / 6 });
    fatParts.push({ mesh: fm, phase: i / 6 });
  }

  vVili.registerPart({
    id: 'epitel-vili', mesh: epitelMesh, nameId: 'Epitel Selapis Silindris & Mikrovili', nameLatin: 'Epithelium & Microvilli',
    layer: 'Permukaan Penyerap', color: '#f4a293', explodeVec: [0, 0.85, 0], detachVec: [-1.8, 1.2, 0], pinAnchor: [0.65, 0.6, 0.2],
    structure: 'Sel epitel kolumnar dengan ribuan lipatan mikroskopik (mikrovili / brush border) yang memperluas permukaan serap hingga ~200 m².',
    func: 'Menyerap molekul hasil pencernaan serta mengeluarkan enzim disakaridase dan peptidase tahap akhir.',
    clinical: 'Membran apikal mikrovili rusak saat terjadi infeksi usus berat (enteritis).'
  });
  vVili.registerPart({
    id: 'pembuluh-lakteal', mesh: laktealMesh, nameId: 'Pembuluh Lakteal (Limfe)', nameLatin: 'Vas lymphaticum centrale',
    layer: 'Jalur Lemak', color: '#84cc16', explodeVec: [0, 0.55, 0.7], detachVec: [0, 1.45, 0.9], pinAnchor: [0, 0.6, 0],
    structure: 'Kapiler getah bening (limfe) buntu yang terletak tepat di sumbu tengah setiap jonjot vili.',
    func: 'Menyerap asam lemak rantai panjang dan gliserol yang telah dikemas ulang menjadi kilomikron untuk masuk ke sirkulasi limfe.',
    clinical: 'Berwarna putih seperti susu setelah makan makanan berlemak tinggi.'
  });
  vVili.registerPart({
    id: 'kapiler-vili', mesh: kapilerMesh, nameId: 'Anyaman Kapiler Darah Vili', nameLatin: 'Rete capillare villi',
    layer: 'Jalur Karbohidrat & Protein', color: '#ef4444', explodeVec: [0.75, 0.25, 0.4], detachVec: [1.8, 0.65, 0.5], pinAnchor: [-0.32, 0.2, 0.2],
    structure: 'Jalinan arteriol, kapiler berfenestra, dan venula yang menuju Vena Porta Hepatica ke hati.',
    func: 'Menyerap monosakarida (glukosa, fruktosa, galaktosa), asam amino, vitamin larut air (B & C), serta mineral langsung ke aliran darah.',
    clinical: 'Semua zat yang masuk kapiler vili terlebih dahulu melewati hati untuk detoksifikasi dan pengaturan kadar gula.'
  });
  vVili.registerPart({
    id: 'submukosa-vili', mesh: submukosa, nameId: 'Mukosa & Submukosa Usus', nameLatin: 'Tunica submucosa',
    layer: 'Lapisan Penopang', color: '#e58e88', explodeVec: [0, -0.75, 0], detachVec: [0, -1.55, 0], pinAnchor: [0.9, -0.82, 0.5],
    structure: 'Jaringan ikat kaya pembuluh darah, saraf pleksus Meissner, dan pembuluh limfe di bawah kripta usus.',
    func: 'Menopang struktur vili dan menyalurkan nutrien yang terserap ke pembuluh mesenterika lebih besar.',
    clinical: 'Mengandung jaringan limfoid (bercak Peyer) sebagai pertahanan imun di saluran cerna.'
  });
  vVili.registerPart({
    id: 'nutrien-serap', mesh: nutGrp, nameId: 'Aliran Nutrien (Glukosa & Kilomikron)', nameLatin: 'Absorptio nutrimentorum',
    layer: 'Proses Penyerapan', color: '#38bdf8', explodeVec: [-0.5, 0.4, 0.8], detachVec: [-1.5, -0.5, 1.2], pinAnchor: [0.2, 0.35, 0.3],
    structure: 'Partikel biru = glukosa & asam amino menuju kapiler darah; Partikel kuning = lemak/kilomikron menuju lakteal.',
    func: 'Memvisualisasikan pemisahan jalur transpor nutrien larut air (darah) vs larut lemak (limfe).',
    clinical: 'Gangguan empedu atau enzim lipase menghambat penyerapan lemak dan vitamin A, D, E, K.'
  });
  vVili.finalize();

  vVili.onFrame((t) => {
    for (let i = 0; i < gluParts.length; i++) {
      const p1 = (t * 0.35 + gluParts[i].phase) % 1;
      gluParts[i].mesh.position.set(-0.35 + p1 * 0.25, 0.7 - p1 * 1.35, 0.15);
      const p2 = (t * 0.28 + fatParts[i].phase) % 1;
      fatParts[i].mesh.position.set(0.32 * (1 - p2), 0.75 - p2 * 1.4, 0);
    }
  });

  /* =======================================================================
     3. HATI, EMPEDU & SALURAN EMPEDU 3D (Real BodyParts3D liver.glb)
     ======================================================================= */
  const vHati = createViewer({
    stage: 'stage-hati',
    toolbar: 'tb-hati',
    challenge: 'chal-hati',
    partList: 'parts-hati',
    inspector: 'insp-hati',
    badge: '🟤 Anatomi Hati & Empedu Nyata (BodyParts3D) · Lepas-Pasang',
    cam: { pos: [0.3, 0.35, 4.2], target: [0, 0, 0] }
  });

  const LIVER_META = {
    liver: {
      nameId: 'Parenkim Hati (Lobus Kanan & Kiri)', nameLatin: 'Hepar', layer: 'Kelenjar Utama', color: '#7c2d23', mat: 'liver',
      explode: [0, 0.45, -0.4], detach: [0, 1.45, -0.5],
      structure: 'Organ kelenjar terbesar berwarna merah kecokelatan (±1,5 kg) tersusun atas jutaan unit lobulus heksagonal hepatosit.',
      func: 'Memproduksi cairan empedu, menyimpan glikogen, mendetoksifikasi racun/obat, membentuk urea dari amonia, dan menyintesis protein plasma.',
      clinical: 'Infeksi virus hepatitis kronis atau alkohol dapat menyebabkan jaringan parut hati (sirosis).'
    },
    gallbladder: {
      nameId: 'Kantung Empedu', nameLatin: 'Vesica biliaris', layer: 'Penyimpan Empedu', color: '#16a34a', mat: 'gallbladder',
      explode: [0.3, -0.65, 0.85], detach: [1.5, -1.1, 1.1],
      structure: 'Kantung berotot berbentuk buah pir berwarna hijau di permukaan bawah lobus kanan hati.',
      func: 'Menyimpan dan memekatkan cairan empedu dari hati, lalu berkontraksi menyemprotkannya ke duodenum saat ada lemak (dirangsang hormon CCK).',
      clinical: 'Pengendapan kolesterol atau pigmen empedu membentuk batu empedu (kolelitiasis).'
    },
    biliary: {
      nameId: 'Saluran Empedu (Duktus Koledokus)', nameLatin: 'Ductus choledochus', layer: 'Saluran Sekresi', color: '#4ade80', mat: 'gallbladder',
      explode: [0.2, -0.8, 0.5], detach: [-1.45, -0.9, 0.9],
      structure: 'Percabangan saluran hepatik kanan–kiri yang menyatu dengan saluran sistikus menuju duodenum.',
      func: 'Mengalirkan garam empedu dan bilirubin dari hati/kantung empedu masuk ke usus dua belas jari.',
      clinical: 'Sumbatan saluran ini menyebabkan nyeri perut kanan atas dan warna urin menjadi gelap seperti teh.'
    },
    portal: {
      nameId: 'Vena Porta Hepatica', nameLatin: 'Vena portae hepatis', layer: 'Vaskularisasi Hati', color: '#3b82f6', mat: 'vein',
      explode: [-0.6, -0.4, -0.5], detach: [-1.75, 0.3, -0.4],
      structure: 'Pembuluh vena besar yang membawa darah kaya sari makanan langsung dari kapiler usus halus dan limpa menuju hati.',
      func: 'Menyalurkan glukosa, asam amino, dan senyawa asing yang diserap usus untuk diproses oleh hepatosit hati.',
      clinical: 'Tekanan tinggi pada vena porta (hipertensi portal) akibat sirosis dapat memicu pembengkakan perut (asites).'
    },
    'hepatic-veins': {
      nameId: 'Vena Hepatika', nameLatin: 'Venae hepaticae', layer: 'Vaskularisasi Hati', color: '#60a5fa', mat: 'vein',
      explode: [0, 0.85, -0.6], detach: [1.5, 1.25, -0.6],
      structure: 'Pembuluh balik yang keluar dari bagian atas hati menuju Vena Cava Inferior.',
      func: 'Mengembalikan darah yang telah disaring dan diseimbangkan kadar glukosanya kembali ke sirkulasi jantung.',
      clinical: 'Trombosis vena hepatika menyebabkan sindrom Budd-Chiari.'
    },
    artery: {
      nameId: 'Arteri Hepatika', nameLatin: 'Arteria hepatica propria', layer: 'Vaskularisasi Hati', color: '#ef4444', mat: 'artery',
      explode: [-0.7, -0.2, 0.6], detach: [-1.75, -0.8, 0.8],
      structure: 'Cabang arteri dari aorta yang memasok darah bersih beroksigen tinggi ke jaringan hati.',
      func: 'Menyuplai ±25% aliran darah hati yang sangat kaya oksigen untuk metabolisme aktif sel hepatosit.',
      clinical: 'Hati menerima suplai darah ganda unik: dari Arteri Hepatika (kaya O₂) dan Vena Porta (kaya nutrien).'
    }
  };

  vHati.loadGLB('../../assets/models/sistem-pencernaan/liver.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.6 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);

    const groups = {};
    Object.keys(LIVER_META).forEach((k) => { groups[k] = new THREE.Group(); });

    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      let key = 'biliary';
      if (n === 'liver') key = 'liver';
      else if (n === 'gallbladder') key = 'gallbladder';
      else if (n.includes('portal')) key = 'portal';
      else if (n.includes('hepatic-vein')) key = 'hepatic-veins';
      else if (n.includes('artery')) key = 'artery';

      m.material = makeOrganicMaterial(LIVER_META[key].mat);
      m.scale.setScalar(scale);
      m.position.copy(offset);
      groups[key].add(m);
    });

    Object.keys(groups).forEach((k) => {
      const g = groups[k];
      if (!g.children.length) return;
      const meta = LIVER_META[k];
      const b = new THREE.Box3().setFromObject(g);
      const c = b.getCenter(new THREE.Vector3());
      vHati.registerPart({
        id: k, mesh: g, nameId: meta.nameId, nameLatin: meta.nameLatin, layer: meta.layer, color: meta.color,
        explodeVec: meta.explode, detachVec: meta.detach, pinAnchor: [c.x, c.y, c.z],
        structure: meta.structure, func: meta.func, clinical: meta.clinical
      });
    });
    vHati.finalize();
  }, function () {
    const lv = new THREE.Mesh(makeOrganicBlob(1.1, 0.7, 0.65, 24, 2), makeOrganicMaterial('liver'));
    const gb = new THREE.Mesh(makeOrganicBlob(0.22, 0.35, 0.2, 18, 4), makeOrganicMaterial('gallbladder'));
    gb.position.set(0.2, -0.55, 0.35);
    vHati.registerPart({ id: 'liver', mesh: lv, ...LIVER_META.liver });
    vHati.registerPart({ id: 'gallbladder', mesh: gb, ...LIVER_META.gallbladder });
    vHati.finalize();
  });

  /* =======================================================================
     4. LAB VIRTUAL UJI ZAT MAKANAN 3D & AKTIVITAS ENZIM
     ======================================================================= */
  const vUji = createViewer({
    stage: 'stage-uji',
    dissectable: false,
    badge: '🧪 Lab Uji Zat Makanan 3D (Lugol · Benedict · Biuret · Kertas Buram)',
    cam: { pos: [0, 0.9, 4.5], target: [0, 0, 0] }
  });

  // 4 tabung reaksi kaca borosilikat berbibir + rak 2 tingkat + pembakar spiritus Benedict
  const tubeLiquids = [];
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.30, roughness: 0.06, clearcoat: 0.95, depthWrite: false, side: THREE.DoubleSide });
  const tubePts = [
    new THREE.Vector2(0.01, -0.82),
    new THREE.Vector2(0.14, -0.78),
    new THREE.Vector2(0.21, -0.64),
    new THREE.Vector2(0.21, 0.82),
    new THREE.Vector2(0.25, 0.88),
    new THREE.Vector2(0.23, 0.88),
    new THREE.Vector2(0.195, 0.82),
    new THREE.Vector2(0.195, -0.64),
    new THREE.Vector2(0.12, -0.76),
    new THREE.Vector2(0.01, -0.78)
  ];
  const tubeGeo = new THREE.LatheGeometry(tubePts, 28);
  const liqPts = [
    new THREE.Vector2(0, -0.75),
    new THREE.Vector2(0.13, -0.72),
    new THREE.Vector2(0.19, -0.60),
    new THREE.Vector2(0.19, 0.16),
    new THREE.Vector2(0.17, 0.14),
    new THREE.Vector2(0, 0.14)
  ];
  const liqGeo = new THREE.LatheGeometry(liqPts, 24);

  const rackMat = makeOrganicMaterial('bone', { color: 0x475569 });
  const rackTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 0.72), rackMat); rackTop.position.y = 0.25;
  const rackBot = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.1, 0.78), rackMat); rackBot.position.y = -0.88;
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.15, 12), rackMat); postL.position.set(-1.78, -0.32, 0);
  const postR = postL.clone(); postR.position.set(1.78, -0.32, 0);
  vUji.modelRoot.add(rackTop, rackBot, postL, postR);

  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.92;
    const glass = new THREE.Mesh(tubeGeo, glassMat);
    glass.position.set(x, 0.05, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.025, 8, 20), rackMat);
    ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.26, 0);
    const liqMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.18, clearcoat: 0.65, transparent: true, opacity: 0.9 });
    const liq = new THREE.Mesh(liqGeo, liqMat);
    liq.position.set(x, 0.05, 0);
    vUji.modelRoot.add(glass, ring, liq);
    tubeLiquids.push({ mesh: liq, mat: liqMat });
  }
  // Api pembakar spiritus di bawah tabung ke-2 (Benedict perlu pemanasan!)
  const flameMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.26, 14),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 })
  );
  flameMesh.position.set(-0.46, -0.78, 0);
  vUji.modelRoot.add(flameMesh);

  const SAMPLES = {
    nasi:    { name: 'Ekstrak Nasi', amilum: true,  glukosa: false, protein: false, lemak: false },
    telur:   { name: 'Putih Telur',  amilum: false, glukosa: false, protein: true,  lemak: false },
    minyak:  { name: 'Minyak Goreng',amilum: false, glukosa: false, protein: false, lemak: true  },
    glukosa: { name: 'Larutan Glukosa', amilum: false, glukosa: true, protein: false, lemak: false },
    susu:    { name: 'Susu Segar',   amilum: false, glukosa: true,  protein: true,  lemak: true  }
  };

  let curFood = 'nasi';
  let tested = false;
  let phVal = 7;

  function renderUji() {
    const s = SAMPLES[curFood];
    const cols = tested ? [
      s.amilum ? 0x1e1b4b : 0xb45309,   // Tabung 1: Lugol (biru kehitaman vs cokelat)
      s.glukosa ? 0xea580c : 0x0284c7,  // Tabung 2: Benedict + panaskan (merah bata vs biru)
      s.protein ? 0x7e22ce : 0x38bdf8,  // Tabung 3: Biuret (ungu vs biru muda)
      s.lemak ? 0xfacc15 : 0xe2e8f0     // Tabung 4: Emulsi/Lemak (kuning keruh vs jernih)
    ] : [0xf1f5f9, 0xf1f5f9, 0xf1f5f9, 0xf1f5f9];

    tubeLiquids.forEach((t, i) => t.mat.color.setHex(cols[i]));

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('ru-lugol', tested ? (s.amilum ? 'Biru Kehitaman (+ Amilum)' : 'Cokelat (−)') : 'Belum ditetesi');
    set('ru-ben',   tested ? (s.glukosa ? 'Merah Bata (+ Glukosa)' : 'Biru (−)') : 'Belum diuji');
    set('ru-biu',   tested ? (s.protein ? 'Ungu (+ Protein)' : 'Biru (−)') : 'Belum ditetesi');
    set('ru-lem',   tested ? (s.lemak ? 'Transparan di Kertas (+ Lemak)' : 'Tidak berbekas (−)') : 'Belum diuji');

    // Enzim paling aktif pada pH terpilih
    const pep = Math.exp(-Math.pow((phVal - 2) / 1.4, 2));
    const ami = Math.exp(-Math.pow((phVal - 7) / 1.5, 2));
    const lip = Math.exp(-Math.pow((phVal - 8.2) / 1.5, 2));
    const best = pep >= ami && pep >= lip ? `Pepsin Lambung (${Math.round(pep * 100)}%)`
               : ami >= lip ? `Amilase Mulut/Pankreas (${Math.round(ami * 100)}%)`
               : `Lipase/Tripsin Usus (${Math.round(lip * 100)}%)`;
    set('ru-enz', best);
  }

  const fSel = document.getElementById('u-food');
  const fBtn = document.getElementById('btn-uji-drop');
  const phSl = document.getElementById('u-ph');
  const phOut = document.getElementById('o-uph');

  if (fSel) fSel.addEventListener('change', () => { curFood = fSel.value; tested = false; renderUji(); });
  if (fBtn) fBtn.addEventListener('click', () => { tested = true; renderUji(); });
  if (phSl) phSl.addEventListener('input', () => { phVal = Number(phSl.value); if (phOut) phOut.textContent = 'pH ' + phVal; renderUji(); });
  renderUji();
});
