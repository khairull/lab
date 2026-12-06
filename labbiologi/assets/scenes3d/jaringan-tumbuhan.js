/* =========================================================================
   LAB BIOLOGI 3D — ANATOMI & JARINGAN TUMBUHAN (Kelas XI · Fase F)
   1. Penampang Akar 3D (Dikotil Xilem Bintang vs Monokotil Berkas Melingkar)
   2. Penampang Batang 3D (Dikotil Berkambium vs Monokotil Tersebar)
   3. Penampang Daun & Mekanisme Stomata 3D (Palisade, Spons & Turgor Stomata)
   4. Anatomi Bunga Sempurna 3D (Kelopak, Mahkota, Benang Sari & Putik Cutaway)
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  function makeHollowSector(rIn, rOut, h, thetaStart, thetaLen, mat, segs = 32) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, rOut, thetaStart, thetaStart + thetaLen, false);
    if (rIn > 0.01) {
      shape.lineTo(Math.cos(thetaStart + thetaLen) * rIn, Math.sin(thetaStart + thetaLen) * rIn);
      shape.absarc(0, 0, rIn, thetaStart + thetaLen, thetaStart, true);
    } else {
      shape.lineTo(0, 0);
    }
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2, curveSegments: segs });
    geom.rotateX(-Math.PI / 2);
    geom.translate(0, -h * 0.5, 0);
    return new THREE.Mesh(geom, mat);
  }

  /* =======================================================================
     1. PENAMPANG 3D AKAR (DIKOTIL VS MONOKOTIL · 6 BAGIAN LEPAS-PASANG)
     ======================================================================= */
  const vAkar = createViewer({
    stage: 'stage-akar',
    toolbar: 'tb-akar',
    challenge: 'chal-akar',
    partList: 'parts-akar',
    inspector: 'insp-akar',
    badge: '🌱 Penampang Anatomi Akar 3D · Klik lapisan atau ganti Dikotil/Monokotil',
    cam: { pos: [0.6, 2.75, 4.35], target: [0, 0, 0] }
  });

  const ARC_ROOT = Math.PI * 1.55;
  const START_ROOT = Math.PI * 0.22;

  // 1. Epidermis & Rambut Akar
  const epiAkarGrp = new THREE.Group();
  const epiAkarMat = makeOrganicMaterial('phloem', { color: 0x65a30d });
  epiAkarGrp.add(makeHollowSector(1.38, 1.50, 0.9, START_ROOT, ARC_ROOT, epiAkarMat));
  const hairMat = makeOrganicMaterial('valve', { color: 0xd9f99d });
  for (let i = 0; i < 8; i++) {
    const a = START_ROOT + 0.25 + (i / 7) * (ARC_ROOT - 0.5);
    const y = (i % 2 === 0 ? 0.16 : -0.18);
    const p0 = [Math.cos(a) * 1.48, y, -Math.sin(a) * 1.48];
    const p1 = [Math.cos(a) * 1.85, y + 0.08, -Math.sin(a) * 1.85];
    const p2 = [Math.cos(a) * 2.15, y - 0.05, -Math.sin(a) * 2.15];
    epiAkarGrp.add(new THREE.Mesh(makeTube([p0, p1, p2], 0.032, 12, 8), hairMat));
  }

  // 2. Korteks Parenkim
  const kortAkarGrp = new THREE.Group();
  kortAkarGrp.add(makeHollowSector(0.72, 1.36, 0.88, START_ROOT, ARC_ROOT, makeOrganicMaterial('pancreas', { color: 0xfef3c7 })));
  const pCellMat = makeOrganicMaterial('pancreas', { color: 0xfde68a });
  for (let i = 0; i < 14; i++) {
    const a = START_ROOT + 0.15 + (i / 13) * (ARC_ROOT - 0.3);
    const r = i % 2 === 0 ? 0.92 : 1.15;
    const cell = new THREE.Mesh(makeOrganicBlob(0.11, 0.09, 0.11, 10, i + 1), pCellMat);
    cell.position.set(Math.cos(a) * r, 0.44, -Math.sin(a) * r);
    kortAkarGrp.add(cell);
  }

  // 3. Endodermis & Pita Kaspari
  const endoAkarGrp = new THREE.Group();
  endoAkarGrp.add(makeHollowSector(0.60, 0.70, 0.92, START_ROOT, ARC_ROOT, makeOrganicMaterial('golgi', { color: 0xf59e0b })));
  const kaspRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.025, 8, 36, ARC_ROOT), makeOrganicMaterial('artery', { color: 0xdc2626 }));
  kaspRing.rotation.x = Math.PI / 2;
  kaspRing.rotation.z = -START_ROOT;
  kaspRing.position.y = 0.47;
  endoAkarGrp.add(kaspRing);

  // 4. Perisikel
  const periAkar = makeHollowSector(0.49, 0.58, 0.95, START_ROOT, ARC_ROOT, makeOrganicMaterial('cellulose', { color: 0x4ade80 }));

  // 5. Xilem Akar (Switch Dikotil Bintang vs Monokotil Cincin)
  const xilAkarGrp = new THREE.Group();
  const xilMat = makeOrganicMaterial('xylem');
  const xilDikotil = new THREE.Group();
  for (let arm = 0; arm < 4; arm++) {
    const a = (arm / 4) * Math.PI * 2;
    for (let k = 0; k < 2; k++) {
      const r = 0.12 + k * 0.14;
      const vessel = new THREE.Mesh(new THREE.CylinderGeometry(0.065 - k * 0.015, 0.065 - k * 0.015, 1.05, 12), xilMat);
      vessel.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r);
      xilDikotil.add(vessel);
    }
  }
  const xCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.08, 12), xilMat);
  xCenter.position.y = 0.02;
  xilDikotil.add(xCenter);

  const xilMonokotil = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const vessel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.04, 12), xilMat);
    vessel.position.set(Math.cos(a) * 0.34, 0.02, Math.sin(a) * 0.34);
    xilMonokotil.add(vessel);
  }
  xilMonokotil.visible = false;
  xilAkarGrp.add(xilDikotil, xilMonokotil);

  // 6. Floem & Empulur Akar
  const floAkarGrp = new THREE.Group();
  const floMat = makeOrganicMaterial('phloem');
  const floDikotil = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.0, 12), floMat);
    fl.position.set(Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25);
    floDikotil.add(fl);
  }
  const floMonokotil = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 10;
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.0, 10), floMat);
    fl.position.set(Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34);
    floMonokotil.add(fl);
  }
  const empulurAkar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.96, 20), makeOrganicMaterial('pancreas', { color: 0xfef9c3 }));
  floMonokotil.add(empulurAkar);
  floMonokotil.visible = false;
  floAkarGrp.add(floDikotil, floMonokotil);

  vAkar.registerPart({
    id: 'epidermis-akar', mesh: epiAkarGrp, nameId: 'Epidermis & Rambut Akar', nameLatin: 'Epidermis & Pilus radicalis',
    layer: 'Jaringan Pelindung', color: '#84cc16', explodeVec: [-0.8, 0, 0.6], detachVec: [-1.85, 0.4, 0.6], pinAnchor: [-1.55, 0.25, 0.45],
    structure: 'Satu lapis sel pipih berdinding tipis tanpa kutikula tebal dengan juluran memanjang rambut akar.',
    func: 'Menyerap air dan garam mineral tanah secara osmosis & transpor aktif dengan memperluas permukaan serap.',
    clinical: 'Rambut akar mudah rusak bila tanaman dicabut paksa saat pemindahan bibit.'
  });
  vAkar.registerPart({
    id: 'korteks-akar', mesh: kortAkarGrp, nameId: 'Korteks Parenkim', nameLatin: 'Cortex radicis',
    layer: 'Jaringan Dasar', color: '#fde68a', explodeVec: [0.8, 0, 0.5], detachVec: [1.8, 0.3, 0.5], pinAnchor: [1.05, 0.45, 0.3],
    structure: 'Berlapis-lapis sel parenkim longgar dengan banyak ruang antarsel serta cadangan amilum.',
    func: 'Menyalurkan air melalui jalur apoplas dan simplas dari epidermis menuju endodermis serta menyimpan cadangan makanan.',
    clinical: 'Ruang udara pada korteks akar tanaman air (teratai) membentuk jaringan aerenkim untuk mengapung & respirasi.'
  });
  vAkar.registerPart({
    id: 'endodermis-kaspari', mesh: endoAkarGrp, nameId: 'Endodermis & Pita Kaspari', nameLatin: 'Endodermis',
    layer: 'Batas Korteks–Stele', color: '#ef4444', explodeVec: [0, 0.75, 0.3], detachVec: [-1.4, 1.35, 0.3], pinAnchor: [-0.65, 0.48, 0],
    structure: 'Selapis sel rapat yang dinding radial dan melintangnya mengalami penebalan zat gabus suberin (Pita Kaspari).',
    func: 'Menyeleksi ion mineral agar air terpaksa melewati membran sel (jalur simplas) dan mencegah aliran balik air dari silinder pusat.',
    clinical: 'Sel peresap (passage cell) yang tidak menebal tetap menjaga arus masuk air ke stele.'
  });
  vAkar.registerPart({
    id: 'perisikel', mesh: periAkar, nameId: 'Perisikel (Perikambium)', nameLatin: 'Pericyclus',
    layer: 'Lapisan Luar Stele', color: '#4ade80', explodeVec: [0, 0.4, -0.8], detachVec: [1.45, 1.25, -0.3], pinAnchor: [0.54, 0.48, -0.25],
    structure: 'Lapisan sel meristematik terluar silinder pusat (stele) tepat di sebelah dalam endodermis.',
    func: 'Membentuk cabang akar lateral secara endogen serta ikut membentuk kambium gabus pada akar dikotil.',
    clinical: 'Hormon auksin memicu aktivitas pembelahan sel perisikel untuk menumbuhkan akar cabang.'
  });
  vAkar.registerPart({
    id: 'xilem-akar', mesh: xilAkarGrp, nameId: 'Pembuluh Xilem Akar', nameLatin: 'Xylema',
    layer: 'Silinder Pusat (Stele)', color: '#9a5b32', explodeVec: [0, 1.0, 0], detachVec: [0, 1.7, 0.2], pinAnchor: [0, 0.56, 0.1],
    structure: 'Pembuluh kayu berdinding tebal berlignin; pada Dikotil berbentuk bintang 4–5 lengan di pusat, pada Monokotil tersusun melingkar.',
    func: 'Mengangkut air dan ion mineral tanah ke atas menuju batang dan daun.',
    clinical: 'Sel xilem dewasa merupakan sel mati berongga agar aliran air bertekanan negatif lancar.'
  });
  vAkar.registerPart({
    id: 'floem-akar', mesh: floAkarGrp, nameId: 'Pembuluh Floem (& Empulur)', nameLatin: 'Phloema',
    layer: 'Silinder Pusat (Stele)', color: '#4d7c3f', explodeVec: [0, -0.75, 0.5], detachVec: [0, -1.5, 0.5], pinAnchor: [0.22, -0.5, 0.22],
    structure: 'Pembuluh tapis terletak berseling di antara lengan xilem (dikotil) atau melingkar di sekeliling empulur luas (monokotil).',
    func: 'Menyalurkan sukrosa hasil fotosintesis dari daun ke seluruh sel akar yang sedang tumbuh.',
    clinical: 'Akar monokotil memiliki empulur tengah luas, sedangkan pusat akar dikotil terisi penuh oleh xilem.'
  });
  vAkar.finalize();

  document.querySelectorAll('[data-akar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.getAttribute('data-akar');
      document.querySelectorAll('[data-akar]').forEach((b) => b.classList.toggle('primary', b === btn));
      const isMono = m === 'monokotil';
      xilDikotil.visible = !isMono; xilMonokotil.visible = isMono;
      floDikotil.visible = !isMono; floMonokotil.visible = isMono;
    });
  });

  /* =======================================================================
     2. PENAMPANG 3D BATANG & BERKAS ANGKUT (DIKOTIL VS MONOKOTIL)
     ======================================================================= */
  const vBatang = createViewer({
    stage: 'stage-batang',
    toolbar: 'tb-batang',
    challenge: 'chal-batang',
    partList: 'parts-batang',
    inspector: 'insp-batang',
    badge: '🌳 Penampang Anatomi Batang 3D · Kolateral Terbuka vs Tertutup',
    cam: { pos: [0.55, 2.75, 4.35], target: [0, 0, 0] }
  });

  const epiBat = makeHollowSector(1.40, 1.52, 0.92, START_ROOT, ARC_ROOT, makeOrganicMaterial('cellulose', { color: 0x16a34a }));
  const kortBat = makeHollowSector(1.04, 1.38, 0.90, START_ROOT, ARC_ROOT, makeOrganicMaterial('phloem', { color: 0xa3e635 }));

  // Berkas angkut (Xilem dalam + Floem luar)
  const berkasBatGrp = new THREE.Group();
  const bxMat = makeOrganicMaterial('xylem');
  const bfMat = makeOrganicMaterial('phloem');
  const dikotilBundles = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const xB = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.98, 10), bxMat);
    xB.position.set(Math.cos(a) * 0.72, 0.01, Math.sin(a) * 0.72);
    const fB = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.98, 10), bfMat);
    fB.position.set(Math.cos(a) * 0.92, 0.01, Math.sin(a) * 0.92);
    dikotilBundles.add(xB, fB);
  }
  const monokotilBundles = new THREE.Group();
  const scatterCoords = [
    [0, 0], [0.42, 0.15], [-0.45, 0.2], [0.15, -0.45], [-0.25, -0.35],
    [0.75, 0.5], [-0.72, 0.45], [0.68, -0.58], [-0.65, -0.55], [0.98, 0.05], [-0.96, -0.1], [0.05, 0.88]
  ];
  scatterCoords.forEach(([sx, sz]) => {
    const b = new THREE.Group();
    const xP = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.98, 10), bxMat);
    xP.position.set(sx - 0.03, 0.01, sz);
    const fP = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.98, 10), bfMat);
    fP.position.set(sx + 0.04, 0.01, sz);
    b.add(xP, fP);
    monokotilBundles.add(b);
  });
  monokotilBundles.visible = false;
  berkasBatGrp.add(dikotilBundles, monokotilBundles);

  // Kambium vaskuler & Empulur
  const kambEmpGrp = new THREE.Group();
  const kambRing = makeHollowSector(0.79, 0.85, 0.96, 0, Math.PI * 2, makeOrganicMaterial('golgi', { color: 0xfacc15 }));
  const empBat = makeHollowSector(0, 0.62, 0.88, START_ROOT, ARC_ROOT, makeOrganicMaterial('pancreas', { color: 0xfef3c7 }));
  kambEmpGrp.add(kambRing, empBat);

  vBatang.registerPart({
    id: 'epidermis-batang', mesh: epiBat, nameId: 'Epidermis & Kutikula Batang', nameLatin: 'Epidermis caulis',
    layer: 'Pelindung Luar', color: '#16a34a', explodeVec: [-0.8, 0, 0.6], detachVec: [-1.8, 0.4, 0.5], pinAnchor: [-1.45, 0.25, 0.45],
    structure: 'Lapisan sel terluar rapat dengan kutikula tipis serta lentisel untuk pertukaran gas.',
    func: 'Melindungi jaringan dalam batang dari kekeringan, patogen, dan kerusakan mekanis.',
    clinical: 'Pada pohon berkayu tua, epidermis tergantikan oleh jaringan gabus (periderm) ber-lentisel.'
  });
  vBatang.registerPart({
    id: 'korteks-batang', mesh: kortBat, nameId: 'Korteks (Kolenkim & Parenkim)', nameLatin: 'Cortex caulis',
    layer: 'Penguat & Penyimpan', color: '#a3e635', explodeVec: [0.85, 0.1, 0.5], detachVec: [1.85, 0.4, 0.4], pinAnchor: [1.22, 0.45, 0.3],
    structure: 'Tersusun atas sel kolenkim di bagian tepi sebagai penguat batang muda dan parenkim pengisi.',
    func: 'Menopang kelenturan batang muda terhadap tiupan angin dan menyimpan cadangan nutrisi.',
    clinical: 'Pada batang monokotil tidak ada batas tegas antara korteks dan empulur (jaringan dasar seragam).'
  });
  vBatang.registerPart({
    id: 'berkas-angkut', mesh: berkasBatGrp, nameId: 'Berkas Pengangkut (Xilem–Floem)', nameLatin: 'Fasciculus vascularis',
    layer: 'Jaringan Pengangkut', color: '#9a5b32', explodeVec: [0, 0.85, 0], detachVec: [0, 1.55, 0.2], pinAnchor: [0, 0.55, 0.72],
    structure: 'Pada Dikotil tersusun teratur dalam satu cincin (Xilem di dalam, Floem di luar); pada Monokotil tersebar acak di jaringan dasar.',
    func: 'Mengangkut air dari akar ke tajuk (Xilem) dan mendistribusikan hasil fotosintesis ke seluruh tumbuhan (Floem).',
    clinical: 'Penyadapan getah atau pencangkokan batang dikotil dilakukan dengan menyayat kulit sampai kambium untuk menghentikan aliran floem.'
  });
  vBatang.registerPart({
    id: 'kambium-empulur', mesh: kambEmpGrp, nameId: 'Kambium Vaskuler & Empulur', nameLatin: 'Cambium & Medulla',
    layer: 'Pertumbuhan Sekunder', color: '#facc15', explodeVec: [0, -0.75, 0.4], detachVec: [0, -1.5, 0.4], pinAnchor: [-0.4, 0.48, -0.5],
    structure: 'Cincin sel meristem sekunder di antara xilem dan floem (hanya pada Dikotil) mengelilingi empulur tengah.',
    func: 'Kambium membelah ke dalam menjadi Xilem Sekunder (kayu) dan ke luar menjadi Floem Sekunder sehingga batang membesar.',
    clinical: 'Perbedaan kecepatan aktivitas kambium musim hujan dan kemarau menghasilkan lingkaran tahun pada batang kayu.'
  });
  vBatang.finalize();

  document.querySelectorAll('[data-batang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.getAttribute('data-batang');
      document.querySelectorAll('[data-batang]').forEach((b) => b.classList.toggle('primary', b === btn));
      const isMono = m === 'monokotil';
      dikotilBundles.visible = !isMono;
      monokotilBundles.visible = isMono;
      kambRing.visible = !isMono;
    });
  });

  /* =======================================================================
     3. PENAMPANG DAUN & STOMATA 3D (PALISADE, SPONS & TURGOR STOMATA)
     ======================================================================= */
  const vDaun = createViewer({
    stage: 'stage-daun',
    toolbar: 'tb-daun',
    challenge: 'chal-daun',
    partList: 'parts-daun',
    inspector: 'insp-daun',
    badge: '🍃 Penampang Melintang Daun & Stomata 3D · Geser Slider Turgor',
    cam: { pos: [0.8, 1.35, 4.75], target: [0, 0.05, 0] }
  });

  function makeOrganicSlab(w, d, h, mat, yPos) {
    const s = new THREE.Shape();
    s.moveTo(-w * 0.5, 0);
    s.bezierCurveTo(-w * 0.15, h * 0.18, w * 0.15, -h * 0.12, w * 0.5, 0);
    s.lineTo(w * 0.5, h);
    s.bezierCurveTo(w * 0.15, h * 0.88, -w * 0.15, h * 1.15, -w * 0.5, h);
    s.closePath();
    const geom = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 2 });
    geom.translate(0, yPos, -d * 0.5);
    return new THREE.Mesh(geom, mat);
  }

  // 1. Kutikula Berlilin (Transparan)
  const kutDaun = makeOrganicSlab(3.1, 1.65, 0.08, makeOrganicMaterial('cartilage', { color: 0xa7f3d0, transparent: true, opacity: 0.45, depthWrite: false }), 0.88);

  // 2. Epidermis Atas & Bawah
  const epiDaunGrp = new THREE.Group();
  const eMat = makeOrganicMaterial('phloem', { color: 0x86efac });
  epiDaunGrp.add(makeOrganicSlab(3.1, 1.62, 0.16, eMat, 0.70));
  epiDaunGrp.add(makeOrganicSlab(1.2, 1.62, 0.16, eMat, -0.78));
  epiDaunGrp.children[1].position.x = -0.95;
  const epiBotR = makeOrganicSlab(1.2, 1.62, 0.16, eMat, -0.78);
  epiBotR.position.x = 0.95;
  epiDaunGrp.add(epiBotR);

  // 3. Mesofil Palisade (Tiang Rapat + Kloroplas)
  const palGrp = new THREE.Group();
  const palCellMat = makeOrganicMaterial('chloroplast', { transparent: true, opacity: 0.75 });
  const chloDotMat = makeOrganicMaterial('cellulose', { color: 0x15803d });
  for (let ix = -5; ix <= 5; ix++) {
    for (let iz = -2; iz <= 2; iz++) {
      if (Math.abs(ix) <= 1 && Math.abs(iz) <= 1) continue; // ruang midrib berkas angkut
      const col = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.36, 8, 12), palCellMat);
      col.position.set(ix * 0.26, 0.38, iz * 0.28);
      palGrp.add(col);
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), chloDotMat);
      ch.position.set(ix * 0.26 + 0.05, 0.42, iz * 0.28 + 0.05);
      palGrp.add(ch);
    }
  }

  // 4. Mesofil Spons (Bunga Karang Longgar)
  const sponsGrp = new THREE.Group();
  const spCellMat = makeOrganicMaterial('chloroplast', { color: 0x4ade80 });
  const spCoords = [
    [-1.2, -0.15, 0.3], [-0.8, -0.4, -0.35], [-1.15, -0.48, 0.1], [-0.45, -0.35, 0.42],
    [0.52, -0.25, -0.32], [0.85, -0.45, 0.28], [1.22, -0.18, -0.15], [1.15, -0.5, 0.35],
    [-0.55, -0.12, -0.25], [0.68, -0.12, 0.35]
  ];
  spCoords.forEach(([sx, sy, sz], idx) => {
    const sc = new THREE.Mesh(makeOrganicBlob(0.19, 0.16, 0.18, 14, idx + 2, 0.12), spCellMat);
    sc.position.set(sx, sy, sz);
    sponsGrp.add(sc);
  });

  // 5. Berkas Pembuluh Tulang Daun (Xilem atas, Floem bawah)
  const vBundleLeaf = new THREE.Group();
  const bsRing = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.55, 20, 1, true), makeOrganicMaterial('cellulose', { color: 0xa3e635, transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
  bsRing.rotation.x = Math.PI / 2;
  bsRing.position.set(0, 0.15, 0);
  const lxyl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.56, 14), makeOrganicMaterial('xylem'));
  lxyl.rotation.x = Math.PI / 2; lxyl.position.set(0, 0.26, 0);
  const lphl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.56, 14), makeOrganicMaterial('phloem'));
  lphl.rotation.x = Math.PI / 2; lphl.position.set(0, 0.04, 0);
  vBundleLeaf.add(bsRing, lxyl, lphl);

  // 6. Stomata (Sepasang Sel Penjaga Berbentuk Ginjal Dinamis + Partikel Uap Air/CO2)
  const stomataGrp = new THREE.Group();
  const guardMat = makeOrganicMaterial('chloroplast', { color: 0x22c55e });
  const guardL = new THREE.Mesh(makeTube([[0, -0.7, -0.4], [-0.14, -0.7, -0.15], [-0.14, -0.7, 0.15], [0, -0.7, 0.4]], 0.078, 20, 10), guardMat);
  const guardR = new THREE.Mesh(makeTube([[0, -0.7, -0.4], [0.14, -0.7, -0.15], [0.14, -0.7, 0.15], [0, -0.7, 0.4]], 0.078, 20, 10), guardMat);
  stomataGrp.add(guardL, guardR);

  const gasStom = [];
  const vapM = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65 });
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), vapM);
    vDaun.modelRoot.add(g);
    gasStom.push({ mesh: g, ph: i / 6 });
  }

  vDaun.registerPart({
    id: 'kutikula-daun', mesh: kutDaun, nameId: 'Lapisan Kutikula Lilin', nameLatin: 'Cuticula',
    layer: 'Pelindung Anti-Penguapan', color: '#a7f3d0', explodeVec: [0, 0.95, 0], detachVec: [0, 1.75, 0], pinAnchor: [-0.85, 0.96, 0.4],
    structure: 'Selapis zat lilin kutin bening tak bersel di permukaan atas epidermis daun.',
    func: 'Menahan penguapan air berlebihan di bawah sinar matahari serta menolak genangan air di permukaan daun.',
    clinical: 'Tumbuhan gurun (xerofit) memiliki lapisan kutikula sangat tebal.'
  });
  vDaun.registerPart({
    id: 'epidermis-daun', mesh: epiDaunGrp, nameId: 'Epidermis Atas & Bawah', nameLatin: 'Epidermis folii',
    layer: 'Lapisan Pelindung', color: '#86efac', explodeVec: [-0.8, 0.35, 0], detachVec: [-1.8, 0.85, 0.2], pinAnchor: [-1.35, 0.78, 0.2],
    structure: 'Selapis sel pipih rapat tanpa kloroplas (kecuali pada sel penjaga stomata) yang tembus cahaya.',
    func: 'Meneruskan cahaya matahari langsung menuju jaringan palisade sekaligus melindungi mesofil.',
    clinical: 'Trikoma (rambut daun) pada epidermis membantu memantulkan radiasi panas berlebih.'
  });
  vDaun.registerPart({
    id: 'palisade', mesh: palGrp, nameId: 'Mesofil Palisade (Jaringan Tiang)', nameLatin: 'Parenchyma palisadum',
    layer: 'Fotosintesis Utama', color: '#16a34a', explodeVec: [0, 0.35, -0.75], detachVec: [1.65, 0.85, -0.2], pinAnchor: [1.1, 0.42, 0.2],
    structure: 'Sel silindris memanjang tegak lurus permukaan daun, tersusun sangat rapat dan padat oleh kloroplas.',
    func: 'Melaksanakan ±80% aktivitas fotosintesis (reaksi terang & siklus Calvin) penghasil glukosa dan O₂.',
    clinical: 'Daun yang terpapar sinar matahari penuh membentuk lapisan palisade ganda.'
  });
  vDaun.registerPart({
    id: 'spons', mesh: sponsGrp, nameId: 'Mesofil Spons (Bunga Karang)', nameLatin: 'Parenchyma spongiosum',
    layer: 'Pertukaran Gas Mesofil', color: '#4ade80', explodeVec: [0.85, -0.25, 0.4], detachVec: [1.8, -0.6, 0.4], pinAnchor: [1.15, -0.35, 0.3],
    structure: 'Sel berbentuk tak beraturan tersusun longgar dengan rongga antarsel yang luas.',
    func: 'Menampung dan mengalirkan gas CO₂ dari stomata menuju palisade serta membuang O₂ dan uap air.',
    clinical: 'Rongga spons berhubungan langsung dengan ruang udara substomata di bawah daun.'
  });
  vDaun.registerPart({
    id: 'berkas-daun', mesh: vBundleLeaf, nameId: 'Berkas Pembuluh (Tulang Daun)', nameLatin: 'Vena folii',
    layer: 'Sistem Angkut Daun', color: '#9a5b32', explodeVec: [0, 0.2, 0.95], detachVec: [-1.7, -0.4, 0.7], pinAnchor: [0, 0.15, 0.82],
    structure: 'Tulang daun yang memuat Xilem di sisi atas dan Floem di sisi bawah terbungkus seludang pembuluh.',
    func: 'Memasok air untuk fotosintesis (xilem) dan mengekspor sukrosa hasil fotosintesis keluar daun (floem).',
    clinical: 'Pada tanaman C4 (jagung), kloroplas di seludang pembuluh ikut menjalankan fiksasi karbon.'
  });
  vDaun.registerPart({
    id: 'stomata', mesh: stomataGrp, nameId: 'Stomata & Sel Penjaga', nameLatin: 'Stoma',
    layer: 'Pintu Gas & Transpirasi', color: '#22c55e', explodeVec: [0, -0.85, 0], detachVec: [0, -1.65, 0.3], pinAnchor: [0, -0.78, 0.42],
    structure: 'Celah pori mikroskopis di epidermis bawah yang diapit sepasang sel penjaga berbentuk ginjal berkloroplas.',
    func: 'Membuka saat tekanan turgor tinggi untuk memasukkan CO₂ fotosintesis & melepas uap H₂O (transpirasi), serta menutup saat kekurangan air.',
    clinical: 'Hormon asam absisat (ABA) memicu keluarnya ion K⁺ agar stomata menutup saat kekeringan.'
  });
  vDaun.finalize();

  let turgorPct = 80;
  const turSl = document.getElementById('d-turgor');
  const turOut = document.getElementById('o-turgor');
  function updateStomata() {
    const u = turgorPct / 100;
    guardL.position.x = -0.02 - u * 0.14;
    guardR.position.x = 0.02 + u * 0.14;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rd-stom', u > 0.65 ? 'Terbuka Lebar (Turgid)' : (u > 0.25 ? 'Setengah Terbuka' : 'Menutup Rapat (Flasid)'));
    set('rd-trans', u > 0.65 ? 'Tinggi (CO₂ Masuk & H₂O Keluar)' : (u > 0.25 ? 'Sedang' : 'Sangat Rendah (Hemat Air)'));
  }
  if (turSl) turSl.addEventListener('input', () => { turgorPct = Number(turSl.value); if (turOut) turOut.textContent = turgorPct + '%'; updateStomata(); });
  updateStomata();

  vDaun.onFrame((t) => {
    const u = turgorPct / 100;
    gasStom.forEach((g) => {
      g.mesh.visible = u > 0.15;
      const p = (t * (0.2 + u * 0.45) + g.ph) % 1;
      g.mesh.position.set(Math.sin(p * 6 + g.ph * 8) * 0.08, -0.25 - p * 0.95, (g.ph - 0.5) * 0.4);
    });
  });

  /* =======================================================================
     4. ANATOMI BUNGA SEMPURNA 3D (LEPAS-PASANG 4 BAGIAN UTAMA)
     ======================================================================= */
  const vBunga = createViewer({
    stage: 'stage-bunga',
    toolbar: 'tb-bunga',
    challenge: 'chal-bunga',
    partList: 'parts-bunga',
    inspector: 'insp-bunga',
    badge: '🌺 Anatomi Bunga Sempurna 3D · Klik bagian bunga untuk bedah',
    cam: { pos: [0.9, 1.85, 4.45], target: [0, 0.15, 0] }
  });

  // 1. Tangkai, Dasar Bunga & 5 Kelopak Hijau
  const kelopakGrp = new THREE.Group();
  const sepMat = makeOrganicMaterial('cellulose', { color: 0x22c55e });
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.85, 14), sepMat);
  stalk.position.y = -0.82;
  const recep = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.11, 0.32, 18), sepMat);
  recep.position.y = -0.30;
  kelopakGrp.add(stalk, recep);
  const sepShape = new THREE.Shape();
  sepShape.moveTo(0, 0); sepShape.quadraticCurveTo(0.22, 0.35, 0, 0.85); sepShape.quadraticCurveTo(-0.22, 0.35, 0, 0);
  const sepGeo = new THREE.ExtrudeGeometry(sepShape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const sep = new THREE.Mesh(sepGeo, sepMat);
    sep.position.set(Math.cos(a) * 0.22, -0.22, Math.sin(a) * 0.22);
    sep.rotation.y = -a + Math.PI / 2;
    sep.rotation.x = 1.05;
    kelopakGrp.add(sep);
  }

  // 2. 5 Mahkota Bunga (Petal Melengkung Merah Muda)
  const mahkotaGrp = new THREE.Group();
  const petMat = makeOrganicMaterial('petal');
  const petShape = new THREE.Shape();
  petShape.moveTo(0, 0);
  petShape.bezierCurveTo(0.55, 0.35, 0.65, 1.15, 0, 1.38);
  petShape.bezierCurveTo(-0.65, 1.15, -0.55, 0.35, 0, 0);
  const petGeo = new THREE.ExtrudeGeometry(petShape, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const pet = new THREE.Mesh(petGeo, petMat);
    pet.position.set(Math.cos(a) * 0.22, -0.14, Math.sin(a) * 0.22);
    pet.rotation.y = -a + Math.PI / 2;
    pet.rotation.x = 0.72;
    mahkotaGrp.add(pet);
  }

  // 3. 6 Benang Sari (Filamen + Kepala Sari Berpolen)
  const benangGrp = new THREE.Group();
  const filMat = makeOrganicMaterial('valve', { color: 0xfef9c3 });
  const antMat = makeOrganicMaterial('pollen');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const fil = new THREE.Mesh(makeTube([[Math.cos(a) * 0.16, -0.08, Math.sin(a) * 0.16], [Math.cos(a) * 0.36, 0.42, Math.sin(a) * 0.36], [Math.cos(a) * 0.45, 0.88, Math.sin(a) * 0.45]], 0.024, 14, 8), filMat);
    const ant = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.14, 8, 12), antMat);
    ant.position.set(Math.cos(a) * 0.46, 0.90, Math.sin(a) * 0.46);
    ant.rotation.y = -a;
    ant.rotation.z = Math.PI / 2;
    benangGrp.add(fil, ant);
  }

  // 4. Putik Cutaway (Ovarium ber-Ovulum + Stilus + Stigma 3 Lobus)
  const putikGrp = new THREE.Group();
  const pisMat = makeOrganicMaterial('phloem', { color: 0x4ade80, transparent: true, opacity: 0.62 });
  const ovBox = new THREE.Mesh(new THREE.SphereGeometry(0.26, 22, 16, 0, Math.PI * 1.45, 0, Math.PI), pisMat);
  ovBox.scale.set(1, 1.25, 1);
  ovBox.position.y = 0.14;
  const ovulMat = makeOrganicMaterial('valve', { color: 0xfef08a });
  [[0.07, 0.18, 0.04], [-0.07, 0.18, 0.04], [0.06, 0.06, -0.05], [-0.06, 0.06, -0.05]].forEach(([ox, oy, oz]) => {
    const ov = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), ovulMat);
    ov.position.set(ox, oy, oz);
    putikGrp.add(ov);
  });
  const stilus = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.085, 0.72, 14), makeOrganicMaterial('phloem', { color: 0x4ade80 }));
  stilus.position.y = 0.72;
  putikGrp.add(ovBox, stilus);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const lob = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), makeOrganicMaterial('golgi', { color: 0xfbbf24 }));
    lob.position.set(Math.cos(a) * 0.06, 1.12, Math.sin(a) * 0.06);
    putikGrp.add(lob);
  }

  vBunga.registerPart({
    id: 'dasar-kelopak', mesh: kelopakGrp, nameId: 'Tangkai, Dasar & Kelopak (Sepal)', nameLatin: 'Pedicellus & Calyx',
    layer: 'Pelindung Kuncup', color: '#22c55e', explodeVec: [0, -0.85, 0], detachVec: [0, -1.6, 0.3], pinAnchor: [0.55, -0.5, 0.3],
    structure: 'Daun kelopak hijau yang membungkus bunga saat masih kuncup serta dasar bunga penopang.',
    func: 'Melindungi mahkota dan alat kelamin bunga sebelum mekar dari hama maupun kekeringan.',
    clinical: 'Pada buah tertentu (jambu/terong), kelopak tetap melekat hingga buah matang.'
  });
  vBunga.registerPart({
    id: 'mahkota', mesh: mahkotaGrp, nameId: 'Mahkota Bunga (Petal)', nameLatin: 'Corolla',
    layer: 'Perhiasan Penarik Polinator', color: '#ec4899', explodeVec: [-0.85, 0.25, 0.3], detachVec: [-1.85, 0.6, 0.4], pinAnchor: [-1.05, 0.45, 0.4],
    structure: 'Lima helai daun mahkota berwarna merah muda cerah dengan kelenjar nektar di pangkalnya.',
    func: 'Memikat serangga atau burung penyerbuk melalui warna kontras dan aroma nektar.',
    clinical: 'Bunga yang menyerbuk lewat angin (padi/jagung) umumnya memiliki mahkota sangat kecil atau tereduksi.'
  });
  vBunga.registerPart({
    id: 'benang-sari', mesh: benangGrp, nameId: 'Benang Sari (Filamen & Antera)', nameLatin: 'Stamen',
    layer: 'Alat Kelamin Jantan', color: '#facc15', explodeVec: [0.85, 0.35, 0.3], detachVec: [1.75, 0.75, 0.3], pinAnchor: [0.46, 0.90, 0.1],
    structure: 'Terdiri atas tangkai sari (filamen) tipis dan kepala sari (antera) berisi ruang serbuk sari.',
    func: 'Menghasilkan butir serbuk sari (polen) yang mengandung sel sperma (inti generatif) tumbuhan.',
    clinical: 'Serbuk sari bunga ringan sering memicu alergi pernapasan musiman (hay fever).'
  });
  vBunga.registerPart({
    id: 'putik', mesh: putikGrp, nameId: 'Putik (Stigma, Stilus & Ovarium)', nameLatin: 'Pistillum',
    layer: 'Alat Kelamin Betina', color: '#4ade80', explodeVec: [0, 0.95, 0], detachVec: [0, 1.75, 0.2], pinAnchor: [0, 1.12, 0.05],
    structure: 'Bagian pusat bunga terdiri dari kepala putik lengket (stigma), tangkai putik (stilus), dan bakal buah (ovarium) berisi bakal biji (ovulum).',
    func: 'Menangkap polen, memandu pertumbuhan buluh serbuk sari ke bakal biji, lalu berkembang menjadi buah dan biji setelah pembuahan ganda.',
    clinical: 'Posisi kepala putik lebih tinggi daripada kepala sari mencegah penyerbukan sendiri (dichogamy/herkogamy).'
  });
  vBunga.finalize();
});
