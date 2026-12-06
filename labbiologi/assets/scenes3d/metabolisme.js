/* =========================================================================
   LAB BIOLOGI 3D — ENZIM & METABOLISME SEL (Kelas XII · Fase F)
   1. Enzim & Inhibitor 3D (Cryo-EM Surface + α-Helix + Porphyrin Kofaktor + Disakarida C-O-C)
   2. Mitokondria, Krista Kontinu, Pompa H+, Kompleks STE & Turbin F0F1 ATP Sintase 3D
   3. Kloroplas Bikonveks, 6 Tumpuk Grana, Foton, Siklus Calvin & Konformasi Kursi Glukosa 3D
   4. Fermentasi Anaerob 3D (Labu Erlenmeyer Ragi + Balon CO2 vs Otot Rangka Sarkomer Berlurik)
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  function makeBallStickRing(radius, count, atomMat, bondMat, y = 0, chairMode = false) {
    const g = new THREE.Group();
    const pts = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const dy = chairMode
        ? (i % 2 === 0 ? 0.042 : -0.042)
        : (i % 2 ? 0.025 : -0.025);
      const p = new THREE.Vector3(Math.cos(a) * radius, y + dy, Math.sin(a) * radius);
      pts.push(p);
      const isO = i === 0;
      const atom = new THREE.Mesh(
        new THREE.SphereGeometry(isO ? 0.062 : 0.052, 14, 12),
        isO ? makeOrganicMaterial('artery', { color: 0xef4444 }) : atomMat
      );
      atom.position.copy(p);
      g.add(atom);
      if (chairMode && i % 2 === 0) {
        // Gugus -OH /-CH2OH aksial glukosa agar konformasi kursi tampak nyata
        const ext = p.clone().add(new THREE.Vector3(Math.cos(a) * 0.11, 0.03, Math.sin(a) * 0.11));
        const bMat = makeOrganicMaterial('sclera', { color: 0xf8fafc });
        const oArm = new THREE.Mesh(makeTube([[p.x, p.y, p.z], [ext.x, ext.y, ext.z]], 0.014, 4, 6), bondMat);
        const ohBall = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), bMat);
        ohBall.position.copy(ext);
        g.add(oArm, ohBall);
      }
    }
    for (let i = 0; i < count; i++) {
      const a = pts[i], b = pts[(i + 1) % count];
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 8), bondMat);
      cyl.position.copy(a).add(b).multiplyScalar(0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      g.add(cyl);
    }
    return g;
  }

  function buildSarcomereTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#a8222a'; ctx.fillRect(0, 0, 512, 256);
    // Serat miofibril memanjang (horizontal)
    for (let y = 0; y < 256; y += 6) {
      ctx.fillStyle = (y % 12 === 0) ? 'rgba(65, 10, 14, 0.28)' : 'rgba(235, 95, 102, 0.16)';
      ctx.fillRect(0, y, 512, 3);
    }
    // Pita lurik A-band (gelap) & I-band (terang) + Z-line presisi
    for (let x = 0; x < 512; x += 32) {
      ctx.fillStyle = 'rgba(72, 12, 16, 0.62)'; // Pita A
      ctx.fillRect(x, 0, 18, 256);
      ctx.fillStyle = 'rgba(248, 158, 158, 0.34)'; // Pita I
      ctx.fillRect(x + 18, 0, 14, 256);
      ctx.fillStyle = 'rgba(255, 224, 224, 0.52)'; // Garis Z
      ctx.fillRect(x + 24, 0, 2, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 1);
    return t;
  }

  /* =======================================================================
     1. ENZIM, SUBSTRAT & INHIBITOR 3D (CRYO-EM SURFACE + BALL-AND-STICK)
     ======================================================================= */
  const vEnzim = createViewer({
    stage: 'stage-enzim',
    toolbar: 'tb-enzim',
    challenge: 'chal-enzim',
    partList: 'parts-enzim',
    inspector: 'insp-enzim',
    badge: '⚗️ Holoenzim Cryo-EM 3D & Inhibitor · Uji Suhu, pH & Tipe Inhibitor',
    cam: { pos: [0.35, 0.85, 5.25], target: [0, 0.05, 0] }
  });

  // 1. Apoenzim: Permukaan Cryo-EM padat (48 domain berpadu + lipatan α-heliks + residu katalitik)
  const apoMesh = new THREE.Group();
  const enzSurfMat = new THREE.MeshPhysicalMaterial({
    color: 0x228be6, roughness: 0.42, metalness: 0.04, clearcoat: 0.35, clearcoatRoughness: 0.35,
    transparent: true, opacity: 0.74
  });
  const enzRimMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4, emissive: 0x0e7490, emissiveIntensity: 0.28, roughness: 0.38
  });
  const helixMat = makeOrganicMaterial('nucleus', { color: 0x818cf8 });

  // Pita α-heliks polipeptida utama di inti protein
  const polyPts = [];
  for (let i = 0; i <= 72; i++) {
    const u = i / 72;
    const theta = Math.PI * 0.72 + u * Math.PI * 1.56;
    const rad = 0.72 + Math.sin(u * Math.PI * 14) * 0.14;
    const z = Math.cos(u * Math.PI * 14) * 0.16;
    polyPts.push([Math.cos(theta) * rad, Math.sin(theta) * rad, z]);
  }
  apoMesh.add(new THREE.Mesh(makeTube(polyPts, 0.046, 108, 10), helixMat));

  // Permukaan domain protein kohesif dengan Celah Sisi Aktif atas & Saku Alosterik bawah-kiri
  for (let i = 0; i < 46; i++) {
    const u = i / 45;
    const theta = Math.PI * 0.70 + u * Math.PI * 1.60;
    const alloIndent = Math.exp(-Math.pow((theta - Math.PI * 1.38) / 0.25, 2)) * 0.26;
    const rad = 0.75 - alloIndent + Math.sin(i * 1.7) * 0.07;
    const isActiveJaw = theta < Math.PI * 0.90 || theta > Math.PI * 2.10;
    const blob = new THREE.Mesh(
      makeOrganicBlob(0.24, 0.22, 0.26, 16, i + 1, 0.10),
      isActiveJaw ? enzRimMat : enzSurfMat
    );
    blob.position.set(Math.cos(theta) * rad, Math.sin(theta) * rad, Math.sin(i * 2.3) * 0.16);
    apoMesh.add(blob);
  }
  // Inti dasar punggung bawah apoenzim agar kompak seperti permukaan Cryo-EM
  const coreBlob = new THREE.Mesh(makeOrganicBlob(0.68, 0.42, 0.44, 20, 9, 0.08), enzSurfMat);
  coreBlob.position.set(0.06, -0.58, -0.06);
  apoMesh.add(coreBlob);

  // 2. Kofaktor (Cincin Porfirin + 4 Ligan Koordinasi + Ion Logam Pusat)
  const kofMesh = new THREE.Group();
  const kofCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 16, 14),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.65, metalness: 0.35 })
  );
  const kofRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.032, 12, 28), makeOrganicMaterial('golgi', { color: 0xfbbf24 }));
  kofRing.rotation.x = Math.PI * 0.42;
  for (let c = 0; c < 4; c++) {
    const a = (c / 4) * Math.PI * 2;
    const lig = new THREE.Mesh(makeTube([[0, 0, 0], [Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22]], 0.015, 4, 6), makeOrganicMaterial('valve'));
    lig.rotation.x = Math.PI * 0.42;
    kofMesh.add(lig);
  }
  kofMesh.add(kofCore, kofRing);
  kofMesh.position.set(0, 0.24, 0.12);

  // 3. Substrat Disakarida Ball-and-Stick (2 Cincin Heksosa C-O-C)
  const subGrp = new THREE.Group();
  const atomGreenMat = makeOrganicMaterial('chloroplast', { color: 0x22c55e });
  const bondMat = makeOrganicMaterial('valve');
  const subA = makeBallStickRing(0.18, 6, atomGreenMat, bondMat, 0, true); subA.position.x = -0.23;
  const subB = makeBallStickRing(0.18, 6, atomGreenMat, bondMat, 0, true); subB.position.x = 0.23;
  const bridgeO = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), makeOrganicMaterial('artery'));
  subGrp.add(subA, subB, bridgeO);
  subGrp.rotation.x = 0.35;
  subGrp.position.set(0, 0.85, 0.06);

  // 4. Inhibitor Ball-and-Stick (Kompetitif vs Nonkompetitif)
  const inhGrp = new THREE.Group();
  const inhBody = makeBallStickRing(0.22, 6, makeOrganicMaterial('artery', { color: 0xf43f5e }), makeOrganicMaterial('valve'), 0, false);
  const inhCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 1), makeOrganicMaterial('artery', { color: 0xe11d48 }));
  inhBody.add(inhCore);
  inhBody.rotation.x = 0.35;
  inhBody.position.set(-0.36, -0.86, 0.14);
  inhGrp.add(inhBody);
  inhGrp.visible = false;

  vEnzim.registerPart({
    id: 'apoenzim', mesh: apoMesh, nameId: 'Apoenzim (Protein Enzim Lipatan 3D)', nameLatin: 'Apoenzymum',
    layer: 'Komponen Protein Utama', color: '#38bdf8', explodeVec: [0, -0.35, 0], detachVec: [-1.5, -0.7, 0.3], pinAnchor: [0.85, -0.15, 0.3],
    structure: 'Rantai polipeptida berlipat α-heliks membentuk permukaan Cryo-EM 3D dengan celah Sisi Aktif di atas dan saku Alosterik di bawah-kiri.',
    func: 'Menurunkan energi aktivasi (Ea) reaksi biokimia secara spesifik hingga jutaan kali lebih cepat tanpa ikut habis bereaksi.',
    clinical: 'Suhu >55°C atau pH ekstrem memutuskan ikatan tersier apoenzim sehingga enzim terdenaturasi permanen.'
  });
  vEnzim.registerPart({
    id: 'kofaktor', mesh: kofMesh, nameId: 'Kofaktor / Koenzim (Gugus Prostetik)', nameLatin: 'Cofactor',
    layer: 'Aktivator Sisi Aktif', color: '#facc15', explodeVec: [0.65, 0.2, 0.55], detachVec: [1.55, 0.4, 0.5], pinAnchor: [0.34, 0.18, 0.35],
    structure: 'Komponen non-protein berupa cincin porfirin/koenzim kelat berinti ion logam (Fe²⁺, Mg²⁺, Zn²⁺).',
    func: 'Melengkapi konformasi sisi aktif apoenzim menjadi Holoenzim aktif untuk mengikat dan memecah substrat.',
    clinical: 'Defisiensi vitamin B menghambat ratusan enzim metabolisme energi.'
  });
  vEnzim.registerPart({
    id: 'substrat', mesh: subGrp, nameId: 'Substrat Disakarida → Produk', nameLatin: 'Substratum',
    layer: 'Molekul Target Katalisis', color: '#22c55e', explodeVec: [0, 0.85, 0], detachVec: [0, 1.55, 0.2], pinAnchor: [0.28, 0.88, 0.25],
    structure: 'Molekul disakarida bercincin ganda spesifik yang masuk tepat ke celah Sisi Aktif (Induced Fit).',
    func: 'Berikatan membentuk kompleks Enzim–Substrat (ES) lalu dipecah ikatan glikosidiknya menjadi dua molekul Produk (P).',
    clinical: '-'
  });
  vEnzim.registerPart({
    id: 'inhibitor', mesh: inhGrp, nameId: 'Inhibitor Enzim (Penghambat)', nameLatin: 'Inhibitor',
    layer: 'Regulator & Penghambat', color: '#f43f5e', explodeVec: [-0.85, -0.45, 0.4], detachVec: [-1.55, -0.95, 0.4], pinAnchor: [-0.45, -0.82, 0.25],
    structure: 'Analog substrat (kompetitif) yang merebut Sisi Aktif, atau ligan alosterik (nonkompetitif) yang mengikat saku bawah.',
    func: 'Menghentikan atau memperlambat laju reaksi enzimatis sebagai umpan balik negatif maupun mekanisme kerja obat.',
    clinical: 'Banyak obat modern (statin, penghambat ACE) dan racun sianida bekerja sebagai inhibitor enzim.'
  });
  vEnzim.finalize();

  let inhMode = 'none', ezTemp = 37, ezPh = 7.0;
  const selInh = document.getElementById('ez-inh'), slTemp = document.getElementById('ez-temp'), slPh = document.getElementById('ez-ph');

  function computeRate() {
    const denat = ezTemp > 54;
    const tFact = denat ? 0 : Math.exp(-Math.pow((ezTemp - 37) / 14, 2));
    const pFact = Math.exp(-Math.pow((ezPh - 7.0) / 2.2, 2));
    const inhFact = inhMode === 'kompetitif' ? 0.35 : (inhMode === 'nonkompetitif' ? 0.12 : 1.0);
    return denat ? 0 : Math.max(0, Math.round(tFact * pFact * inhFact * 100));
  }

  function updateEnzUI() {
    const rate = computeRate();
    const denat = ezTemp > 54, isNon = inhMode === 'nonkompetitif', isKom = inhMode === 'kompetitif';
    if (document.getElementById('o-eztemp')) document.getElementById('o-eztemp').textContent = ezTemp + ' °C';
    if (document.getElementById('o-ezph')) document.getElementById('o-ezph').textContent = ezPh.toFixed(1).replace('.', ',');
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rez-laju', rate + '% ' + (denat ? '(DENATURASI!)' : (rate >= 80 ? '(Optimum)' : '(Terhambat)')));
    set('rez-stat', denat ? 'Rusak Permanen (Suhu > 54°C)' : (isNon ? 'Berubah Bentuk (Inhibitor Alosterik)' : 'Utuh & Presisi'));

    apoMesh.scale.set(denat ? 1.24 : (isNon ? 0.88 : 1), denat ? 0.62 : (isNon ? 1.14 : 1), 1);
    inhGrp.visible = inhMode !== 'none';
    const inhPart = vEnzim.parts.find(p => p.id === 'inhibitor');
    if (isKom) {
      inhBody.position.set(0, 0.48, 0.16);
      if (inhPart) inhPart.pinAnchor.set(0, 0.50, 0.25);
    } else if (isNon) {
      inhBody.position.set(-0.36, -0.86, 0.16);
      if (inhPart) inhPart.pinAnchor.set(-0.45, -0.82, 0.25);
    }
  }
  if (selInh) selInh.addEventListener('change', () => { inhMode = selInh.value; updateEnzUI(); });
  if (slTemp) slTemp.addEventListener('input', () => { ezTemp = Number(slTemp.value); updateEnzUI(); });
  if (slPh) slPh.addEventListener('input', () => { ezPh = Number(slPh.value); updateEnzUI(); });
  updateEnzUI();

  vEnzim.onFrame((t) => {
    const rate = computeRate();
    const cyc = (t * 0.42) % 1;
    if (rate > 15 && inhMode === 'none') {
      if (cyc < 0.45) {
        subGrp.position.y = 0.96 - (cyc / 0.45) * 0.42;
        subA.position.x = -0.23; subB.position.x = 0.23; bridgeO.visible = true;
      } else {
        const u = (cyc - 0.45) / 0.55;
        subGrp.position.y = 0.54 + u * 0.48;
        subA.position.x = -0.23 - u * 0.36; subB.position.x = 0.23 + u * 0.36; bridgeO.visible = false;
      }
    } else {
      subGrp.position.y = 0.94 + Math.sin(t * 2.5) * 0.06;
      subA.position.x = -0.23; subB.position.x = 0.23; bridgeO.visible = true;
    }
  });

  /* =======================================================================
     2. MITOKONDRIA, SIKLUS KREBS & ATP SINTASE F0F1 3D (6 BAGIAN LEPAS-PASANG)
     ======================================================================= */
  const vResp = createViewer({
    stage: 'stage-resp',
    toolbar: 'tb-resp',
    challenge: 'chal-resp',
    partList: 'parts-resp',
    inspector: 'insp-resp',
    badge: '🔋 Bedah Mitokondria 3D · Dinding Krista Lipatan Dalam, Pompa H⁺ & Turbin F₀F₁',
    cam: { pos: [0.45, 1.55, 5.15], target: [0, 0, 0] }
  });

  function makeMitoOuterPoints(rx, ry) {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI * 0.5 + (i / 24) * Math.PI;
      pts.push(new THREE.Vector2(Math.cos(a) * rx, Math.sin(a) * ry));
    }
    return pts;
  }

  // 1. Membran Luar Mitokondria (Cutaway bilapis)
  const mitoOut = new THREE.Group();
  const outerShell = new THREE.Mesh(
    new THREE.LatheGeometry(makeMitoOuterPoints(0.88, 1.66), 36, 0.55, Math.PI * 1.48),
    makeOrganicMaterial('mitochondria', { transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide })
  );
  outerShell.rotation.z = -Math.PI / 2;
  const outerRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.025, 8, 36),
    makeOrganicMaterial('artery', { color: 0xf97316, transparent: true, opacity: 0.65 })
  );
  outerRim.scale.set(1.88, 0.98, 1);
  outerRim.rotation.x = Math.PI * 0.16;
  mitoOut.add(outerShell, outerRim);

  // 2. Krista Membran Dalam Berlipat Nyata (Dinding Extrude berlekuk-lekuk kontinu + serabut matriks)
  const kristaGrp = new THREE.Group();
  const cristaMat = makeOrganicMaterial('golgi', { color: 0xfbbf24 });
  const cSh = new THREE.Shape();
  const cSamples = 64;
  for (let i = 0; i <= cSamples; i++) {
    const u = i / cSamples;
    const x = -1.26 + u * 2.52;
    const env = Math.sin(u * Math.PI * 0.92 + 0.12);
    const wave = Math.sin(u * Math.PI * 8.0) * 0.48 * env;
    if (i === 0) cSh.moveTo(x, wave + 0.045);
    else cSh.lineTo(x, wave + 0.045);
  }
  for (let i = cSamples; i >= 0; i--) {
    const u = i / cSamples;
    const x = -1.26 + u * 2.52;
    const env = Math.sin(u * Math.PI * 0.92 + 0.12);
    const wave = Math.sin(u * Math.PI * 8.0) * 0.48 * env;
    cSh.lineTo(x, wave - 0.045);
  }
  cSh.closePath();
  const cristaWallGeo = new THREE.ExtrudeGeometry(cSh, { depth: 0.56, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.01, bevelSegments: 2 });
  cristaWallGeo.translate(0, 0, -0.26);
  const cristaWall = new THREE.Mesh(cristaWallGeo, cristaMat);
  kristaGrp.add(cristaWall);

  // 3. Matriks, Siklus Krebs, mtDNA & Mitoribosom 55S
  const krebsGrp = new THREE.Group();
  const krRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.036, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55 })
  );
  krRing.position.set(-0.42, 0.05, 0.24);
  const krBeads = [];
  for (let k = 0; k < 6; k++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 0.5 }));
    const a = (k / 6) * Math.PI * 2;
    b.position.set(Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0);
    krRing.add(b);
    krBeads.push(b);
  }
  const mtDna = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.020, 8, 24), makeOrganicMaterial('nucleus', { color: 0xa855f7 }));
  mtDna.rotation.x = Math.PI / 2; mtDna.position.set(-0.92, -0.18, 0.22);
  krebsGrp.add(krRing, mtDna);

  // 4. Kompleks STE I-IV & Ion Proton H+ memompa melintasi membran krista
  const steGrp = new THREE.Group();
  const steCols = [0x6366f1, 0x8b5cf6, 0xec4899, 0xef4444];
  const steCoords = [[0.12, 0.34, 0.16], [0.38, -0.32, 0.16], [0.62, 0.34, 0.16], [0.85, -0.28, 0.16]];
  steCoords.forEach(([sx, sy, sz], i) => {
    const cx = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.17, 8, 12), makeOrganicMaterial('nucleus', { color: steCols[i] }));
    cx.position.set(sx, sy, sz);
    steGrp.add(cx);
  });
  const protons = [];
  const protMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.85 });
  for (let p = 0; p < 6; p++) {
    const pm = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), protMat);
    steGrp.add(pm);
    protons.push({ mesh: pm, base: steCoords[p % 4], ph: p / 6 });
  }

  // 5. Turbin ATP Sintase F0-F1 Nyata + Molekul ATP bercahaya keluar
  const atpGrp = new THREE.Group();
  const cRing = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.15, 12), makeOrganicMaterial('chloroplast', { color: 0x10b981 }));
  const stalkG = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.20, 8), makeOrganicMaterial('valve'));
  stalkG.position.y = -0.15;
  const f1Head = new THREE.Group();
  f1Head.position.y = -0.28;
  const abMatA = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.45 });
  const abMatB = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.35 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sub = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), i % 2 === 0 ? abMatA : abMatB);
    sub.position.set(Math.cos(a) * 0.095, 0, Math.sin(a) * 0.095);
    f1Head.add(sub);
  }
  const atpBeads = [];
  for (let a = 0; a < 3; a++) {
    const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 1), new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 0.8 }));
    atpGrp.add(b);
    atpBeads.push({ mesh: b, ph: a / 3 });
  }
  atpGrp.add(cRing, stalkG, f1Head);
  atpGrp.position.set(1.08, 0.35, 0.18);

  // 6. Glikolisis (Asam Piruvat masuk dari Sitoplasma)
  const glikoGrp = new THREE.Group();
  const pyrTube = new THREE.Mesh(makeTube([[-2.15, 0.32, 0.1], [-1.55, 0.14, 0.08], [-0.92, 0, 0.08]], 0.042, 16, 8), makeOrganicMaterial('phloem'));
  const pyrBall = makeBallStickRing(0.11, 3, makeOrganicMaterial('pollen'), makeOrganicMaterial('valve'), 0);
  pyrBall.position.set(-2.15, 0.32, 0.1);
  glikoGrp.add(pyrTube, pyrBall);

  vResp.registerPart({
    id: 'membran-luar', mesh: mitoOut, nameId: 'Membran Luar Mitokondria', nameLatin: 'Membrana externa',
    layer: 'Pelindung Organel', color: '#d9531e', explodeVec: [0, 0.75, 0], detachVec: [0, 1.5, 0.2], pinAnchor: [0, 0.85, 0.2],
    structure: 'Lapisan fosfolipid luar halus mengandung protein porin yang permeabel bagi molekul kecil dan piruvat.',
    func: 'Membatasi ruang antar-membran tempat penumpukan gradien proton H⁺ selama transpor elektron.',
    clinical: '-'
  });
  vResp.registerPart({
    id: 'krista', mesh: kristaGrp, nameId: 'Krista (Membran Dalam Berlipat)', nameLatin: 'Cristae mitochondriales',
    layer: 'Transpor Elektron', color: '#fbbf24', explodeVec: [0, -0.75, 0], detachVec: [0, -1.5, 0.3], pinAnchor: [0.15, -0.48, 0.25],
    structure: 'Membran dalam kedap ion yang berlekuk-lekuk dalam (krista) untuk memperluas area reaksi kemiosmosis.',
    func: 'Menambatkan Kompleks Rantai Transpor Elektron dan ribuan turbin ATP Sintase.',
    clinical: 'Sel otot jantung memiliki kepadatan krista paling rapat karena kebutuhan ATP konstan.'
  });
  vResp.registerPart({
    id: 'matriks-krebs', mesh: krebsGrp, nameId: 'Matriks, Siklus Krebs & mtDNA', nameLatin: 'Cyclus acidi citrici',
    layer: 'Dekarboksilasi & Siklus Krebs', color: '#38bdf8', explodeVec: [-0.35, 0.2, 0.85], detachVec: [-1.45, -1.0, 0.7], pinAnchor: [-0.42, 0.1, 0.25],
    structure: 'Cairan matriks berisi enzim Dekarboksilasi Oksidatif & Siklus Krebs beserta DNA sirkular mtDNA.',
    func: 'Mengoksidasi Asetil-KoA menghasilkan 4 CO₂, 2 ATP, 6 NADH, dan 2 FADH₂.',
    clinical: '-'
  });
  vResp.registerPart({
    id: 'kompleks-ste', mesh: steGrp, nameId: 'Kompleks Rantai Transpor Elektron (I–IV)', nameLatin: 'Catena electronum',
    layer: 'Pompa Proton H⁺', color: '#8b5cf6', explodeVec: [0.3, 0.35, 0.75], detachVec: [1.45, 1.0, 0.5], pinAnchor: [0.5, 0.35, 0.25],
    structure: 'Empat kompleks protein karier sitokrom di sepanjang membran dalam krista yang memompa ion H⁺.',
    func: 'Menyalurkan elektron NADH/FADH₂ memompa H⁺ sebelum elektron diterima akseptor terakhir O₂ membentuk H₂O.',
    clinical: 'Sianida dan CO memblokade Kompleks IV sehingga produksi ATP berhenti.'
  });
  vResp.registerPart({
    id: 'atp-sintase', mesh: atpGrp, nameId: 'Turbin ATP Sintase (F₀F₁ Heksamer)', nameLatin: 'ATP synthasis',
    layer: 'Pabrik Utama ±34 ATP', color: '#10b981', explodeVec: [0.85, 0.45, 0], detachVec: [1.85, 0.75, 0.3], pinAnchor: [1.08, 0.38, 0.25],
    structure: 'Motor c-ring (F₀), tangkai pemutar γ, dan kepala katalitik heksamer α₃β₃ (F₁).',
    func: 'Mengubah energi aliran proton H⁺ menjadi rotasi mekanik untuk menyintesis ±32–34 ATP dari ADP + Pi.',
    clinical: '-'
  });
  vResp.registerPart({
    id: 'glikolisis-luar', mesh: glikoGrp, nameId: 'Masukan Glikolisis (Asam Piruvat)', nameLatin: 'Glycolysis',
    layer: 'Tahap I (Sitoplasma)', color: '#86c274', explodeVec: [-0.95, 0, 0], detachVec: [-1.95, 0.4, 0.3], pinAnchor: [-1.95, 0.38, 0.15],
    structure: 'Jalur pemecahan 1 glukosa (6C) di sitoplasma menghasilkan 2 Asam Piruvat (3C), 2 ATP bersih, dan 2 NADH.',
    func: 'Memasok bahan bakar piruvat masuk ke mitokondria saat tersedia oksigen.',
    clinical: '-'
  });
  vResp.finalize();

  vResp.onFrame((t) => {
    f1Head.rotation.y = t * 5.2;
    krRing.rotation.z = -t * 1.2;
    protons.forEach((p) => {
      const u = (t * 0.65 + p.ph) % 1;
      p.mesh.position.set(p.base[0], p.base[1] + (u - 0.5) * 0.36, p.base[2] + 0.08);
    });
    atpBeads.forEach((b) => {
      const u = (t * 0.5 + b.ph) % 1;
      b.mesh.position.set(Math.sin(u * 4) * 0.14, -0.35 - u * 0.42, 0.10);
      b.mesh.scale.setScalar(1 - u * 0.4);
    });
  });

  /* =======================================================================
     3. KLOROPLAS & FOTOSINTESIS 3D (6 GRANA, FOTON & GLUKOSA KURSI C6H12O6)
     ======================================================================= */
  const vFoto = createViewer({
    stage: 'stage-foto',
    toolbar: 'tb-foto',
    challenge: 'chal-foto',
    partList: 'parts-foto',
    inspector: 'insp-foto',
    badge: '☀️ Bedah Kloroplas 3D · 6 Tumpuk Grana, Sinar Foton & Glukosa C₆H₁₂O₆',
    cam: { pos: [0.5, 1.85, 4.95], target: [0, 0, 0] }
  });

  const memKloro = new THREE.Group();
  const outerChloro = new THREE.Mesh(
    new THREE.SphereGeometry(1.58, 36, 24, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65),
    makeOrganicMaterial('chloroplast', { transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide })
  );
  outerChloro.scale.set(1.18, 0.56, 0.86);
  const innerChloro = new THREE.Mesh(
    new THREE.SphereGeometry(1.48, 32, 22, 0, Math.PI * 2, Math.PI * 0.38, Math.PI * 0.62),
    makeOrganicMaterial('phloem', { color: 0x4ade80, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide })
  );
  innerChloro.scale.set(1.16, 0.52, 0.84);
  memKloro.add(outerChloro, innerChloro);

  const granaGrp = new THREE.Group();
  const tilMat = makeOrganicMaterial('cellulose', { color: 0x15803d });
  [[-0.95, 0.08], [-0.45, -0.40], [-0.42, 0.38], [0.05, -0.04], [0.35, -0.45], [-0.02, 0.44]].forEach(([gx, gz], idx) => {
    const discs = 5 + (idx % 3);
    for (let d = 0; d < discs; d++) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.045, 20), tilMat);
      disc.position.set(gx, -0.22 + d * 0.068, gz);
      granaGrp.add(disc);
    }
  });
  // Lamela stroma menghubungkan seluruh tumpukan grana
  granaGrp.add(new THREE.Mesh(makeTube([[-0.95, -0.06, 0.08], [-0.45, -0.06, -0.40], [0.05, -0.06, -0.04], [0.35, -0.02, -0.45]], 0.028, 28, 8), tilMat));
  granaGrp.add(new THREE.Mesh(makeTube([[-0.42, -0.04, 0.38], [-0.02, -0.04, 0.44], [0.05, -0.06, -0.04]], 0.028, 20, 8), tilMat));

  const psGrp = new THREE.Group();
  const psHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.17, 8, 12), makeOrganicMaterial('nucleus', { color: 0xa855f7 }));
  psHead.position.set(-0.95, 0.22, 0.08);
  const psCyt = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.14, 8, 12), makeOrganicMaterial('antibody', { color: 0x3b82f6 }));
  psCyt.position.set(-0.70, 0.16, -0.14);
  const photonRay = new THREE.Mesh(
    makeTube([[-1.45, 0.95, 0.18], [-1.20, 0.65, 0.14], [-0.95, 0.32, 0.08]], 0.022, 16, 8),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.9 })
  );
  const o2Bubs = [];
  const o2Mat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7 });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.050, 10, 8), o2Mat);
    psGrp.add(b);
    o2Bubs.push({ mesh: b, ph: i / 4 });
  }
  psGrp.add(psHead, psCyt, photonRay);

  const calvinGrp = new THREE.Group();
  const calLoop = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 12, 28), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.45 }));
  calLoop.rotation.x = Math.PI / 2;
  calLoop.position.set(0.82, 0.02, 0.12);
  calvinGrp.add(calLoop);

  const glukosaGrp = new THREE.Group();
  const gluHex = makeBallStickRing(0.22, 6, makeOrganicMaterial('pollen', { color: 0xf97316 }), makeOrganicMaterial('valve'), 0, true);
  gluHex.position.set(1.12, 0.38, 0.12);
  gluHex.rotation.x = 0.45;
  glukosaGrp.add(gluHex);

  vFoto.registerPart({
    id: 'membran-kloro', mesh: memKloro, nameId: 'Membran Ganda Kloroplas', nameLatin: 'Membrana chloroplasti',
    layer: 'Selubung Organel', color: '#16a34a', explodeVec: [0, -0.6, 0], detachVec: [-1.7, -0.8, 0.3], pinAnchor: [-1.25, -0.25, 0.4],
    structure: 'Selaput fosfolipid ganda berbentuk lensa bikonveks yang membungkus stroma dan grana.',
    func: 'Mengatur pertukaran ion fosfat, gula triosa, dan gas fotosintesis dengan sitoplasma.',
    clinical: '-'
  });
  vFoto.registerPart({
    id: 'grana-tilakoid', mesh: granaGrp, nameId: 'Grana & Kantung Tilakoid', nameLatin: 'Grana thylakoidea',
    layer: 'Lokasi Reaksi Terang', color: '#15803d', explodeVec: [-0.65, 0.45, 0], detachVec: [-1.7, 0.9, 0.3], pinAnchor: [-0.42, 0.18, 0.38],
    structure: 'Tumpukan koin membran bermuatan pigmen klorofil yang dihubungkan lamela stroma.',
    func: 'Menangkap energi foton untuk menghasilkan ATP, NADPH, serta melepas O₂.',
    clinical: '-'
  });
  vFoto.registerPart({
    id: 'fotosistem', mesh: psGrp, nameId: 'Fotosistem II/I & Fotolisis Air', nameLatin: 'Photosystema & Photolysis',
    layer: 'Penangkap Foton & Pemecah H₂O', color: '#a855f7', explodeVec: [0, 0.95, 0], detachVec: [0, 1.55, 0.3], pinAnchor: [-0.95, 0.42, 0.2],
    structure: 'Kompleks pigmen antena klorofil P680 (PS II) dan P700 (PS I) menerima foton cahaya.',
    func: 'Memecah H₂O menjadi elektron, H⁺, dan gelembung gas O₂ yang dilepaskan ke udara.',
    clinical: 'Herbisida tertentu menghambat aliran elektron di Fotosistem II.'
  });
  vFoto.registerPart({
    id: 'stroma-calvin', mesh: calvinGrp, nameId: 'Stroma & Siklus Calvin (RuBisCO)', nameLatin: 'Stroma & Cyclus Calvini',
    layer: 'Lokasi Reaksi Gelap', color: '#facc15', explodeVec: [0.6, 0.2, 0.5], detachVec: [1.55, 0.65, 0.3], pinAnchor: [0.82, 0.1, 0.25],
    structure: 'Cairan kaya enzim RuBisCO di luar tilakoid yang menampung ATP dan NADPH dari grana.',
    func: 'Memfiksasi CO₂ menjadi PGAL dengan ATP & NADPH.',
    clinical: '-'
  });
  vFoto.registerPart({
    id: 'produk-glukosa', mesh: glukosaGrp, nameId: 'Produk Glukosa (C₆H₁₂O₆)', nameLatin: 'Glucosum',
    layer: 'Hasil Akhir Anabolisme', color: '#f97316', explodeVec: [0.95, 0.65, 0], detachVec: [1.85, 1.15, 0.3], pinAnchor: [1.12, 0.45, 0.2],
    structure: 'Cincin glukosa konformasi kursi 6-karbon lengkap dengan gugus -OH hasil penggabungan dua molekul PGAL.',
    func: 'Menjadi sumber energi sel maupun bahan pembentuk amilum & selulosa.',
    clinical: '-'
  });
  vFoto.finalize();

  let luxVal = 75, co2Foto = 70;
  const fLuxSl = document.getElementById('f-lux'), fCo2Sl = document.getElementById('f-co2');
  function updateFotoUI() {
    const rate = Math.min(luxVal, co2Foto);
    const lim = luxVal < co2Foto ? 'Intensitas Cahaya (Reaksi Terang)' : (co2Foto < luxVal ? 'Kadar CO₂ (Siklus Calvin)' : 'Seimbang Optimum');
    if (document.getElementById('o-flux')) document.getElementById('o-flux').textContent = luxVal + '%';
    if (document.getElementById('o-fco2')) document.getElementById('o-fco2').textContent = co2Foto + '%';
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rf-laju', rate + '%');
    set('rf-batas', lim);
    photonRay.visible = luxVal > 10;
  }
  if (fLuxSl) fLuxSl.addEventListener('input', () => { luxVal = Number(fLuxSl.value); updateFotoUI(); });
  if (fCo2Sl) fCo2Sl.addEventListener('input', () => { co2Foto = Number(fCo2Sl.value); updateFotoUI(); });
  updateFotoUI();

  vFoto.onFrame((t) => {
    const rate = Math.min(luxVal, co2Foto) / 100;
    calLoop.rotation.z = -t * (0.3 + rate * 2.2);
    gluHex.rotation.y = t * 0.45;
    o2Bubs.forEach((b) => {
      b.mesh.visible = luxVal > 10;
      const p = (t * (0.2 + (luxVal / 100) * 0.6) + b.ph) % 1;
      b.mesh.position.set(-0.95 + Math.sin(p * 6 + b.ph * 8) * 0.08, 0.24 + p * 0.85, 0.08);
    });
  });

  /* =======================================================================
     4. FERMENTASI ANAEROB 3D (LABU ERLENMEYER RAGI VS FASIKULUS OTOT SARKOMER)
     ======================================================================= */
  const vFerm = createViewer({
    stage: 'stage-ferm',
    dissectable: false,
    badge: '🧪 Fermentasi Anaerob 3D · Labu Ragi + Balon CO₂ vs Fasikulus Otot Sarkomer',
    cam: { pos: [0.35, 0.85, 5.2], target: [0, 0.12, 0] }
  });

  // Grup A: Labu Erlenmeyer + skala mL + sel ragi Saccharomyces bertunas + balon lateks
  const alcGrp = new THREE.Group();
  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 0.08, 28), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.5 }));
  standBase.position.y = -0.96;
  const flaskPts = [
    new THREE.Vector2(0.01, -0.90), new THREE.Vector2(0.75, -0.90),
    new THREE.Vector2(0.78, -0.76), new THREE.Vector2(0.24, 0.24),
    new THREE.Vector2(0.24, 0.52), new THREE.Vector2(0.29, 0.56)
  ];
  const flaskGlass = new THREE.Mesh(
    new THREE.LatheGeometry(flaskPts, 36),
    new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.08, transmission: 0.55, transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide })
  );
  [-0.72, -0.52, -0.32].forEach((gy, i) => {
    const r = 0.72 - i * 0.08;
    const tick = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 6, 24, Math.PI * 0.35), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
    tick.rotation.x = Math.PI / 2; tick.rotation.z = Math.PI * 0.32;
    tick.position.y = gy;
    alcGrp.add(tick);
  });
  const brothMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.72, 0.52, 24),
    makeOrganicMaterial('golgi', { color: 0xf59e0b, transparent: true, opacity: 0.84 })
  );
  brothMesh.position.y = -0.62;
  // Sel ragi Saccharomyces bertunas di dasar labu
  const yeastMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 });
  for (let y = 0; y < 8; y++) {
    const yc = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), yeastMat);
    yc.scale.set(1.25, 0.9, 1);
    const a = y * 0.85;
    yc.position.set(Math.cos(a) * (0.22 + (y % 3) * 0.14), -0.82 + (y % 2) * 0.05, Math.sin(a) * 0.25);
    alcGrp.add(yc);
  }
  const rubberCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 20), makeOrganicMaterial('antibody', { color: 0x0284c7 }));
  rubberCollar.position.y = 0.56;
  const balloon = new THREE.Mesh(
    makeOrganicBlob(0.42, 0.52, 0.42, 24, 2, 0.03),
    makeOrganicMaterial('antibody', { color: 0x38bdf8, transparent: true, opacity: 0.88 })
  );
  balloon.position.y = 0.96;
  const co2Bubs = [];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x7dd3fc, emissiveIntensity: 0.7 }));
    alcGrp.add(b);
    co2Bubs.push({ mesh: b, ph: i / 6 });
  }
  alcGrp.add(standBase, flaskGlass, brothMesh, rubberCollar, balloon);

  // Grup B: Anatomi Otot Rangka Berlurik (Tendon Ujung + Epimisium + 7 Fasikulus Bertekstur Sarkomer A/I/Z)
  const lacGrp = new THREE.Group();
  const tenMat = makeOrganicMaterial('valve', { color: 0xf1f5f9 });
  const tenL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.38, 0.58, 18), tenMat);
  tenL.rotation.z = Math.PI / 2; tenL.position.x = -1.32;
  const tenR = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.14, 0.58, 18), tenMat);
  tenR.rotation.z = Math.PI / 2; tenR.position.x = 1.32;
  const epiSheath = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.56, 1.48, 16, 28),
    makeOrganicMaterial('muscle', { transparent: true, opacity: 0.30, depthWrite: false })
  );
  epiSheath.rotation.z = Math.PI / 2;
  lacGrp.add(tenL, tenR, epiSheath);

  // 7 Berkas Fasikulus dengan tekstur lurik sarkomer prosedural nyata
  const sarcTex = buildSarcomereTex();
  const fascMat = new THREE.MeshStandardMaterial({ map: sarcTex, roughness: 0.42, metalness: 0.05 });
  const fascOffsets = [[0, 0], [0.28, 0], [-0.28, 0], [0.14, 0.24], [-0.14, 0.24], [0.14, -0.24], [-0.14, -0.24]];
  fascOffsets.forEach(([fy, fz]) => {
    const fCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 1.88, 18), fascMat);
    fCyl.rotation.z = Math.PI / 2; fCyl.position.set(0, fy, fz);
    lacGrp.add(fCyl);
  });

  // Molekul Asam Laktat (C3H6O3) di sekitar serabut otot lelah
  const lacCrystals = [];
  const lacAtomMat = makeOrganicMaterial('pollen', { color: 0xfacc15 });
  for (let i = 0; i < 8; i++) {
    const mol = makeBallStickRing(0.075, 3, lacAtomMat, makeOrganicMaterial('artery'), 0);
    mol.position.set((i - 3.5) * 0.28, ((i % 3) - 1) * 0.35, 0.56);
    mol.rotation.set(i * 0.5, i * 0.3, 0);
    lacGrp.add(mol);
    lacCrystals.push(mol);
  }
  lacGrp.visible = false;
  vFerm.modelRoot.add(alcGrp, lacGrp);

  let fermMode = 'alkohol', fermGula = 60;
  const fmSl = document.getElementById('fm-gula');
  function updateFermUI() {
    const isAlc = fermMode === 'alkohol';
    alcGrp.visible = isAlc;
    lacGrp.visible = !isAlc;
    if (document.getElementById('o-fmgula')) document.getElementById('o-fmgula').textContent = fermGula + '%';
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rfm-prod', isAlc ? '2 Etanol + 2 CO₂ (Mengembangkan Balon!)' : '2 Asam Laktat (Memicu Pegal Otot)');
    set('rfm-atp', 'Hanya 2 ATP / Glukosa');
    set('rfm-pers', isAlc ? 'C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂ + 2 ATP' : 'C₆H₁₂O₆ → 2 C₃H₆O₃ + 2 ATP');
    const keepC = Math.max(2, Math.round((fermGula / 100) * lacCrystals.length));
    lacCrystals.forEach((c, idx) => { c.visible = idx < keepC; });
  }
  document.querySelectorAll('[data-ferm]').forEach((b) => {
    b.addEventListener('click', () => {
      fermMode = b.getAttribute('data-ferm');
      document.querySelectorAll('[data-ferm]').forEach((x) => x.classList.toggle('primary', x === b));
      updateFermUI();
    });
  });
  if (fmSl) fmSl.addEventListener('input', () => { fermGula = Number(fmSl.value); updateFermUI(); });
  updateFermUI();

  vFerm.onFrame((t) => {
    const u = fermGula / 100;
    if (fermMode === 'alkohol') {
      const bScale = 0.52 + u * 0.56 + Math.sin(t * 2) * 0.03;
      balloon.scale.setScalar(bScale);
      balloon.position.y = 0.62 + bScale * 0.40;
      co2Bubs.forEach((b) => {
        const p = (t * (0.25 + u * 0.75) + b.ph) % 1;
        b.mesh.position.set(Math.sin(p * 6 + b.ph * 8) * 0.14, -0.75 + p * 1.4, Math.cos(b.ph * 6) * 0.12);
      });
    } else {
      const pulse = 1 + Math.sin(t * 4.5) * 0.05;
      lacGrp.scale.set(1 / Math.sqrt(pulse), pulse, pulse);
    }
  });
});
