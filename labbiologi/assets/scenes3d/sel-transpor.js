/* =========================================================================
   LAB BIOLOGI 3D — SEL & TRANSPOR MEMBRAN (Kelas XI · Fase F)
   1. Sel Hewan 3D (10 organel lepas-pasang dengan PBR organik)
   2. Sel Tumbuhan 3D (10 organel lepas-pasang: dinding sel, kloroplas grana, vakuola)
   3. Membran Fosfolipid Bilayer 3D (Fluid Mosaic Model lepas-pasang + fluiditas suhu)
   4. Simulasi Transpor Membran 3D (Difusi, Osmosis Lisis/Krenasi/Plasmolisis, Pompa Na+/K+)
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  /* ---------- Helper Organel 3D Realistik (Sculpted PBR) ---------- */
  function buildMitochondria(scale = 1) {
    const g = new THREE.Group();
    // Kapsul membran luar terbelah bagian atas agar matriks & krista terlihat jelas
    const outer = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.20 * scale, 0.36 * scale, 12, 24),
      makeOrganicMaterial('mitochondria', { transparent: true, opacity: 0.42, depthWrite: false })
    );
    outer.rotation.z = Math.PI / 2;
    g.add(outer);

    // Krista membran dalam berlipat-lipat (serpentin kontinu)
    const cristaPts = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const x = (-0.25 + u * 0.50) * scale;
      const y = (i % 2 === 0 ? 0.11 : -0.11) * scale;
      const z = Math.sin(u * Math.PI * 3) * 0.03 * scale;
      cristaPts.push([x, y, z]);
    }
    const crista = new THREE.Mesh(
      makeTube(cristaPts, 0.028 * scale, 60, 10),
      makeOrganicMaterial('golgi', { color: 0xfef08a, roughness: 0.32 })
    );
    // Granula matriks + mtDNA sirkular kecil
    const mtDna = new THREE.Mesh(
      new THREE.TorusGeometry(0.055 * scale, 0.01 * scale, 6, 16),
      makeOrganicMaterial('nucleus')
    );
    mtDna.rotation.x = Math.PI / 2;
    g.add(crista, mtDna);
    return g;
  }

  function buildChloroplast(scale = 1) {
    const g = new THREE.Group();
    const env = new THREE.Mesh(
      makeOrganicBlob(0.36 * scale, 0.16 * scale, 0.24 * scale, 26, 5, 0.04),
      makeOrganicMaterial('chloroplast', { transparent: true, opacity: 0.45, depthWrite: false })
    );
    g.add(env);
    const granaMat = makeOrganicMaterial('cellulose', { color: 0x166534 });
    // 4 tumpukan grana + lamela stroma penghubung
    const stackPos = [[-0.14, 0.02], [0.0, -0.03], [0.14, 0.02], [0.02, 0.09]];
    stackPos.forEach(([sx, sz]) => {
      for (let d = 0; d < 4; d++) {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.062 * scale, 0.062 * scale, 0.018 * scale, 16), granaMat);
        disc.position.set(sx * scale, (-0.04 + d * 0.024) * scale, sz * scale);
        g.add(disc);
      }
    });
    const lamella = new THREE.Mesh(makeTube([[-0.14 * scale, 0, 0.02 * scale], [0, 0, -0.02 * scale], [0.14 * scale, 0, 0.02 * scale]], 0.012 * scale, 16, 6), granaMat);
    g.add(lamella);
    return g;
  }

  function buildGolgi(scale = 1) {
    const g = new THREE.Group();
    const mat = makeOrganicMaterial('golgi');
    for (let i = 0; i < 5; i++) {
      const r = (0.38 - i * 0.032) * scale;
      const sac = new THREE.Mesh(new THREE.TorusGeometry(r, 0.026 * scale, 12, 28, Math.PI * 0.85), mat);
      sac.rotation.z = -Math.PI * 0.42;
      sac.position.set(i * 0.058 * scale, 0, 0);
      g.add(sac);
      // Ujung sisterna menggembung (terminal bulb)
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.042 * scale, 10, 8), mat);
      b1.position.set(i * 0.058 * scale + Math.cos(-Math.PI * 0.42) * r, Math.sin(-Math.PI * 0.42) * r, 0);
      const b2 = b1.clone();
      b2.position.y = -b1.position.y;
      g.add(b1, b2);
    }
    for (let v = 0; v < 4; v++) {
      const ves = new THREE.Mesh(new THREE.SphereGeometry(0.038 * scale, 12, 10), mat);
      ves.position.set(0.36 * scale, (-0.18 + v * 0.12) * scale, (v % 2 - 0.5) * 0.12 * scale);
      g.add(ves);
    }
    return g;
  }

  function buildRoughER(scale = 1, withRibosomes = true) {
    const g = new THREE.Group();
    const matER = makeOrganicMaterial('er');
    const matRib = makeOrganicMaterial('ribosome');
    if (withRibosomes) {
      // Lembaran sisterna pipih melengkung bertumpuk (ExtrudeGeometry) + ribosom menempel
      for (let i = 0; i < 3; i++) {
        const rIn = (0.52 + i * 0.11) * scale;
        const rOut = rIn + 0.045 * scale;
        const shp = new THREE.Shape();
        shp.absarc(0, 0, rOut, -0.5, Math.PI * 0.78, false);
        shp.absarc(0, 0, rIn, Math.PI * 0.78, -0.5, true);
        shp.closePath();
        const sheet = new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: 0.24 * scale, bevelEnabled: true, bevelThickness: 0.012 * scale, bevelSize: 0.012 * scale, bevelSegments: 2 }), matER);
        sheet.rotation.x = Math.PI * 0.48;
        sheet.position.y = (0.14 - i * 0.04) * scale;
        g.add(sheet);

        for (let r = 0; r < 7; r++) {
          const ang = -0.35 + (r / 7) * Math.PI * 0.95;
          const rib = new THREE.Mesh(new THREE.SphereGeometry(0.017 * scale, 8, 8), matRib);
          rib.position.set(Math.cos(ang) * (rOut + 0.012 * scale), (0.04 + (r % 2) * 0.09) * scale, Math.sin(ang) * (rOut + 0.012 * scale));
          g.add(rib);
        }
      }
    } else {
      // RE Halus: anyaman tubulus bercabang tanpa ribosom
      for (let i = 0; i < 4; i++) {
        const y0 = (i - 1.5) * 0.08 * scale;
        const tub = new THREE.Mesh(makeTube([
          [-0.25 * scale, y0, -0.2 * scale],
          [0, y0 + 0.06 * scale, 0.1 * scale],
          [0.25 * scale, y0 - 0.04 * scale, -0.1 * scale]
        ], 0.032 * scale, 18, 8), matER);
        g.add(tub);
      }
    }
    return g;
  }

  function buildNucleus(scale = 1) {
    const g = new THREE.Group();
    const env = new THREE.Mesh(
      new THREE.SphereGeometry(0.48 * scale, 32, 24, 0, Math.PI * 1.45, 0, Math.PI),
      makeOrganicMaterial('nucleus')
    );
    // Pori nukleus nyata di permukaan membran inti
    const poreMat = makeOrganicMaterial('nucleolus', { color: 0xc4b5fd });
    for (let i = 0; i < 12; i++) {
      const th = (i / 12) * Math.PI * 1.3;
      const ph = 0.5 + (i % 3) * 0.65;
      const pore = new THREE.Mesh(new THREE.TorusGeometry(0.032 * scale, 0.01 * scale, 6, 12), poreMat);
      pore.position.set(Math.sin(ph) * Math.sin(th) * 0.48 * scale, Math.cos(ph) * 0.48 * scale, Math.sin(ph) * Math.cos(th) * 0.48 * scale);
      pore.lookAt(0, 0, 0);
      g.add(pore);
    }
    // Benang kromatin di dalam nukleoplasma
    const chrom = new THREE.Mesh(makeTube([[-0.2 * scale, -0.1 * scale, 0.15 * scale], [0.1 * scale, 0.2 * scale, 0.1 * scale], [0.22 * scale, -0.05 * scale, -0.15 * scale], [-0.1 * scale, 0.12 * scale, -0.2 * scale]], 0.018 * scale, 32, 6), poreMat);
    const core = new THREE.Mesh(
      makeOrganicBlob(0.17 * scale, 0.17 * scale, 0.17 * scale, 20, 9),
      makeOrganicMaterial('nucleolus')
    );
    g.add(env, chrom, core);
    return g;
  }

  function makeCutawayMembraneBowl(rOuter, rInner, mat) {
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI * 0.36 + (i / 18) * Math.PI * 0.64;
      pts.push(new THREE.Vector2(Math.sin(a) * rOuter, Math.cos(a) * rOuter));
    }
    for (let i = 18; i >= 0; i--) {
      const a = Math.PI * 0.36 + (i / 18) * Math.PI * 0.64;
      pts.push(new THREE.Vector2(Math.sin(a) * rInner, Math.cos(a) * rInner));
    }
    pts.push(pts[0].clone());
    return new THREE.Mesh(new THREE.LatheGeometry(pts, 44), mat);
  }

  function makeHexCellWallMesh(rOut, rIn, h, mat) {
    const outer = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      if (i === 0) outer.moveTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      else outer.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
    }
    outer.closePath();
    const hole = new THREE.Path();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      if (i === 0) hole.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      else hole.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
    }
    hole.closePath();
    outer.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(outer, { depth: h, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.y = h / 2;
    return mesh;
  }

  /* =======================================================================
     1. SEL HEWAN 3D (LEPAS-PASANG 10 ORGANEL)
     ======================================================================= */
  const vHewan = createViewer({
    stage: 'stage-hewan',
    toolbar: 'tb-hewan',
    challenge: 'chal-hewan',
    partList: 'parts-hewan',
    inspector: 'insp-hewan',
    badge: '🧬 Sel Hewan 3D Realistik (10 Organel Lepas-Pasang)',
    cam: { pos: [0.6, 2.35, 4.75], target: [0, 0, 0] }
  });

  // Membran Plasma tebal ganda (irisan melintang mangkuk sel)
  const memHewan = makeCutawayMembraneBowl(1.78, 1.66, makeOrganicMaterial('membrane', { color: 0xf59e0b, roughness: 0.30 }));
  memHewan.scale.set(1.06, 0.85, 0.96);

  const sitoHewan = new THREE.Mesh(
    new THREE.SphereGeometry(1.64, 36, 24, 0, Math.PI * 2, Math.PI * 0.38, Math.PI * 0.62),
    makeOrganicMaterial('cytoplasm', { transparent: true, opacity: 0.24, depthWrite: false })
  );
  sitoHewan.scale.set(1.04, 0.82, 0.94);

  const nucHewan = buildNucleus(1.05);
  nucHewan.position.set(0, 0.12, -0.1);
  nucHewan.rotation.y = 0.5;

  const rekHewan = buildRoughER(1.0, true);
  rekHewan.position.set(-0.1, 0.05, 0.12);

  const rehHewan = buildRoughER(0.85, false);
  rehHewan.position.set(-0.68, -0.02, 0.42);
  rehHewan.rotation.y = 1.6;

  const golgiHewan = buildGolgi(1.0);
  golgiHewan.position.set(0.78, 0.08, 0.38);
  golgiHewan.rotation.set(0.3, -0.4, 0.2);

  const mitoHewanGrp = new THREE.Group();
  const m1 = buildMitochondria(0.95); m1.position.set(-0.95, 0.02, -0.25); m1.rotation.set(0.2, 0.6, 0.3);
  const m2 = buildMitochondria(0.85); m2.position.set(0.85, -0.15, -0.45); m2.rotation.set(-0.3, -0.8, 0.1);
  mitoHewanGrp.add(m1, m2);

  const lisoGrp = new THREE.Group();
  const lisoMat = makeOrganicMaterial('lysosome');
  [[-0.55, 0.18, 0.72], [0.45, 0.22, 0.82], [0.18, -0.22, 0.92]].forEach((pos) => {
    const s = new THREE.Mesh(makeOrganicBlob(0.13, 0.13, 0.13, 18, pos[0] * 10), lisoMat);
    s.position.set(...pos);
    lisoGrp.add(s);
  });

  // Sentrosom & Sentriol: 9 triplet mikrotubulus asli saling tegak lurus
  const sentroGrp = new THREE.Group();
  const cenMat = makeOrganicMaterial('centriole');
  function makeCentrioleBarrel() {
    const b = new THREE.Group();
    const tubG = new THREE.CylinderGeometry(0.011, 0.011, 0.24, 6);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      for (let t = 0; t < 3; t++) {
        const r = 0.048 + t * 0.015;
        const m = new THREE.Mesh(tubG, cenMat);
        m.position.set(Math.cos(a + t * 0.08) * r, 0, Math.sin(a + t * 0.08) * r);
        b.add(m);
      }
    }
    return b;
  }
  const c1 = makeCentrioleBarrel();
  const c2 = makeCentrioleBarrel();
  c2.rotation.z = Math.PI / 2; c2.position.set(0.14, -0.05, 0.05);
  sentroGrp.add(c1, c2);
  sentroGrp.position.set(0.55, 0.28, -0.15);

  const riboGrp = new THREE.Group();
  const rMat = makeOrganicMaterial('ribosome');
  [[-0.35, -0.2, 0.65], [0.35, -0.1, 0.62], [-0.72, 0.18, 0.3], [0.22, 0.22, -0.72], [-0.45, 0.05, -0.68]].forEach((pos) => {
    // Subunit besar + kecil
    const subL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), rMat);
    const subS = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), rMat);
    subS.position.set(0, 0.04, 0);
    const unit = new THREE.Group();
    unit.add(subL, subS);
    unit.position.set(...pos);
    riboGrp.add(unit);
  });

  vHewan.registerPart({
    id: 'membran-plasma', mesh: memHewan, nameId: 'Membran Plasma', nameLatin: 'Membrana cellularis',
    layer: 'Selubung Sel', color: '#f59e0b', explodeVec: [0, -0.9, 0], detachVec: [0, -1.9, 0.5], pinAnchor: [1.55, -0.1, 0.4],
    structure: 'Lapisan ganda fosfolipid (fluid mosaic) yang bersifat selektif permeabel, lentur, tanpa dinding sel.',
    func: 'Melindungi isi sel, mengatur lalu lintas keluar-masuk ion/molekul, dan menerima sinyal ekstraseluler.',
    clinical: 'Kerusakan integritas membran menyebabkan kebocoran enzim intraseluler dan lisis sel.'
  });
  vHewan.registerPart({
    id: 'sitoplasma', mesh: sitoHewan, nameId: 'Sitoplasma (Sitosol)', nameLatin: 'Cytoplasma',
    layer: 'Matriks Sel', color: '#38bdf8', explodeVec: [0, -0.45, 0], detachVec: [-2.1, -1.1, 0.2], pinAnchor: [-1.25, -0.15, 0.7],
    structure: 'Cairan koloid transparan yang tersusun atas air, garam mineral, protein terlarut, dan sitoskeleton.',
    func: 'Media suspensi organel sekaligus tempat berlangsungnya jalur metabolisme penting seperti glikolisis.',
    clinical: 'Perubahan pH atau tekanan osmotik sitosol langsung mengganggu kerja enzim sel.'
  });
  vHewan.registerPart({
    id: 'nukleus', mesh: nucHewan, nameId: 'Nukleus & Nukleolus', nameLatin: 'Nucleus & Nucleolus',
    layer: 'Pusat Genetik', color: '#7e22ce', explodeVec: [0, 1.15, 0], detachVec: [0, 2.0, -0.2], pinAnchor: [0, 0.55, -0.1],
    structure: 'Organel terbesar bermembran ganda dengan pori nukleus; di dalamnya terdapat kromatin DNA dan anak inti (nukleolus).',
    func: 'Mengendalikan seluruh aktivitas sel, menyimpan materi genetik DNA, dan merakit subunit ribosom di nukleolus.',
    clinical: 'Mutasi DNA inti atau kerusakan gen pengatur siklus sel dapat memicu pertumbuhan sel kanker.'
  });
  vHewan.registerPart({
    id: 're-kasar', mesh: rekHewan, nameId: 'Retikulum Endoplasma Kasar', nameLatin: 'Reticulum endoplasmicum granulosum',
    layer: 'Sistem Endomembran', color: '#0284c7', explodeVec: [-0.85, 0.55, 0.4], detachVec: [-2.05, 0.9, 0.6], pinAnchor: [-0.45, 0.18, 0.45],
    structure: 'Kantong membran pipih (sisterna) yang menyambung dengan membran luar nukleus dan ditempeli ribuan ribosom.',
    func: 'Mensintesis dan melipat protein sekretori, protein membran, serta enzim lisosom sebelum dikirim ke Badan Golgi.',
    clinical: 'Stres RE akibat penumpukan protein salah lipat terkait dengan penyakit neurodegeneratif & diabetes.'
  });
  vHewan.registerPart({
    id: 're-halus', mesh: rehHewan, nameId: 'Retikulum Endoplasma Halus', nameLatin: 'Reticulum endoplasmicum agranulosum',
    layer: 'Sistem Endomembran', color: '#38bdf8', explodeVec: [-1.1, 0.15, 0.6], detachVec: [-2.25, 0.1, 0.9], pinAnchor: [-0.75, 0.05, 0.5],
    structure: 'Jaringan tubulus bermembran tanpa ribosom yang bercabang di sekitar RE Kasar.',
    func: 'Sintesis lipid/fosfolipid/hormon steroid, detoksifikasi racun & obat di sel hati, serta menyimpan ion Ca²⁺ di otot.',
    clinical: 'Sel hati peminum alkohol mengalami proliferasi RE Halus untuk meningkatkan kapasitas detoksifikasi.'
  });
  vHewan.registerPart({
    id: 'golgi', mesh: golgiHewan, nameId: 'Badan Golgi', nameLatin: 'Apparatus Golgianus',
    layer: 'Sistem Endomembran', color: '#d97706', explodeVec: [1.1, 0.4, 0.5], detachVec: [2.2, 0.75, 0.7], pinAnchor: [0.95, 0.15, 0.45],
    structure: 'Tumpukan 4–8 kantong membran pipih (diktiostoma) dengan sisi cis (penerima) dan trans (pengirim vesikula).',
    func: 'Memodifikasi, menyortir, mengemas protein dan lipid ke dalam vesikula untuk sekresi atau dikirim ke organel target.',
    clinical: 'Disfungsi pengiriman enzim di Badan Golgi menyebabkan penyakit penyimpanan lisosomal.'
  });
  vHewan.registerPart({
    id: 'mitokondria', mesh: mitoHewanGrp, nameId: 'Mitokondria', nameLatin: 'Mitochondrion',
    layer: 'Organel Energi', color: '#ea580c', explodeVec: [0.95, 0.6, -0.7], detachVec: [2.05, -0.35, -0.6], pinAnchor: [-0.95, 0.15, -0.25],
    structure: 'Organel bermembran ganda lonjong dengan membran dalam berlekuk-lekuk membentuk krista serta memiliki DNA sendiri.',
    func: 'Pembangkit energi sel (ATP) melalui respirasi aerobik (Siklus Krebs dan fosforilasi oksidatif di krista).',
    clinical: 'Kerusakan DNA mitokondria menyebabkan kelelahan otot berat (miopati mitokondrial).'
  });
  vHewan.registerPart({
    id: 'lisosom', mesh: lisoGrp, nameId: 'Lisosom', nameLatin: 'Lysosoma',
    layer: 'Pencernaan Intrasel', color: '#db2777', explodeVec: [0.3, 0.5, 1.05], detachVec: [1.1, -0.95, 1.4], pinAnchor: [0.45, 0.25, 0.85],
    structure: 'Vesikula bermembran tunggal berisi ±50 jenis enzim hidrolitik asam (protease, nuklease, lipase).',
    func: 'Mencerna makromolekul makanan (fagositosis), mendaur ulang organel usang (autofagi), dan autolisis sel rusak.',
    clinical: 'Mutasi enzim pemecah lipid di lisosom memicu penyakit Tay-Sachs yang merusak sel saraf.'
  });
  vHewan.registerPart({
    id: 'sentrosom', mesh: sentroGrp, nameId: 'Sentrosom & Sentriol', nameLatin: 'Centrosoma',
    layer: 'Organel Pembelahan', color: '#eab308', explodeVec: [0.7, 0.95, -0.2], detachVec: [1.65, 1.55, 0.1], pinAnchor: [0.6, 0.38, -0.12],
    structure: 'Sepasang silinder mikrotubulus (9 triplet) yang tersusun saling tegak lurus (hanya khas pada sel hewan).',
    func: 'Mengorganisasi benang spindel (gelendong pembelahan) untuk menarik kromatid ke kutub berlawanan saat mitosis/meiosis.',
    clinical: 'Jumlah sentrosom berlebih dapat menyebabkan pembagian kromosom kacau (aneuploidi).'
  });
  vHewan.registerPart({
    id: 'ribosom', mesh: riboGrp, nameId: 'Ribosom Bebas', nameLatin: 'Ribosoma',
    layer: 'Sintesis Protein', color: '#0f766e', explodeVec: [-0.35, 0.7, 0.75], detachVec: [-1.45, 1.45, 0.95], pinAnchor: [-0.35, -0.1, 0.65],
    structure: 'Partikel padat non-membran yang tersusun atas rRNA dan protein (subunit besar dan kecil).',
    func: 'Menerjemahkan kode genetik mRNA (translasi) menjadi rantai polipeptida/protein untuk kebutuhan sitoplasma.',
    clinical: 'Beberapa antibiotik (seperti streptomisin) bekerja dengan menghambat ribosom bakteri tanpa merusak ribosom manusia.'
  });
  vHewan.finalize();

  /* =======================================================================
     2. SEL TUMBUHAN 3D (LEPAS-PASANG 10 ORGANEL)
     ======================================================================= */
  const vTumbuhan = createViewer({
    stage: 'stage-tumbuhan',
    toolbar: 'tb-tumbuhan',
    challenge: 'chal-tumbuhan',
    partList: 'parts-tumbuhan',
    inspector: 'insp-tumbuhan',
    badge: '🌿 Sel Tumbuhan 3D Realistik (Dinding Sel, Kloroplas, Vakuola)',
    cam: { pos: [0.8, 2.5, 5.05], target: [0, 0, 0] }
  });

  // Dinding sel heksagonal tebal ber-bevel + saluran plasmodesmata nyata
  const wallTumb = new THREE.Group();
  const wallShell = makeHexCellWallMesh(1.94, 1.76, 1.32, makeOrganicMaterial('cellulose'));
  const wallBase = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.92, 0.16, 6), makeOrganicMaterial('cellulose'));
  wallBase.rotation.y = Math.PI / 6;
  wallBase.position.y = -0.62;
  const pdesMat = makeOrganicMaterial('golgi');
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 8), pdesMat);
    ch.rotation.z = Math.PI / 2;
    ch.rotation.y = -ang;
    ch.position.set(Math.cos(ang) * 1.65, 0, Math.sin(ang) * 1.65);
    wallTumb.add(ch);
  }
  wallTumb.add(wallShell, wallBase);

  const memTumb = makeHexCellWallMesh(1.74, 1.68, 1.24, makeOrganicMaterial('membrane', { color: 0xfbbf24, transparent: true, opacity: 0.68, depthWrite: false }));

  const sitoTumb = new THREE.Mesh(
    new THREE.CylinderGeometry(1.66, 1.66, 1.15, 6),
    makeOrganicMaterial('cytoplasm', { transparent: true, opacity: 0.18, depthWrite: false })
  );
  sitoTumb.position.y = -0.02;

  // Vakuola sentral besar
  const vakuolaMesh = new THREE.Mesh(
    makeOrganicBlob(0.75, 0.52, 0.62, 28, 3, 0.08),
    makeOrganicMaterial('vacuole', { transparent: true, opacity: 0.62, depthWrite: false })
  );
  vakuolaMesh.position.set(-0.32, 0.02, -0.05);

  const nucTumb = buildNucleus(0.95);
  nucTumb.position.set(0.85, 0.12, -0.25);

  const reTumb = buildRoughER(0.82, true);
  reTumb.position.set(0.75, 0.05, 0.05);

  const golgiTumb = buildGolgi(0.85);
  golgiTumb.position.set(0.45, -0.1, 0.85);

  const mitoTumb = new THREE.Group();
  const mt1 = buildMitochondria(0.85); mt1.position.set(-0.15, 0.05, 0.98);
  const mt2 = buildMitochondria(0.78); mt2.position.set(0.85, -0.15, 0.55); mt2.rotation.y = 0.8;
  mitoTumb.add(mt1, mt2);

  const kloroGrp = new THREE.Group();
  [[-1.08, 0.18, 0.52], [-1.05, 0.05, -0.58], [0.22, 0.2, -1.05]].forEach((pos, idx) => {
    const kl = buildChloroplast(1.05);
    kl.position.set(...pos);
    kl.rotation.y = idx * 0.9;
    kloroGrp.add(kl);
  });

  const amiloGrp = new THREE.Group();
  const amMat = makeOrganicMaterial('valve', { color: 0xfef3c7 });
  [[-0.85, -0.28, 0.68], [-0.45, -0.32, -0.88]].forEach((pos) => {
    const am = new THREE.Mesh(makeOrganicBlob(0.16, 0.12, 0.14, 16, pos[0] * 5), amMat);
    am.position.set(...pos);
    amiloGrp.add(am);
  });

  vTumbuhan.registerPart({
    id: 'dinding-sel', mesh: wallTumb, nameId: 'Dinding Sel & Plasmodesmata', nameLatin: 'Paries cellularis',
    layer: 'Pelindung Kaku (Khas Tumbuhan)', color: '#15803d', explodeVec: [0, -0.95, 0], detachVec: [0, -2.0, 0.4], pinAnchor: [1.65, 0.4, 0],
    structure: 'Lapisan kaku tersusun atas serat selulosa, hemiselulosa, dan pektin, dilengkapi saluran pori plasmodesmata antar-sel.',
    func: 'Memberi bentuk polihedral tetap, melindungi sel dari pecah (lisis) saat menyerap air banyak, serta menghubungkan sitoplasma antarsel via plasmodesmata.',
    clinical: 'Dinding sel kaku membuat tumbuhan tegak melalui tekanan turgor tanpa memerlukan rangka tulang.'
  });
  vTumbuhan.registerPart({
    id: 'membran-tumbuhan', mesh: memTumb, nameId: 'Membran Plasma', nameLatin: 'Membrana cellularis',
    layer: 'Selubung Dalam', color: '#fbbf24', explodeVec: [0, -0.55, 0], detachVec: [-2.2, -1.3, 0.3], pinAnchor: [-1.45, 0.35, 0.6],
    structure: 'Lapisan fosfolipid tipis tepat di sebelah dalam dinding sel.',
    func: 'Mengatur transpor air dan zat terlarut; terlepas dari dinding sel saat terjadi plasmolisis di larutan hipertonik.',
    clinical: 'Terlepasnya membran ini menyebabkan tanaman layu jika kelebihan pupuk garam.'
  });
  vTumbuhan.registerPart({
    id: 'sitoplasma-tumbuhan', mesh: sitoTumb, nameId: 'Sitoplasma', nameLatin: 'Cytoplasma',
    layer: 'Matriks Sel', color: '#38bdf8', explodeVec: [0, -0.25, 0], detachVec: [2.2, -1.3, 0.3], pinAnchor: [0.3, -0.35, 1.2],
    structure: 'Sitosol tipis di tepi sel karena bagian tengah didominasi oleh vakuola sentral.',
    func: 'Mengalirkan organel (siklois/aliran sitoplasma) agar distribusi nutrien dan cahaya merata.',
    clinical: 'Aliran sitoplasma mempercepat pengangkutan hasil fotosintesis.'
  });
  vTumbuhan.registerPart({
    id: 'vakuola-sentral', mesh: vakuolaMesh, nameId: 'Vakuola Sentral (Tonoplas)', nameLatin: 'Vacuola centralis',
    layer: 'Cadangan & Turgor (Khas Tumbuhan)', color: '#06b6d4', explodeVec: [-0.55, 0.95, 0], detachVec: [-1.85, 1.55, 0.2], pinAnchor: [-0.32, 0.45, -0.05],
    structure: 'Kantung besar pengisi 50–80% volume sel tumbuhan dewasa yang dibungkus membran selektif tonoplas.',
    func: 'Menyimpan air, ion, pigmen antosianin, dan cadangan makanan serta menjaga tekanan turgor sel tetap kencang.',
    clinical: 'Saat kekurangan air, vakuola menyusut sehingga daun dan batang muda terkulai layu.'
  });
  vTumbuhan.registerPart({
    id: 'kloroplas', mesh: kloroGrp, nameId: 'Kloroplas (Grana & Stroma)', nameLatin: 'Chloroplastum',
    layer: 'Plastida Fotosintesis (Khas)', color: '#16a34a', explodeVec: [-1.1, 0.65, 0.35], detachVec: [-2.25, 0.65, 0.8], pinAnchor: [-1.08, 0.28, 0.52],
    structure: 'Organel bermembran ganda berisi tumpukan cakram tilakoid (grana) berklorofil dan cairan stroma.',
    func: 'Menangkap energi foton cahaya matahari untuk menghasilkan glukosa dan O₂ melalui fotosintesis.',
    clinical: 'Defisiensi magnesium (Mg²⁺) menghambat pembentukan klorofil sehingga daun menguning (klorosis).'
  });
  vTumbuhan.registerPart({
    id: 'nukleus-tumbuhan', mesh: nucTumb, nameId: 'Nukleus & Nukleolus', nameLatin: 'Nucleus',
    layer: 'Pusat Genetik', color: '#7e22ce', explodeVec: [0.95, 0.95, -0.2], detachVec: [2.15, 1.45, -0.2], pinAnchor: [0.85, 0.5, -0.25],
    structure: 'Inti sel bermembran ganda yang terdorong ke tepi sel oleh vakuola sentral besar.',
    func: 'Mengatur ekspresi gen, pembelahan sel meristem, dan seluruh aktivitas metabolik tumbuhan.',
    clinical: 'Poliploidi (penggandaan set kromosom inti) sering dimanfaatkan untuk menghasilkan buah tanpa biji berukuran besar.'
  });
  vTumbuhan.registerPart({
    id: 're-tumbuhan', mesh: reTumb, nameId: 'Retikulum Endoplasma', nameLatin: 'Reticulum endoplasmicum',
    layer: 'Sistem Endomembran', color: '#0284c7', explodeVec: [1.0, 0.35, 0.3], detachVec: [2.25, 0.35, 0.6], pinAnchor: [0.75, 0.15, 0.25],
    structure: 'Jaringan membran sisterna yang berhubungan erat dengan nukleus dan plasmodesmata.',
    func: 'Menyintesis protein membran, enzim dinding sel, dan lipid seluler.',
    clinical: 'Menghasilkan prekursor hormon auksin dan protein transpor.'
  });
  vTumbuhan.registerPart({
    id: 'golgi-tumbuhan', mesh: golgiTumb, nameId: 'Badan Golgi (Diktiosom)', nameLatin: 'Dictyosoma',
    layer: 'Sistem Endomembran', color: '#d97706', explodeVec: [0.55, 0.35, 1.0], detachVec: [1.45, 0.65, 1.55], pinAnchor: [0.45, 0.1, 0.85],
    structure: 'Tumpukan sisterna pipih penghasil vesikula sekresi.',
    func: 'Menyintesis polisakarida non-selulosa (hemiselulosa & pektin) untuk membentuk lempeng sel baru saat sitokinesis.',
    clinical: 'Tanpa diktiosom, dinding pemisah dua sel anak saat pembelahan sel tumbuhan tidak dapat terbentuk.'
  });
  vTumbuhan.registerPart({
    id: 'mitokondria-tumbuhan', mesh: mitoTumb, nameId: 'Mitokondria', nameLatin: 'Mitochondrion',
    layer: 'Organel Energi', color: '#ea580c', explodeVec: [0.15, 0.6, 1.05], detachVec: [0.1, 1.25, 1.65], pinAnchor: [-0.15, 0.15, 0.98],
    structure: 'Organel bermembran ganda dengan lipatan krista di dalamnya.',
    func: 'Menghasilkan ATP melalui respirasi seluler terutama pada malam hari dan di jaringan non-fotosintetik seperti akar.',
    clinical: 'Akar yang tergenang air kekurangan O₂ sehingga respirasi mitokondria terhenti dan akar membusuk.'
  });
  vTumbuhan.registerPart({
    id: 'amiloplas', mesh: amiloGrp, nameId: 'Amiloplas (Leukoplas)', nameLatin: 'Amyloplastum',
    layer: 'Plastida Penyimpan (Khas)', color: '#fde68a', explodeVec: [-0.65, -0.35, 0.95], detachVec: [-1.55, -0.5, 1.5], pinAnchor: [-0.85, -0.15, 0.68],
    structure: 'Plastida tidak berwarna yang padat berisi butiran cadangan pati (amilum).',
    func: 'Menyimpan cadangan karbohidrat hasil fotosintesis serta berperan sebagai statolit (sensor gravitasi di ujung akar).',
    clinical: 'Sangat melimpah pada umbi kentang, singkong, dan biji padi-padian.'
  });
  vTumbuhan.finalize();

  /* =======================================================================
     3. MEMBRAN FOSFOLIPID BILAYER 3D (LEPAS-PASANG 7 KOMPONEN)
     ======================================================================= */
  const vMembran = createViewer({
    stage: 'stage-membran',
    toolbar: 'tb-membran',
    challenge: 'chal-membran',
    partList: 'parts-membran',
    inspector: 'insp-membran',
    badge: '🧱 Model Mosaik Fluida Fosfolipid Bilayer 3D',
    cam: { pos: [1.6, 1.35, 4.6], target: [0, 0, 0] }
  });

  const headMat = makeOrganicMaterial('golgi', { color: 0xf59e0b, clearcoat: 0.75 });
  const tailMat = makeOrganicMaterial('membrane', { color: 0xfde047, roughness: 0.45 });
  const protIntMat = makeOrganicMaterial('er', { color: 0x2563eb, clearcoat: 0.65 });
  const protPerMat = makeOrganicMaterial('lysosome', { color: 0xec4899 });
  const glikoMat = makeOrganicMaterial('chloroplast', { color: 0x22c55e });
  const kolMat = makeOrganicMaterial('centriole', { color: 0xf97316 });

  const layerTop = new THREE.Group();
  const layerBot = new THREE.Group();
  const lipidTails = [];

  const hGeo = new THREE.SphereGeometry(0.115, 16, 12);
  // Ekor asam lemak bergelombang (tak jenuh) via TubeGeometry
  const tailCurveTop1 = makeTube([[0, 0.56, 0], [-0.03, 0.42, 0.02], [0.02, 0.25, -0.02], [-0.02, 0.08, 0.01]], 0.02, 10, 6);
  const tailCurveTop2 = makeTube([[0.05, 0.56, 0], [0.07, 0.40, -0.02], [0.03, 0.22, 0.03], [0.08, 0.08, 0]], 0.02, 10, 6);
  const tailCurveBot1 = makeTube([[0, -0.56, 0], [-0.03, -0.42, -0.02], [0.02, -0.25, 0.02], [-0.02, -0.08, -0.01]], 0.02, 10, 6);
  const tailCurveBot2 = makeTube([[0.05, -0.56, 0], [0.07, -0.40, 0.02], [0.03, -0.22, -0.03], [0.08, -0.08, 0]], 0.02, 10, 6);

  for (let gx = -4; gx <= 4; gx++) {
    for (let gz = -2; gz <= 2; gz++) {
      if ((Math.abs(gx) <= 0.5 && Math.abs(gz) <= 0.5) || (gx === 2 && gz === 0)) continue;
      const x = gx * 0.34, z = gz * 0.34;

      const topUnit = new THREE.Group();
      const ht = new THREE.Mesh(hGeo, headMat);
      ht.position.y = 0.62;
      const t1 = new THREE.Mesh(tailCurveTop1, tailMat);
      const t2 = new THREE.Mesh(tailCurveTop2, tailMat);
      topUnit.add(ht, t1, t2);
      topUnit.position.set(x, 0, z);
      layerTop.add(topUnit);
      lipidTails.push({ unit: topUnit, baseX: x, baseZ: z, phase: gx * 0.7 + gz * 1.1 });

      const botUnit = new THREE.Group();
      const hb = new THREE.Mesh(hGeo, headMat);
      hb.position.y = -0.62;
      const b1 = new THREE.Mesh(tailCurveBot1, tailMat);
      const b2 = new THREE.Mesh(tailCurveBot2, tailMat);
      botUnit.add(hb, b1, b2);
      botUnit.position.set(x, 0, z);
      layerBot.add(botUnit);
      lipidTails.push({ unit: botUnit, baseX: x, baseZ: z, phase: gx * 0.7 + gz * 1.1 + 1.5 });
    }
  }

  // Protein Integral (Kanal Heliks Transmembran berlubang)
  const kanalMesh = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const sub = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 1.08, 10, 16), protIntMat);
    sub.position.set(Math.cos(ang) * 0.19, 0, Math.sin(ang) * 0.19);
    sub.rotation.z = Math.sin(ang) * 0.08;
    kanalMesh.add(sub);
  }

  // Protein Perifer
  const periferMesh = new THREE.Mesh(makeOrganicBlob(0.38, 0.18, 0.28, 22, 4), protPerMat);
  periferMesh.position.set(-0.95, -0.82, 0.45);

  // Glikoprotein dengan rantai cincin heksosa gula bercabang
  const glikoprotGrp = new THREE.Group();
  const gpBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 1.0, 10, 16), protIntMat);
  gpBase.position.set(0.68, 0, 0);
  glikoprotGrp.add(gpBase);
  const hexGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.025, 6);
  for (let c = 0; c < 4; c++) {
    const sug = new THREE.Mesh(hexGeo, glikoMat);
    sug.rotation.x = Math.PI / 2;
    sug.position.set(0.68 + (c % 2) * 0.09, 0.75 + c * 0.12, (c > 1 ? 0.07 : -0.03));
    glikoprotGrp.add(sug);
  }

  // Glikolipid dengan rantai cincin gula
  const glikolipGrp = new THREE.Group();
  const glHead = new THREE.Mesh(hGeo, headMat); glHead.position.set(-0.85, 0.62, -0.34);
  glikolipGrp.add(glHead);
  for (let c = 0; c < 3; c++) {
    const sug = new THREE.Mesh(hexGeo, glikoMat);
    sug.rotation.x = Math.PI / 2;
    sug.position.set(-0.85 - c * 0.07, 0.78 + c * 0.11, -0.34);
    glikolipGrp.add(sug);
  }

  // Kolesterol: 4 cincin steroid menyatu (bukan BoxGeometry)
  const kolGrp = new THREE.Group();
  [[-0.51, 0.28, 0.17], [1.02, -0.25, -0.17]].forEach((pos) => {
    const sterol = new THREE.Group();
    for (let r = 0; r < 4; r++) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.032, r === 3 ? 5 : 6), kolMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set((r % 2) * 0.07, (r - 1.5) * 0.085, 0);
      sterol.add(ring);
    }
    sterol.position.set(...pos);
    sterol.rotation.z = 0.12;
    kolGrp.add(sterol);
  });

  vMembran.registerPart({
    id: 'lapisan-atas', mesh: layerTop, nameId: 'Fosfolipid Lapisan Luar', nameLatin: 'Stratum externum',
    layer: 'Fosfolipid Bilayer', color: '#f59e0b', explodeVec: [0, 0.65, 0], detachVec: [0, 1.35, 0], pinAnchor: [-1.1, 0.62, 0.3],
    structure: 'Kepala fosfat hidrofilik (suka air) menghadap cairan luar sel dengan dua ekor asam lemak hidrofobik ke dalam.',
    func: 'Membentuk sawar selektif permeabel terhadap molekul polar dan ion bermuatan.',
    clinical: 'Membran bersifat fluid (dinamis) sehingga fosfolipid dapat bergeser lateral jutaan kali per detik.'
  });
  vMembran.registerPart({
    id: 'lapisan-bawah', mesh: layerBot, nameId: 'Fosfolipid Lapisan Dalam', nameLatin: 'Stratum internum',
    layer: 'Fosfolipid Bilayer', color: '#eab308', explodeVec: [0, -0.65, 0], detachVec: [0, -1.35, 0], pinAnchor: [1.1, -0.62, 0.3],
    structure: 'Kepala fosfat hidrofilik menghadap sitosol dan ekor hidrofobik saling berhadapan di inti bilayer.',
    func: 'Menstabilkan komposisi internal sitoplasma serta menambatkan protein sinyal intraseluler.',
    clinical: 'Perubahan susunan fosfolipid pada membran sel apoptosis menjadi sinyal "makan saya" bagi makrofag.'
  });
  vMembran.registerPart({
    id: 'protein-kanal', mesh: kanalMesh, nameId: 'Protein Integral (Kanal Ion)', nameLatin: 'Proteinum integrale',
    layer: 'Protein Transmembran', color: '#2563eb', explodeVec: [0, 0.3, 0.95], detachVec: [0, 0.9, 1.5], pinAnchor: [0, 0.55, 0],
    structure: 'Protein menembus seluruh ketebalan bilayer dengan celah hidrofilik di bagian tengahnya.',
    func: 'Menjadi saluran difusi terfasilitasi bagi ion (Na⁺, K⁺, Cl⁻), air (akuaporin), dan glukosa.',
    clinical: 'Mutasi protein kanal Cl⁻ (CFTR) menimbulkan penyakit fibrosis kistik pada paru-paru.'
  });
  vMembran.registerPart({
    id: 'protein-perifer', mesh: periferMesh, nameId: 'Protein Perifer', nameLatin: 'Proteinum periphericum',
    layer: 'Permukaan Membran', color: '#ec4899', explodeVec: [-0.8, -0.65, 0.5], detachVec: [-1.7, -1.25, 0.6], pinAnchor: [-0.95, -0.82, 0.45],
    structure: 'Protein yang menempel di permukaan sitosolik atau ekstraseluler tanpa menembus inti hidrofobik.',
    func: 'Menambat filamen sitoskeleton dan berfungsi sebagai enzim/pembawa sinyal sekunder intraseluler.',
    clinical: 'Spektrin (protein perifer eritrosit) menjaga bentuk bikonkaf sel darah merah tetap elastis.'
  });
  vMembran.registerPart({
    id: 'glikoprotein', mesh: glikoprotGrp, nameId: 'Glikoprotein', nameLatin: 'Glycoproteinum',
    layer: 'Identitas Sel', color: '#22c55e', explodeVec: [0.85, 0.65, 0], detachVec: [1.85, 1.15, 0.4], pinAnchor: [0.72, 1.0, 0],
    structure: 'Protein integral yang mengikat rantai oligosakarida bercabang di sisi luar membran.',
    func: 'Berperan sebagai penanda identitas sel ("sidik jari sel") untuk pengenalan imun dan perlekatan antar-sel.',
    clinical: 'Antigen golongan darah ABO dan reseptor masuknya virus berada pada gugus glikoprotein/glikolipid.'
  });
  vMembran.registerPart({
    id: 'glikolipid', mesh: glikolipGrp, nameId: 'Glikolipid', nameLatin: 'Glycolipidum',
    layer: 'Identitas Sel', color: '#4ade80', explodeVec: [-0.85, 0.75, -0.4], detachVec: [-1.75, 1.25, -0.6], pinAnchor: [-0.92, 0.95, -0.34],
    structure: 'Lipid membran pada lapisan luar yang berikatan kovalen dengan rantai gula pendek.',
    func: 'Menstabilkan membran melalui ikatan hidrogen dengan molekul air dan membantu pengenalan antar-sel.',
    clinical: 'Melimpah pada selubung mielin sel saraf untuk membantu konduksi impuls.'
  });
  vMembran.registerPart({
    id: 'kolesterol', mesh: kolGrp, nameId: 'Kolesterol Membran', nameLatin: 'Cholesterolum',
    layer: 'Penyangga Fluiditas', color: '#f97316', explodeVec: [0.45, 0, -0.85], detachVec: [1.8, -0.35, -1.1], pinAnchor: [-0.51, 0.28, 0.17],
    structure: 'Molekul steroid cincin kaku yang terselip di antara ekor asam lemak fosfolipid.',
    func: 'Menjadi penyangga fluiditas: mencegah membran membeku pada suhu dingin dan mencegah terlalu cair pada suhu panas.',
    clinical: 'Ketidakseimbangan rasio kolesterol membran mengubah fleksibilitas sel darah dan saraf.'
  });
  vMembran.finalize();

  let memTemp = 37;
  const tempSlider = document.getElementById('m-temp');
  const tempOut = document.getElementById('o-temp');
  const tempStat = document.getElementById('rm-stat');
  if (tempSlider) {
    tempSlider.addEventListener('input', () => {
      memTemp = Number(tempSlider.value);
      if (tempOut) tempOut.textContent = memTemp + ' °C';
      if (tempStat) {
        tempStat.textContent = memTemp < 15 ? 'Kaku / Viskositas Tinggi'
                             : memTemp > 40 ? 'Sangat Cair / Rentan Bocor'
                             : 'Optimum (Mosaik Fluida)';
      }
    });
  }

  vMembran.onFrame((t) => {
    const amp = 0.008 + (memTemp / 45) * 0.032;
    const spd = 1.5 + (memTemp / 45) * 4.0;
    for (let i = 0; i < lipidTails.length; i++) {
      const it = lipidTails[i];
      it.unit.position.y = Math.sin(t * spd + it.phase) * amp;
      it.unit.rotation.z = Math.cos(t * spd * 0.8 + it.phase) * amp * 1.4;
    }
  });

  /* =======================================================================
     4. SIMULASI TRANSPOR MEMBRAN 3D (DIFUSI, OSMOSIS, POMPA Na+/K+)
     ======================================================================= */
  const vTranspor = createViewer({
    stage: 'stage-transpor',
    dissectable: false,
    badge: '💧 Simulasi Transpor Membran 3D · Arah & Pintu Keluar-Masuk Akurat',
    cam: { pos: [0, 0.75, 4.9], target: [0, 0, 0] }
  });

  // Label orientasi ruang Ekstrasel (Atas) vs Intrasel (Bawah) di viewport 3D
  const trWrap = document.querySelector('#stage-transpor .bio3d-wrap');
  const trTopTag = document.createElement('div');
  const trBotTag = document.createElement('div');
  if (trWrap) {
    trTopTag.style.cssText = 'position:absolute;top:46px;left:50%;transform:translateX(-50%);z-index:5;pointer-events:none;font-size:11px;font-weight:800;letter-spacing:.05em;padding:3px 10px;border-radius:999px;background:rgba(15,23,42,.82);color:#99f6e4;border:1px solid rgba(45,212,191,.35);white-space:nowrap;';
    trBotTag.style.cssText = 'position:absolute;bottom:10px;left:50%;transform:translateX(-50%);z-index:5;pointer-events:none;font-size:11px;font-weight:800;letter-spacing:.05em;padding:3px 10px;border-radius:999px;background:rgba(15,23,42,.82);color:#fde68a;border:1px solid rgba(251,191,36,.35);white-space:nowrap;';
    trWrap.append(trTopTag, trBotTag);
  }

  function makeMiniBilayer(gapHalfWidth) {
    const g = new THREE.Group();
    const hG = new THREE.SphereGeometry(0.085, 12, 10);
    const tG = new THREE.CylinderGeometry(0.018, 0.016, 0.34, 6);
    const mH = makeOrganicMaterial('golgi', { color: 0xf59e0b, clearcoat: 0.7 });
    const mT = makeOrganicMaterial('membrane', { color: 0xfde047, roughness: 0.45 });
    for (let ix = -7; ix <= 7; ix++) {
      const x = ix * 0.25;
      if (Math.abs(x) < gapHalfWidth) continue;
      for (let iz = -2; iz <= 2; iz++) {
        const z = iz * 0.25;
        const topH = new THREE.Mesh(hG, mH); topH.position.set(x, 0.40, z);
        const topT1 = new THREE.Mesh(tG, mT); topT1.position.set(x - 0.03, 0.20, z);
        const topT2 = new THREE.Mesh(tG, mT); topT2.position.set(x + 0.03, 0.20, z);
        const botH = new THREE.Mesh(hG, mH); botH.position.set(x, -0.40, z);
        const botT1 = new THREE.Mesh(tG, mT); botT1.position.set(x - 0.03, -0.20, z);
        const botT2 = new THREE.Mesh(tG, mT); botT2.position.set(x + 0.03, -0.20, z);
        g.add(topH, topT1, topT2, botH, botT1, botT2);
      }
    }
    return g;
  }

  // ---------- MODE 1: DIFUSI SEDERHANA (lewat bilayer) & TERFASILITASI (lewat pori kanal) ----------
  const grpDifusi = new THREE.Group();
  grpDifusi.add(makeMiniBilayer(0.42));

  // Protein Kanal berlubang di x=0, z=0
  const chanMat = makeOrganicMaterial('er', { color: 0x0284c7, clearcoat: 0.65 });
  const chanWall = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.92, 24, 1, true), chanMat);
  const chanRimTop = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.065, 12, 24), chanMat);
  chanRimTop.rotation.x = Math.PI / 2; chanRimTop.position.y = 0.45;
  const chanRimBot = chanRimTop.clone();
  chanRimBot.position.y = -0.45;
  grpDifusi.add(chanWall, chanRimTop, chanRimBot);

  // 10 molekul nonpolar kecil (O2/CO2) menembus langsung bilayer di |x| > 0.65 (ATAS -> BAWAH)
  const simpleDiff = [];
  const smGeo = new THREE.SphereGeometry(0.048, 12, 10);
  const smMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x16a34a, emissiveIntensity: 0.5 });
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(smGeo, smMat);
    const side = i % 2 === 0 ? -1 : 1;
    const x0 = side * (0.68 + ((i * 0.19) % 0.95));
    const z0 = ((i % 3) - 1) * 0.25;
    grpDifusi.add(m);
    simpleDiff.push({ mesh: m, x0, z0, t: i / 10 });
  }

  // 10 molekul polar/glukosa melewati PORI PROTEIN KANAL di x=0, z=0 (ATAS -> BAWAH)
  const facDiff = [];
  const fcGeo = new THREE.SphereGeometry(0.068, 14, 12);
  const fcMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0d9488, emissiveIntensity: 0.55 });
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(fcGeo, fcMat);
    const xStart = ((i % 5) - 2) * 0.35;
    const zStart = ((i % 3) - 1) * 0.22;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(xStart, 1.38, zStart),
      new THREE.Vector3(xStart * 0.35, 0.78, zStart * 0.35),
      new THREE.Vector3(0, 0.46, 0),
      new THREE.Vector3(0, 0.0, 0),
      new THREE.Vector3(0, -0.46, 0),
      new THREE.Vector3(-xStart * 0.35, -0.82, -zStart * 0.35),
      new THREE.Vector3(-xStart * 0.7, -1.38, -zStart * 0.5)
    ]);
    grpDifusi.add(m);
    facDiff.push({ mesh: m, curve, t: i / 10 });
  }

  // 3 molekul latar belakang di sitoplasma (menunjukkan konsentrasi intrasel lebih rendah)
  const bgCyto = [];
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(fcGeo, fcMat);
    m.position.set((i - 1) * 0.9, -1.15, (i % 2) * 0.3 - 0.15);
    grpDifusi.add(m);
    bgCyto.push({ mesh: m, x0: m.position.x, y0: m.position.y, ph: i * 2.1 });
  }
  vTranspor.modelRoot.add(grpDifusi);

  // ---------- MODE 2: OSMOSIS (Eritrosit vs Sel Tumbuhan + Aliran H2O Nyata) ----------
  const grpOsmosis = new THREE.Group();
  grpOsmosis.visible = false;

  const ptsR = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 20, r = u * 0.68;
    const y = 0.08 + 0.15 * Math.sin(u * Math.PI) * (0.35 + 0.65 * u);
    ptsR.push(new THREE.Vector2(r, y));
  }
  for (let i = 20; i >= 0; i--) {
    const u = i / 20, r = u * 0.68;
    const y = -(0.08 + 0.15 * Math.sin(u * Math.PI) * (0.35 + 0.65 * u));
    ptsR.push(new THREE.Vector2(r, y));
  }
  const osRBC = new THREE.Mesh(new THREE.LatheGeometry(ptsR, 36), makeOrganicMaterial('bloodRed'));
  osRBC.position.set(-1.15, 0, 0);
  osRBC.rotation.x = 0.55;

  // Partikel pecah (hemolisis) saat sangat hipotonik
  const lysisDrops = [];
  const lyMat = makeOrganicMaterial('bloodRed');
  for (let i = 0; i < 8; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), lyMat);
    d.visible = false;
    grpOsmosis.add(d);
    lysisDrops.push({ mesh: d, ang: (i / 8) * Math.PI * 2 });
  }

  const osPlantGrp = new THREE.Group();
  osPlantGrp.position.set(1.15, 0, 0);
  const osWall = makeHexCellWallMesh(0.76, 0.68, 0.92, makeOrganicMaterial('cellulose', { transparent: true, opacity: 0.55, depthWrite: false }));
  const osWallBot = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.08, 6), makeOrganicMaterial('cellulose', { transparent: true, opacity: 0.45 }));
  osWallBot.rotation.y = Math.PI / 6; osWallBot.position.y = -0.44;
  const osProto = new THREE.Mesh(
    makeOrganicBlob(0.58, 0.40, 0.56, 24, 2, 0.04),
    makeOrganicMaterial('chloroplast', { transparent: true, opacity: 0.75 })
  );
  const osVac = new THREE.Mesh(
    makeOrganicBlob(0.38, 0.25, 0.36, 20, 4, 0.04),
    makeOrganicMaterial('vacuole', { transparent: true, opacity: 0.78 })
  );
  osPlantGrp.add(osWall, osWallBot, osProto, osVac);
  grpOsmosis.add(osRBC, osPlantGrp);

  // 24 molekul H2O (12 sekitar Eritrosit, 12 sekitar Sel Tumbuhan)
  const waterMols = [];
  const wGeo = new THREE.SphereGeometry(0.045, 10, 8);
  const wMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65 });
  for (let c = 0; c < 2; c++) {
    const cx = c === 0 ? -1.15 : 1.15;
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(wGeo, wMat);
      const ang = (i / 12) * Math.PI * 2;
      const elev = ((i % 3) - 1) * 0.35;
      const dir = new THREE.Vector3(Math.cos(ang), elev, Math.sin(ang)).normalize();
      grpOsmosis.add(m);
      waterMols.push({ mesh: m, cx, dir, phase: (i / 12), dirSign: i % 2 === 0 ? 1 : -1 });
    }
  }
  vTranspor.modelRoot.add(grpOsmosis);

  // ---------- MODE 3: TRANSPOR AKTIF (Pompa Na+/K+ ATPase 4-Tahap Berurutan) ----------
  const grpAktif = new THREE.Group();
  grpAktif.visible = false;
  grpAktif.add(makeMiniBilayer(0.46));

  // Protein pompa 2-lobus berengsel (E1 buka bawah <-> E2 buka atas)
  const pumpMat = makeOrganicMaterial('nucleus', { color: 0x7c3aed, clearcoat: 0.6 });
  const pumpLeft = new THREE.Group();
  pumpLeft.position.set(-0.24, 0, 0);
  const pLM = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.72, 12, 18), pumpMat);
  pumpLeft.add(pLM);

  const pumpRight = new THREE.Group();
  pumpRight.position.set(0.24, 0, 0);
  const pRM = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.72, 12, 18), pumpMat);
  pumpRight.add(pRM);
  grpAktif.add(pumpLeft, pumpRight);

  // Kompleks ATP (ADP kuning + Fosfat Pi merah-oranye) di sisi bawah sitoplasma
  const adpMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.10, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.65 })
  );
  const piMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.75 })
  );
  grpAktif.add(adpMesh, piMesh);

  const naIons = [], kIons = [];
  const naMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.55 });
  const kMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55 });
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), naMat);
    grpAktif.add(s);
    naIons.push(s);
  }
  for (let i = 0; i < 2; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), kMat);
    grpAktif.add(s);
    kIons.push(s);
  }
  vTranspor.modelRoot.add(grpAktif);

  let trMode = 'difusi';
  let trParam = 50;

  const trModeSel = document.getElementById('tr-mode');
  const trParamSlider = document.getElementById('tr-param');
  const trParamLbl = document.getElementById('lbl-tr-param');

  function updateTransporUI() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    if (trMode === 'difusi') {
      if (trParamLbl) trParamLbl.innerHTML = 'Gradien Konsentrasi Ekstrasel <output id="o-tr-param">' + trParam + '%</output>';
      trTopTag.textContent = '▲ EKSTRASEL (Konsentrasi Tinggi · Sumber Molekul)';
      trBotTag.textContent = '▼ INTRASEL / SITOPLASMA (Konsentrasi Rendah · Tujuan)';
      set('rt-arah', 'Ekstrasel (Atas) → Intrasel (Bawah)');
      set('rt-atp', '0 ATP (Transpor Pasif)');
      set('rt-hewan', trParam > 60 ? 'Difusi Cepat (O₂ & Kanal Glukosa)' : 'Difusi Sedang');
      set('rt-tumb', 'Menuruni Gradien Konsentrasi');
    } else if (trMode === 'osmosis') {
      const pct = (trParam / 25).toFixed(1);
      if (trParamLbl) trParamLbl.innerHTML = 'Konsentrasi Zat Terlarut Luar (NaCl) <output id="o-tr-param">' + pct + '%</output>';
      trTopTag.textContent = '💧 KIRI: Sel Hewan (Eritrosit) · KANAN: Sel Tumbuhan';
      const numPct = Number(pct);
      if (numPct < 0.7) {
        trBotTag.textContent = '⬇️ Air (H₂O) Mengalir MASUK ke Dalam Sel (Hipotonik)';
        set('rt-arah', 'Luar → Dalam Sel (Hipotonik)');
        set('rt-atp', '0 ATP (Osmosis)');
        set('rt-hewan', numPct <= 0.2 ? 'Pecah / Lisis!' : 'Membengkak');
        set('rt-tumb', 'Turgid (Tekanan Turgor Penuh)');
      } else if (numPct <= 1.2) {
        trBotTag.textContent = '🔁 Air (H₂O) Masuk = Keluar Seimbang (Isotonik ~0,9%)';
        set('rt-arah', 'Masuk = Keluar (Isotonik)');
        set('rt-atp', '0 ATP (Osmosis)');
        set('rt-hewan', 'Bikonkaf Normal');
        set('rt-tumb', 'Normal / Flaksid');
      } else {
        trBotTag.textContent = '⬆️ Air (H₂O) Mengalir KELUAR dari Sel (Hipertonik)';
        set('rt-arah', 'Dalam → Luar Sel (Hipertonik)');
        set('rt-atp', '0 ATP (Osmosis)');
        set('rt-hewan', 'Krenasi (Mengkerut)');
        set('rt-tumb', 'Plasmolisis (Membran Lepas)');
      }
    } else {
      if (trParamLbl) trParamLbl.innerHTML = 'Ketersediaan Energi ATP <output id="o-tr-param">' + trParam + '%</output>';
      trTopTag.textContent = '▲ EKSTRASEL · 3 Na⁺ Dikeluarkan ↑ | 2 K⁺ Diambil ↓';
      trBotTag.textContent = '▼ INTRASEL (Sitoplasma) · Tempat Pengikatan 3 Na⁺ & Hidrolisis ATP';
      set('rt-arah', '3 Na⁺ Keluar (↑) · 2 K⁺ Masuk (↓)');
      set('rt-atp', '1 ATP → ADP + Pi (Aktif)');
      set('rt-hewan', 'Memuat 3 Na⁺ (E1)');
      set('rt-tumb', 'Menjaga Gradien Ion Saraf/Otot');
    }
  }

  if (trModeSel) {
    trModeSel.addEventListener('change', () => {
      trMode = trModeSel.value;
      grpDifusi.visible = trMode === 'difusi';
      grpOsmosis.visible = trMode === 'osmosis';
      grpAktif.visible = trMode === 'aktif';
      updateTransporUI();
    });
  }
  if (trParamSlider) {
    trParamSlider.addEventListener('input', () => {
      trParam = Number(trParamSlider.value);
      updateTransporUI();
    });
  }
  updateTransporUI();

  function lerp(a, b, s) { return a + (b - a) * Math.max(0, Math.min(1, s)); }
  function smooth(s) { const c = Math.max(0, Math.min(1, s)); return c * c * (3 - 2 * c); }

  vTranspor.onFrame((t) => {
    if (trMode === 'difusi') {
      const spd = 0.08 + (trParam / 100) * 0.24;
      for (let i = 0; i < simpleDiff.length; i++) {
        const s = simpleDiff[i];
        s.t = (s.t + spd * 0.016) % 1;
        const y = lerp(1.38, -1.38, s.t);
        s.mesh.position.set(s.x0 + Math.sin(t * 2 + i) * 0.04, y, s.z0);
      }
      for (let i = 0; i < facDiff.length; i++) {
        const f = facDiff[i];
        f.t = (f.t + spd * 0.014) % 1;
        f.mesh.position.copy(f.curve.getPointAt(f.t));
      }
      for (let i = 0; i < bgCyto.length; i++) {
        const b = bgCyto[i];
        b.mesh.position.x = b.x0 + Math.sin(t * 1.4 + b.ph) * 0.12;
        b.mesh.position.y = b.y0 + Math.cos(t * 1.7 + b.ph) * 0.07;
      }
    } else if (trMode === 'osmosis') {
      const pct = trParam / 25;
      const pulse = 1 + Math.sin(t * 2.5) * 0.025;
      const isHipo = pct < 0.7;
      const isIso = pct >= 0.7 && pct <= 1.2;

      if (isHipo) {
        const swell = pct <= 0.2 ? 1.28 : 1.18;
        osRBC.scale.set(swell * pulse, 2.35 * pulse, swell * pulse);
        osProto.scale.set(1.07, 1.07, 1.07);
        osVac.scale.set(1.38, 1.38, 1.38);
        for (let i = 0; i < lysisDrops.length; i++) {
          const ld = lysisDrops[i];
          ld.mesh.visible = pct <= 0.2;
          if (ld.mesh.visible) {
            const rad = 0.55 + ((t * 0.6 + i * 0.12) % 0.45);
            ld.mesh.position.set(-1.15 + Math.cos(ld.ang) * rad, Math.sin(ld.ang) * rad * 0.5, Math.sin(ld.ang + 1) * 0.3);
          }
        }
      } else if (isIso) {
        osRBC.scale.set(1.0, 1.0, 1.0);
        osProto.scale.set(0.95, 0.95, 0.95);
        osVac.scale.set(0.95, 0.95, 0.95);
        lysisDrops.forEach((ld) => { ld.mesh.visible = false; });
      } else {
        const shrink = Math.max(0.55, 1 - (pct - 1.2) * 0.14);
        osRBC.scale.set(shrink, shrink * 0.78, shrink);
        osProto.scale.set(shrink * 0.82, shrink * 0.82, shrink * 0.82);
        osVac.scale.set(shrink * 0.52, shrink * 0.52, shrink * 0.52);
        lysisDrops.forEach((ld) => { ld.mesh.visible = false; });
      }

      // Aliran molekul air H2O: masuk (hipotonik), seimbang (isotonik), keluar (hipertonik)
      for (let i = 0; i < waterMols.length; i++) {
        const w = waterMols[i];
        w.phase = (w.phase + 0.008) % 1;
        const movingIn = isHipo ? true : (isIso ? w.dirSign > 0 : false);
        const r = movingIn ? lerp(1.02, 0.26, w.phase) : lerp(0.26, 1.02, w.phase);
        w.mesh.position.set(
          w.cx + w.dir.x * r,
          w.dir.y * r * 0.78,
          w.dir.z * r * 0.82
        );
      }
    } else {
      // Pompa Na+/K+ ATPase 4 tahap berurutan
      const spd = 0.08 + (trParam / 100) * 0.28;
      const cyc = (t * spd) % 1;
      const rtHewan = document.getElementById('rt-hewan');

      // Sudut engsel protein: -0.25 (E1 buka bawah) <-> +0.25 (E2 buka atas)
      let tilt = -0.25;
      if (cyc < 0.25) {
        tilt = -0.25;
        if (rtHewan) rtHewan.textContent = '1. 3 Na⁺ masuk dari Sitoplasma (E1)';
      } else if (cyc < 0.48) {
        tilt = lerp(-0.25, 0.25, smooth((cyc - 0.25) / 0.23));
        if (rtHewan) rtHewan.textContent = '2. ATP → ADP + Pi · Buka Atas (E2)';
      } else if (cyc < 0.75) {
        tilt = 0.25;
        if (rtHewan) rtHewan.textContent = '3. 3 Na⁺ keluar ↑ · 2 K⁺ masuk ↓ (E2)';
      } else {
        tilt = lerp(0.25, -0.25, smooth((cyc - 0.75) / 0.25));
        if (rtHewan) rtHewan.textContent = '4. Pi lepas · 2 K⁺ masuk Sitoplasma (E1)';
      }
      pumpLeft.rotation.z = tilt;
      pumpRight.rotation.z = -tilt;

      // ATP & Pi hanya beraksi di SISI BAWAH (Sitoplasma, y < 0)
      if (cyc < 0.25) {
        const s = smooth(cyc / 0.25);
        adpMesh.position.set(lerp(0.65, 0.14, s), lerp(-1.18, -0.58, s), 0.16);
        piMesh.position.set(lerp(0.75, 0.18, s), lerp(-1.08, -0.46, s), 0.16);
      } else if (cyc < 0.75) {
        // ADP menjauh ke sitoplasma, Pi menempel memfosforilasi sisi bawah pompa
        const s = smooth((cyc - 0.25) / 0.3);
        adpMesh.position.set(lerp(0.14, 0.85, s), lerp(-0.58, -1.25, s), 0.16);
        piMesh.position.set(0.18, -0.46, 0.16);
      } else {
        // Defosforilasi: Pi lepas ke sitoplasma
        const s = smooth((cyc - 0.75) / 0.25);
        adpMesh.position.set(0.85, -1.25, 0.16);
        piMesh.position.set(lerp(0.18, 0.85, s), lerp(-0.46, -1.15, s), 0.16);
      }

      // 3 ion Na+: dari sitoplasma (-1.35) -> kantong (0) -> keluar ekstrasel (+1.35)
      for (let i = 0; i < 3; i++) {
        const px = (i - 1) * 0.085;
        const pz = (i % 2) * 0.06 - 0.03;
        if (cyc < 0.25) {
          const s = smooth(cyc / 0.25);
          naIons[i].position.set(lerp(px * 3.5, px, s), lerp(-1.35, -0.06 + i * 0.08, s), pz);
        } else if (cyc < 0.48) {
          const s = smooth((cyc - 0.25) / 0.23);
          naIons[i].position.set(px, lerp(-0.06 + i * 0.08, 0.06 + i * 0.07, s), pz);
        } else if (cyc < 0.62) {
          const s = smooth((cyc - 0.48) / 0.14);
          naIons[i].position.set(lerp(px, px * 4.0, s), lerp(0.06 + i * 0.07, 1.38, s), pz);
        } else {
          // Menunggu di ekstrasel / mulai siklus baru dari sitoplasma
          naIons[i].position.set(px * 4.0, cyc > 0.88 ? -1.35 : 1.38, pz);
        }
      }

      // 2 ion K+: dari ekstrasel (+1.35) -> kantong (0) -> masuk sitoplasma (-1.35)
      for (let i = 0; i < 2; i++) {
        const kx = (i - 0.5) * 0.11;
        const kz = i === 0 ? 0.05 : -0.05;
        if (cyc < 0.58) {
          kIons[i].position.set(kx * 3.5, 1.35, kz);
        } else if (cyc < 0.75) {
          const s = smooth((cyc - 0.58) / 0.17);
          kIons[i].position.set(lerp(kx * 3.5, kx, s), lerp(1.35, 0.04 - i * 0.08, s), kz);
        } else if (cyc < 0.88) {
          const s = smooth((cyc - 0.75) / 0.13);
          kIons[i].position.set(kx, lerp(0.04 - i * 0.08, -0.14, s), kz);
        } else {
          const s = smooth((cyc - 0.88) / 0.12);
          kIons[i].position.set(lerp(kx, kx * 3.8, s), lerp(-0.14, -1.35, s), kz);
        }
      }
    }
  });
});
