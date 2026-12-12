/* =========================================================================
   LAB IPA 3D — SEL HEWAN, SEL TUMBUHAN & ORGANISASI KEHIDUPAN (Kelas VIII)
   1. Atlas Bedah Sel Hewan 3D (10 Organel PBR Lepas-Pasang)
   2. Atlas Bedah Sel Tumbuhan 3D (Dinding Sel, Kloroplas, Vakuola Sentral)
   3. Hierarki Organisasi Kehidupan 3D (Sel -> Jaringan -> Organ -> Sistem Organ)
   ========================================================================= */
import { IPA3D } from '../ipa3d-engine.js?v=5';

IPA3D.ready(function ({ THREE, createViewer, makeMaterial, makeOrganicBlob, makeTube, loadLabGLB }) {
  const SEL_MOD = '../../assets/models/sel/';
  const DIG_MOD = '../../assets/models/pencernaan/';
  const ORG_MOD = '../../assets/models/organisasi/';

  /* =======================================================================
     1. SEL HEWAN 3D (10 ORGANEL LEPAS-PASANG)
     ======================================================================= */
  const vHw = createViewer({
    stage: 'stage-hewan',
    toolbar: 'tb-hewan',
    challenge: 'chal-hewan',
    partList: 'parts-hewan',
    inspector: 'insp-hewan',
    badge: '🧬 Bedah Sel Hewan 3D · 10 Organel Lepas-Pasang',
    cam: { pos: [0.35, 1.85, 4.9], target: [0, 0, 0] }
  });

  // Membran Plasma (mangkuk setengah bola berlekuk organik)
  const memShape = new THREE.SphereGeometry(1.78, 36, 28, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55);
  const memMesh = new THREE.Mesh(memShape, makeMaterial('membrane'));
  memMesh.scale.set(1.12, 0.85, 1.0);

  // Sitoplasma
  const cytoMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.15, 0.42, 32),
    makeMaterial('cytoplasm', { transparent: true, opacity: 0.48, depthWrite: false })
  );
  cytoMesh.position.y = -0.18;

  // Nukleus (Inti Sel) berpotongan cutaway -> pakai cell_nucleus.glb
  const nucGrp = new THREE.Group();
  nucGrp.position.set(0, 0.25, 0);
  const nucFb = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 28, 22, 0, Math.PI * 1.55),
    makeMaterial('nucleus')
  );
  nucGrp.add(nucFb);

  // Nukleolus
  const nucleolusMesh = new THREE.Mesh(new THREE.SphereGeometry(0.20, 20, 16), makeMaterial('nucleolus'));
  nucleolusMesh.position.set(0, 0.25, 0);

  // Retikulum Endoplasma Kasar -> rough_er.glb
  const rekGrp = new THREE.Group();
  const erMat = makeMaterial('er');
  for (let i = 0; i < 4; i++) {
    const fold = new THREE.Mesh(new THREE.TorusGeometry(0.68 + i * 0.11, 0.055, 10, 20, Math.PI * 0.85), erMat);
    fold.rotation.x = Math.PI / 2; fold.rotation.z = -0.7;
    fold.position.set(-0.08, 0.08 + (i % 2) * 0.12, 0.05);
    rekGrp.add(fold);
  }

  // Ribosom
  const riboGrp = new THREE.Group();
  const rMat = makeMaterial('ribosome');
  for (let i = 0; i < 16; i++) {
    const rb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), rMat);
    const a = (i / 16) * Math.PI * 2;
    rb.position.set(Math.cos(a) * (0.75 + (i % 3) * 0.2), 0.12 + (i % 2) * 0.1, Math.sin(a) * (0.7 + (i % 2) * 0.25));
    riboGrp.add(rb);
  }

  // Mitokondria (2 buah dengan lekukan krista PBR organik nyata)
  function buildMito(x, y, z, ry) {
    const g = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.38, 12, 20), makeMaterial('mitochondria'));
    outer.rotation.z = Math.PI / 2;
    const crista = new THREE.Mesh(makeTube([[-0.22, 0.04, 0.12], [-0.1, -0.04, 0.14], [0, 0.05, 0.14], [0.1, -0.04, 0.14], [0.22, 0.04, 0.12]], 0.025, 20, 8), makeMaterial('golgi'));
    g.add(outer, crista);
    g.position.set(x, y, z); g.rotation.y = ry;
    return g;
  }
  const mitoGrp = new THREE.Group();
  mitoGrp.add(buildMito(0.95, 0.10, -0.45, 0.5), buildMito(-0.85, 0.12, -0.65, -0.4));

  // Badan Golgi -> golgi_apparatus.glb
  const golgiGrp = new THREE.Group();
  golgiGrp.position.set(0.68, 0.16, 0.62);
  const gMat = makeMaterial('golgi');
  for (let i = 0; i < 4; i++) {
    const sac = new THREE.Mesh(new THREE.TorusGeometry(0.32 - i * 0.04, 0.045, 10, 18, Math.PI * 0.8), gMat);
    sac.rotation.x = Math.PI / 2; sac.position.set(0, -0.11 + i * 0.09, 0);
    golgiGrp.add(sac);
  }

  // Lisosom -> lysosome.glb
  const lysoGrp = new THREE.Group();
  const lMat = makeMaterial('lysosome');
  const lysoPos = [[-0.72, 0.14, 0.72], [0.25, 0.10, 1.05]];
  lysoPos.forEach(([x, y, z]) => {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), lMat);
    l.position.set(x, y, z);
    lysoGrp.add(l);
  });

  // Sentriol / Sentrosom -> centriole.glb
  const centGrp = new THREE.Group();
  const cMat = makeMaterial('centriole');
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.32, 9), cMat);
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.32, 9), cMat);
  c2.rotation.z = Math.PI / 2; c2.position.set(0.14, -0.05, 0);
  centGrp.add(c1, c2);
  centGrp.position.set(-0.55, 0.32, -0.15);

  function registerHewanParts() {
    vHw.registerPart({
      id: 'membran-plasma', mesh: memMesh, nameId: 'Membran Sel (Plasma)', nameLatin: 'Membrana cellularis',
      layer: 'Lapisan Luar Sel', color: '#e09f2d', explodeVec: [0, -0.85, 0], detachVec: [0, -1.55, 0.5],
      pinAnchor: [1.35, -0.55, 0.75],
      structure: 'Lapisan tipis fosfolipid bilayer yang lentur dan bersifat selektif permeabel.',
      func: 'Melindungi isi sel serta mengatur keluar masuknya zat (oksigen, nutrisi, dan sisa metabolisme).',
      clinical: '-'
    });
    vHw.registerPart({
      id: 'sitoplasma', mesh: cytoMesh, nameId: 'Sitoplasma', nameLatin: 'Cytoplasma',
      layer: 'Cairan Pengisi Sel', color: '#38bdf8', explodeVec: [0, -0.35, 0], detachVec: [-1.85, -0.65, 0],
      pinAnchor: [-1.25, -0.12, 0.6],
      structure: 'Cairan kental (sitosol) yang mengisi ruang di antara membran sel dan inti sel.',
      func: 'Tempat mengapungnya organel-organel sel dan berlangsungnya berbagai reaksi kimia sel.',
      clinical: '-'
    });
    vHw.registerPart({
      id: 'nukleus', mesh: nucGrp, nameId: 'Inti Sel (Nukleus)', nameLatin: 'Nucleus',
      layer: 'Pusat Kendali Genetik', color: '#7c3aed', explodeVec: [0, 0.75, 0], detachVec: [0, 1.55, 0],
      pinAnchor: [0, 0.65, 0.35],
      structure: 'Organel terbesar berbentuk bulat dengan selaput ganda berpori yang menyimpan DNA (kromosom).',
      func: 'Mengatur seluruh aktivitas sel (metabolisme, pertumbuhan, dan pembelahan sel).',
      clinical: '-'
    });
    vHw.registerPart({
      id: 'nukleolus', mesh: nucleolusMesh, nameId: 'Anak Inti (Nukleolus)', nameLatin: 'Nucleolus',
      layer: 'Di Dalam Nukleus', color: '#4c1d95', explodeVec: [0.4, 1.05, 0.4], detachVec: [1.3, 1.4, 0.5],
      pinAnchor: [0.1, 0.32, 0.15],
      structure: 'Struktur padat bulat di dalam inti sel yang kaya RNA.',
      func: 'Membentuk subunit ribosom untuk perakitan protein.',
      clinical: '-'
    });
    vHw.registerPart({
      id: 're-kasar', mesh: rekGrp, nameId: 'Retikulum Endoplasma', nameLatin: 'Reticulum endoplasmicum',
      layer: 'Sistem Transportasi', color: '#0284c7', explodeVec: [-0.85, 0.25, 0.4], detachVec: [-1.95, 0.45, 0.4],
      pinAnchor: [-0.78, 0.18, 0.35],
      structure: 'Membran berlipat-lipat (RE Kasar ditempeli bintik ribosom; RE Halus tanpa ribosom) yang terhubung ke inti.',
      func: 'RE Kasar menyalurkan protein hasil sintesis ribosom; RE Halus mensintesis lemak.',
      clinical: '-'
    });
    vHw.registerPart({
      id: 'ribosom', mesh: riboGrp, nameId: 'Ribosom', nameLatin: 'Ribosoma',
      layer: 'Pabrik Protein', color: '#0f766e', explodeVec: [-0.5, 0.65, -0.6], detachVec: [-1.5, 1.2, -0.5],
      pinAnchor: [0.85, 0.18, 0.55],
      structure: 'Butiran sangat kecil bebas di sitoplasma atau menempel pada dinding RE Kasar.',
      func: 'Tempat berlangsungnya sintesis (pembuatan) protein bagi sel.',
      clinical: '-'
    });
    vHw.registerPart({
      id: 'mitokondria', mesh: mitoGrp, nameId: 'Mitokondria', nameLatin: 'Mitochondrion',
      layer: 'Pembangkit Energi', color: '#d9531e', explodeVec: [0.95, 0.45, -0.4], detachVec: [2.05, 0.75, -0.3],
      pinAnchor: [0.95, 0.25, -0.45],
      structure: 'Organel berbentuk lonjong bermembran ganda dengan membran dalam berlipat-lipat (krista).',
      func: 'Tempat respirasi seluler untuk menghasilkan energi (ATP) dari glukosa dan oksigen.',
      clinical: '-'
    });
    vHw.registerPart({
      id: 'badan-golgi', mesh: golgiGrp, nameId: 'Badan Golgi', nameLatin: 'Apparatus Golgianus',
      layer: 'Pengemas & Sekresi', color: '#d97706', explodeVec: [0.75, 0.35, 0.75], detachVec: [1.85, 0.55, 0.9],
      pinAnchor: [0.7, 0.22, 0.65],
      structure: 'Tumpukan kantung membran pipih (sisterna) yang melepas vesikula kecil.',
      func: 'Memodifikasi, memilah, dan mengemas protein/lemak untuk disekresikan ke luar sel.',
      clinical: '-'
    });
    vHw.registerPart({
      id: 'lisosom', mesh: lysoGrp, nameId: 'Lisosom', nameLatin: 'Lysosoma',
      layer: 'Pencernaan Sel (Khas Hewan)', color: '#db2777', explodeVec: [-0.65, 0.2, 0.9], detachVec: [-1.6, 0.35, 1.2],
      pinAnchor: [-0.72, 0.22, 0.72],
      structure: 'Kantung bulat kecil berisi enzim pencerna hidrolitik yang umumnya ditemukan di sel hewan.',
      func: 'Mencerna bagian sel yang rusak, sisa makanan, serta menghancurkan kuman penyakit.',
      clinical: '-'
    });
    vHw.registerPart({
      id: 'sentriol', mesh: centGrp, nameId: 'Sentrosom (Sentriol)', nameLatin: 'Centriolum',
      layer: 'Pembelahan Sel (Khas Hewan)', color: '#eab308', explodeVec: [-0.55, 0.95, -0.2], detachVec: [-1.45, 1.35, -0.2],
      pinAnchor: [-0.55, 0.42, -0.15],
      structure: 'Sepasang silinder mikrotubulus yang saling tegak lurus di dekat nukleus (hanya ada di sel hewan).',
      func: 'Membentuk benang spindel untuk menarik kromosom saat pembelahan sel.',
      clinical: '-'
    });
    vHw.finalize();
  }

  Promise.allSettled([
    loadLabGLB(SEL_MOD + 'cell_nucleus.glb', { size: 1.02, center: true }).then((m) => {
      m.traverse((o) => { if (o.isMesh && o.material) { o.material.transparent = true; o.material.opacity = 0.85; } });
      nucGrp.clear(); nucGrp.add(m);
    }),
    loadLabGLB(SEL_MOD + 'rough_er.glb', { size: 0.92, center: true }).then((m) => {
      m.position.set(-0.42, 0.12, 0.12);
      rekGrp.clear(); rekGrp.add(m);
    }),
    loadLabGLB(SEL_MOD + 'golgi_apparatus.glb', { size: 0.65, center: true }).then((m) => {
      golgiGrp.clear(); golgiGrp.add(m);
    }),
    loadLabGLB(SEL_MOD + 'lysosome.glb', { size: 0.34, center: true }).then((m) => {
      lysoGrp.clear();
      lysoPos.forEach(([x, y, z]) => { const c = m.clone(true); c.position.set(x, y, z); lysoGrp.add(c); });
    }),
    loadLabGLB(SEL_MOD + 'centriole.glb', { size: 0.42, center: true }).then((m) => {
      centGrp.clear(); centGrp.add(m);
    })
  ]).then(registerHewanParts);

  /* =======================================================================
     2. SEL TUMBUHAN 3D (10 ORGANEL LEPAS-PASANG)
     ======================================================================= */
  const vTb = createViewer({
    stage: 'stage-tumbuhan',
    toolbar: 'tb-tumbuhan',
    challenge: 'chal-tumbuhan',
    partList: 'parts-tumbuhan',
    inspector: 'insp-tumbuhan',
    badge: '🌿 Bedah Sel Tumbuhan 3D · 10 Organel',
    cam: { pos: [0.4, 2.0, 5.2], target: [0, 0, 0] }
  });

  // Dinding sel selulosa heksagonal/kotak terbuka bagian atas
  const wallGrp = new THREE.Group();
  const wMat = makeMaterial('cellulose');
  const wBase = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.2, 6), wMat); wBase.position.y = -0.68;
  const wShell = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 1.25, 6, 1, true, 0, Math.PI * 1.45), wMat);
  wShell.position.y = -0.05;
  wallGrp.add(wBase, wShell);

  const tbMem = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 1.88, 1.08, 6, 1, true, 0, Math.PI * 1.45), makeMaterial('membrane'));
  tbMem.position.y = -0.05;

  const tbCyto = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.82, 0.55, 6), makeMaterial('cytoplasm', { transparent: true, opacity: 0.42, depthWrite: false }));
  tbCyto.position.y = -0.32;

  const vacMesh = new THREE.Mesh(makeOrganicBlob(0.76, 0.48, 0.65, 24, 5, 0.06), makeMaterial('vacuole', { transparent: true, opacity: 0.82 }));
  vacMesh.position.set(0.22, 0.05, 0);

  const tbNuc = new THREE.Group();
  tbNuc.position.set(-0.92, 0.12, -0.25);
  tbNuc.add(new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 18), makeMaterial('nucleus')));

  // Kloroplas -> chloroplast.glb (3 butir hijau)
  const chloroGrp = new THREE.Group();
  const chMat = makeMaterial('chloroplast');
  const chPos = [[-0.85, 0.08, 0.68], [0.95, 0.08, 0.72], [0.75, 0.10, -0.82]];
  chPos.forEach(([x, y, z], i) => {
    const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.32, 10, 16), chMat);
    c.rotation.z = Math.PI / 2; c.rotation.y = i * 0.7;
    c.position.set(x, y, z);
    chloroGrp.add(c);
  });

  const tbMito = new THREE.Group();
  tbMito.add(buildMito(-0.35, -0.02, 0.95, 0.3), buildMito(-0.1, 0.02, -0.98, -0.4));

  const tbEr = new THREE.Group();
  tbEr.position.set(-0.92, 0.05, -0.25);
  const tbErFb = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 10, 18, Math.PI * 0.85), makeMaterial('er'));
  tbErFb.rotation.x = Math.PI / 2;
  tbEr.add(tbErFb);

  const tbGolgi = new THREE.Group();
  tbGolgi.position.set(1.05, 0.10, -0.15);
  const tbGolgiFb = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 10, 16, Math.PI * 0.8), makeMaterial('golgi'));
  tbGolgiFb.rotation.x = Math.PI / 2;
  tbGolgi.add(tbGolgiFb);

  const tbPlas = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.35, 10), makeMaterial('ribosome'));
    p.rotation.z = Math.PI / 2;
    p.position.set(1.92, -0.1, -0.6 + i * 0.4);
    tbPlas.add(p);
  }

  function registerTumbuhanParts() {
    vTb.registerPart({
      id: 'dinding-sel', mesh: wallGrp, nameId: 'Dinding Sel Selulosa', nameLatin: 'Paries cellularis',
      layer: 'Pelindung Kaku (Khas Tumbuhan)', color: '#15803d', explodeVec: [0, -0.75, 0], detachVec: [0, -1.55, 0],
      pinAnchor: [1.55, 0.25, 0.8],
      structure: 'Lapisan tebal dan kaku tersusun dari serat selulosa di bagian paling luar sel tumbuhan.',
      func: 'Memberi bentuk tetap pada sel tumbuhan serta melindungi dan mencegah sel pecah saat turgid.',
      clinical: '-'
    });
    vTb.registerPart({
      id: 'membran-tumbuhan', mesh: tbMem, nameId: 'Membran Sel', nameLatin: 'Membrana cellularis',
      layer: 'Lapisan Selektif', color: '#e09f2d', explodeVec: [0, -0.35, 0.3], detachVec: [-1.85, -0.45, 0.4],
      pinAnchor: [-1.45, 0.25, 0.7],
      structure: 'Selaput tipis lentur di sebelah dalam dinding sel.',
      func: 'Mengatur lalu lintas air, mineral, dan zat terlarut keluar-masuk sel.',
      clinical: '-'
    });
    vTb.registerPart({
      id: 'sitoplasma-tumbuhan', mesh: tbCyto, nameId: 'Sitoplasma', nameLatin: 'Cytoplasma',
      layer: 'Cairan Pengisi', color: '#38bdf8', explodeVec: [0, -0.25, 0], detachVec: [1.85, -0.65, 0],
      pinAnchor: [1.1, -0.22, 0.9],
      structure: 'Cairan koloid tempat organel sel berada.',
      func: 'Menjadi medium reaksi biokimia dan peredaran zat di dalam sel.',
      clinical: '-'
    });
    vTb.registerPart({
      id: 'vakuola', mesh: vacMesh, nameId: 'Vakuola Sentral Besar', nameLatin: 'Vacuola centralis',
      layer: 'Penyimpan Air (Khas Tumbuhan)', color: '#06b6d4', explodeVec: [0.35, 0.8, 0], detachVec: [1.45, 1.3, 0],
      pinAnchor: [0.22, 0.45, 0.35],
      structure: 'Kantung cairan sangat besar (mengisi hingga 80% ruang sel tumbuhan dewasa) bermembran tonoplas.',
      func: 'Menyimpan air, cadangan makanan, pigmen, serta menjaga tekanan turgor agar daun segar tidak layu.',
      clinical: '-'
    });
    vTb.registerPart({
      id: 'nukleus-tumbuhan', mesh: tbNuc, nameId: 'Inti Sel (Nukleus)', nameLatin: 'Nucleus',
      layer: 'Pusat Kendali', color: '#7c3aed', explodeVec: [-0.8, 0.65, 0], detachVec: [-1.85, 1.15, 0],
      pinAnchor: [-0.92, 0.45, -0.25],
      structure: 'Inti sel bulat yang terdorong ke tepi oleh besarnya vakuola sentral.',
      func: 'Mengatur seluruh aktivitas sel dan menyimpan materi genetik DNA.',
      clinical: '-'
    });
    vTb.registerPart({
      id: 'kloroplas', mesh: chloroGrp, nameId: 'Kloroplas (Plastida)', nameLatin: 'Chloroplastus',
      layer: 'Fotosintesis (Khas Tumbuhan)', color: '#16a34a', explodeVec: [0.7, 0.5, 0.7], detachVec: [1.8, 0.9, 0.9],
      pinAnchor: [0.95, 0.25, 0.72],
      structure: 'Plastida berwarna hijau karena mengandung pigmen klorofil dan tumpukan membran grana.',
      func: 'Menyerap energi cahaya Matahari untuk mengubah CO₂ dan H₂O menjadi glukosa (fotosintesis).',
      clinical: '-'
    });
    vTb.registerPart({
      id: 'mitokondria-tumbuhan', mesh: tbMito, nameId: 'Mitokondria', nameLatin: 'Mitochondrion',
      layer: 'Respirasi Sel', color: '#d9531e', explodeVec: [-0.4, 0.4, 0.85], detachVec: [-1.4, 0.75, 1.15],
      pinAnchor: [-0.35, 0.15, 0.95],
      structure: 'Organel bermembran ganda tempat pembakaran glukosa menjadi energi sel.',
      func: 'Menghasilkan energi ATP melalui respirasi seluler (tumbuhan juga bernapas lewat mitokondria!).',
      clinical: '-'
    });
    vTb.registerPart({
      id: 're-tumbuhan', mesh: tbEr, nameId: 'Retikulum Endoplasma', nameLatin: 'Reticulum endoplasmicum',
      layer: 'Transpor Intrasel', color: '#0284c7', explodeVec: [-0.95, 0.35, -0.35], detachVec: [-1.95, 0.55, -0.4],
      pinAnchor: [-1.25, 0.1, -0.5],
      structure: 'Saluran membran berlipat yang mengelilingi nukleus.',
      func: 'Menyalurkan protein dan lipid ke bagian sel lainnya.',
      clinical: '-'
    });
    vTb.registerPart({
      id: 'golgi-tumbuhan', mesh: tbGolgi, nameId: 'Badan Golgi (Diktiosom)', nameLatin: 'Dictyosoma',
      layer: 'Sekresi & Dinding Sel', color: '#d97706', explodeVec: [0.95, 0.35, -0.2], detachVec: [1.95, 0.55, -0.2],
      pinAnchor: [1.05, 0.2, -0.15],
      structure: 'Tumpukan kantung pipih yang aktif pada tumbuhan saat pembentukan dinding sel baru.',
      func: 'Mengemas polisakarida dan protein untuk membangun dinding sel serta sekresi.',
      clinical: '-'
    });
    vTb.registerPart({
      id: 'plasmodesmata', mesh: tbPlas, nameId: 'Plasmodesmata', nameLatin: 'Plasmodesmata',
      layer: 'Jembatan Antarsel', color: '#0f766e', explodeVec: [1.0, 0, 0], detachVec: [1.9, 0.1, 0],
      pinAnchor: [1.95, 0.05, 0.2],
      structure: 'Saluran mikroskopik yang menembus dinding sel menghubungkan sitoplasma antarsel tumbuhan.',
      func: 'Memungkinkan aliran air, nutrisi, dan sinyal kimia langsung dari satu sel ke sel tetangga.',
      clinical: '-'
    });
    vTb.finalize();
  }

  Promise.allSettled([
    loadLabGLB(SEL_MOD + 'cell_nucleus.glb', { size: 0.86, center: true }).then((m) => { tbNuc.clear(); tbNuc.add(m); }),
    loadLabGLB(SEL_MOD + 'chloroplast.glb', { size: 0.62, center: true, tint: 0x22c55e }).then((m) => {
      m.traverse((o) => {
        if (o.isMesh && o.material && o.material.emissive) {
          o.material.emissive.setHex(0x14532d);
          o.material.emissiveIntensity = 0.25;
        }
      });
      chloroGrp.clear();
      chPos.forEach(([x, y, z], i) => {
        const c = m.clone(true); c.position.set(x, y, z); c.rotation.y = i * 0.7; chloroGrp.add(c);
      });
    }),
    loadLabGLB(SEL_MOD + 'rough_er.glb', { size: 0.78, center: true }).then((m) => { tbEr.clear(); tbEr.add(m); }),
    loadLabGLB(SEL_MOD + 'golgi_apparatus.glb', { size: 0.56, center: true }).then((m) => { tbGolgi.clear(); tbGolgi.add(m); })
  ]).then(registerTumbuhanParts);

  /* =======================================================================
     3. HIERARKI ORGANISASI KEHIDUPAN 3D (MULTI-SISTEM & LEPAS-PASANG)
     ======================================================================= */
  const vHr = createViewer({
    stage: 'stage-hierarki',
    toolbar: 'tb-hierarki',
    challenge: 'chal-hierarki',
    partList: 'parts-hierarki',
    inspector: 'insp-hierarki',
    dissectable: true,
    badge: '🍽️ Sistem Pencernaan · 1. Sel Epitel Penyerap Usus',
    cam: { pos: [0.3, 1.35, 4.7], target: [0, 0.05, 0] }
  });

  function getNodeMatchName(obj, pivot) {
    const rootScene = pivot.children[0];
    const names = [];
    let cur = obj;
    while (cur && cur !== pivot && cur !== rootScene) {
      if (cur.name) names.push(cur.name.toLowerCase());
      cur = cur.parent;
    }
    return names.join(' ');
  }

  function splitGLBBySpecs(pivot, specs, baseOffset = [0, 0, 0], globalScale = 1) {
    pivot.updateMatrixWorld(true);
    const groups = specs.map(() => new THREE.Group());
    const offMat = new THREE.Matrix4().makeTranslation(baseOffset[0], baseOffset[1], baseOffset[2]);
    const sclMat = new THREE.Matrix4().makeScale(globalScale, globalScale, globalScale);
    const xfMat = new THREE.Matrix4().multiplyMatrices(offMat, sclMat);
    const fallbackIdx = Math.max(0, specs.findIndex((s) => s.fallback));

    pivot.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      const ownName = (o.name || '').toLowerCase();
      const chain = getNodeMatchName(o, pivot);
      let idx = specs.findIndex((s) => s.keys && s.keys.some((k) => ownName.includes(k.toLowerCase())));
      if (idx < 0) idx = specs.findIndex((s) => s.keys && s.keys.some((k) => chain.includes(k.toLowerCase())));
      if (idx < 0) idx = fallbackIdx;
      const sp = specs[idx];
      const mat = makeMaterial(sp.preset, sp.matOpts || {});
      const m = new THREE.Mesh(o.geometry, mat);
      m.applyMatrix4(o.matrixWorld);
      if (globalScale !== 1 || baseOffset[0] || baseOffset[1] || baseOffset[2]) m.applyMatrix4(xfMat);
      m.castShadow = !sp.matOpts?.transparent;
      m.receiveShadow = true;
      groups[idx].add(m);
    });
    return groups;
  }

  function registerAllParts(list) {
    const box = new THREE.Box3();
    const ctr = new THREE.Vector3();
    list.forEach((spec) => {
      if (!spec.mesh || spec.mesh.children.length === 0) return;
      if (!spec.pinAnchor) {
        box.setFromObject(spec.mesh);
        if (!box.isEmpty()) {
          box.getCenter(ctr);
          spec.pinAnchor = [ctr.x, ctr.y, ctr.z];
        }
      }
      vHr.registerPart(spec);
    });
    vHr.finalize();
  }

  function buildBiconcaveRBC(r = 0.42, mat) {
    const pts = [];
    const steps = 28;
    const biconcaveY = (t) => {
      const s = Math.sqrt(Math.max(0, 1 - t * t));
      return r * 0.5 * s * (0.24 + 1.15 * t * t - 0.56 * t * t * t * t);
    };
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      pts.push(new THREE.Vector2(Math.max(0.0005, t * r), -biconcaveY(t)));
    }
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      pts.push(new THREE.Vector2(Math.max(0.0005, t * r), biconcaveY(t)));
    }
    const geo = new THREE.LatheGeometry(pts, 36);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  }

  function buildOrganelle(url, size, fallbackMesh, pos = [0, 0, 0]) {
    const g = new THREE.Group();
    g.position.set(...pos);
    g.add(fallbackMesh);
    loadLabGLB(url, { size, center: true }).then((m) => {
      g.clear(); g.add(m);
    }).catch(() => {});
    return g;
  }

  function buildCutawayColumnarCell(shellPreset, innerPreset, w = 1.15, h = 1.55) {
    const grp = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.CylinderGeometry(w * 0.5, w * 0.48, h, 8, 1, false, Math.PI * 0.28, Math.PI * 1.44),
      makeMaterial(shellPreset, { transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(w * 0.43, w * 0.41, h * 0.92, 8, 1, false, Math.PI * 0.28, Math.PI * 1.44),
      makeMaterial(innerPreset, { transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide })
    );
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(w * 0.5, w * 0.52, 0.14, 8),
      makeMaterial(shellPreset)
    );
    base.position.y = -h * 0.5;
    grp.add(outer, inner, base);
    return grp;
  }

  const HR_META = {
    pencernaan: {
      label: '🍽️ Sistem Pencernaan',
      cam: [
        { pos: [0.35, 1.35, 4.5], target: [0, 0.05, 0] },
        { pos: [0.45, 1.55, 5.35], target: [0, 0.12, 0] },
        { pos: [0.25, 1.0, 5.45], target: [0, 0.05, 0] },
        { pos: [0.25, 0.72, 5.75], target: [0, -0.08, 0] }
      ],
      desc: [
        '1. Sel (Sistem Pencernaan): Sel Epitel Penyerap Usus (Enterosit) bermikrovili rapat untuk memperluas bidang penyerapan sari makanan.',
        '2. Jaringan (Sistem Pencernaan): Jaringan Epitel & Jonjot Vili Usus Halus berisi anyaman kapiler darah dan pembuluh lakteal penyerap lemak.',
        '3. Organ (Sistem Pencernaan): Organ Lambung & Kelenjar Sekitar (BodyParts3D nyata) mencerna makanan secara mekanik dan kimiawi.',
        '4. Sistem Organ (Sistem Pencernaan): Kerja sama Kerongkongan, Lambung, Hati, Pankreas, Usus Halus, dan Usus Besar mencerna nutrisi tubuh.'
      ],
      badges: [
        '🍽️ Sistem Pencernaan · 1. Sel Epitel Penyerap Usus (4 Bagian)',
        '🍽️ Sistem Pencernaan · 2. Jaringan Epitel & Vili Usus (4 Bagian)',
        '🍽️ Sistem Pencernaan · 3. Organ Lambung Nyata (4 Bagian)',
        '🍽️ Sistem Pencernaan · 4. Sistem Pencernaan Lengkap (6 Organ)'
      ]
    },
    pernapasan: {
      label: '🫁 Sistem Pernapasan',
      cam: [
        { pos: [0.35, 1.35, 4.4], target: [0, 0.05, 0] },
        { pos: [0.35, 1.25, 4.7], target: [0, 0, 0] },
        { pos: [0.15, 0.85, 4.8], target: [0, 0, 0] },
        { pos: [0.2, 0.75, 5.2], target: [0, 0.05, 0] }
      ],
      desc: [
        '1. Sel (Sistem Pernapasan): Sel Epitel Bersilia Trakea menyaring debu dengan sapuan silia & menghasilkan mukus pelindung saluran napas.',
        '2. Jaringan (Sistem Pernapasan): Jaringan Epitel Pipih Selapis Alveolus & Anyaman Kapiler Paru tempat pertukaran gas O₂ dan CO₂.',
        '3. Organ (Sistem Pernapasan): Organ Paru-Paru Kanan (3 Lobus) & Kiri (2 Lobus) beserta Trakea dan Pleura (BodyParts3D nyata).',
        '4. Sistem Organ (Sistem Pernapasan): Kolaborasi Laring, Trakea, Paru-Paru, Pleura, dan Otot Diafragma dalam mekanisme bernapas.'
      ],
      badges: [
        '🫁 Sistem Pernapasan · 1. Sel Epitel Bersilia Trakea (4 Bagian)',
        '🫁 Sistem Pernapasan · 2. Jaringan Alveolus & Kapiler (4 Bagian)',
        '🫁 Sistem Pernapasan · 3. Organ Paru-Paru Nyata (5 Bagian)',
        '🫁 Sistem Pernapasan · 4. Sistem Pernapasan Lengkap (6 Bagian)'
      ]
    },
    sirkulasi: {
      label: '🫀 Sistem Peredaran Darah',
      cam: [
        { pos: [0.25, 1.45, 4.6], target: [0, 0, 0] },
        { pos: [0.4, 1.3, 4.7], target: [0, 0, 0] },
        { pos: [0.25, 0.95, 5.55], target: [0, 0, 0] },
        { pos: [0.15, 0.75, 5.15], target: [0, 0, 0] }
      ],
      desc: [
        '1. Sel (Peredaran Darah): Sel Darah Manusia — Eritrosit bikonkaf pengangkut O₂, Leukosit (Neutrofil & Limfosit) pelawan kuman, dan Trombosit.',
        '2. Jaringan (Peredaran Darah): Jaringan Otot Polos & Endotelium Dinding Pembuluh Arteri yang elastis menahan tekanan pompa jantung.',
        '3. Organ (Peredaran Darah): Organ Jantung Manusia (BodyParts3D nyata) dengan 4 ruang (Serambi & Bilik) serta Aorta & Vena Cava.',
        '4. Sistem Organ (Peredaran Darah): Sirkulasi Ganda (Pulmonalis & Sistemik) menghubungkan Jantung, Paru-Paru, Arteri, Vena, dan Kapiler.'
      ],
      badges: [
        '🫀 Peredaran Darah · 1. Sel-Sel Darah Manusia (4 Jenis Sel)',
        '🫀 Peredaran Darah · 2. Jaringan Dinding Arteri (4 Lapisan)',
        '🫀 Peredaran Darah · 3. Organ Jantung Nyata (6 Bagian)',
        '🫀 Peredaran Darah · 4. Sistem Peredaran Darah Ganda (5 Bagian)'
      ]
    },
    ekskresi: {
      label: '🫘 Sistem Ekskresi',
      cam: [
        { pos: [0.35, 1.35, 4.4], target: [0, 0.05, 0] },
        { pos: [0.2, 1.0, 4.8], target: [0, 0, 0] },
        { pos: [0.25, 0.9, 4.85], target: [0, 0, 0] },
        { pos: [0.15, 0.45, 6.1], target: [0, -0.18, 0] }
      ],
      desc: [
        '1. Sel (Sistem Ekskresi): Sel Epitel Tubulus Ginjal bermikrovili rapat & kaya mitokondria untuk transpor aktif reabsorpsi glukosa.',
        '2. Jaringan (Sistem Ekskresi): Unit Jaringan Nefron (Glomerulus, Kapsula Bowman, Tubulus Proksimal, Lengkung Henle, Duktus Kolektivus).',
        '3. Organ (Sistem Ekskresi): Organ Ginjal (BodyParts3D + potongan koronal Korteks, Medula Piramida Malpighi, dan Pelvis Renalis).',
        '4. Sistem Organ (Sistem Ekskresi): Sepasang Ginjal, Pembuluh Renalis, Ureter, Kandung Kemih, dan Uretra penyaring & pembuang urin.'
      ],
      badges: [
        '🫘 Sistem Ekskresi · 1. Sel Epitel Tubulus Ginjal (4 Bagian)',
        '🫘 Sistem Ekskresi · 2. Jaringan Unit Nefron (4 Bagian)',
        '🫘 Sistem Ekskresi · 3. Organ Ginjal Potongan Koronal (4 Bagian)',
        '🫘 Sistem Ekskresi · 4. Sistem Ekskresi Urinaria Lengkap (5 Bagian)'
      ]
    }
  };

  let currentSys = 'pencernaan';
  let currentLvl = 0;
  let hrBuildToken = 0;
  const animTargets = { ciliaGrp: null, heartGrp: null, diaphragmGrp: null };

  async function loadHierarchy(sysKey, lvlIdx) {
    const tok = ++hrBuildToken;
    currentSys = sysKey;
    currentLvl = lvlIdx;
    animTargets.ciliaGrp = null;
    animTargets.heartGrp = null;
    animTargets.diaphragmGrp = null;

    const meta = HR_META[sysKey];
    vHr.clearParts();
    vHr.setBadge(meta.badges[lvlIdx]);
    vHr.setDefaultCam(meta.cam[lvlIdx].pos, meta.cam[lvlIdx].target);

    const st = document.getElementById('hr-status');
    if (st) st.textContent = meta.desc[lvlIdx];

    // ===================== A. SISTEM PENCERNAAN =====================
    if (sysKey === 'pencernaan') {
      if (lvlIdx === 0) {
        // 1. Sel Epitel Penyerap Usus (Enterosit)
        const viliTop = new THREE.Group();
        viliTop.position.set(0, 0.85, 0);
        const mvMat = makeMaterial('intestine');
        for (let i = 0; i < 19; i++) {
          const ring = i < 7 ? 0.22 : 0.44;
          const a = i === 0 ? 0 : (i * 0.85);
          const r = i === 0 ? 0 : (i < 7 ? 0.22 : 0.42);
          const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.34, 8, 10), mvMat);
          f.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
          viliTop.add(f);
        }
        const cellBody = buildCutawayColumnarCell('membrane', 'cytoplasm', 1.2, 1.55);
        const nuc = buildOrganelle(SEL_MOD + 'cell_nucleus.glb', 0.62, new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 16), makeMaterial('nucleus')), [0, -0.22, 0.06]);
        const mito = new THREE.Group();
        mito.add(buildMito(-0.22, 0.25, 0.16, 0.4), buildMito(0.24, 0.18, -0.14, -0.5));
        loadLabGLB(SEL_MOD + 'mitochondria.glb', { size: 0.42, center: true }).then((m) => {
          if (tok !== hrBuildToken) return;
          mito.clear();
          const m1 = m.clone(true); m1.position.set(-0.22, 0.28, 0.16); m1.rotation.y = 0.4;
          const m2 = m.clone(true); m2.position.set(0.24, 0.18, -0.14); m2.rotation.y = -0.5;
          mito.add(m1, m2);
        }).catch(() => {});

        registerAllParts([
          { id: 'ent-mikrovili', mesh: viliTop, nameId: 'Mikrovili (Brush Border)', nameLatin: 'Microvilli', layer: 'Permukaan Apikal', color: '#dba094', explodeVec: [0, 0.95, 0], detachVec: [0, 1.85, 0], pinAnchor: [0, 1.05, 0.2], structure: 'Ratusan tonjolan membran plasma sangat halus di puncak sel usus.', func: 'Memperluas area penyerapan glukosa, asam amino, dan vitamin hingga puluhan kali lipat.', clinical: '-' },
          { id: 'ent-badan', mesh: cellBody, nameId: 'Membran & Badan Sel Enterosit', nameLatin: 'Enterocytus', layer: 'Sel Epitel Kolumnar', color: '#e09f2d', explodeVec: [0, -0.65, -0.25], detachVec: [-1.85, -0.35, 0], pinAnchor: [-0.55, -0.1, 0.3], structure: 'Sel berbentuk silindris memanjang yang tersusun rapat melapisi dinding dalam usus halus.', func: 'Menyeleksi nutrien dari rongga usus lalu menyalurkannya ke pembuluh darah di bawah sel.', clinical: '-' },
          { id: 'ent-nukleus', mesh: nuc, nameId: 'Inti Sel (Nukleus)', nameLatin: 'Nucleus', layer: 'Pusat Genetik', color: '#6d28d9', explodeVec: [0.1, 0.25, 0.9], detachVec: [1.85, 0.45, 0.3], pinAnchor: [0, -0.22, 0.3], structure: 'Nukleus lonjong di bagian basal sel enterosit berisi DNA pengatur enzim pencernaan.', func: 'Mengatur sintesis enzim pencerna karbohidrat-protein di membran dan regenerasi sel.', clinical: '-' },
          { id: 'ent-mito', mesh: mito, nameId: 'Mitokondria Penyerapan', nameLatin: 'Mitochondrion', layer: 'Suplai ATP Transpor', color: '#d9531e', explodeVec: [0.85, 0.35, 0.3], detachVec: [1.85, -0.7, 0.2], pinAnchor: [0.24, 0.25, 0.15], structure: 'Organel bermembran ganda berlipat yang tersebar padat di antara inti sel dan mikrovili.', func: 'Menghasilkan ATP untuk pompa transpor aktif glukosa dan garam mineral melewati sel usus.', clinical: '-' }
        ]);
        return;
      }

      if (lvlIdx === 1) {
        // 2. Jaringan Epitel & Jonjot Vili Usus
        const villiGrp = new THREE.Group();
        const villiFb = new THREE.Group();
        for (let i = -1; i <= 1; i++) {
          const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.05, 10, 16), makeMaterial('intestine'));
          b.position.set(i * 0.72, 0.55, 0);
          villiFb.add(b);
        }
        villiGrp.add(villiFb);
        loadLabGLB(SEL_MOD + 'small_intestine_villi.glb', { size: 2.15, center: true, materialPreset: 'intestine' }).then((m) => {
          if (tok !== hrBuildToken) return;
          m.position.y = 0.50;
          villiGrp.clear(); villiGrp.add(m);
        }).catch(() => {});

        const capGrp = new THREE.Group();
        capGrp.add(
          new THREE.Mesh(makeTube([[-0.5, -0.3, 0.18], [-0.38, 0.25, 0.16], [-0.3, 0.82, 0.12], [-0.18, 0.98, 0.06]], 0.04, 24, 10), makeMaterial('artery')),
          new THREE.Mesh(makeTube([[0.5, -0.3, -0.14], [0.38, 0.25, -0.12], [0.3, 0.82, -0.08], [0.18, 0.98, -0.04]], 0.04, 24, 10), makeMaterial('vein')),
          new THREE.Mesh(makeTube([[-0.18, 0.98, 0.06], [0, 1.08, 0], [0.18, 0.98, -0.04]], 0.034, 16, 10), makeMaterial('artery'))
        );
        const lactealGrp = new THREE.Group();
        lactealGrp.add(
          new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 1.15, 10, 14), makeMaterial('pancreas')),
        );
        lactealGrp.position.set(0, 0.4, 0);

        const subGrp = new THREE.Group();
        const subBox = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.34, 1.72), makeMaterial('dermis'));
        subBox.position.set(0, -0.46, 0);
        const musBox = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.20, 1.75), makeMaterial('muscle'));
        musBox.position.set(0, -0.73, 0);
        subGrp.add(subBox, musBox);

        registerAllParts([
          { id: 'vil-epitel', mesh: villiGrp, nameId: 'Jaringan Epitel Jonjot Vili', nameLatin: 'Villi intestinales', layer: 'Lapisan Mukosa', color: '#dba094', explodeVec: [0, 0.95, 0], detachVec: [0, 1.8, 0], pinAnchor: [-0.5, 0.85, 0.4], structure: 'Lipatan jaringan epitel kolumnar selapis berbentuk tonjolan jari pada dinding usus halus.', func: 'Menyerap sari makanan hasil pencernaan serta mensekresikan lendir pelindung dinding usus.', clinical: '-' },
          { id: 'vil-kapiler', mesh: capGrp, nameId: 'Anyaman Kapiler Darah Vili', nameLatin: 'Rete capillare', layer: 'Jaringan Vaskular', color: '#c92a35', explodeVec: [-0.95, 0.25, 0.5], detachVec: [-2.05, 0.4, 0.3], pinAnchor: [-0.42, 0.55, 0.22], structure: 'Pembuluh darah halus arteri-vena yang bercabang di dalam setiap jonjot vili.', func: 'Mengangkut glukosa dan asam amino yang terserap menuju vena porta ke hati.', clinical: '-' },
          { id: 'vil-lakteal', mesh: lactealGrp, nameId: 'Pembuluh Lakteal (Limfa)', nameLatin: 'Vas chyliferum', layer: 'Jaringan Limfatik', color: '#e5b869', explodeVec: [0.95, 0.35, 0.3], detachVec: [2.0, 0.55, 0.2], pinAnchor: [0.1, 0.65, 0.1], structure: 'Pembuluh getah bening sentral berwarna kuning pucat di sumbu tengah tiap vili.', func: 'Menyerap asam lemak dan gliserol hasil cerna lemak sebelum masuk ke peredaran darah.', clinical: '-' },
          { id: 'vil-submukosa', mesh: subGrp, nameId: 'Submukosa & Otot Polos Usus', nameLatin: 'Tunica submucosa', layer: 'Jaringan Ikat & Otot', color: '#a6363c', explodeVec: [0, -0.85, 0], detachVec: [0, -1.75, 0], pinAnchor: [0.85, -0.65, 0.8], structure: 'Lapisan jaringan ikat penyokong pembuluh darah serta lapisan otot polos dinding usus.', func: 'Menopang vili dan menghasilkan gerakan peristaltik untuk mendorong makanan sepanjang usus.', clinical: '-' }
        ]);
        return;
      }

      if (lvlIdx === 2) {
        // 3. Organ Lambung (stomach.glb BodyParts3D)
        const raw = await loadLabGLB(DIG_MOD + 'stomach.glb', { size: 2.65, center: true }).catch(() => null);
        if (tok !== hrBuildToken) return;
        if (raw) {
          const [esoGrp, stoGrp, duoGrp, panGrp] = splitGLBBySpecs(raw, [
            { keys: ['esophagus'], preset: 'stomach', matOpts: { color: 0xe6958e } },
            { keys: ['stomach', 'gastric'], preset: 'stomach', fallback: true },
            { keys: ['duodenum'], preset: 'intestine' },
            { keys: ['pancreas', 'spleen', 'celiac', 'hepatic', 'splenic'], preset: 'pancreas' }
          ]);
          registerAllParts([
            { id: 'sto-eso', mesh: esoGrp, nameId: 'Kerongkongan (Esofagus)', nameLatin: 'Oesophagus', layer: 'Saluran Masuk', color: '#e6958e', explodeVec: [-0.35, 0.65, 0], detachVec: [-1.15, 1.05, 0], structure: 'Pipa otot polos dan otot lurik penghubung faring ke sfingter kardia lambung.', func: 'Menyalurkan bolus makanan ke lambung melalui gerakan meremas peristaltik.', clinical: '-' },
            { id: 'sto-gaster', mesh: stoGrp, nameId: 'Lambung (Gaster)', nameLatin: 'Gaster / Ventriculus', layer: 'Organ Pencerna Utama', color: '#d97b74', explodeVec: [0.75, 0.15, 0.4], detachVec: [1.9, 0.4, 0.3], structure: 'Kantung berotot tiga lapis (memanjang, melingkar, menyerong) dengan lipatan mukosa rugae.', func: 'Mengaduk makanan menjadi bubur kimus serta mencerna protein menggunakan asam lambung HCl dan enzim pepsin.', clinical: '-' },
            { id: 'sto-duo', mesh: duoGrp, nameId: 'Usus Dua Belas Jari', nameLatin: 'Duodenum', layer: 'Pangkal Usus Halus', color: '#dba094', explodeVec: [-0.85, -0.35, 0.35], detachVec: [-1.95, -0.5, 0.25], structure: 'Segmen awal usus halus berbentuk huruf C menerima kimus melalui sfingter pilorus.', func: 'Menetralkan asam lambung dan mencerna karbohidrat, lemak, serta protein bersama empedu & enzim pankreas.', clinical: '-' },
            { id: 'sto-pan', mesh: panGrp, nameId: 'Pankreas & Pembuluh Sekitar', nameLatin: 'Pancreas', layer: 'Kelenjar Aksesori', color: '#e5b869', explodeVec: [0, -0.65, -0.85], detachVec: [1.6, -1.2, -0.35], structure: 'Kelenjar kuning pucat memanjang di lengkung duodenum dan di belakang lambung.', func: 'Menghasilkan enzim amilase, tripsin, dan lipase serta bikarbonat untuk pencernaan kimiawi.', clinical: '-' }
          ]);
        }
        return;
      }

      // 4. Sistem Pencernaan Lengkap (6 Organ BodyParts3D)
      const [rSto, rLiv, rInt] = await Promise.all([
        loadLabGLB(DIG_MOD + 'stomach.glb', { size: 1.55, center: true }).catch(() => null),
        loadLabGLB(DIG_MOD + 'liver.glb', { size: 1.38, center: true }).catch(() => null),
        loadLabGLB(DIG_MOD + 'intestines.glb', { size: 1.95, center: true }).catch(() => null)
      ]);
      if (tok !== hrBuildToken) return;
      const partsToReg = [];
      if (rSto) {
        const [eso, sto, pan] = splitGLBBySpecs(rSto, [
          { keys: ['esophagus'], preset: 'stomach', matOpts: { color: 0xe6958e } },
          { keys: ['stomach', 'duodenum', 'gastric'], preset: 'stomach', fallback: true },
          { keys: ['pancreas', 'spleen', 'celiac', 'splenic', 'hepatic'], preset: 'pancreas' }
        ], [0.22, 0.44, 0]);
        partsToReg.push(
          { id: 'sd-eso', mesh: eso, nameId: 'Kerongkongan', nameLatin: 'Oesophagus', layer: 'Saluran Atas', color: '#e6958e', explodeVec: [0, 0.85, 0], detachVec: [0, 1.45, 0], structure: 'Saluran berotot dari tenggorokan menuju lambung.', func: 'Mendorong makanan masuk ke lambung lewat gerak peristaltik.', clinical: '-' },
          { id: 'sd-sto', mesh: sto, nameId: 'Lambung', nameLatin: 'Gaster', layer: 'Pencernaan Asam & Enzim', color: '#d97b74', explodeVec: [0.85, 0.25, 0.25], detachVec: [1.65, 0.45, 0.15], structure: 'Kantung otot berlipat di perut kiri atas.', func: 'Membunuh kuman dengan HCl dan memecah protein oleh pepsin.', clinical: '-' },
          { id: 'sd-pan', mesh: pan, nameId: 'Pankreas', nameLatin: 'Pancreas', layer: 'Kelenjar Enzim', color: '#e5b869', explodeVec: [0.45, 0.05, -0.85], detachVec: [1.45, -0.2, -0.95], structure: 'Kelenjar pencernaan di bawah lambung.', func: 'Membuat enzim amilase, tripsin, lipase dan insulin.', clinical: '-' }
        );
      }
      if (rLiv) {
        const [gallGrp, livMainGrp] = splitGLBBySpecs(rLiv, [
          { keys: ['gall', 'biliary', 'cystic'], preset: 'gallbladder' },
          { keys: ['liver', 'portal', 'hepatic', 'artery'], preset: 'liver', fallback: true }
        ], [-0.42, 0.48, 0.16]);
        const livCombined = new THREE.Group();
        livCombined.add(livMainGrp, gallGrp);
        partsToReg.push({
          id: 'sd-liv', mesh: livCombined, nameId: 'Hati & Kantung Empedu', nameLatin: 'Hepar & Vesica biliaris', layer: 'Kelenjar Pencernaan Terbesar', color: '#7c2d23', explodeVec: [-0.85, 0.4, 0.3], detachVec: [-1.65, 0.65, 0.15],
          structure: 'Organ cokelat kemerahan besar di kanan atas perut dengan kantung empedu hijau di bawahnya.',
          func: 'Memproduksi cairan empedu untuk mengemulsikan lemak dan menetralisir racun dalam darah.', clinical: '-'
        });
      }
      if (rInt) {
        const [smInt, lgInt] = splitGLBBySpecs(rInt, [
          { keys: ['duodenum', 'jejunum', 'ileum'], preset: 'intestine', fallback: true },
          { keys: ['colon', 'cecum', 'appendix', 'rectum', 'taenia'], preset: 'dermis' }
        ], [0, -0.68, 0.08]);
        partsToReg.push(
          { id: 'sd-sm', mesh: smInt, nameId: 'Usus Halus', nameLatin: 'Intestinum tenue', layer: 'Penyerapan Nutrisi', color: '#dba094', explodeVec: [0, -0.25, 0.85], detachVec: [0, -0.3, 1.65], structure: 'Saluran panjang berliku penuh vili (duodenum, jejunum, ileum).', func: 'Menyelesaikan pencernaan kimiawi & menyerap seluruh sari makanan ke darah.', clinical: '-' },
          { id: 'sd-lg', mesh: lgInt, nameId: 'Usus Besar & Rektum', nameLatin: 'Intestinum crassum', layer: 'Penyerapan Air & Sisa', color: '#b55650', explodeVec: [0, -0.85, -0.25], detachVec: [0, -1.55, -0.2], structure: 'Tabung lebar bersegmen haustra membingkai usus halus.', func: 'Menyerap kembali air dan garam mineral serta membusukkan sisa makanan dengan bakteri E. coli.', clinical: '-' }
        );
      }
      registerAllParts(partsToReg);
      return;
    }

    // ===================== B. SISTEM PERNAPASAN =====================
    if (sysKey === 'pernapasan') {
      if (lvlIdx === 0) {
        // 1. Sel Epitel Bersilia Trakea
        const ciliaGrp = new THREE.Group();
        ciliaGrp.position.set(0, 0.86, 0);
        const cilMat = makeMaterial('trachea');
        for (let x = -2; x <= 2; x++) {
          for (let z = -2; z <= 2; z++) {
            if (x * x + z * z > 5) continue;
            const c = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.42, 8), cilMat);
            c.position.set(x * 0.16, 0.18, z * 0.16);
            c.userData.baseX = c.position.x;
            ciliaGrp.add(c);
          }
        }
        animTargets.ciliaGrp = ciliaGrp;

        const body = buildCutawayColumnarCell('lung', 'cytoplasm', 1.15, 1.52);
        const nuc = buildOrganelle(SEL_MOD + 'cell_nucleus.glb', 0.58, new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 16), makeMaterial('nucleus')), [0, -0.25, 0.05]);
        const mitoGolgi = new THREE.Group();
        mitoGolgi.add(
          buildOrganelle(SEL_MOD + 'mitochondria.glb', 0.42, buildMito(-0.22, 0.18, 0.16, 0.3), [-0.22, 0.18, 0.16]),
          buildOrganelle(SEL_MOD + 'golgi_apparatus.glb', 0.44, new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 16), makeMaterial('golgi')), [0.22, 0.25, -0.08])
        );

        registerAllParts([
          { id: 'res-silia', mesh: ciliaGrp, nameId: 'Silia (Bulu Getar Trakea)', nameLatin: 'Cilia respiratoria', layer: 'Alat Sapu Debu', color: '#d6c3b4', explodeVec: [0, 0.95, 0], detachVec: [0, 1.85, 0], pinAnchor: [0, 1.05, 0.1], structure: 'Ratusan rambut getar mikrotubulus di permukaan atas sel saluran pernapasan.', func: 'Menyapu debu, asap, dan kuman yang terperangkap lendir ke arah tenggorokan agar dikeluarkan.', clinical: '-' },
          { id: 'res-badan', mesh: body, nameId: 'Membran & Badan Sel Epitel', nameLatin: 'Epitheliocytus ciliatus', layer: 'Lapisan Saluran Napas', color: '#d97e8c', explodeVec: [-0.85, -0.45, 0], detachVec: [-1.85, -0.35, 0], pinAnchor: [-0.52, -0.1, 0.25], structure: 'Sel kolumnar penyusun dinding dalam trakea dan bronkus.', func: 'Melindungi dinding saluran napas tetap lembap dan tahan terhadap aliran udara cepat.', clinical: '-' },
          { id: 'res-nukleus', mesh: nuc, nameId: 'Inti Sel (Nukleus)', nameLatin: 'Nucleus', layer: 'Pusat Pengendali', color: '#6d28d9', explodeVec: [0.15, 0.2, 0.9], detachVec: [1.85, 0.45, 0.3], pinAnchor: [0, -0.25, 0.28], structure: 'Inti sel bulat lonjong di bagian bawah sitoplasma sel epitel trakea.', func: 'Mengendalikan produksi protein penyusun lendir mukus dan gerak silia.', clinical: '-' },
          { id: 'res-mg', mesh: mitoGolgi, nameId: 'Mitokondria & Badan Golgi', nameLatin: 'Mitochondrion & Golgi', layer: 'Energi & Penghasil Mukus', color: '#d97706', explodeVec: [0.85, -0.2, -0.35], detachVec: [1.85, -0.75, 0], pinAnchor: [0.22, 0.25, 0.1], structure: 'Mitokondria penghasil ATP tepat di bawah silia bersama kantung Badan Golgi.', func: 'Menyediakan energi gerak silia terus-menerus & mengemas lendir musin pelindung saluran napas.', clinical: '-' }
        ]);
        return;
      }

      if (lvlIdx === 1) {
        // 2. Jaringan Alveolus & Kapiler Paru
        const bronkGrp = new THREE.Group();
        bronkGrp.add(
          new THREE.Mesh(makeTube([[0, 1.35, 0], [0, 0.72, 0], [-0.45, 0.25, 0.05]], 0.16, 22, 14), makeMaterial('trachea')),
          new THREE.Mesh(makeTube([[0, 0.72, 0], [0.48, 0.22, -0.05]], 0.13, 16, 12), makeMaterial('trachea'))
        );
        const alvGrp = new THREE.Group();
        const alvOffsets = [
          [-0.55, 0.05, 0.12, 0.34], [-0.78, -0.28, 0.25, 0.30], [-0.25, -0.25, 0.35, 0.31],
          [-0.45, -0.52, -0.08, 0.32], [-0.15, -0.08, -0.22, 0.29],
          [0.52, 0.05, -0.1, 0.34], [0.80, -0.25, 0.15, 0.30], [0.28, -0.32, 0.28, 0.31],
          [0.52, -0.55, -0.18, 0.32], [0.15, -0.52, -0.25, 0.29], [0, -0.15, 0, 0.35]
        ];
        alvOffsets.forEach(([x, y, z, r], i) => {
          const m = new THREE.Mesh(makeOrganicBlob(r, r * 0.94, r, 22, 20 + i, 0.07), makeMaterial('lung', { transparent: i === 2 || i === 7, opacity: (i === 2 || i === 7) ? 0.55 : 0.96 }));
          m.position.set(x, y, z);
          alvGrp.add(m);
        });

        const capGrp = new THREE.Group();
        capGrp.add(
          new THREE.Mesh(makeTube([[0, 0.95, -0.25], [-0.45, 0.35, -0.2], [-0.85, -0.15, 0.15], [-0.35, -0.45, 0.42], [0.25, -0.35, 0.38], [0.8, -0.1, 0.12]], 0.045, 40, 10), makeMaterial('artery')),
          new THREE.Mesh(makeTube([[0.15, 0.95, 0.25], [0.55, 0.3, 0.28], [0.75, -0.35, -0.12], [0.1, -0.68, -0.22], [-0.65, -0.42, -0.22]], 0.045, 36, 10), makeMaterial('vein'))
        );

        const gasGrp = new THREE.Group();
        const o2Mat = makeMaterial('cytoplasm', { emissive: 0x0284c7, emissiveIntensity: 0.45 });
        const co2Mat = makeMaterial('castIron', { color: 0x94a3b8 });
        [[-0.25, -0.18, 0.45], [0.22, -0.25, 0.42], [0.05, 0.02, 0.38], [-0.52, -0.2, 0.42]].forEach((p) => {
          const s = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), o2Mat);
          s.position.set(...p); gasGrp.add(s);
        });
        [[-0.12, -0.4, 0.48], [0.38, -0.48, 0.32], [0, -0.22, 0.54]].forEach((p) => {
          const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12), co2Mat);
          s.position.set(...p); gasGrp.add(s);
        });

        registerAllParts([
          { id: 'alv-bronk', mesh: bronkGrp, nameId: 'Bronkiolus Respiratorius', nameLatin: 'Bronchiolus respiratorius', layer: 'Saluran Cabang Akhir', color: '#d6c3b4', explodeVec: [0, 0.95, 0], detachVec: [0, 1.8, 0], pinAnchor: [0, 0.85, 0.1], structure: 'Cabang saluran udara paling halus tanpa cincin tulang rawan.', func: 'Menyalurkan udara segar dari bronkus menuju kantung-kantung alveolus.', clinical: '-' },
          { id: 'alv-kantung', mesh: alvGrp, nameId: 'Kantung Alveolus (Epitel Pipih)', nameLatin: 'Alveoli pulmonis', layer: 'Jaringan Pertukaran Gas', color: '#d97e8c', explodeVec: [-0.85, -0.15, 0.3], detachVec: [-2.0, 0.1, 0.2], pinAnchor: [-0.55, -0.2, 0.3], structure: 'Gugus gelembung tipis berdinding jaringan epitel pipih selapis seperti buah anggur.', func: 'Menyediakan permukaan difusi gas sangat tipis dan luas di kedua paru-paru.', clinical: '-' },
          { id: 'alv-kapiler', mesh: capGrp, nameId: 'Anyaman Kapiler Paru', nameLatin: 'Capillaria alveolaria', layer: 'Pembuluh Pertukaran Gas', color: '#c92a35', explodeVec: [0.9, 0.1, 0.45], detachVec: [2.05, 0.2, 0.3], pinAnchor: [0.65, -0.15, 0.2], structure: 'Jaringan pembuluh kapiler merah dan biru yang membungkus rapat tiap gelembung alveolus.', func: 'Mengikat O₂ ke hemoglobin darah merah dan melepaskan CO₂ dari darah vena ke udara alveolus.', clinical: '-' },
          { id: 'alv-gas', mesh: gasGrp, nameId: 'Molekul O₂ & CO₂ (Difusi)', nameLatin: 'Diffusio gasium', layer: 'Pertukaran Gas Aktif', color: '#38bdf8', explodeVec: [0, -0.85, 0.5], detachVec: [0, -1.75, 0.4], pinAnchor: [0.05, -0.22, 0.5], structure: 'Gas Oksigen (biru) dan Karbon Dioksida (abu-abu) menembus dinding tipis alveolus-kapiler.', func: 'Berpindah secara difusi pasif dari konsentrasi tinggi ke rendah saat kita bernapas.', clinical: '-' }
        ]);
        return;
      }

      if (lvlIdx === 2) {
        // 3. Organ Paru-Paru (BodyParts3D lungs.glb)
        const raw = await loadLabGLB(ORG_MOD + 'lungs.glb', { size: 2.75, center: true }).catch(() => null);
        if (tok !== hrBuildToken) return;
        if (raw) {
          const [tra, rUp, rLow, lLung, pleura] = splitGLBBySpecs(raw, [
            { keys: ['fma7394'], preset: 'trachea' },
            { keys: ['fma7338', 'fma7339', 'fma7359', 'fma7361', 'fma7360'], preset: 'lung' },
            { keys: ['fma7366', 'fma7364', 'fma7363', 'fma7362'], preset: 'lung', matOpts: { color: 0xce6f7f } },
            { keys: ['fma7372', 'fma7373', 'fma7374', 'fma7375', 'fma7376', 'fma7378', 'fma7379', 'fma7380'], preset: 'lung', fallback: true },
            { keys: ['fma26661', 'fma26662'], preset: 'membrane', matOpts: { transparent: true, opacity: 0.25, depthWrite: false } }
          ]);
          registerAllParts([
            { id: 'lng-trakea', mesh: tra, nameId: 'Trakea & Percabangan Bronkus', nameLatin: 'Trachea & Bronchi', layer: 'Saluran Utama', color: '#d6c3b4', explodeVec: [0, 0.95, 0], detachVec: [0, 1.8, 0], structure: 'Pipa udara dengan cincin tulang rawan huruf C bercabang menjadi bronkus kanan & kiri.', func: 'Menjaga saluran napas tetap terbuka lebar dan membagi aliran udara ke dua paru-paru.', clinical: '-' },
            { id: 'lng-r-up', mesh: rUp, nameId: 'Paru Kanan — Lobus Atas & Tengah', nameLatin: 'Lobus superior & medius', layer: 'Paru-Paru Kanan', color: '#d97e8c', explodeVec: [-0.95, 0.45, 0.2], detachVec: [-2.05, 0.75, 0.1], structure: 'Dua lobus atas paru kanan (paru kanan punya total 3 lobus).', func: 'Menampung jutaan alveolus pengisi rongga dada kanan atas.', clinical: '-' },
            { id: 'lng-r-low', mesh: rLow, nameId: 'Paru Kanan — Lobus Bawah', nameLatin: 'Lobus inferior dexter', layer: 'Paru-Paru Kanan', color: '#ce6f7f', explodeVec: [-0.95, -0.45, 0.2], detachVec: [-2.05, -0.75, 0.1], structure: 'Lobus dasar paru kanan yang bertumpu di atas kubah diafragma.', func: 'Mengembang maksimal saat diafragma turun ketika menarik napas.', clinical: '-' },
            { id: 'lng-left', mesh: lLung, nameId: 'Paru-Paru Kiri (2 Lobus)', nameLatin: 'Pulmo sinister', layer: 'Paru-Paru Kiri', color: '#d97e8c', explodeVec: [0.95, 0.05, 0.2], detachVec: [2.05, 0.2, 0.1], structure: 'Hanya memiliki 2 lobus dengan lekuk jantung (cardiac notch) memberi ruang bagi jantung.', func: 'Menjalankan pertukaran O₂ dan CO₂ bersama paru kanan.', clinical: '-' },
            { id: 'lng-pleura', mesh: pleura, nameId: 'Selaput Pleura Pelindung', nameLatin: 'Pleura', layer: 'Membran Pembungkus', color: '#e09f2d', explodeVec: [0, 0, 0.95], detachVec: [0, 0.1, 2.0], structure: 'Selaput ganda licin berisi sedikit cairan pleura membungkus paru-paru.', func: 'Mengurangi gesekan antara paru-paru dan tulang rusuk saat paru mengembang-mengempis.', clinical: '-' }
          ]);
        }
        return;
      }

      // 4. Sistem Pernapasan Lengkap (larynx.glb + lungs.glb + Diafragma)
      const [rLar, rLng] = await Promise.all([
        loadLabGLB(ORG_MOD + 'larynx.glb', { size: 0.95, center: true }).catch(() => null),
        loadLabGLB(ORG_MOD + 'lungs.glb', { size: 2.55, center: true }).catch(() => null)
      ]);
      if (tok !== hrBuildToken) return;
      const partsRes = [];
      if (rLar) {
        const [larGrp] = splitGLBBySpecs(rLar, [
          { keys: ['thyroid-gland'], preset: 'liver', matOpts: { color: 0xb9534c } },
          { keys: ['muscle', 'vocalis', 'ary', 'cricothyroid'], preset: 'muscle' },
          { keys: ['hyoid', 'cartilage', 'epiglottis', 'ligament', 'trachea', 'membrane'], preset: 'cartilage', fallback: true }
        ], [0, 1.38, -0.05]);
        partsRes.push({
          id: 'sr-laring', mesh: larGrp, nameId: 'Laring, Pita Suara & Epiglotis', nameLatin: 'Larynx', layer: 'Saluran Napas Atas', color: '#cbd5e1', explodeVec: [0, 1.1, 0], detachVec: [0, 2.0, 0],
          structure: 'Kotak suara tersusun dari tulang rawan tiroid (jakun), epiglotis, dan pita suara.',
          func: 'Menghasilkan suara saat udara bergetar dan menutup saluran napas saat menelan makanan.', clinical: '-'
        });
      }
      if (rLng) {
        const [tra, rLngParts, lLngParts, pleura] = splitGLBBySpecs(rLng, [
          { keys: ['fma7394'], preset: 'trachea' },
          { keys: ['fma7338', 'fma7339', 'fma7359', 'fma7361', 'fma7360', 'fma7366', 'fma7364', 'fma7363', 'fma7362'], preset: 'lung' },
          { keys: ['fma7372', 'fma7373', 'fma7374', 'fma7375', 'fma7376', 'fma7378', 'fma7379', 'fma7380'], preset: 'lung', fallback: true },
          { keys: ['fma26661', 'fma26662'], preset: 'membrane', matOpts: { transparent: true, opacity: 0.24, depthWrite: false } }
        ], [0, 0.12, 0]);
        partsRes.push(
          { id: 'sr-trakea', mesh: tra, nameId: 'Trakea & Bronkus', nameLatin: 'Trachea', layer: 'Batang Tenggorokan', color: '#d6c3b4', explodeVec: [0, 0.55, 0.65], detachVec: [0, 0.75, 1.85], structure: 'Saluran bercincin rawan menyambung langsung dari laring ke cabang paru.', func: 'Menghangatkan, melembapkan, dan menyaring udara menuju paru-paru.', clinical: '-' },
          { id: 'sr-r-lung', mesh: rLngParts, nameId: 'Paru-Paru Kanan (3 Lobus)', nameLatin: 'Pulmo dexter', layer: 'Organ Respirasi', color: '#d97e8c', explodeVec: [-0.95, 0.1, 0.15], detachVec: [-2.05, 0.2, 0.1], structure: 'Paru sisi kanan yang terdiri dari lobus atas, tengah, dan bawah.', func: 'Menyerap oksigen dan mengeluarkan karbon dioksida melalui jutaan alveolus.', clinical: '-' },
          { id: 'sr-l-lung', mesh: lLngParts, nameId: 'Paru-Paru Kiri (2 Lobus)', nameLatin: 'Pulmo sinister', layer: 'Organ Respirasi', color: '#d97e8c', explodeVec: [0.95, 0.1, 0.15], detachVec: [2.05, 0.2, 0.1], structure: 'Paru sisi kiri berlobus dua agar memberi ruang bagi jantung di tengah dada.', func: 'Bekerja serempak dengan paru kanan menyuplai oksigen ke darah.', clinical: '-' },
          { id: 'sr-pleura', mesh: pleura, nameId: 'Selaput Pleura', nameLatin: 'Pleura', layer: 'Pelindung Paru', color: '#e09f2d', explodeVec: [0, 0.25, 0.95], detachVec: [0, 0.35, 2.05], structure: 'Selaput pembungkus kedap udara di luar permukaan kedua paru-paru.', func: 'Menjaga tekanan negatif rongga dada agar paru selalu mudah mengembang.', clinical: '-' }
        );
      }
      const diaphGrp = new THREE.Group();
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.44),
        makeMaterial('muscle', { side: THREE.DoubleSide })
      );
      dome.scale.set(1.22, 0.45, 0.78);
      dome.position.set(0, -1.08, 0.02);
      diaphGrp.add(dome);
      animTargets.diaphragmGrp = dome;
      partsRes.push({
        id: 'sr-diafragma', mesh: diaphGrp, nameId: 'Otot Diafragma', nameLatin: 'Diaphragma', layer: 'Otot Penggerak Napas', color: '#a6363c', explodeVec: [0, -0.95, 0], detachVec: [0, -1.8, 0], pinAnchor: [0, -0.82, 0.45],
        structure: 'Lembaran otot berbentuk kubah yang memisahkan rongga dada dan rongga perut.',
        func: 'Berkontraksi mendatar saat inspirasi (menarik napas) & melengkung naik saat ekspirasi.', clinical: '-'
      });
      registerAllParts(partsRes);
      return;
    }

    // ===================== C. SISTEM PEREDARAN DARAH =====================
    if (sysKey === 'sirkulasi') {
      if (lvlIdx === 0) {
        // 1. Sel-Sel Darah (Eritrosit, Neutrofil, Limfosit, Trombosit)
        const rbcGrp = new THREE.Group();
        [[-0.85, 0.1, 0.35, 0.2, 0.3], [-0.45, -0.35, -0.2, -0.4, 0.2], [-1.05, 0.55, -0.25, 0.5, -0.2]].forEach(([x, y, z, rx, rz]) => {
          const d = buildBiconcaveRBC(0.36, makeMaterial('bloodRed'));
          d.position.set(x, y, z); d.rotation.set(rx, 0, rz);
          rbcGrp.add(d);
        });

        const neutGrp = new THREE.Group();
        neutGrp.position.set(0.55, 0.32, 0.15);
        neutGrp.add(new THREE.Mesh(makeOrganicBlob(0.48, 0.46, 0.48, 24, 9, 0.06), makeMaterial('bloodWhite', { transparent: true, opacity: 0.48, depthWrite: false })));
        const lobeMat = makeMaterial('nucleus');
        [[-0.14, 0.08, 0.06], [0.14, 0.1, -0.05], [0.02, -0.15, 0.08]].forEach((p) => {
          const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), lobeMat);
          l.position.set(...p); neutGrp.add(l);
        });

        const lymGrp = new THREE.Group();
        lymGrp.position.set(0.05, -0.45, 0.45);
        lymGrp.add(
          new THREE.Mesh(makeOrganicBlob(0.42, 0.42, 0.42, 22, 12, 0.04), makeMaterial('bloodWhite', { transparent: true, opacity: 0.45, depthWrite: false })),
          new THREE.Mesh(new THREE.SphereGeometry(0.30, 20, 16), makeMaterial('nucleolus'))
        );

        const platGrp = new THREE.Group();
        platGrp.position.set(0.88, -0.42, -0.25);
        const pMat = makeMaterial('platelet');
        [[0, 0, 0], [0.22, 0.12, 0.12], [-0.2, -0.08, 0.18]].forEach((p, idx) => {
          const f = new THREE.Mesh(makeOrganicBlob(0.14, 0.09, 0.13, 14, 15 + idx, 0.24), pMat);
          f.position.set(...p); platGrp.add(f);
        });

        registerAllParts([
          { id: 'dar-eritro', mesh: rbcGrp, nameId: 'Eritrosit (Sel Darah Merah)', nameLatin: 'Erythrocytus', layer: 'Pengangkut Oksigen', color: '#b91c1c', explodeVec: [-0.85, 0.25, 0.2], detachVec: [-1.85, 0.4, 0.15], pinAnchor: [-0.85, 0.1, 0.35], structure: 'Cakram cekung dua sisi (bikonkaf) tanpa inti sel yang penuh protein hemoglobin.', func: 'Mengikat oksigen dari paru-paru dan mengedarkannya ke seluruh sel tubuh.', clinical: '-' },
          { id: 'dar-neutro', mesh: neutGrp, nameId: 'Neutrofil (Sel Darah Putih)', nameLatin: 'Neutrophilus', layer: 'Pertahanan Tubuh', color: '#94a3b8', explodeVec: [0.8, 0.55, 0.2], detachVec: [1.85, 0.85, 0.15], pinAnchor: [0.55, 0.55, 0.25], structure: 'Leukosit dengan inti sel bersegmen-segmen (multilobus) dan membran berbulu halus.', func: 'Memakan (fagositosis) bakteri dan mikroorganisme asing penyebab infeksi.', clinical: '-' },
          { id: 'dar-limfo', mesh: lymGrp, nameId: 'Limfosit (Penghasil Antibodi)', nameLatin: 'Lymphocytus', layer: 'Sistem Imun Spesifik', color: '#6d28d9', explodeVec: [-0.2, -0.75, 0.55], detachVec: [-1.3, -1.4, 0.4], pinAnchor: [0.05, -0.45, 0.55], structure: 'Sel darah putih dengan inti bulat sangat besar memenuhi hampir seluruh sel.', func: 'Membentuk antibodi pelindung terhadap virus dan kuman spesifik.', clinical: '-' },
          { id: 'dar-trombo', mesh: platGrp, nameId: 'Trombosit (Keping Darah)', nameLatin: 'Thrombocytus', layer: 'Pembekuan Darah', color: '#a855f7', explodeVec: [0.85, -0.65, -0.25], detachVec: [1.8, -1.25, -0.1], pinAnchor: [0.88, -0.35, -0.15], structure: 'Fragmen keping sel kecil tak berinti dengan tonjolan pengait fibrin.', func: 'Membekukan darah dan menutup luka agar tidak terjadi pendarahan berlanjut.', clinical: '-' }
        ]);
        return;
      }

      if (lvlIdx === 1) {
        // 2. Jaringan Pembuluh Arteri Potongan Memanjang
        const makeHalfTube = (rOut, rIn, len, preset, rotStart = Math.PI * 0.22, rotArc = Math.PI * 1.45) => {
          const grp = new THREE.Group();
          const m1 = new THREE.Mesh(new THREE.CylinderGeometry(rOut, rOut, len, 28, 1, false, rotStart, rotArc), makeMaterial(preset, { side: THREE.DoubleSide }));
          m1.rotation.z = Math.PI / 2;
          grp.add(m1);
          return grp;
        };
        const ext = makeHalfTube(0.86, 0.78, 2.75, 'dermis');
        const med = makeHalfTube(0.75, 0.58, 2.7, 'muscle');
        const inti = makeHalfTube(0.55, 0.48, 2.75, 'artery');
        const flow = new THREE.Group();
        [[-0.85, -0.05, 0.08], [-0.25, 0.08, -0.06], [0.35, -0.04, 0.05], [0.92, 0.06, -0.08]].forEach((p, i) => {
          const r = buildBiconcaveRBC(0.22, makeMaterial('bloodRed'));
          r.position.set(...p); r.rotation.set(0.3 + i, 0.5, 0.4);
          flow.add(r);
        });
        registerAllParts([
          { id: 'art-ext', mesh: ext, nameId: 'Tunika Eksterna (Jaringan Ikat)', nameLatin: 'Tunica externa', layer: 'Lapisan Paling Luar', color: '#e58e88', explodeVec: [0, 0.9, -0.35], detachVec: [0, 1.75, -0.2], pinAnchor: [-0.8, 0.75, -0.1], structure: 'Selubung jaringan ikat kolagen elastis pembungkus pembuluh arteri.', func: 'Menahan pembuluh agar tetap kuat melekat pada jaringan sekitarnya.', clinical: '-' },
          { id: 'art-med', mesh: med, nameId: 'Tunika Media (Jaringan Otot Polos)', nameLatin: 'Tunica media', layer: 'Lapisan Tengah Tebal', color: '#a6363c', explodeVec: [0, 0.45, 0.65], detachVec: [-1.85, 0.75, 0.3], pinAnchor: [0, 0.65, 0.25], structure: 'Lapisan jaringan otot polos tebal yang sanggup berkontraksi dan berelaksasi.', func: 'Mengatur diameter pembuluh dan menjaga tekanan aliran darah dari pompa jantung.', clinical: '-' },
          { id: 'art-int', mesh: inti, nameId: 'Tunika Intima (Epitel Endotelium)', nameLatin: 'Tunica intima', layer: 'Lapisan Dalam Halus', color: '#c92a35', explodeVec: [0, -0.8, 0], detachVec: [0, -1.65, 0], pinAnchor: [0.85, -0.45, 0.2], structure: 'Lapisan epitel pipih selapis super licin yang langsung bersentuhan dengan darah.', func: 'Meminimalkan gesekan aliran sel darah dan mencegah penggumpalan di dalam pembuluh.', clinical: '-' },
          { id: 'art-flow', mesh: flow, nameId: 'Aliran Sel Darah di Lumen', nameLatin: 'Erythrocyti in lumine', layer: 'Isi Pembuluh Darah', color: '#b91c1c', explodeVec: [0.95, 0, 0.65], detachVec: [2.05, 0, 0.4], pinAnchor: [0.35, 0.05, 0.2], structure: 'Sel-sel eritrosit bikonkaf meluncur mengikuti arus plasma darah bertekanan tinggi.', func: 'Membawa oksigen dan nutrisi dengan cepat ke organ-organ tubuh.', clinical: '-' }
        ]);
        return;
      }

      if (lvlIdx === 2) {
        // 3. Organ Jantung (BodyParts3D heart.glb — 11 sub-meshes into 6 parts)
        const raw = await loadLabGLB(ORG_MOD + 'heart.glb', { size: 2.25, center: true }).catch(() => null);
        if (tok !== hrBuildToken) return;
        if (raw) {
          const [ra, la, rv, lvWall, aorta, pulVc] = splitGLBBySpecs(raw, [
            { keys: ['right-atrium'], preset: 'vein' },
            { keys: ['left-atrium'], preset: 'artery' },
            { keys: ['right-ventricle'], preset: 'myocardium', matOpts: { color: 0xb03a43 } },
            { keys: ['left-ventricle', 'ventricular-wall', 'coronary'], preset: 'myocardium', fallback: true },
            { keys: ['aorta', 'aortic'], preset: 'artery' },
            { keys: ['pulmonary', 'vena-cava'], preset: 'vein' }
          ]);
          const hWrap = [ra, la, rv, lvWall, aorta, pulVc];
          animTargets.heartGrp = hWrap;
          registerAllParts([
            { id: 'hrt-ra', mesh: ra, nameId: 'Serambi Kanan (Atrium Kanan)', nameLatin: 'Atrium dextrum', layer: 'Ruang Penerima CO₂', color: '#3d4f8f', explodeVec: [-0.8, 0.5, 0.15], detachVec: [-1.55, 0.7, 0.1], structure: 'Ruang atas kanan jantung berdinding tipis.', func: 'Menerima darah miskin oksigen (kaya CO₂) dari seluruh tubuh melalui vena cava.', clinical: '-' },
            { id: 'hrt-la', mesh: la, nameId: 'Serambi Kiri (Atrium Kiri)', nameLatin: 'Atrium sinistrum', layer: 'Ruang Penerima O₂', color: '#c92a35', explodeVec: [0.8, 0.5, -0.3], detachVec: [1.55, 0.7, -0.2], structure: 'Ruang atas kiri jantung penerima vena pulmonalis.', func: 'Menerima darah kaya oksigen segar dari paru-paru lalu meneruskannya ke bilik kiri.', clinical: '-' },
            { id: 'hrt-rv', mesh: rv, nameId: 'Bilik Kanan (Ventrikel Kanan)', nameLatin: 'Ventriculus dexter', layer: 'Pompa ke Paru', color: '#b03a43', explodeVec: [-0.75, -0.45, 0.5], detachVec: [-1.5, -0.7, 0.35], structure: 'Ruang bawah kanan jantung berdinding lebih tipis dari bilik kiri.', func: 'Memompa darah kaya CO₂ ke paru-paru melalui arteri pulmonalis.', clinical: '-' },
            { id: 'hrt-lv', mesh: lvWall, nameId: 'Bilik Kiri & Dinding Miokardium', nameLatin: 'Ventriculus sinister', layer: 'Pompa Utama ke Tubuh', color: '#9e232b', explodeVec: [0.75, -0.45, 0.15], detachVec: [1.55, -0.7, 0.1], structure: 'Ruang bawah kiri berotot jantung sangat tebal yang dicabangi pembuluh koroner.', func: 'Memompa darah kaya O₂ bertekanan tinggi ke seluruh tubuh melalui aorta.', clinical: '-' },
            { id: 'hrt-aorta', mesh: aorta, nameId: 'Aorta & Arkus Aorta', nameLatin: 'Aorta ascendens & Arcus aortae', layer: 'Arteri Terbesar', color: '#ef4444', explodeVec: [0.2, 0.85, 0], detachVec: [0.35, 1.45, 0], structure: 'Pembuluh nadi terbesar melengkung keluar dari bilik kiri jantung.', func: 'Mengalirkan darah bersih kaya oksigen ke kepala, tangan, dan seluruh organ tubuh.', clinical: '-' },
            { id: 'hrt-pulvc', mesh: pulVc, nameId: 'Arteri Pulmonalis & Vena Cava', nameLatin: 'Truncus pulmonalis & Vena cava', layer: 'Pembuluh Besar Lainnya', color: '#6478bd', explodeVec: [-0.4, 0.8, 0.35], detachVec: [-1.25, 1.35, 0.25], structure: 'Batang arteri paru dari bilik kanan dan vena besar atas menuju serambi kanan.', func: 'Membawa darah kotor ke paru-paru (pulmonalis) serta mengembalikan darah dari tubuh ke jantung.', clinical: '-' }
          ]);
        }
        return;
      }

      // 4. Sistem Peredaran Darah Ganda (heart.glb + lungs.glb + Systemic vessels + Capillary bed)
      const [rHrt, rLng] = await Promise.all([
        loadLabGLB(ORG_MOD + 'heart.glb', { size: 1.42, center: true }).catch(() => null),
        loadLabGLB(ORG_MOD + 'lungs.glb', { size: 2.35, center: true }).catch(() => null)
      ]);
      if (tok !== hrBuildToken) return;
      const partsCirc = [];
      if (rHrt) {
        const [hrtVein, hrtArt, hrtMyo] = splitGLBBySpecs(rHrt, [
          { keys: ['right-atrium', 'vena-cava', 'pulmonary'], preset: 'vein' },
          { keys: ['aorta', 'left-atrium'], preset: 'artery' },
          { keys: ['ventricle', 'wall', 'coronary'], preset: 'myocardium', fallback: true }
        ], [0.12, 0.08, 0.36]);
        const hrtGrp = new THREE.Group();
        hrtGrp.add(hrtMyo, hrtArt, hrtVein);
        partsCirc.push({
          id: 'sc-hrt', mesh: hrtGrp, nameId: 'Jantung Pemompa Darah', nameLatin: 'Cor', layer: 'Pusat Sirkulasi', color: '#9e232b', explodeVec: [0, 0, 0.95], detachVec: [0, 0.1, 1.65],
          structure: 'Organ otot berongga empat ruang di tengah dada sedikit condong ke kiri.',
          func: 'Memompa darah tanpa henti melewati peredaran darah kecil (paru) & besar (seluruh tubuh).', clinical: '-'
        });
      }
      if (rLng) {
        const [lngGrp] = splitGLBBySpecs(rLng, [
          { keys: ['fma'], preset: 'lung', matOpts: { transparent: true, opacity: 0.42, depthWrite: false }, fallback: true }
        ], [0, 0.45, -0.32]);
        partsCirc.push({
          id: 'sc-lng', mesh: lngGrp, nameId: 'Paru-Paru (Sirkulasi Kecil)', nameLatin: 'Pulmones', layer: 'Tempat Oksigenasi', color: '#d97e8c', explodeVec: [0, 0.45, -0.85], detachVec: [0, 0.9, -1.75],
          structure: 'Dua paru-paru di sisi jantung pada sirkulasi pulmonalis.',
          func: 'Mengganti CO₂ pada darah dari bilik kanan menjadi O₂ segar menuju serambi kiri.', clinical: '-'
        });
      }
      const aortaSys = new THREE.Group();
      aortaSys.add(
        new THREE.Mesh(makeTube([[0.05, 0.45, 0.32], [0.18, 0.85, 0.25], [0.42, 0.35, 0.05], [0.36, -0.55, 0.02], [0.22, -1.18, 0.02]], 0.065, 36, 12), makeMaterial('artery')),
        new THREE.Mesh(makeTube([[0.18, 0.85, 0.25], [0.22, 1.25, 0.1]], 0.045, 16, 10), makeMaterial('artery'))
      );
      const venaSys = new THREE.Group();
      venaSys.add(
        new THREE.Mesh(makeTube([[-0.22, -1.18, 0.02], [-0.36, -0.55, 0.05], [-0.28, 0.38, 0.25], [-0.22, 1.22, 0.1]], 0.065, 36, 12), makeMaterial('vein'))
      );
      const capBed = new THREE.Group();
      for (let i = -2; i <= 2; i++) {
        capBed.add(
          new THREE.Mesh(makeTube([[0.22, -1.18, 0.02], [0.05, -1.28 + i * 0.06, (i % 2) * 0.08], [-0.22, -1.18, 0.02]], 0.024, 16, 8), makeMaterial(i < 0 ? 'artery' : 'vein'))
        );
      }
      partsCirc.push(
        { id: 'sc-art', mesh: aortaSys, nameId: 'Arteri & Aorta (Darah Kaya O₂)', nameLatin: 'Aorta & Arteriae', layer: 'Sirkulasi Besar Keluar', color: '#c92a35', explodeVec: [0.95, 0.1, 0.25], detachVec: [2.05, 0.2, 0.2], pinAnchor: [0.38, 0.05, 0.1], structure: 'Pembuluh nadi bertekanan tinggi mengalirkan darah keluar dari bilik kiri.', func: 'Mengantarkan O₂ dan nutrisi ke otak, otot, ginjal, serta seluruh organ tubuh.', clinical: '-' },
        { id: 'sc-ven', mesh: venaSys, nameId: 'Vena Cava (Darah Kaya CO₂)', nameLatin: 'Venae cavae', layer: 'Sirkulasi Besar Kembali', color: '#3d4f8f', explodeVec: [-0.95, 0.1, 0.25], detachVec: [-2.05, 0.2, 0.2], pinAnchor: [-0.34, 0.05, 0.15], structure: 'Pembuluh balik berkatup mengalirkan darah kembali ke serambi kanan jantung.', func: 'Mengumpulkan darah kaya CO₂ sisa metabolisme dari seluruh organ untuk dibersihkan di paru.', clinical: '-' },
        { id: 'sc-cap', mesh: capBed, nameId: 'Anyaman Kapiler Organ Tubuh', nameLatin: 'Rete capillare systemicum', layer: 'Pertukaran Zat Jaringan', color: '#d97706', explodeVec: [0, -0.95, 0.3], detachVec: [0, -1.75, 0.2], pinAnchor: [0, -1.24, 0.1], structure: 'Jembatan pembuluh super halus berdinding selapis antara ujung arteri dan pangkal vena.', func: 'Tempat menukar O₂ & glukosa dengan CO₂ pada sel-sel jaringan tubuh.', clinical: '-' }
      );
      registerAllParts(partsCirc);
      return;
    }

    // ===================== D. SISTEM EKSKRESI =====================
    if (lvlIdx === 0) {
      // 1. Sel Epitel Tubulus Ginjal
      const mv = new THREE.Group();
      mv.position.set(0, 0.82, 0);
      const mvMat = makeMaterial('kidney');
      for (let i = 0; i < 16; i++) {
        const a = i === 0 ? 0 : i * 0.9;
        const r = i === 0 ? 0 : (i < 6 ? 0.2 : 0.38);
        const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.28, 8, 10), mvMat);
        p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        mv.add(p);
      }
      const body = buildCutawayColumnarCell('kidney', 'cytoplasm', 1.15, 1.45);
      const nuc = buildOrganelle(SEL_MOD + 'cell_nucleus.glb', 0.56, new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), makeMaterial('nucleus')), [0, 0.05, 0.04]);
      const mitos = new THREE.Group();
      mitos.add(buildMito(-0.24, -0.38, 0.12, 0.2), buildMito(0.24, -0.35, -0.1, -0.4), buildMito(0, -0.44, -0.22, 0.8));
      loadLabGLB(SEL_MOD + 'mitochondria.glb', { size: 0.38, center: true }).then((m) => {
        if (tok !== hrBuildToken) return;
        mitos.clear();
        [[-0.24, -0.38, 0.12, 0.2], [0.24, -0.35, -0.1, -0.4], [0, -0.44, -0.22, 0.8]].forEach(([x, y, z, ry]) => {
          const c = m.clone(true); c.position.set(x, y, z); c.rotation.y = ry; mitos.add(c);
        });
      }).catch(() => {});

      registerAllParts([
        { id: 'eks-mv', mesh: mv, nameId: 'Mikrovili Reabsorpsi', nameLatin: 'Microvilli tubuli', layer: 'Sisi Lumen Tubulus', color: '#8c3734', explodeVec: [0, 0.95, 0], detachVec: [0, 1.8, 0], pinAnchor: [0, 0.98, 0.15], structure: 'Tonjolan padat berbentuk sikat (brush border) menghadap urin primer di tubulus proksimal.', func: 'Menangkap kembali 100% glukosa dan asam amino agar tidak terbuang bersama urin.', clinical: '-' },
        { id: 'eks-body', mesh: body, nameId: 'Membran Basal & Badan Sel', nameLatin: 'Epitheliocytus tubuli', layer: 'Pelapis Dinding Nefron', color: '#bf6562', explodeVec: [-0.85, -0.4, 0], detachVec: [-1.85, -0.3, 0], pinAnchor: [-0.52, -0.1, 0.25], structure: 'Sel epitel kuboid-kolumnar berlipat-lipat di sisi bawahnya.', func: 'Memompa zat berguna kembali ke kapiler peritubulus di luar nefron.', clinical: '-' },
        { id: 'eks-nuc', mesh: nuc, nameId: 'Inti Sel (Nukleus)', nameLatin: 'Nucleus', layer: 'Pusat Kendali', color: '#6d28d9', explodeVec: [0.15, 0.3, 0.9], detachVec: [1.85, 0.45, 0.3], pinAnchor: [0, 0.05, 0.28], structure: 'Inti sel bulat di tengah sitoplasma sel tubulus ginjal.', func: 'Mengatur ekspresi protein pompa ion Na⁺ dan pembawa glukosa.', clinical: '-' },
        { id: 'eks-mito', mesh: mitos, nameId: 'Mitokondria Transpor Aktif', nameLatin: 'Mitochondria basalia', layer: 'Pemasok ATP Tinggi', color: '#d9531e', explodeVec: [0.85, -0.45, 0.2], detachVec: [1.85, -0.95, 0.1], pinAnchor: [0.22, -0.38, 0.15], structure: 'Deretan mitokondria padat berjajar di dasar sel tubulus proksimal.', func: 'Menghasilkan energi ATP besar untuk proses reabsorpsi aktif garam & glukosa melawan gradien.', clinical: '-' }
      ]);
      return;
    }

    if (lvlIdx === 1) {
      // 2. Unit Jaringan Nefron Ginjal
      const glomGrp = new THREE.Group();
      const bowman = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 18, 0, Math.PI * 1.45), makeMaterial('valve', { side: THREE.DoubleSide }));
      bowman.position.set(-0.92, 0.68, 0);
      bowman.rotation.y = -0.35;
      const tuft = new THREE.Mesh(makeTube([[-1.12, 0.82, 0.1], [-0.95, 0.62, 0.16], [-0.82, 0.78, -0.08], [-0.96, 0.56, -0.12], [-0.8, 0.68, 0.12]], 0.052, 32, 10), makeMaterial('artery'));
      const aff = new THREE.Mesh(makeTube([[-1.48, 0.98, 0.1], [-1.12, 0.82, 0.1]], 0.058, 12, 10), makeMaterial('artery'));
      glomGrp.add(bowman, tuft, aff);

      const tkp = new THREE.Group();
      tkp.add(new THREE.Mesh(makeTube([[-0.56, 0.64, 0], [-0.38, 0.88, 0.2], [-0.22, 0.52, -0.15], [-0.08, 0.82, 0.15], [0.05, 0.35, 0]], 0.072, 36, 12), makeMaterial('stomach')));

      const henle = new THREE.Group();
      henle.add(new THREE.Mesh(makeTube([[0.05, 0.35, 0], [0.05, -0.45, 0.04], [0.06, -1.02, 0.05], [0.24, -1.12, 0.05], [0.40, -1.0, 0.04], [0.40, -0.25, 0], [0.40, 0.35, 0]], 0.048, 44, 12), makeMaterial('pancreas')));

      const tkd = new THREE.Group();
      tkd.add(
        new THREE.Mesh(makeTube([[0.40, 0.35, 0], [0.54, 0.72, 0.14], [0.74, 0.48, -0.1], [0.95, 0.68, 0]], 0.064, 30, 12), makeMaterial('intestine')),
        new THREE.Mesh(makeTube([[0.95, 0.95, 0], [0.95, 0.25, 0], [0.95, -0.55, 0], [0.95, -1.18, 0]], 0.095, 24, 14), makeMaterial('kidney'))
      );

      registerAllParts([
        { id: 'nef-glom', mesh: glomGrp, nameId: 'Glomerulus & Kapsula Bowman', nameLatin: 'Glomerulus & Capsula', layer: 'Tahap Filtrasi', color: '#c92a35', explodeVec: [-0.95, 0.65, 0.2], detachVec: [-2.0, 1.0, 0.15], pinAnchor: [-0.92, 0.7, 0.25], structure: 'Gumpalan kapiler bertekanan tinggi dibungkus cawan epitel pipih Kapsula Bowman.', func: 'Menyaring plasma darah (air, urea, glukosa, garam) menjadi urin primer (filtrat).', clinical: '-' },
        { id: 'nef-tkp', mesh: tkp, nameId: 'Tubulus Kontortus Proksimal', nameLatin: 'Tubulus proximalis', layer: 'Tahap Reabsorpsi', color: '#d97b74', explodeVec: [-0.25, 0.85, 0.55], detachVec: [-0.45, 1.75, 0.35], pinAnchor: [-0.25, 0.72, 0.18], structure: 'Saluran berkelok tebal berdinding sel epitel bermikrovili rapat.', func: 'Menyerap kembali 100% glukosa, asam amino, serta sebagian besar air & ion berguna.', clinical: '-' },
        { id: 'nef-henle', mesh: henle, nameId: 'Lengkung Henle', nameLatin: 'Ansa nephroni', layer: 'Pengatur Kepekatan Urin', color: '#e5b869', explodeVec: [0, -0.95, 0.25], detachVec: [0, -1.8, 0.2], pinAnchor: [0.22, -0.82, 0.1], structure: 'Saluran tipis berbentuk huruf U menembus jauh ke medula ginjal.', func: 'Menjaga keseimbangan garam dan air sehingga kepekatan urin dapat diatur.', clinical: '-' },
        { id: 'nef-tkd', mesh: tkd, nameId: 'Tubulus Distal & Duktus Kolektivus', nameLatin: 'Tubulus distalis & Ductus', layer: 'Augmentasi & Penampung', color: '#8c3734', explodeVec: [0.95, 0.2, 0.25], detachVec: [2.05, 0.35, 0.2], pinAnchor: [0.85, 0.3, 0.15], structure: 'Saluran berkelok akhir bermuara pada pipa pengumpul besar di nefron.', func: 'Menambah zat sisa obat/ion berlebih (augmentasi) lalu mengalirkan urin sejati ke pelvis ginjal.', clinical: '-' }
      ]);
      return;
    }

    if (lvlIdx === 2) {
      // 3. Organ Ginjal Potongan Koronal (Struktur Koronal: Korteks, Medula, Pelvis, Arteri-Vena Renalis)
      const cortex = new THREE.Group();
      const shellBack = new THREE.Mesh(
        new THREE.SphereGeometry(1.0, 32, 24, Math.PI * 0.52, Math.PI * 1.1),
        makeMaterial('kidney', { side: THREE.DoubleSide })
      );
      shellBack.scale.set(0.84, 1.32, 0.62);
      shellBack.position.set(0.18, 0.04, -0.05);
      const capsuleRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.98, 0.08, 12, 32),
        makeMaterial('kidney')
      );
      capsuleRim.scale.set(0.84, 1.32, 0.45);
      capsuleRim.position.set(0.18, 0.04, 0.05);
      cortex.add(shellBack, capsuleRim);

      const medula = new THREE.Group();
      medula.position.set(0.24, 0.04, 0.10);
      const pyrMat = makeMaterial('myocardium');
      for (let i = 0; i < 6; i++) {
        const a = -0.92 + (i / 5) * 1.84;
        const pyr = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.36, 14), pyrMat);
        pyr.position.set(Math.cos(a) * 0.32 - 0.14, Math.sin(a) * 0.62, 0.04);
        pyr.rotation.z = a + Math.PI / 2;
        medula.add(pyr);
      }

      const pelvis = new THREE.Group();
      pelvis.position.set(-0.02, 0.04, 0.12);
      pelvis.add(
        new THREE.Mesh(makeOrganicBlob(0.26, 0.38, 0.16, 18, 4, 0.10), makeMaterial('pancreas')),
        new THREE.Mesh(makeTube([[0, -0.1, 0], [-0.22, -0.62, 0.04], [-0.25, -1.15, 0.06]], 0.072, 22, 12), makeMaterial('pancreas'))
      );

      const vasc = new THREE.Group();
      vasc.add(
        new THREE.Mesh(makeTube([[-0.92, 0.22, -0.02], [-0.42, 0.16, 0.04], [0.02, 0.18, 0.08]], 0.068, 20, 12), makeMaterial('artery')),
        new THREE.Mesh(makeTube([[-0.92, -0.06, 0.14], [-0.42, -0.04, 0.14], [0.02, -0.02, 0.12]], 0.072, 20, 12), makeMaterial('vein'))
      );

      registerAllParts([
        { id: 'gin-kor', mesh: cortex, nameId: 'Kapsula & Korteks Renalis', nameLatin: 'Cortex renalis', layer: 'Lapisan Luar Ginjal', color: '#8c3734', explodeVec: [0.55, 0.2, -0.45], detachVec: [1.45, 0.35, -0.35], pinAnchor: [0.42, 0.65, 0.15], structure: 'Selaput kapsula fibrosa dan kulit luar ginjal tempat jutaan glomerulus nefron berada.', func: 'Melindungi ginjal dan menjadi lokasi tahap penyaringan awal darah (filtrasi).', clinical: '-' },
        { id: 'gin-med', mesh: medula, nameId: 'Medula (Piramida Malpighi)', nameLatin: 'Medulla renalis', layer: 'Lapisan Tengah Berserat', color: '#9e232b', explodeVec: [0.1, 0.15, 0.85], detachVec: [0.2, 0.25, 1.55], pinAnchor: [0.35, 0.15, 0.25], structure: 'Bagian dalam berbentuk kerucut bergaris berisi Lengkung Henle dan duktus pengumpul.', func: 'Mengatur pemekatan urin dengan menyerap kembali air dan garam mineral.', clinical: '-' },
        { id: 'gin-pel', mesh: pelvis, nameId: 'Pelvis Renalis & Pangkal Ureter', nameLatin: 'Pelvis renalis', layer: 'Rongga Penampung Urin', color: '#e5b869', explodeVec: [-0.45, -0.35, 0.55], detachVec: [-1.25, -0.5, 0.35], pinAnchor: [-0.04, -0.1, 0.25], structure: 'Rongga corong berwarna krem pucat di sisi dalam ginjal menyambung ke ureter.', func: 'Menampung tetesan urin dari seluruh nefron lalu menyalurkannya ke ureter.', clinical: '-' },
        { id: 'gin-vas', mesh: vasc, nameId: 'Arteri & Vena Renalis', nameLatin: 'Arteria & Vena renalis', layer: 'Suplai Darah Disaring', color: '#c92a35', explodeVec: [-0.85, 0.45, -0.25], detachVec: [-1.45, 0.75, -0.15], pinAnchor: [-0.55, 0.15, 0.15], structure: 'Pembuluh besar merah (membawa darah masuk disaring) dan biru (mengembalikan darah bersih).', func: 'Mengalirkan 20–25% seluruh curah jantung agar darah selalu bersih dari urea.', clinical: '-' }
      ]);
      return;
    }

    // 4. Sistem Ekskresi Urinaria Lengkap (kidneys.glb BodyParts3D + Kandung Kemih & Uretra)
    const raw = await loadLabGLB(ORG_MOD + 'kidneys.glb', { size: 1.98, center: true }).catch(() => null);
    if (tok !== hrBuildToken) return;
    const partsEx = [];
    if (raw) {
      const [rk, lk, rArt, rUret] = splitGLBBySpecs(raw, [
        { keys: ['right-kidney'], preset: 'kidney' },
        { keys: ['left-kidney'], preset: 'kidney', fallback: true },
        { keys: ['artery'], preset: 'artery' },
        { keys: ['ureter'], preset: 'pancreas' }
      ], [0, 0.32, 0]);
      partsEx.push(
        { id: 'su-rk', mesh: rk, nameId: 'Ginjal Kanan', nameLatin: 'Ren dexter', layer: 'Penyaring Darah Utama', color: '#8c3734', explodeVec: [-0.55, 0.35, 0.2], detachVec: [-0.92, 0.35, 0.1], structure: 'Organ berbentuk kacang merah kecokelatan terletak sedikit lebih rendah karena ada hati.', func: 'Menyaring darah, membuang urea & racun, serta menjaga keseimbangan cairan tubuh.', clinical: '-' },
        { id: 'su-lk', mesh: lk, nameId: 'Ginjal Kiri', nameLatin: 'Ren sinister', layer: 'Penyaring Darah Utama', color: '#8c3734', explodeVec: [0.55, 0.35, 0.2], detachVec: [0.92, 0.35, 0.1], structure: 'Ginjal sebelah kiri berisi sekitar satu juta unit penyaring nefron.', func: 'Bekerja berpasangan menyaring sekitar 180 liter filtrat darah setiap hari.', clinical: '-' },
        { id: 'su-art', mesh: rArt, nameId: 'Arteri & Pembuluh Renalis', nameLatin: 'Arteriae renales', layer: 'Pemasok Darah ke Ginjal', color: '#c92a35', explodeVec: [0, 0.7, -0.4], detachVec: [0, 1.15, -0.25], structure: 'Cabang aorta perut yang bercabang kiri-kanan masuk tepat ke hilus kedua ginjal.', func: 'Membawa darah yang mengandung zat sisa metabolisme urea ke dalam ginjal.', clinical: '-' },
        { id: 'su-uret', mesh: rUret, nameId: 'Sepasang Saluran Ureter', nameLatin: 'Ureteres', layer: 'Penghubung Ginjal-Kemih', color: '#e5b869', explodeVec: [0, -0.18, 0.65], detachVec: [0, -0.2, 1.35], structure: 'Dua pipa otot polos ramping turun dari pelvis ginjal menuju kandung kemih.', func: 'Menyalurkan urin tetes demi tetes ke kandung kemih dengan gelombang peristaltik.', clinical: '-' }
      );
    }
    const bladGrp = new THREE.Group();
    const bladder = new THREE.Mesh(makeOrganicBlob(0.38, 0.34, 0.30, 24, 7, 0.08), makeMaterial('stomach'));
    bladder.position.set(0, -0.68, 0.05);
    const urethra = new THREE.Mesh(makeTube([[0, -0.96, 0.05], [0, -1.18, 0.08]], 0.06, 14, 12), makeMaterial('pancreas'));
    bladGrp.add(bladder, urethra);
    partsEx.push({
      id: 'su-blad', mesh: bladGrp, nameId: 'Kandung Kemih & Uretra', nameLatin: 'Vesica urinaria & Urethra', layer: 'Penampung & Saluran Keluar', color: '#d97b74', explodeVec: [0, -0.75, 0.25], detachVec: [0, -1.35, 0.2], pinAnchor: [0, -0.72, 0.28],
      structure: 'Kantung otot polos elastis di dasar panggul yang terhubung ke saluran pembuangan uretra.',
      func: 'Menampung urin sementara hingga penuh (sekitar 300–400 mL) lalu mengeluarkannya lewat uretra.', clinical: '-'
    });
    registerAllParts(partsEx);
  }

  document.querySelectorAll('#hr-sys button').forEach((b) => b.addEventListener('click', () => {
    const sys = b.getAttribute('data-sys');
    document.querySelectorAll('#hr-sys button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    loadHierarchy(sys, currentLvl);
  }));

  document.querySelectorAll('#hr-lvl button').forEach((b) => b.addEventListener('click', () => {
    const idx = Number(b.getAttribute('data-l'));
    document.querySelectorAll('#hr-lvl button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    loadHierarchy(currentSys, idx);
  }));

  vHr.onFrame((tNow) => {
    if (animTargets.ciliaGrp) {
      animTargets.ciliaGrp.children.forEach((c, i) => {
        c.rotation.z = Math.sin(tNow * 4.5 + (c.userData.baseX || 0) * 4 + i * 0.2) * 0.18;
      });
    }
    if (animTargets.diaphragmGrp) {
      const breath = Math.sin(tNow * 1.8) * 0.04;
      animTargets.diaphragmGrp.position.y = -1.08 + breath;
    }
    if (animTargets.heartGrp) {
      const s = 1 + 0.018 * Math.pow(Math.max(0, Math.sin(tNow * 3.6)), 3);
      animTargets.heartGrp.forEach((g) => g.scale.setScalar(s));
    }
  });

  // Muat default: Sistem Pencernaan -> 1. Sel Epitel Usus
  loadHierarchy('pencernaan', 0);
});
