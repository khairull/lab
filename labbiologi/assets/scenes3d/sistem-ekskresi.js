/* =========================================================================
   LAB BIOLOGI 3D — SISTEM EKSKRESI MANUSIA (Kelas XI · Fase F)
   1. Anatomi Ginjal 3D (BodyParts3D kidneys.glb + Potongan Koronal Korteks/Medula/Pelvis)
   2. Nefron 3D & Pembentukan Urin (Filtrasi, Reabsorpsi, Augmentasi + Slider ADH)
   3. Anatomi Kulit 3D (Real BodyParts3D skin.glb 13 mesh -> 7 bagian + Termoregulasi)
   4. Ekskresi Hati & Paru-paru (Siklus Ornitin Urea & Bilirubin)
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  /* =======================================================================
     1. ANATOMI GINJAL 3D (POTONGAN KORONAL + BODYPARTS3D KIDNEYS)
     ======================================================================= */
  const vGinjal = createViewer({
    stage: 'stage-ginjal',
    toolbar: 'tb-ginjal',
    challenge: 'chal-ginjal',
    partList: 'parts-ginjal',
    inspector: 'insp-ginjal',
    badge: '🫘 Anatomi Ginjal 3D (BodyParts3D + Potongan Koronal Lepas-Pasang)',
    cam: { pos: [0.25, 0.2, 4.45], target: [0, -0.05, 0] }
  });

  function addCoronalCutawayParts(targetBox) {
    // Kontur bentuk kacang ginjal asli (ExtrudeGeometry dengan lekukan hilum di sisi kiri/medial)
    const kShape = new THREE.Shape();
    kShape.moveTo(0.05, 0.78);
    kShape.bezierCurveTo(0.65, 0.85, 0.78, 0.35, 0.76, 0.0);
    kShape.bezierCurveTo(0.78, -0.35, 0.65, -0.85, 0.05, -0.78);
    kShape.bezierCurveTo(-0.22, -0.74, -0.26, -0.40, -0.10, -0.20);
    kShape.bezierCurveTo(-0.02, -0.08, -0.02, 0.08, -0.10, 0.20);
    kShape.bezierCurveTo(-0.26, 0.40, -0.22, 0.74, 0.05, 0.78);

    // Hitung skala & posisi potongan koronal agar 100% proporsional dan sejajar dengan ginjal kiri asli GLB
    let cScale = 0.60, cx = 0.66, cy = 0.14, cz = 0.0;
    if (targetBox && !targetBox.isEmpty()) {
      const sz = targetBox.getSize(new THREE.Vector3());
      const ctr = targetBox.getCenter(new THREE.Vector3());
      cScale = Math.max(0.45, Math.min(0.85, sz.y / 1.72));
      cx = ctr.x; cy = ctr.y; cz = ctr.z;
    }

    const korteks = new THREE.Group();
    const korMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(kShape, { depth: 0.28, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 4 }),
      makeOrganicMaterial('kidney')
    );
    korMesh.scale.setScalar(cScale);
    korMesh.position.set(cx - 0.32 * cScale, cy, cz - 0.14 * cScale);
    korteks.add(korMesh);

    // Medula (7 Piramida Malpighi berujung tumpul melengkung di dalam korteks)
    const medulaGrp = new THREE.Group();
    const pirMat = makeOrganicMaterial('myocardium', { color: 0xb91c1c });
    for (let i = -3; i <= 3; i++) {
      const ang = i * 0.34;
      const pyr = new THREE.Mesh(new THREE.CylinderGeometry(0.032 * cScale, 0.115 * cScale, 0.28 * cScale, 14), pirMat);
      pyr.position.set(cx + (-0.08 + Math.cos(ang) * 0.30) * cScale, cy + Math.sin(ang) * 0.44 * cScale, cz + 0.18 * cScale);
      pyr.rotation.z = ang + Math.PI / 2;
      medulaGrp.add(pyr);
    }

    // Pelvis Renalis berbentuk corong bercabang menuju kaliks minor & mayor
    const pelvis = new THREE.Group();
    const calMat = makeOrganicMaterial('valve', { color: 0xfef3c7 });
    const trunk = new THREE.Mesh(makeTube([[cx - 0.34 * cScale, cy - 0.05 * cScale, cz + 0.16 * cScale], [cx - 0.10 * cScale, cy, cz + 0.16 * cScale]], 0.095 * cScale, 12, 12), calMat);
    pelvis.add(trunk);
    [-0.45, 0, 0.45].forEach((ang) => {
      const cal = new THREE.Mesh(makeTube([[cx - 0.12 * cScale, cy, cz + 0.16 * cScale], [cx + (-0.02 + Math.cos(ang) * 0.12) * cScale, cy + Math.sin(ang) * 0.30 * cScale, cz + 0.16 * cScale]], 0.055 * cScale, 10, 10), calMat);
      pelvis.add(cal);
    });

    vGinjal.registerPart({
      id: 'korteks', mesh: korteks, nameId: 'Korteks Renalis (Kulit Ginjal)', nameLatin: 'Cortex renalis',
      layer: 'Struktur Dalam (Potongan Koronal)', color: '#a3483b', explodeVec: [0.85, 0.45, -0.5], detachVec: [1.95, 0.95, -0.4],
      pinAnchor: [cx + 0.32 * cScale, cy + 0.52 * cScale, cz + 0.15 * cScale],
      structure: 'Lapisan luar ginjal berwarna merah kecokelatan yang berisi jutaan Badan Malpighi (Glomerulus & Kapsula Bowman) serta tubulus proksimal–distal.',
      func: 'Tempat berlangsungnya proses Filtrasi plasma darah dan sebagian besar Reabsorpsi serta Augmentasi.',
      clinical: 'Kerusakan glomerulus di korteks menyebabkan bocornya protein ke dalam urin (albuminuria).'
    });
    vGinjal.registerPart({
      id: 'medula', mesh: medulaGrp, nameId: 'Medula (Piramida Malpighi)', nameLatin: 'Medulla renalis',
      layer: 'Struktur Dalam (Potongan Koronal)', color: '#dc2626', explodeVec: [0.7, 0.1, 0.65], detachVec: [1.85, -0.1, 0.8],
      pinAnchor: [cx + 0.25 * cScale, cy - 0.05 * cScale, cz + 0.22 * cScale],
      structure: 'Lapisan tengah berbentuk 8–12 piramida bergaris-garis karena berisi susunan sejajar Lengkung Henle dan Tubulus Kolektivus.',
      func: 'Menciptakan gradien konsentrasi garam tinggi untuk memekatkan urin melalui penyerapan kembali air oleh Lengkung Henle.',
      clinical: 'Nekrosis papila medula dapat terjadi akibat penggunaan obat antinyeri (NSAID) jangka panjang.'
    });
    vGinjal.registerPart({
      id: 'pelvis', mesh: pelvis, nameId: 'Pelvis Renalis & Kaliks', nameLatin: 'Pelvis renalis',
      layer: 'Pengumpul Urin', color: '#fef3c7', explodeVec: [0.3, -0.3, 0.85], detachVec: [1.55, -0.95, 0.9],
      pinAnchor: [cx - 0.16 * cScale, cy - 0.28 * cScale, cz + 0.22 * cScale],
      structure: 'Rongga berbentuk corong di bagian hilum ginjal yang menerima tetesan urin dari kaliks mayor dan minor.',
      func: 'Menampung urin sesungguhnya dari seluruh tubulus kolektivus sebelum dialirkan ke ureter.',
      clinical: 'Kristal kalsium oksalat atau asam urat sering mengendap di pelvis renalis membentuk batu ginjal (nefrolitiasis).'
    });
  }

  vGinjal.loadGLB('../../assets/models/sistem-ekskresi/kidneys.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.65 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);

    const groups = {
      'ginjal-kanan': new THREE.Group(),
      'arteri-renalis': new THREE.Group(),
      'ureter': new THREE.Group()
    };

    const leftKBox = new THREE.Box3();
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      // Sembunyikan left-kidney utuh agar potongan koronal kiri sejajar menggantikannya
      if (n === 'left-kidney') {
        m.scale.setScalar(scale);
        m.position.copy(offset);
        m.updateMatrixWorld(true);
        leftKBox.expandByObject(m);
        return;
      }
      let key = 'ginjal-kanan';
      if (n.includes('artery')) key = 'arteri-renalis';
      else if (n.includes('ureter')) key = 'ureter';

      m.material = makeOrganicMaterial(key === 'arteri-renalis' ? 'artery' : (key === 'ureter' ? 'valve' : 'kidney'));
      m.scale.setScalar(scale);
      m.position.copy(offset);
      groups[key].add(m);
    });

    const META = {
      'ginjal-kanan': {
        nameId: 'Ginjal Kanan Utuh (Kapsula)', nameLatin: 'Ren dexter', layer: 'Organ Utuh', color: '#8f2d28',
        explode: [-0.85, 0.35, 0], detach: [-1.85, 0.65, 0.3],
        structure: 'Ginjal berbentuk kacang merah berukuran ±11 cm dibungkus kapsula fibrosa, terletak sedikit lebih rendah dari ginjal kiri karena terdesak hati.',
        func: 'Menyaring ±180 liter filtrat darah per hari untuk menjaga keseimbangan air, elektrolit, pH darah, dan membuang urea.',
        clinical: 'Satu ginjal sehat sudah mampu menjalankan fungsi penyaringan tubuh secara memadai.'
      },
      'arteri-renalis': {
        nameId: 'Arteri Renalis (Kanan & Kiri)', nameLatin: 'Arteria renalis', layer: 'Pembuluh Ginjal', color: '#ef4444',
        explode: [0, 0.75, 0.3], detach: [0, 1.45, 0.4],
        structure: 'Cabang besar langsung dari aorta abdominalis yang membawa ±20% curah jantung masuk ke hilum kedua ginjal.',
        func: 'Mengalirkan darah kotor yang masih kaya urea, kreatinin, dan kelebihan garam untuk disaring di nefron.',
        clinical: 'Penyempitan arteri renalis memicu ginjal melepaskan renin yang menyebabkan hipertensi renovaskular.'
      },
      'ureter': {
        nameId: 'Saluran Ureter (Kanan & Kiri)', nameLatin: 'Ureter', layer: 'Saluran Pembuangan', color: '#fde68a',
        explode: [0, -0.85, 0], detach: [0, -1.65, 0.3],
        structure: 'Sepasang saluran otot polos sepanjang ±25–30 cm yang menghubungkan pelvis renalis menuju kandung kemih (vesika urinaria).',
        func: 'Mendorong urin turun ke kandung kemih secara bertahap lewat gelombang gerak peristaltik (bukan sekadar gravitasi).',
        clinical: 'Batu ginjal yang turun dan tersangkut di ureter menimbulkan nyeri kolik hebat.'
      }
    };

    Object.keys(groups).forEach((k) => {
      const g = groups[k];
      if (!g.children.length) return;
      const b = new THREE.Box3().setFromObject(g);
      const c = b.getCenter(new THREE.Vector3());
      const mt = META[k];
      vGinjal.registerPart({
        id: k, mesh: g, nameId: mt.nameId, nameLatin: mt.nameLatin, layer: mt.layer, color: mt.color,
        explodeVec: mt.explode, detachVec: mt.detach, pinAnchor: [c.x, c.y, c.z],
        structure: mt.structure, func: mt.func, clinical: mt.clinical
      });
    });

    addCoronalCutawayParts(leftKBox);
    vGinjal.finalize();
  }, function () {
    const rk = new THREE.Mesh(makeOrganicBlob(0.45, 0.72, 0.35, 22, 1), makeOrganicMaterial('kidney'));
    rk.position.set(-0.85, 0.15, 0);
    vGinjal.registerPart({ id: 'ginjal-kanan', mesh: rk, nameId: 'Ginjal Kanan Utuh', nameLatin: 'Ren dexter', layer: 'Organ Utuh', color: '#8f2d28', explodeVec: [-0.8, 0.3, 0], detachVec: [-1.7, 0.5, 0], structure: 'Ginjal kanan dibungkus kapsula fibrosa.', func: 'Menyaring darah membuang urea.', clinical: '-' });
    addCoronalCutawayParts(null);
    vGinjal.finalize();
  });

  /* =======================================================================
     2. NEFRON 3D & PEMBENTUKAN URIN (+ HORMON ADH)
     ======================================================================= */
  const vNefron = createViewer({
    stage: 'stage-nefron',
    toolbar: 'tb-nefron',
    challenge: 'chal-nefron',
    partList: 'parts-nefron',
    inspector: 'insp-nefron',
    badge: '🧬 Unit Fungsional Nefron 3D · Filtrasi → Reabsorpsi → Augmentasi',
    cam: { pos: [0.1, 0.35, 5.25], target: [-0.1, 0, 0] }
  });

  // 1. Glomerulus (gulungan kapiler berbelit nyata) + Arteriol Aferen (lebar) & Eferen (sempit) + Kapsula Bowman
  const malpGrp = new THREE.Group();
  const glomPts = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 6;
    const r = 0.07 + 0.08 * Math.sin(a * 0.5);
    glomPts.push([-1.35 + Math.cos(a) * r, 0.65 + Math.sin(a * 0.7) * 0.14, Math.sin(a) * r]);
  }
  const artMat = makeOrganicMaterial('artery');
  const glom = new THREE.Mesh(makeTube(glomPts, 0.032, 56, 8), artMat);
  const afferent = new THREE.Mesh(makeTube([[-1.85, 0.92, 0], [-1.45, 0.75, 0]], 0.055, 10, 10), artMat);
  const efferent = new THREE.Mesh(makeTube([[-1.42, 0.55, 0], [-1.82, 0.35, 0.1]], 0.035, 10, 10), artMat);
  const bowman = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 26, 18, 0, Math.PI * 1.45, 0, Math.PI),
    makeOrganicMaterial('membrane', { color: 0xfde68a, transparent: true, opacity: 0.45, depthWrite: false })
  );
  bowman.position.set(-1.35, 0.65, 0);
  malpGrp.add(glom, afferent, efferent, bowman);

  // 2. Tubulus Kontortus Proksimal (TKP)
  const tkpMesh = new THREE.Mesh(
    makeTube([[-1.02, 0.65, 0], [-0.72, 0.92, 0.15], [-0.42, 0.55, -0.15], [-0.25, 0.82, 0.1], [-0.15, 0.35, 0]], 0.085, 36, 12),
    makeOrganicMaterial('golgi')
  );

  // 3. Lengkung Henle (turun & naik)
  const henleMesh = new THREE.Mesh(
    makeTube([[-0.15, 0.35, 0], [-0.15, -0.95, 0], [0.05, -1.25, 0], [0.25, -0.95, 0], [0.25, 0.35, 0]], 0.068, 36, 12),
    makeOrganicMaterial('er')
  );

  // 4. Tubulus Kontortus Distal (TKD)
  const tkdMesh = new THREE.Mesh(
    makeTube([[0.25, 0.35, 0], [0.45, 0.82, -0.15], [0.75, 0.55, 0.15], [1.02, 0.85, 0]], 0.08, 30, 12),
    makeOrganicMaterial('mitochondria')
  );

  // 5. Tubulus Kolektivus (Duktus Pengumpul)
  const kolMesh = new THREE.Mesh(
    makeTube([[1.02, 0.85, 0], [1.15, 0.25, 0], [1.15, -1.15, 0]], 0.105, 24, 14),
    makeOrganicMaterial('valve', { color: 0xfef08a })
  );

  // 6. Aliran Filtrat / Urin di sepanjang nefron
  const urineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.35, 0.65, 0),
    new THREE.Vector3(-0.72, 0.92, 0.15),
    new THREE.Vector3(-0.15, 0.35, 0),
    new THREE.Vector3(0.05, -1.25, 0),
    new THREE.Vector3(0.25, 0.35, 0),
    new THREE.Vector3(0.75, 0.55, 0.15),
    new THREE.Vector3(1.15, -1.15, 0)
  ]);
  const filGrp = new THREE.Group();
  const filBalls = [];
  const fBallMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.65 });
  for (let i = 0; i < 10; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), fBallMat);
    filGrp.add(b);
    filBalls.push({ mesh: b, ph: i / 10 });
  }

  vNefron.registerPart({
    id: 'malpighi', mesh: malpGrp, nameId: 'Glomerulus & Kapsula Bowman', nameLatin: 'Corpusculum renale',
    layer: 'Tahap 1: Filtrasi', color: '#ef4444', explodeVec: [-0.85, 0.4, 0], detachVec: [-1.85, 0.9, 0.4], pinAnchor: [-1.35, 0.85, 0],
    structure: 'Anyaman kapiler bertekanan tinggi (Glomerulus) yang dibungkus cawan berdinding ganda (Kapsula Bowman).',
    func: 'Menyaring plasma darah (Filtrasi) menghasilkan Urin Primer yang masih mengandung air, glukosa, asam amino, ion, dan urea (tanpa sel darah & protein besar).',
    clinical: 'Adanya darah (hematuria) atau protein (albuminuria) dalam urin menandakan bocornya membran filtrasi glomerulus.'
  });
  vNefron.registerPart({
    id: 'tkp', mesh: tkpMesh, nameId: 'Tubulus Kontortus Proksimal', nameLatin: 'Tubulus contortus proximalis',
    layer: 'Tahap 2: Reabsorpsi Utama', color: '#d97706', explodeVec: [-0.35, 0.8, 0], detachVec: [-0.95, 1.45, 0.3], pinAnchor: [-0.65, 0.88, 0.1],
    structure: 'Saluran berlekuk pertama setelah Kapsula Bowman yang sel-selnya kaya mikrovili dan mitokondria.',
    func: 'Menyerap kembali (Reabsorpsi) 100% glukosa & asam amino serta ~65% air dan Na⁺ kembali ke kapiler darah → menghasilkan Urin Sekunder.',
    clinical: 'Jika kadar glukosa darah terlalu tinggi (Diabetes Melitus), TKP kewalahan menyerap sehingga glukosa lolos ke urin (glukosuria).'
  });
  vNefron.registerPart({
    id: 'henle', mesh: henleMesh, nameId: 'Lengkung Henle', nameLatin: 'Ansa nephroni',
    layer: 'Pemekatan Medula', color: '#0284c7', explodeVec: [0, -0.85, 0], detachVec: [0, -1.65, 0.4], pinAnchor: [0.05, -0.95, 0],
    structure: 'Saluran berbentuk huruf U panjang yang menukik ke medula ginjal (bagian turun permeabel air, bagian naik memompa NaCl).',
    func: 'Mengatur osmolalitas medula agar tubuh dapat menghemat air saat kondisi kurang minum.',
    clinical: 'Hewan gurun memiliki Lengkung Henle sangat panjang agar urinnya sangat pekat.'
  });
  vNefron.registerPart({
    id: 'tkd', mesh: tkdMesh, nameId: 'Tubulus Kontortus Distal', nameLatin: 'Tubulus contortus distalis',
    layer: 'Tahap 3: Augmentasi', color: '#ea580c', explodeVec: [0.45, 0.8, 0], detachVec: [1.1, 1.45, 0.3], pinAnchor: [0.72, 0.72, 0.1],
    structure: 'Saluran berlekuk kedua yang menjadi target hormon Aldosteron dan ADH.',
    func: 'Melakukan Augmentasi (sekresi zat sisa obat, ion H⁺, K⁺, dan amonia dari darah ke tubulus) membentuk Urin Sesungguhnya.',
    clinical: 'Memegang peran kunci menjaga keseimbangan pH darah tubuh.'
  });
  vNefron.registerPart({
    id: 'kolektivus', mesh: kolMesh, nameId: 'Tubulus Kolektivus', nameLatin: 'Tubulus renalis colligens',
    layer: 'Pengumpul Akhir (Target ADH)', color: '#fef08a', explodeVec: [0.95, 0, 0], detachVec: [1.95, -0.2, 0.3], pinAnchor: [1.15, -0.35, 0],
    structure: 'Saluran lurus panjang pengumpul urin dari beberapa nefron menuju pelvis renalis.',
    func: 'Melakukan penyerapan akhir air yang dikendalikan hormon ADH (Antidiuretic Hormone) sebelum urin dialirkan ke ureter.',
    clinical: 'Kekurangan hormon ADH menyebabkan Diabetes Insipidus (buang air kecil encer hingga puluhan liter/hari).'
  });
  vNefron.registerPart({
    id: 'aliran-filtrat', mesh: filGrp, nameId: 'Aliran Filtrat & Urin', nameLatin: 'Fluxus filtrati',
    layer: 'Dinamika Urin', color: '#facc15', explodeVec: [0, 0.2, 0.8], detachVec: [-1.5, -1.2, 0.9], pinAnchor: [-0.15, 0.1, 0.1],
    structure: 'Menunjukkan perjalanan filtrat: Urin Primer (Malpighi) → Urin Sekunder (TKP) → Urin Sesungguhnya (TKD & Kolektivus).',
    func: 'Menggambarkan perubahan volume dan kepekatan filtrat dari awal hingga akhir nefron.',
    clinical: 'Dari 180 L filtrat primer/hari, ~99% air direabsorpsi sehingga hanya ~1,5 L urin yang dibuang.'
  });
  vNefron.finalize();

  let adhPct = 50;
  const adhSl = document.getElementById('n-adh');
  const adhOut = document.getElementById('o-adh');
  function updateAdhUI() {
    const f = adhPct / 100;
    const vol = (3.2 - f * 2.4).toFixed(1);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rn-vol', vol + ' L/hari');
    set('rn-sifat', f > 0.7 ? 'Pekat (Kuning Tua · Hemat Air)' : (f < 0.3 ? 'Encer & Banyak (Dehidrasi Risiko)' : 'Normal (Kuning Jernih)'));
  }
  if (adhSl) adhSl.addEventListener('input', () => { adhPct = Number(adhSl.value); if (adhOut) adhOut.textContent = adhPct + '%'; updateAdhUI(); });
  updateAdhUI();

  vNefron.onFrame((t) => {
    for (let i = 0; i < filBalls.length; i++) {
      const p = (t * 0.18 + filBalls[i].ph) % 1;
      filBalls[i].mesh.position.copy(urineCurve.getPointAt(p));
    }
  });

  /* =======================================================================
     3. ANATOMI KULIT 3D (Real BodyParts3D skin.glb 13 Mesh -> 7 Bagian)
     ======================================================================= */
  const vKulit = createViewer({
    stage: 'stage-kulit',
    toolbar: 'tb-kulit',
    challenge: 'chal-kulit',
    partList: 'parts-kulit',
    inspector: 'insp-kulit',
    badge: '🧴 Penampang Kulit Manusia Nyata (BodyParts3D) · Lepas-Pasang',
    cam: { pos: [2.2, 1.35, 3.8], target: [0, 0, 0] }
  });

  const SKIN_GROUPS = [
    {
      id: 'epidermis', nameId: 'Epidermis (Kulit Ari)', nameLatin: 'Epidermis', layer: 'Lapisan Terluar', color: '#eab897', mat: 'skin',
      explode: [0, 1.0, 0], detach: [0, 1.8, 0.3], match: (n) => n === 'epidermis',
      structure: 'Epitel pipih berlapis tanpa pembuluh darah terdiri dari stratum korneum (sel tanduk mati) hingga stratum germinativum bermelanin.',
      func: 'Benteng fisik kedap air pencegah masuknya bakteri, penguapan berlebih, dan pelindung dari sinar UV.',
      clinical: 'Sel melanosit pada lapisan dasar epidermis menentukan warna kulit.'
    },
    {
      id: 'dermis', nameId: 'Dermis (Kulit Jangat)', nameLatin: 'Dermis (Corium)', layer: 'Lapisan Tengah', color: '#e58e88', mat: 'dermis',
      explode: [0, 0.25, -0.6], detach: [-1.85, 0.6, -0.3], match: (n) => n.includes('dermis'),
      structure: 'Lapisan tebal kaya kolagen dan elastin tempat tertanamnya kelenjar keringat, folikel rambut, saraf, dan pembuluh darah.',
      func: 'Memberi kelenturan dan kekuatan kulit serta menampung seluruh struktur termoregulasi dan peraba.',
      clinical: 'Penuaan merusak serat kolagen dermis sehingga kulit berkerut.'
    },
    {
      id: 'hipodermis', nameId: 'Hipodermis (Subkutis Lemak)', nameLatin: 'Tela subcutanea', layer: 'Lapisan Bawah', color: '#fde047', mat: 'plaque',
      explode: [0, -0.95, 0], detach: [0, -1.75, 0.2], match: (n) => n === 'hypodermis',
      structure: 'Jaringan ikat longgar yang padat sel lemak (adiposa) di bawah dermis.',
      func: 'Penyekat panas tubuh (insulator), bantalan mekanis organ dalam, dan cadangan energi.',
      clinical: 'Suntikan subkutan (seperti insulin) dimasukkan ke lapisan ini.'
    },
    {
      id: 'kelenjar-keringat', nameId: 'Kelenjar Keringat', nameLatin: 'Glandula sudorifera', layer: 'Alat Ekskresi Kulit', color: '#38bdf8', mat: 'er',
      explode: [0.85, 0.2, 0.5], detach: [1.85, 0.85, 0.6], match: (n) => n.includes('sweat'),
      structure: 'Saluran bergelung di dermis yang bermuara ke pori-pori permukaan epidermis.',
      func: 'Mengekskresikan air, garam NaCl, dan sedikit urea sebagai keringat untuk menurunkan suhu tubuh lewat penguapan.',
      clinical: 'Pada suhu panas, pengeluaran keringat meningkat drastis untuk mencegah hipertermia.'
    },
    {
      id: 'folikel-rambut', nameId: 'Folikel Rambut, Kelenjar Minyak & Otot', nameLatin: 'Folliculus pili & Glandula sebacea', layer: 'Adneksa Kulit', color: '#78350f', mat: 'liver',
      explode: [-0.85, 0.45, 0.5], detach: [-1.85, 1.15, 0.5], match: (n) => /(hair|sebaceous|arrector)/.test(n),
      structure: 'Akar rambut, kelenjar sebasea penghasil minyak (sebum), dan otot polos arrektor pili.',
      func: 'Sebum melembapkan rambut/kulit; otot arrektor pili berkontraksi menegakkan rambut (merinding) saat kedinginan.',
      clinical: 'Penyumbatan pori kelenjar sebasea oleh sebum dan bakteri menyebabkan jerawat.'
    },
    {
      id: 'pembuluh-kulit', nameId: 'Kapiler Darah Kulit', nameLatin: 'Vasa sanguinea cutis', layer: 'Termoregulasi', color: '#dc2626', mat: 'artery',
      explode: [0.8, -0.45, -0.4], detach: [1.85, -0.75, -0.4], match: (n) => /(arteries|veins)/.test(n),
      structure: 'Jalinan arteriol dan venula di dermis.',
      func: 'Melebar (vasodilatasi) saat panas untuk membuang kalor, dan menyempit (vasokonstriksi) saat dingin untuk menghemat panas tubuh.',
      clinical: 'Kulit tampak kemerahan saat berolahraga akibat vasodilatasi kapiler dermis.'
    },
    {
      id: 'reseptor-saraf', nameId: 'Reseptor Saraf & Korpuskel Paccini', nameLatin: 'Nervi & Corpusculum lamellosum', layer: 'Indra Peraba', color: '#facc15', mat: 'nerve',
      explode: [-0.6, -0.5, 0.8], detach: [-1.5, -1.0, 0.9], match: (n) => /(nerve|corpuscle)/.test(n),
      structure: 'Ujung saraf bebas (nyeri/suhu) dan korpuskel berlapis (tekanan & sentuhan).',
      func: 'Mendeteksi rangsang mekanis (sentuhan, tekanan, getaran) dan suhu untuk dikirim ke otak.',
      clinical: 'Kerusakan saraf tepi pada penderita diabetes dapat menghilangkan kepekaan peraba di kulit.'
    }
  ];

  vKulit.loadGLB('../../assets/models/sistem-ekskresi/skin.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.65 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);

    const groups = {};
    SKIN_GROUPS.forEach((sg) => { groups[sg.id] = new THREE.Group(); });

    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      const n = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
      const target = SKIN_GROUPS.find((sg) => sg.match(n)) || SKIN_GROUPS[1];
      const transp = target.id === 'dermis' ? { transparent: true, opacity: 0.42, depthWrite: false } : {};
      m.material = makeOrganicMaterial(target.mat, transp);
      m.scale.setScalar(scale);
      m.position.copy(offset);
      groups[target.id].add(m);
    });

    SKIN_GROUPS.forEach((sg) => {
      const g = groups[sg.id];
      if (!g.children.length) return;
      const b = new THREE.Box3().setFromObject(g);
      const c = b.getCenter(new THREE.Vector3());
      vKulit.registerPart({
        id: sg.id, mesh: g, nameId: sg.nameId, nameLatin: sg.nameLatin, layer: sg.layer, color: sg.color,
        explodeVec: sg.explode, detachVec: sg.detach, pinAnchor: [c.x, c.y, c.z],
        structure: sg.structure, func: sg.func, clinical: sg.clinical
      });
    });
    vKulit.finalize();
  }, function () {
    const ep = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.25, 1.8), makeOrganicMaterial('skin')); ep.position.y = 0.65;
    const dm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.75, 1.8), makeOrganicMaterial('dermis', { transparent: true, opacity: 0.45 })); dm.position.y = 0.15;
    const hp = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 1.8), makeOrganicMaterial('plaque')); hp.position.y = -0.45;
    vKulit.registerPart({ id: 'epidermis', mesh: ep, ...SKIN_GROUPS[0] });
    vKulit.registerPart({ id: 'dermis', mesh: dm, ...SKIN_GROUPS[1] });
    vKulit.registerPart({ id: 'hipodermis', mesh: hp, ...SKIN_GROUPS[2] });
    vKulit.finalize();
  });

  const tempSl = document.getElementById('k-temp');
  const tempOut = document.getElementById('o-ktemp');
  if (tempSl) {
    tempSl.addEventListener('input', () => {
      const tv = Number(tempSl.value);
      if (tempOut) tempOut.textContent = tv + ' °C';
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('rk-pemb', tv >= 33 ? 'Vasodilatasi (Melebar buang panas)' : (tv <= 21 ? 'Vasokonstriksi (Menyempit hemat panas)' : 'Normal'));
      set('rk-ker', tv >= 33 ? 'Produksi Keringat Tinggi' : (tv <= 21 ? 'Minimal · Otot Rambut Kontraksi' : 'Sedang'));
    });
  }

  /* =======================================================================
     4. EKSKRESI HATI & PARU-PARU (MENGGUNAKAN HATI BODYPARTS3D ASLI!)
     ======================================================================= */
  const vHatiEk = createViewer({
    stage: 'stage-hatiek',
    dissectable: false,
    badge: '⚗️ Ekskresi Hati (BodyParts3D: Urea & Bilirubin)',
    cam: { pos: [0, 0.45, 4.2], target: [0, 0, 0] }
  });
  const liverEkGrp = new THREE.Group();
  vHatiEk.modelRoot.add(liverEkGrp);
  vHatiEk.loadGLB('../../assets/models/sistem-pencernaan/liver.glb', function (root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.4 / Math.max(size.x, size.y, size.z);
    const offset = center.clone().multiplyScalar(-scale);
    root.traverse((m) => {
      if (!m.isMesh) return;
      const n = (m.name || '').toLowerCase();
      m.material = makeOrganicMaterial(
        n.includes('gallbladder') || n.includes('biliary') ? 'gallbladder' : (n.includes('portal') ? 'vein' : 'liver'),
        n === 'liver' ? { color: 0xb23a35, transparent: true, opacity: 0.52, depthWrite: false } : {}
      );
      m.scale.setScalar(scale);
      m.position.copy(offset);
    });
    liverEkGrp.add(root);
  }, function () {
    liverEkGrp.add(new THREE.Mesh(makeOrganicBlob(1.0, 0.65, 0.6, 22, 2), makeOrganicMaterial('liver', { transparent: true, opacity: 0.5 })));
  });

  const nh3Ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.6 }));
  const ureaBall = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.6 }));
  const bileBall = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 12), makeOrganicMaterial('gallbladder'));
  vHatiEk.modelRoot.add(nh3Ball, ureaBall, bileBall);

  vHatiEk.onFrame((t) => {
    const p = (t * 0.25) % 1;
    nh3Ball.position.set(-1.3 + p * 1.1, -0.35 + p * 0.45, 0.2);
    ureaBall.position.set(p * 1.15, 0.1 + p * 0.75, 0.1);
    bileBall.position.set(0.1 + Math.sin(t * 2) * 0.1, -0.2 - p * 0.65, 0.35);
  });
});
