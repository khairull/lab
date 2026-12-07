/* =========================================================================
   LAB KIMIA X — Adegan 3D Hakikat Kimia, K3 Lab & Kimia Hijau (Real PBR & NASA Earth)
   1. Meja Lab Granit PBR 6 Aparatus Lepas-Pasang (BORO 3.3, Bunsen, Goggles, APAR)
   2. Botol Reagen Kaca 3D + Label GHS 1024x1024 Resolusi Tinggi
   3. Reaktor Kaca + Drum Limbah B3 (Konvensional vs Kimia Hijau)
   4. Planet Bumi NASA Blue Marble 2K + Atmosfer & Kabut CO2 + Panel Surya Orbit
   ========================================================================= */
Chem3D.ready(function ({
  THREE, assetUrl, createViewer, makeChemMaterial, makeGlassware, makeLiquidMesh,
  makeBench, makeBunsenBurner, makeSafetyGoggles, makeFireExtinguisher, makeReagentBottle
}) {

  /* =======================================================================
     TAB 1: MEJA LAB K3 3D (6 APARATUS DETAIL LEPAS-PASANG)
     ======================================================================= */
  const vAlat = createViewer({
    stage: 'stage-alat',
    partList: 'parts-alat',
    inspector: 'insp-alat',
    challenge: 'chal-alat',
    toolbar: 'tb-alat',
    cam: { pos: [0.6, 2.7, 6.8], target: [0, 0.9, 0] },
    badge: '🥽 Meja Granit PBR & Aparatus Lab 3D · Klik alat untuk inspeksi & rakit'
  });

  if (vAlat) {
    vAlat.modelRoot.add(makeBench(9.6, 5.4));

    // 1. Gelas Kimia BORO 3.3
    const gBeaker = new THREE.Group();
    gBeaker.position.set(-2.6, 0.02, 0.65);
    gBeaker.add(makeLiquidMesh('beaker', 0.56, 0x0284c7, { scale: 0.74 }), makeGlassware('beaker', { scale: 0.74 }));

    // 2. Labu Erlenmeyer PYREX
    const gErlen = new THREE.Group();
    gErlen.position.set(-1.15, 0.02, 0.72);
    gErlen.add(makeLiquidMesh('erlenmeyer', 0.48, 0x7c3aed, { scale: 0.74 }), makeGlassware('erlenmeyer', { scale: 0.74 }));

    // 3. Buret & Statif Stainless Steel
    const gBuret = new THREE.Group();
    gBuret.position.set(0.35, 0.02, -0.45);
    const st = makeGlassware('stand', { scale: 0.72 });
    const bu = makeGlassware('burette', { scale: 0.72 });
    bu.position.set(0, 1.32, 0);
    const bl = makeLiquidMesh('burette', 0.80, 0xdbeafe, { scale: 0.72, material: { opacity: 0.58 } });
    bl.position.y += 1.32;
    gBuret.add(st, bu, bl);

    // 4. Rak Kayu PBR & 3 Tabung Reaksi Meniskus
    const gRak = new THREE.Group();
    gRak.position.set(2.15, 0.02, -0.42);
    const wMat = makeChemMaterial('wood', { repeatX: 2, repeatY: 1 });
    const rkB = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.10, 0.68), wMat); rkB.position.y = 0.05;
    const rkT = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.56), wMat); rkT.position.y = 0.78;
    const rkL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.75, 14), wMat); rkL.position.set(-0.80, 0.4, 0);
    const rkR = rkL.clone(); rkR.position.x = 0.80;
    gRak.add(rkB, rkT, rkL, rkR);
    [0xdc2626, 0x16a34a, 0xeab308].forEach((col, i) => {
      const tg = new THREE.Group();
      tg.position.set(-0.48 + i * 0.48, 0.12, 0);
      tg.add(makeLiquidMesh('testtube', 0.66, col, { scale: 0.82 }), makeGlassware('testtube', { scale: 0.82 }));
      gRak.add(tg);
    });

    // 5. Pembakar Bunsen + Kaki Tiga + Kasa Keramik
    const gBurn = makeBunsenBurner(0.95);
    gBurn.position.set(1.65, 0.02, 1.05);
    const flameOuter = gBurn.getObjectByName('flameOuter');
    const flameInner = gBurn.getObjectByName('flameInner');

    // 6. Kacamata Safety Wrap-Around + Tabung APAR CO2
    const gApd = new THREE.Group();
    gApd.position.set(-2.5, 0.02, -1.0);
    const apar = makeFireExtinguisher(0.98);
    apar.position.set(-0.32, 0, 0);
    const goggles = makeSafetyGoggles(1.0);
    goggles.position.set(0.55, 0.0, 0.35);
    goggles.rotation.y = 0.35;
    gApd.add(apar, goggles);

    vAlat.registerPart({
      id: 'beaker', mesh: gBeaker, nameId: 'Gelas Kimia (Beaker)', formula: 'BORO 3.3 · 250 mL', layer: 'Wadah Reaksi', color: '#38bdf8',
      pinAnchor: [-2.6, 0.85, 0.65], explodeVec: [-1.1, 0.3, 0.6], detachVec: [-1.8, 1.0, 0.8],
      structure: 'Silinder kaca borosilikat bertanda cetak skala (±5%) dengan bibir tuang anti-tetes.',
      func: 'Menampung, melarutkan, mencampur, dan memanaskan larutan (bukan alat ukur volumetri teliti).',
      clinical: 'Hindari meletakkan gelas kimia panas langsung di atas permukaan basah/dingin.'
    });
    vAlat.registerPart({
      id: 'erlenmeyer', mesh: gErlen, nameId: 'Labu Erlenmeyer', formula: 'PYREX · 250 mL', layer: 'Wadah Reaksi', color: '#8b5cf6',
      pinAnchor: [-1.15, 0.88, 0.72], explodeVec: [-0.4, 0.3, 0.8], detachVec: [-0.6, 1.2, 1.0],
      structure: 'Labu kerucut kaca borosilikat berleher sempit untuk pengadukan pusaran yang aman.',
      func: 'Menggoyang campuran larutan saat titrasi tanpa memercik dan menampung filtrat penyaringan.',
      clinical: 'Jangan menutup rapat labu Erlenmeyer yang sedang memproduksi gas.'
    });
    vAlat.registerPart({
      id: 'buret-statif', mesh: gBuret, nameId: 'Buret & Statif', formula: 'Ketelitian ±0,05 mL', layer: 'Alat Ukur Presisi', color: '#2563eb',
      pinAnchor: [0.35, 2.15, -0.45], explodeVec: [0.2, 0.8, -0.6], detachVec: [0.4, 1.5, -0.8],
      structure: 'Tabung buret berskala halus 0–50 mL dengan keran pengatur, dijepit klem statif baja tahan karat.',
      func: 'Mengukur dan meneteskan volume titran secara presisi pada analisis titrimetri.',
      clinical: 'Baca meniskus bawah larutan bening sejajar ketinggian mata untuk menghindari paralaks.'
    });
    vAlat.registerPart({
      id: 'rak-tabung', mesh: gRak, nameId: 'Rak & Tabung Reaksi', formula: 'Kayu PBR · 3 Tabung Uji', layer: 'Wadah Uji', color: '#22c55e',
      pinAnchor: [2.15, 0.95, -0.42], explodeVec: [1.1, 0.3, -0.5], detachVec: [1.8, 1.0, -0.6],
      structure: 'Tabung kaca kecil tahan panas tersusun vertikal di rak kayu solid.',
      func: 'Pengujian kualitatif skala mikro (uji pH indikator, reaksi warna, pengendapan).',
      clinical: 'Arahkan mulut tabung menjauh dari wajah saat memanaskan larutan.'
    });
    vAlat.registerPart({
      id: 'pembakar', mesh: gBurn, nameId: 'Pembakar Bunsen & Kaki Tiga', formula: 'Nyala Biru Tak Berjelaga', layer: 'Pemanas', color: '#f97316',
      pinAnchor: [1.65, 1.05, 1.05], explodeVec: [0.9, 0.3, 0.9], detachVec: [1.6, 1.0, 1.2],
      structure: 'Alas besi cor, kerah pengatur udara kuningan, cerobong baja, selang gas, dan kasa pusat keramik.',
      func: 'Sumber pemanas api terfokus untuk mendidihkan atau menguapkan larutan.',
      clinical: 'Pastikan selang gas terpasang rapat dan buka lubang udara agar nyala api biru panas.'
    });
    vAlat.registerPart({
      id: 'apd', mesh: gApd, nameId: 'Kacamata Safety & APAR', formula: 'K3 Laboratorium & APAR CO₂', layer: 'Keselamatan K3', color: '#dc2626',
      pinAnchor: [-2.5, 0.95, -1.0], explodeVec: [-1.1, 0.4, -0.8], detachVec: [-1.8, 1.1, -1.0],
      structure: 'Kacamata polikarbonat anti-percikan melengkung serta tabung APAR CO₂ lengkap manometer & corong.',
      func: 'Melindungi mata dari bahan korosif dan memadamkan kebakaran api cair/listrik (Kelas B & C).',
      clinical: 'Selalu kenakan safety goggles sebelum membuka botol asam atau basa.'
    });

    vAlat.onFrame((t) => {
      if (flameOuter) flameOuter.scale.set(1 + Math.sin(t * 16) * 0.08, 1 + Math.cos(t * 21) * 0.12, 1);
      if (flameInner) flameInner.scale.set(1 + Math.cos(t * 14) * 0.06, 1 + Math.sin(t * 19) * 0.10, 1);
    });
    vAlat.finalize();
  }

  /* =======================================================================
     TAB 2: BOTOL REAGEN KACA 3D & PIKTOGRAM BAHAYA GHS (1024x1024)
     ======================================================================= */
  const vGhs = createViewer({
    stage: 'stage-ghs',
    dissectable: false,
    cam: { pos: [0, 1.75, 4.3], target: [0, 0.95, 0] },
    badge: '☣️ Botol Reagen Kaca 3D & Label GHS Standar Internasional'
  });

  if (vGhs) {
    vGhs.modelRoot.add(makeBench(7.5, 4.5));

    const GHS_DB = {
      flammable: { kode: 'GHS02 · Mudah Terbakar', title: 'FLAMMABLE', signal: 'BAHAYA (DANGER)', contoh: 'Etanol, Aseton, Heksana', apd: 'Jauhkan dari api & percikan listrik', tindakan: 'Padamkan dengan APAR CO₂/serbuk', icon: 'flame' },
      corrosive: { kode: 'GHS05 · Korosif', title: 'CORROSIVE', signal: 'BAHAYA (DANGER)', contoh: 'H₂SO₄ Pekat, HCl, NaOH', apd: 'Sarung tangan nitril, goggles & jas lab', tindakan: 'Bilas air mengalir 15 mnt (Acid into Water)', icon: 'corrosive' },
      toxic:     { kode: 'GHS06 · Beracun Akut', title: 'TOXIC', signal: 'BAHAYA (DANGER)', contoh: 'KCN, Metanol, Kloroform, HgCl₂', apd: 'Kerjakan di lemari asam & respirator', tindakan: 'Hubungi medis & tunjukkan SDS', icon: 'toxic' },
      oxidizer:  { kode: 'GHS03 · Pengoksidasi', title: 'OXIDIZER', signal: 'BAHAYA (DANGER)', contoh: 'KMnO₄, H₂O₂ 30%, KClO₃', apd: 'Pisahkan dari bahan organik/reduktor', tindakan: 'Gunakan air banyak sesuai SDS', icon: 'oxidizer' },
      env:       { kode: 'GHS09 · Bahaya Lingkungan', title: 'ENV. HAZARD', signal: 'PERINGATAN', contoh: 'CuSO₄, Hg, Pb(NO₃)₂', apd: 'Tampung di jeriken limbah B3 khusus', tindakan: 'Dilarang keras dibuang ke selokan', icon: 'env' },
      irritant:  { kode: 'GHS07 · Iritasi / Tanda Seru', title: 'IRRITANT', signal: 'PERINGATAN', contoh: 'NH₃ encer, CaCl₂, Aseton', apd: 'Goggles, sarung tangan & ventilasi baik', tindakan: 'Cuci kulit terkena dengan air & sabun', icon: 'irritant' }
    };

    function makeGhsCanvasTexture(info) {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 1024;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 1024, 1024);

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 18;
      ctx.strokeRect(18, 18, 988, 988);

      ctx.fillStyle = '#0b1f38';
      ctx.fillRect(0, 0, 1024, 152);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 66px Space Grotesk, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(info.title, 512, 98);

      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 34px Inter, sans-serif';
      ctx.fillText(info.signal, 512, 212);

      // Belah ketupat merah GHS resolusi tinggi
      ctx.save();
      ctx.translate(512, 535);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 52;
      ctx.fillRect(-205, -205, 410, 410);
      ctx.strokeRect(-205, -205, 410, 410);
      ctx.restore();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 20;
      if (info.icon === 'flame' || info.icon === 'oxidizer') {
        if (info.icon === 'oxidizer') {
          ctx.beginPath(); ctx.arc(512, 620, 68, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(445, 535); ctx.quadraticCurveTo(512, 355, 579, 535); ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(425, 635);
          ctx.quadraticCurveTo(410, 485, 512, 375);
          ctx.quadraticCurveTo(615, 485, 600, 635);
          ctx.quadraticCurveTo(512, 680, 425, 635);
          ctx.fill();
        }
      } else if (info.icon === 'corrosive') {
        ctx.fillRect(370, 570, 140, 44);
        ctx.fillRect(530, 560, 124, 52);
        ctx.beginPath(); ctx.moveTo(430, 420); ctx.lineTo(480, 490); ctx.moveTo(570, 420); ctx.lineTo(550, 490); ctx.stroke();
      } else if (info.icon === 'toxic') {
        ctx.beginPath(); ctx.arc(512, 470, 68, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(480, 525, 64, 36);
        ctx.beginPath(); ctx.moveTo(420, 580); ctx.lineTo(604, 650); ctx.moveTo(604, 580); ctx.lineTo(420, 650); ctx.stroke();
      } else if (info.icon === 'env') {
        ctx.beginPath(); ctx.moveTo(450, 620); ctx.lineTo(450, 450); ctx.lineTo(390, 400); ctx.moveTo(450, 480); ctx.lineTo(510, 420); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(570, 610, 56, 24, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillRect(492, 390, 40, 176);
        ctx.beginPath(); ctx.arc(512, 624, 26, 0, Math.PI * 2); ctx.fill();
      }

      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 42px Inter, sans-serif';
      ctx.fillText(info.contoh, 512, 925);

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      return tex;
    }

    const { group: bottleGroup, labelMat } = makeReagentBottle(null, { color: 0x78350f, capColor: 0x1d4ed8 });
    vGhs.modelRoot.add(bottleGroup);

    function setGhs(key) {
      const info = GHS_DB[key];
      labelMat.map = makeGhsCanvasTexture(info);
      labelMat.needsUpdate = true;
      document.getElementById('rghs-kode').textContent = info.kode;
      document.getElementById('rghs-contoh').textContent = info.contoh;
      document.getElementById('rghs-apd').textContent = info.apd;
      document.getElementById('rghs-tindakan').textContent = info.tindakan;
    }

    document.getElementById('ghs-sel').addEventListener('change', (e) => setGhs(e.target.value));
    setGhs('flammable');
    vGhs.onFrame((t) => { bottleGroup.rotation.y = Math.sin(t * 0.5) * 0.35; });
    vGhs.finalize();
  }

  /* =======================================================================
     TAB 3: KONVENSIONAL VS KIMIA HIJAU + EKONOMI ATOM
     ======================================================================= */
  const vHijau = createViewer({
    stage: 'stage-hijau',
    dissectable: false,
    cam: { pos: [0, 2.2, 5.8], target: [0, 0.9, 0] },
    badge: '🌿 Reaktor Kaca & Drum Limbah · Konvensional (Kiri) vs Kimia Hijau (Kanan)'
  });

  if (vHijau) {
    vHijau.modelRoot.add(makeBench(9, 5));

    const KASUS = {
      ibuprofen: { eq: 'Sintesis Ibuprofen: Rute BHC Katalitik (3 tahap, AE = 77%) vs Boots Lama (6 tahap, AE = 40%)', prod: 206, reak: 268, prinsip: 'Pencegahan Limbah, Ekonomi Atom & Katalisis (#1, #2, #9)' },
      bleach:    { eq: 'Pemutih Pulp Kertas: H₂O₂ + Katalis TAML (produk samping H₂O) vs Gas Cl₂ (limbah dioksin)', prod: 180, reak: 214, prinsip: 'Sintesis Lebih Aman & Kurangi Turunan Beracun (#3, #4)' },
      solvent:   { eq: 'Ekstraksi Kafein: CO₂ Superkritis (daur ulang tertutup) vs Pelarut Terklorinasi CH₂Cl₂', prod: 194, reak: 194, prinsip: 'Pelarut Aman & Efisiensi Energi (#5, #6)' }
    };

    const rxLeft = new THREE.Group(); rxLeft.position.set(-1.7, 0.02, 0);
    const rxRight = new THREE.Group(); rxRight.position.set(1.7, 0.02, 0);
    rxLeft.add(makeLiquidMesh('erlenmeyer', 0.65, 0xf97316, { scale: 0.98 }), makeGlassware('erlenmeyer', { scale: 0.98 }));
    rxRight.add(makeLiquidMesh('erlenmeyer', 0.65, 0x10b981, { scale: 0.98 }), makeGlassware('erlenmeyer', { scale: 0.98 }));
    vHijau.modelRoot.add(rxLeft, rxRight);

    // Drum limbah B3 silindris bertutup
    function makeDrum(col) {
      const g = new THREE.Group();
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.42, 24), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, metalness: 0.3, clearcoat: 0.5 }));
      cyl.position.y = 0.21;
      const rimT = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.018, 8, 24), makeChemMaterial('metalSteel'));
      rimT.rotation.x = Math.PI / 2; rimT.position.y = 0.41;
      g.add(cyl, rimT);
      return g;
    }

    const wasteLeft = new THREE.Group();
    const wasteRight = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const d = makeDrum(0xdc2626);
      d.position.set(-0.78 + (i % 2) * 0.48, Math.floor(i / 2) * 0.43, 0.85);
      wasteLeft.add(d);
    }
    const dClean = makeDrum(0x16a34a);
    dClean.position.set(2.45, 0, 0.85);
    wasteRight.add(dClean);
    vHijau.modelRoot.add(wasteLeft, wasteRight);

    function updateAE() {
      const prod = Number(document.getElementById('hj-mrprod').value);
      const reak = Math.max(prod, Number(document.getElementById('hj-mrreak').value));
      document.getElementById('hj-mrreak').value = String(reak);
      document.getElementById('o-hjprod').textContent = prod + ' g/mol';
      document.getElementById('o-hjreak').textContent = reak + ' g/mol';
      const ae = (prod / reak) * 100;
      const limb = 100 - ae;
      document.getElementById('rhj-ae').textContent = ae.toFixed(1).replace('.', ',') + '%';
      document.getElementById('rhj-limbah').textContent = limb.toFixed(1).replace('.', ',') + '%';
      dClean.visible = limb > 2;
      dClean.scale.y = Math.max(0.25, limb / 40);
    }

    document.getElementById('hj-kasus').addEventListener('change', (e) => {
      const k = KASUS[e.target.value];
      document.getElementById('rhj-eq').textContent = k.eq;
      document.getElementById('rhj-prinsip').textContent = k.prinsip;
      document.getElementById('hj-mrprod').value = String(k.prod);
      document.getElementById('hj-mrreak').value = String(k.reak);
      updateAE();
    });
    document.getElementById('hj-mrprod').addEventListener('input', updateAE);
    document.getElementById('hj-mrreak').addEventListener('input', updateAE);
    updateAE();
    vHijau.finalize();
  }

  /* =======================================================================
     TAB 4: PLANET BUMI NASA BLUE MARBLE 2K + SIKLUS KARBON & ENERGI BERSIH
     ======================================================================= */
  const vKar = createViewer({
    stage: 'stage-karbon',
    dissectable: false,
    cam: { pos: [0, 1.4, 5.2], target: [0, 0, 0] },
    badge: '🌍 Bumi NASA Blue Marble 2K · Amati kabut CO₂ & transisi energi bersih'
  });

  if (vKar) {
    const earthBase = assetUrl('models3d/earth/');
    const tl = new THREE.TextureLoader();
    const tDiff = tl.load(earthBase + 'earth_atmos_2048.jpg'); tDiff.colorSpace = THREE.SRGBColorSpace;
    const tNorm = tl.load(earthBase + 'earth_normal_2048.jpg');
    const tSpec = tl.load(earthBase + 'earth_specular_2048.jpg');
    const tCloud = tl.load(earthBase + 'earth_clouds_1024.png');

    const earthGrp = new THREE.Group();
    const earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.55, 64, 48),
      new THREE.MeshPhongMaterial({
        map: tDiff,
        normalMap: tNorm,
        normalScale: new THREE.Vector2(0.85, 0.85),
        specularMap: tSpec,
        specular: new THREE.Color(0x38bdf8),
        shininess: 22
      })
    );
    const cloudMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.58, 48, 36),
      new THREE.MeshStandardMaterial({ map: tCloud, transparent: true, opacity: 0.72, depthWrite: false, roughness: 0.9 })
    );
    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8, transparent: true, opacity: 0.16, side: THREE.BackSide, depthWrite: false
    });
    const atmosMesh = new THREE.Mesh(new THREE.SphereGeometry(1.69, 40, 32), atmosMat);

    // Selubung kabut rumah kaca CO2 reaktif
    const ghgMat = new THREE.MeshBasicMaterial({
      color: 0xf97316, transparent: true, opacity: 0.22, depthWrite: false
    });
    const ghgShell = new THREE.Mesh(new THREE.SphereGeometry(1.75, 40, 32), ghgMat);

    // Satelit panel surya mengorbit Bumi
    const satGrp = new THREE.Group();
    const satBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.14), makeChemMaterial('metalBrass'));
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 0.20), new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, metalness: 0.5, roughness: 0.15, clearcoat: 0.9 }));
    wingL.position.x = -0.34;
    const wingR = wingL.clone(); wingR.position.x = 0.34;
    satGrp.add(satBody, wingL, wingR);

    earthGrp.add(earthMesh, cloudMesh, atmosMesh, ghgShell);
    vKar.modelRoot.add(earthGrp, satGrp);

    let energiPct = 35, hutanPct = 40;

    function drawCarbonGraph(emisi, dt) {
      const cv = document.getElementById('g-karbon');
      if (!cv) return;
      const rect = cv.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || 600));
      const h = Math.round(rect.height || 205);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#07101f';
      ctx.fillRect(0, 0, w, h);

      const padL = 48, padR = 20, padT = 26, padB = 30;
      const plotW = w - padL - padR, plotH = h - padT - padB;
      const yForGt = (g) => padT + ((45 - g) / 50) * plotH;

      ctx.strokeStyle = 'rgba(148,163,184,0.18)';
      [0, 10, 20, 30, 40].forEach((g) => {
        const y = yForGt(g);
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
        ctx.fillStyle = '#94a3b8'; ctx.font = '10px JetBrains Mono, monospace'; ctx.textAlign = 'right';
        ctx.fillText(g + ' Gt', padL - 6, y + 3);
      });

      ctx.strokeStyle = 'rgba(34,197,94,0.55)';
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(padL, yForGt(0)); ctx.lineTo(w - padR, yForGt(0)); ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = dt <= 1.5 ? '#22c55e' : dt <= 2.0 ? '#f59e0b' : '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 25; i++) {
        const t = i / 25;
        const val = 37 + (emisi - 37) * t;
        const x = padL + t * plotW;
        const y = yForGt(val);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ['2025', '2035', '2045', '2050'].forEach((yr, idx) => {
        ctx.fillStyle = '#cbd5e1'; ctx.textAlign = 'center';
        ctx.fillText(yr, padL + (idx / 3) * plotW, h - 10);
      });
      ctx.fillStyle = '#ddd6fe'; ctx.font = 'bold 11px Space Grotesk, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`Proyeksi Emisi CO₂ Bersih 2025–2050 (ΔT: +${dt.toFixed(1)} °C)`, padL, 16);
    }

    function updateKarbon() {
      document.getElementById('o-ckenergi').textContent = energiPct + '%';
      document.getElementById('o-ckhutan').textContent = hutanPct + '%';

      const gross = 40 * (1 - 0.78 * (energiPct / 100));
      const sink = 12 * (hutanPct / 100);
      const net = Math.max(-2, gross - sink);
      const ppm = Math.round(422 + net * 1.15);
      const dt = Math.max(1.2, 1.3 + (net / 38) * 1.8);

      document.getElementById('rck-emisi').textContent = net.toFixed(1).replace('.', ',') + ' Gt/thn';
      document.getElementById('rck-ppm').textContent = ppm + ' ppm';
      document.getElementById('rck-dt').textContent = '+' + dt.toFixed(1).replace('.', ',') + ' °C';
      document.getElementById('rck-status').textContent = dt <= 1.5 ? 'Tercapai Target Paris (< 1,5 °C)' : dt <= 2.0 ? 'Perlu Percepatan Transisi' : 'Risiko Pemanasan Ekstrem';

      ghgMat.opacity = Math.max(0.01, Math.min(0.40, (net / 40) * 0.36));
      atmosMat.color.setHex(dt <= 1.5 ? 0x38bdf8 : dt <= 2.0 ? 0x60a5fa : 0xf97316);
      drawCarbonGraph(net, dt);
    }

    document.getElementById('ck-energi').addEventListener('input', (e) => { energiPct = Number(e.target.value); updateKarbon(); });
    document.getElementById('ck-hutan').addEventListener('input', (e) => { hutanPct = Number(e.target.value); updateKarbon(); });
    window.addEventListener('resize', updateKarbon);
    window.addEventListener('chem3d:tabchange', (e) => { if (e.detail && e.detail.tab === 'siklus-karbon') setTimeout(updateKarbon, 40); });

    updateKarbon();
    vKar.onFrame((t) => {
      earthMesh.rotation.y = t * 0.14;
      cloudMesh.rotation.y = t * 0.19;
      satGrp.position.set(Math.cos(t * 0.65) * 2.35, Math.sin(t * 0.65) * 0.65, Math.sin(t * 0.65) * 2.35);
      satGrp.lookAt(0, 0, 0);
    });
    vKar.finalize();
  }
});
