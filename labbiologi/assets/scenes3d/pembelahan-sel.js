/* =========================================================================
   LAB BIOLOGI 3D — PEMBELAHAN SEL (Kelas XII · Fase F)
   1. Mitosis PMAT & Sitokinesis Mikroskopi Konfokal 3D (2n = 4 · Auto-Play Fixed!)
   2. Meiosis I (Reduksional) & Meiosis II (Ekwasional) 3D (Spindel + 2n → n = 2)
   3. Crossing Over & Kiasma pada Tetrad Profase I 3D (Kompleks Sinaptonemal + Badge Alel A/B/a/b)
   4. Gametogenesis 3D (Sel Berlapis Nukleus, Spermatozoon Ekor Berombak vs Ovum Corona Radiata)
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  function makeBadgeSprite(text, bgHex = '#0f172a', borderHex = '#38bdf8', textHex = '#f8fafc', w = 192, h = 72) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(4, 4, w - 8, h - 8, 16);
    else ctx.rect(4, 4, w - 8, h - 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = textHex;
    ctx.font = `bold ${Math.round(h * 0.34)}px Inter, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, w * 0.5, h * 0.52);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(0.42 * (w / h) * 0.42, 0.42 * 0.42, 1);
    return sp;
  }

  function makeGbandTex(baseCss, stripeCss) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseCss; ctx.fillRect(0, 0, 64, 256);
    ctx.fillStyle = stripeCss;
    for (let y = 18; y < 245; y += 44) ctx.fillRect(0, y, 64, 18);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeXChromosome(col, tipCol = null, height = 0.62) {
    const g = new THREE.Group();
    const css = '#' + col.toString(16).padStart(6, '0');
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, map: makeGbandTex(css, 'rgba(15,23,42,0.34)'),
      roughness: 0.34, clearcoat: 0.25
    });
    const tipCss = tipCol ? '#' + tipCol.toString(16).padStart(6, '0') : css;
    const tipMat = tipCol
      ? new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: makeGbandTex(tipCss, 'rgba(15,23,42,0.34)'), roughness: 0.34, clearcoat: 0.25 })
      : mat;
    const armH = height * 0.5;
    [-1, 1].forEach((side) => {
      const p = new THREE.Mesh(makeTube([[side * 0.03, 0, 0], [side * 0.13, armH, 0.02]], 0.052, 10, 10), mat);
      const qTop = new THREE.Mesh(makeTube([[side * 0.03, 0, 0], [side * 0.09, -armH * 0.55, -0.01]], 0.052, 8, 10), mat);
      const qTip = new THREE.Mesh(makeTube([[side * 0.09, -armH * 0.55, -0.01], [side * 0.14, -armH, -0.02]], 0.052, 8, 10), (side === 1 && tipCol) ? tipMat : mat);
      g.add(p, qTop, qTip);
    });
    const cent = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), makeOrganicMaterial('pollen', { color: 0xfacc15 }));
    const kRing = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 6, 16), makeOrganicMaterial('artery'));
    g.add(cent, kRing);
    return g;
  }

  function makeSingleChromatid(col, dirSign = 1, height = 0.44) {
    const g = new THREE.Group();
    const css = '#' + col.toString(16).padStart(6, '0');
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, map: makeGbandTex(css, 'rgba(15,23,42,0.34)'),
      roughness: 0.34, clearcoat: 0.25
    });
    const pts = [[-dirSign * 0.16, height * 0.48, 0.02], [0, 0, 0], [-dirSign * 0.16, -height * 0.48, -0.02]];
    g.add(new THREE.Mesh(makeTube(pts, 0.048, 14, 10), mat));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), makeOrganicMaterial('pollen', { color: 0xfacc15 })));
    return g;
  }

  function makeCentrosomePair() {
    const g = new THREE.Group();
    const mat = makeOrganicMaterial('pollen', { color: 0xfacc15 });
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.15, 9), mat);
    const c2 = c1.clone();
    c2.rotation.z = Math.PI / 2; c2.position.set(0.09, -0.04, 0.05);
    g.add(c1, c2);
    // Serat astral memancar dari sentrosom
    const astMat = new THREE.LineBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.45 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.cos(a) * 0.24, Math.sin(a) * 0.24, ((i % 2) - 0.5) * 0.12)
      ]), astMat));
    }
    return g;
  }

  function makeCellMembrane(r = 1.65) {
    return new THREE.Mesh(
      new THREE.SphereGeometry(r, 36, 28),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8, roughness: 0.12, metalness: 0.05, clearcoat: 0.9,
        transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide
      })
    );
  }

  /* =======================================================================
     1. MITOSIS PMAT & SITOKINESIS 3D (2n = 4 · AUTO-PLAY FIXED)
     ======================================================================= */
  const vMit = createViewer({
    stage: 'stage-mitosis',
    dissectable: false,
    badge: '🔬 Mikroskopi Konfokal Mitosis 3D · 2n = 4 → 2 Sel Diploid Identik',
    cam: { pos: [0.25, 0.45, 5.45], target: [0, 0, 0] }
  });

  const cellL = makeCellMembrane(1.62);
  const cellR = makeCellMembrane(1.20);
  cellR.visible = false;
  const nucMem = new THREE.Mesh(
    new THREE.SphereGeometry(0.92, 24, 18),
    new THREE.MeshPhysicalMaterial({ color: 0xa855f7, roughness: 0.3, transparent: true, opacity: 0.24, depthWrite: false })
  );
  const cleavageRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.74, 0.032, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.55 })
  );
  cleavageRing.rotation.y = Math.PI / 2;
  cleavageRing.visible = false;

  const centroL = makeCentrosomePair();
  const centroR = makeCentrosomePair();
  const spindleMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.58 });
  const spindleGrp = new THREE.Group();

  const chCols = [0x22c55e, 0x38bdf8, 0xf97316, 0xf43f5e];
  const chYs = [0.64, 0.22, -0.22, -0.64];
  const xChroms = chCols.map((c, i) => {
    const ch = makeXChromosome(c, null, i % 2 === 0 ? 0.54 : 0.42);
    ch.position.set(0, chYs[i], 0);
    vMit.modelRoot.add(ch);
    return ch;
  });
  const splitChromsL = chCols.map((c, i) => {
    const ch = makeSingleChromatid(c, -1, i % 2 === 0 ? 0.46 : 0.36);
    ch.visible = false;
    vMit.modelRoot.add(ch);
    return ch;
  });
  const splitChromsR = chCols.map((c, i) => {
    const ch = makeSingleChromatid(c, 1, i % 2 === 0 ? 0.46 : 0.36);
    ch.visible = false;
    vMit.modelRoot.add(ch);
    return ch;
  });
  vMit.modelRoot.add(cellL, cellR, nucMem, cleavageRing, centroL, centroR, spindleGrp);

  function rebuildSpindleLines(poleX, targets) {
    while (spindleGrp.children.length) spindleGrp.remove(spindleGrp.children[0]);
    targets.forEach((pt) => {
      const midL = new THREE.Vector3((-poleX + pt.x) * 0.5, pt.y * 1.15, 0.08);
      const midR = new THREE.Vector3((poleX + pt.x) * 0.5, pt.y * 1.15, -0.08);
      const c1 = new THREE.CatmullRomCurve3([new THREE.Vector3(-poleX, 0, 0), midL, pt]);
      const c2 = new THREE.CatmullRomCurve3([new THREE.Vector3(poleX, 0, 0), midR, pt]);
      spindleGrp.add(
        new THREE.Line(new THREE.BufferGeometry().setFromPoints(c1.getPoints(12)), spindleMat),
        new THREE.Line(new THREE.BufferGeometry().setFromPoints(c2.getPoints(12)), spindleMat)
      );
    });
  }

  const MIT_INFO = {
    interfase: ['Interfase (Fase G₂)', '2n = 4 (Replikasi DNA selesai)', 'Membran inti masih utuh, DNA memadat bertahap, sentrosom telah mengganda menjadi dua.'],
    profase:   ['Profase', '2n = 4 (Kromatid ganda memadat)', 'Kromatin menebal membentuk 4 kromosom X bergaris pita; membran inti terurai; sentrosom membentuk benang spindel melengkung.'],
    metafase:  ['Metafase', '2n = 4 (Berjajar di ekuator)', 'Seluruh 4 kromosom X berjajar tepat di bidang tengah ekuator (lempeng metafase) untuk menjamin pembagian setara.'],
    anafase:   ['Anafase', '8 Kromatid (4 per kutub)', 'Sentromer membelah! Kromatid saudara ditarik benang spindel berbentuk huruf V menuju kedua kutub sel.'],
    telofase:  ['Telofase & Sitokinesis', '2 Sel Anak Identik (2n = 4)', 'Cincin kontraktil aktin membagi sitoplasma menjadi 2 sel anak diploid identik lengkap dengan inti baru.']
  };
  const MIT_ORDER = ['interfase', 'profase', 'metafase', 'anafase', 'telofase'];
  let curMit = 'interfase', mitPlay = true, mitTimer = 0;

  function applyMitPhase(ph) {
    curMit = ph;
    document.querySelectorAll('[data-mit]').forEach((b) => b.classList.toggle('primary', b.getAttribute('data-mit') === ph));
    const inf = MIT_INFO[ph];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rm-fase', inf[0]); set('rm-kromo', inf[1]); set('rm-ciri', inf[2]);

    const showX = ph === 'interfase' || ph === 'profase' || ph === 'metafase';
    xChroms.forEach((c) => { c.visible = showX; });
    splitChromsL.forEach((c) => { c.visible = !showX; });
    splitChromsR.forEach((c) => { c.visible = !showX; });
    cleavageRing.visible = (ph === 'telofase');

    if (ph === 'interfase') {
      cellL.visible = true; cellL.scale.set(1, 1, 1); cellL.position.x = 0; cellR.visible = false;
      nucMem.visible = true; nucMem.material.opacity = 0.28; nucMem.scale.setScalar(1);
      centroL.position.set(-0.35, 1.02, 0.2); centroR.position.set(0.35, 1.02, 0.2);
      xChroms.forEach((c, i) => { c.position.set((i % 2 - 0.5) * 0.45, (i < 2 ? 0.28 : -0.28), 0.1); c.rotation.set(0.4 * i, 0.3 * i, 0.2); c.scale.setScalar(0.75); });
      spindleGrp.visible = false;
    } else if (ph === 'profase') {
      cellL.visible = true; cellL.scale.set(1.04, 1, 1); cellL.position.x = 0; cellR.visible = false;
      nucMem.visible = true; nucMem.material.opacity = 0.10; nucMem.scale.setScalar(1.1);
      centroL.position.set(-1.15, 0.45, 0); centroR.position.set(1.15, -0.45, 0);
      xChroms.forEach((c, i) => { c.position.set((i % 2 - 0.5) * 0.65, chYs[i] * 0.72, 0); c.rotation.set(0.2, 0.3, 0.4 * (i - 1.5)); c.scale.setScalar(1); });
      spindleGrp.visible = true;
      rebuildSpindleLines(1.15, xChroms.map(c => c.position.clone()));
    } else if (ph === 'metafase') {
      cellL.visible = true; cellL.scale.set(1.12, 0.96, 1); cellL.position.x = 0; cellR.visible = false;
      nucMem.visible = false;
      centroL.position.set(-1.52, 0, 0); centroR.position.set(1.52, 0, 0);
      xChroms.forEach((c, i) => { c.position.set(0, chYs[i], 0); c.rotation.set(0, 0, Math.PI / 2); c.scale.setScalar(1); });
      spindleGrp.visible = true;
      rebuildSpindleLines(1.52, xChroms.map(c => c.position.clone()));
    } else if (ph === 'anafase') {
      cellL.visible = true; cellL.scale.set(1.28, 0.88, 0.94); cellL.position.x = 0; cellR.visible = false;
      nucMem.visible = false;
      centroL.position.set(-1.72, 0, 0); centroR.position.set(1.72, 0, 0);
      splitChromsL.forEach((c, i) => c.position.set(-0.82, chYs[i] * 0.72, 0));
      splitChromsR.forEach((c, i) => c.position.set(0.82, chYs[i] * 0.72, 0));
      spindleGrp.visible = true;
      rebuildSpindleLines(1.72, splitChromsL.map(c => new THREE.Vector3(0, c.position.y, 0)));
    } else {
      cellL.visible = true; cellL.scale.set(0.76, 0.76, 0.76); cellL.position.x = -1.18;
      cellR.visible = true; cellR.scale.set(1.0, 1.0, 1.0); cellR.position.x = 1.18;
      nucMem.visible = false;
      centroL.position.set(-1.95, 0.45, 0); centroR.position.set(1.95, 0.45, 0);
      splitChromsL.forEach((c, i) => c.position.set(-1.18 + (i % 2 - 0.5) * 0.25, chYs[i] * 0.5, 0));
      splitChromsR.forEach((c, i) => c.position.set(1.18 + (i % 2 - 0.5) * 0.25, chYs[i] * 0.5, 0));
      spindleGrp.visible = false;
    }
  }
  applyMitPhase('interfase');

  document.querySelectorAll('[data-mit]').forEach((b) => {
    b.addEventListener('click', () => {
      mitPlay = false;
      if (document.getElementById('mit-play')) document.getElementById('mit-play').textContent = '▶ Putar Otomatis';
      applyMitPhase(b.getAttribute('data-mit'));
    });
  });
  document.getElementById('mit-play')?.addEventListener('click', () => {
    mitPlay = !mitPlay;
    document.getElementById('mit-play').textContent = mitPlay ? '⏸ Putar Otomatis' : '▶ Putar Otomatis';
  });
  let lastMitT = null;
  vMit.onFrame((t) => {
    const dt = lastMitT === null ? 0 : Math.min(0.05, Math.max(0, t - lastMitT));
    lastMitT = t;
    if (!mitPlay) return;
    mitTimer += dt;
    if (mitTimer >= 2.6) {
      mitTimer = 0;
      const nxt = MIT_ORDER[(MIT_ORDER.indexOf(curMit) + 1) % MIT_ORDER.length];
      applyMitPhase(nxt);
    }
  });

  /* =======================================================================
     2. MEIOSIS I & II 3D (REDUKSI 2n = 4 → 4 SEL HAPLOID n = 2 UNIK)
     ======================================================================= */
  const vMei = createViewer({
    stage: 'stage-meiosis',
    dissectable: false,
    badge: '🧬 Meiosis I & II 3D · Reduksi 2n = 4 → 4 Gamet Haploid n = 2 Rekombinan',
    cam: { pos: [0, 0.45, 5.45], target: [0, 0, 0] }
  });

  const mCellA = makeCellMembrane(1.55);
  const mCellB = makeCellMembrane(1.05);
  const mCellC = makeCellMembrane(0.75);
  const mCellD = makeCellMembrane(0.75);
  [mCellB, mCellC, mCellD].forEach(c => { c.visible = false; });
  const meiSpindleGrp = new THREE.Group();
  const meiPoleL = makeCentrosomePair();
  const meiPoleR = makeCentrosomePair();
  vMei.modelRoot.add(mCellA, mCellB, mCellC, mCellD, meiSpindleGrp, meiPoleL, meiPoleR);

  const mPatL = makeXChromosome(0x0ea5e9, 0xf43f5e, 0.62);
  const mMatL = makeXChromosome(0xf43f5e, 0x0ea5e9, 0.62);
  const mPatS = makeXChromosome(0x38bdf8, null, 0.42);
  const mMatS = makeXChromosome(0xfb7185, null, 0.42);
  vMei.modelRoot.add(mPatL, mMatL, mPatS, mMatS);

  const sCh = [
    [0x0ea5e9, -1], [0xf43f5e, 1], [0xf43f5e, -1], [0x0ea5e9, 1],
    [0x38bdf8, -1], [0xfb7185, 1], [0xfb7185, -1], [0x38bdf8, 1]
  ].map(([col, dir], i) => {
    const c = makeSingleChromatid(col, dir, i < 4 ? 0.46 : 0.34);
    c.visible = false;
    vMei.modelRoot.add(c);
    return c;
  });

  const MEI_INFO = {
    profase1:  ['Profase I (Sinapsis & Pindah Silang)', '2n = 4 (Tetrad / Bivalen)', 'Kromosom homolog berpasangan membentuk tetrad dan menukar segmen ujung (biru↔merah) di kiasma.'],
    metafase1: ['Metafase I', '2n = 4 (2 Bivalen Ekuator)', 'Pasangan kromosom homolog berjajar berhadap-hadapan dalam dua baris di bidang ekuator dengan benang spindel ganda.'],
    anafase1:  ['Anafase I (Reduksi Ploidi)', 'Pemisahan Homolog Utuh', 'Pasangan kromosom homolog utuh (masih X rekombinan) berpisah menuju kutub kiri & kanan.'],
    telofase1: ['Telofase I', '2 Sel Haploid (n = 2 ganda)', 'Terbentuk 2 sel anak haploid berisi kromosom ganda rekombinan (jumlah kromosom sudah separuhnya!).'],
    profase2:  ['Profase II', '2 Sel Haploid (n = 2 ganda)', 'Kedua sel haploid memadatkan kembali kromosom rekombinannya dan membentuk spindel baru.'],
    metafase2: ['Metafase II', '2 Sel (Jajaran Tunggal)', 'Masing-masing 2 kromosom X berjajar satu baris di bidang ekuator kedua sel.'],
    anafase2:  ['Anafase II', 'Pemisahan Kromatid Saudara', 'Sentromer membelah sehingga kromatid rekombinan tertarik terpisah ke kutub tiap sel.'],
    telofase2: ['Telofase II', '4 Sel Gamet Haploid (n = 2)', 'Terbentuk 4 sel gamet haploid yang seluruhnya unik secara genetik (parental & rekombinan).']
  };
  const MEI_ORDER = Object.keys(MEI_INFO);
  let curMei = 'profase1', meiPlay = true, meiTimer = 0;

  function rebuildMeiSpindles(show, poleDist, targetPts) {
    while (meiSpindleGrp.children.length) meiSpindleGrp.remove(meiSpindleGrp.children[0]);
    meiSpindleGrp.visible = show;
    meiPoleL.visible = show; meiPoleR.visible = show;
    if (!show) return;
    meiPoleL.position.set(-poleDist, 0, 0);
    meiPoleR.position.set(poleDist, 0, 0);
    targetPts.forEach((pt) => {
      const pole = pt.x <= 0 ? new THREE.Vector3(-poleDist, 0, 0) : new THREE.Vector3(poleDist, 0, 0);
      meiSpindleGrp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([pole, pt]), spindleMat));
    });
  }

  function applyMeiPhase(ph) {
    curMei = ph;
    const sel = document.getElementById('mei-phase'); if (sel) sel.value = ph;
    const inf = MEI_INFO[ph];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rme-fase', inf[0]); set('rme-ploid', inf[1]); set('rme-ciri', inf[2]);

    const showX = !['anafase2', 'telofase2'].includes(ph);
    [mPatL, mMatL, mPatS, mMatS].forEach(m => { m.visible = showX; });
    sCh.forEach(s => { s.visible = !showX; });

    if (ph === 'profase1') {
      mCellA.visible = true; mCellA.position.set(0, 0, 0); mCellA.scale.setScalar(1);
      [mCellB, mCellC, mCellD].forEach(c => c.visible = false);
      mPatL.position.set(-0.22, 0.35, 0); mMatL.position.set(0.08, 0.35, 0.08);
      mPatS.position.set(-0.18, -0.45, 0); mMatS.position.set(0.08, -0.45, 0.08);
      [mPatL, mMatL, mPatS, mMatS].forEach(m => m.rotation.set(0, 0, 0));
      rebuildMeiSpindles(true, 1.35, [mPatL.position, mMatL.position, mPatS.position, mMatS.position]);
    } else if (ph === 'metafase1') {
      mCellA.visible = true; mCellA.position.set(0, 0, 0); mCellA.scale.set(1.15, 0.96, 1);
      [mCellB, mCellC, mCellD].forEach(c => c.visible = false);
      mPatL.position.set(-0.22, 0.42, 0); mMatL.position.set(0.22, 0.42, 0);
      mPatS.position.set(-0.20, -0.42, 0); mMatS.position.set(0.20, -0.42, 0);
      [mPatL, mMatL, mPatS, mMatS].forEach(m => m.rotation.set(0, 0, Math.PI / 2));
      rebuildMeiSpindles(true, 1.58, [mPatL.position, mMatL.position, mPatS.position, mMatS.position]);
    } else if (ph === 'anafase1') {
      mCellA.visible = true; mCellA.position.set(0, 0, 0); mCellA.scale.set(1.34, 0.88, 0.94);
      [mCellB, mCellC, mCellD].forEach(c => c.visible = false);
      mPatL.position.set(-0.92, 0.36, 0); mMatL.position.set(0.92, 0.36, 0);
      mPatS.position.set(-0.92, -0.36, 0); mMatS.position.set(0.92, -0.36, 0);
      [mPatL, mMatL, mPatS, mMatS].forEach(m => m.rotation.set(0, 0, Math.PI / 2));
      rebuildMeiSpindles(true, 1.72, [mPatL.position, mMatL.position, mPatS.position, mMatS.position]);
    } else if (ph === 'telofase1' || ph === 'profase2') {
      mCellA.visible = true; mCellA.position.set(-1.12, 0, 0); mCellA.scale.setScalar(0.68);
      mCellB.visible = true; mCellB.position.set(1.12, 0, 0); mCellB.scale.setScalar(1.0);
      mCellC.visible = false; mCellD.visible = false;
      mPatL.position.set(-1.12, 0.26, 0); mPatS.position.set(-1.12, -0.26, 0);
      mMatL.position.set(1.12, 0.26, 0); mMatS.position.set(1.12, -0.26, 0);
      [mPatL, mMatL, mPatS, mMatS].forEach(m => m.rotation.set(0, 0, 0));
      rebuildMeiSpindles(false, 1, []);
    } else if (ph === 'metafase2') {
      mCellA.visible = true; mCellA.position.set(-1.15, 0, 0); mCellA.scale.setScalar(0.68);
      mCellB.visible = true; mCellB.position.set(1.15, 0, 0); mCellB.scale.setScalar(1.0);
      mCellC.visible = false; mCellD.visible = false;
      mPatL.position.set(-1.15, 0.30, 0); mPatS.position.set(-1.15, -0.30, 0);
      mMatL.position.set(1.15, 0.30, 0); mMatS.position.set(1.15, -0.30, 0);
      [mPatL, mMatL, mPatS, mMatS].forEach(m => m.rotation.set(0, 0, Math.PI / 2));
      rebuildMeiSpindles(false, 1, []);
    } else if (ph === 'anafase2') {
      mCellA.visible = true; mCellA.position.set(-1.18, 0, 0); mCellA.scale.set(0.76, 0.62, 0.62);
      mCellB.visible = true; mCellB.position.set(1.18, 0, 0); mCellB.scale.set(1.12, 0.92, 0.92);
      mCellC.visible = false; mCellD.visible = false;
      sCh[0].position.set(-1.58, 0.24, 0); sCh[1].position.set(-0.78, 0.24, 0);
      sCh[4].position.set(-1.58, -0.24, 0); sCh[5].position.set(-0.78, -0.24, 0);
      sCh[2].position.set(0.78, 0.24, 0); sCh[3].position.set(1.58, 0.24, 0);
      sCh[6].position.set(0.78, -0.24, 0); sCh[7].position.set(1.58, -0.24, 0);
      rebuildMeiSpindles(false, 1, []);
    } else {
      mCellA.visible = true; mCellA.position.set(-1.68, 0.65, 0); mCellA.scale.setScalar(0.46);
      mCellB.visible = true; mCellB.position.set(-1.68, -0.65, 0); mCellB.scale.setScalar(0.68);
      mCellC.visible = true; mCellC.position.set(1.68, 0.65, 0); mCellC.scale.setScalar(0.95);
      mCellD.visible = true; mCellD.position.set(1.68, -0.65, 0); mCellD.scale.setScalar(0.95);
      sCh[0].position.set(-1.68, 0.78, 0); sCh[4].position.set(-1.68, 0.50, 0);
      sCh[1].position.set(-1.68, -0.52, 0); sCh[5].position.set(-1.68, -0.80, 0);
      sCh[2].position.set(1.68, 0.78, 0); sCh[6].position.set(1.68, 0.50, 0);
      sCh[3].position.set(1.68, -0.52, 0); sCh[7].position.set(1.68, -0.80, 0);
      rebuildMeiSpindles(false, 1, []);
    }
  }
  applyMeiPhase('profase1');

  document.getElementById('mei-phase')?.addEventListener('change', (e) => {
    meiPlay = false;
    if (document.getElementById('mei-play')) document.getElementById('mei-play').textContent = '▶ Putar Otomatis';
    applyMeiPhase(e.target.value);
  });
  document.getElementById('mei-play')?.addEventListener('click', () => {
    meiPlay = !meiPlay;
    document.getElementById('mei-play').textContent = meiPlay ? '⏸ Putar Otomatis' : '▶ Putar Otomatis';
  });
  let lastMeiT = null;
  vMei.onFrame((t) => {
    const dt = lastMeiT === null ? 0 : Math.min(0.05, Math.max(0, t - lastMeiT));
    lastMeiT = t;
    if (!meiPlay) return;
    meiTimer += dt;
    if (meiTimer >= 2.5) {
      meiTimer = 0;
      applyMeiPhase(MEI_ORDER[(MEI_ORDER.indexOf(curMei) + 1) % MEI_ORDER.length]);
    }
  });

  /* =======================================================================
     3. CROSSING OVER & KIASMA 3D (KOMPLEKS SINAPTONEMAL + BADGE ALEL A/B/a/b)
     ======================================================================= */
  const vCross = createViewer({
    stage: 'stage-crossing',
    toolbar: 'tb-crossing',
    challenge: 'chal-crossing',
    partList: 'parts-crossing',
    inspector: 'insp-crossing',
    badge: '🔀 Tetrad Homolog & Pindah Silang (Kiasma) 3D · Kompleks Sinaptonemal A/B ↔ a/b',
    cam: { pos: [0, 0.25, 4.35], target: [0, 0, 0] }
  });

  const patGrp = new THREE.Group();
  const matGrp = new THREE.Group();
  const kiasmaGrp = new THREE.Group();
  const rekGrp = new THREE.Group();

  const blueChrMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: makeGbandTex('#0ea5e9', 'rgba(15,23,42,0.34)'), roughness: 0.34, clearcoat: 0.22 });
  const redChrMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: makeGbandTex('#f43f5e', 'rgba(15,23,42,0.34)'), roughness: 0.34, clearcoat: 0.22 });
  const locusA = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.6 });
  const locusB = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.6 });

  function buildTetradArm(xBase, colMat, bandMatTop, isInner, sideSign) {
    const grp = new THREE.Group();
    const xOut = isInner ? xBase - sideSign * 0.14 : xBase + sideSign * 0.18;
    const topArm = new THREE.Mesh(makeTube([[xBase, 0, 0], [xOut, 1.08, 0]], 0.11, 14, 10), colMat);
    const botArm = new THREE.Mesh(makeTube([[xBase, 0, 0], [xOut, -0.62, 0]], 0.11, 12, 10), colMat);
    const bandA = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.022, 8, 18), bandMatTop);
    bandA.rotation.x = Math.PI / 2; bandA.position.set(xOut * 0.72 + xBase * 0.28, 0.62, 0);
    grp.add(topArm, botArm, bandA);
    return grp;
  }

  patGrp.add(buildTetradArm(-0.55, blueChrMat, locusA, false, -1));
  patGrp.add(buildTetradArm(-0.55, blueChrMat, locusA, true, -1));
  patGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), locusA).translateX(-0.55));
  const spA = makeBadgeSprite('A', '#0c4a6e', '#38bdf8', '#fde047', 88, 72);
  spA.position.set(-0.98, 0.64, 0.20);
  patGrp.add(spA);

  matGrp.add(buildTetradArm(0.55, redChrMat, locusB, false, 1));
  matGrp.add(buildTetradArm(0.55, redChrMat, locusB, true, 1));
  matGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), locusB).translateX(0.55));
  const spa = makeBadgeSprite('a', '#7f1d1d', '#f43f5e', '#f8fafc', 88, 72);
  spa.position.set(0.98, 0.64, 0.20);
  matGrp.add(spa);

  // Kiasma silang sentral & tangga kompleks sinaptonemal
  const kiasmaGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 16, 14),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.85, transparent: true, opacity: 0.85 })
  );
  kiasmaGlow.position.set(0, -0.62, 0.04);
  kiasmaGrp.add(kiasmaGlow);
  const synapMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xeab308, emissiveIntensity: 0.45, transparent: true, opacity: 0.72 });
  for (let r = -2; r <= 4; r++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 6), synapMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, r * 0.18, 0);
    kiasmaGrp.add(rung);
  }

  const rekTipLeft = new THREE.Mesh(makeTube([[-0.38, -0.62, 0], [-0.28, -1.16, 0.02]], 0.11, 10, 10), redChrMat);
  const rekTipRight = new THREE.Mesh(makeTube([[0.38, -0.62, 0], [0.28, -1.16, -0.02]], 0.11, 10, 10), blueChrMat);
  const bTipL = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.022, 8, 18), locusB);
  bTipL.rotation.x = Math.PI / 2; bTipL.position.set(-0.32, -0.92, 0.01);
  const bTipR = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.022, 8, 18), locusA);
  bTipR.rotation.x = Math.PI / 2; bTipR.position.set(0.32, -0.92, -0.01);
  const spb = makeBadgeSprite('b', '#7f1d1d', '#f43f5e', '#4ade80', 88, 72);
  spb.position.set(-0.56, -0.80, 0.18);
  const spB = makeBadgeSprite('B', '#0c4a6e', '#38bdf8', '#fde047', 88, 72);
  spB.position.set(0.56, -0.80, 0.18);
  rekGrp.add(rekTipLeft, rekTipRight, bTipL, bTipR, spb, spB);

  vCross.registerPart({
    id: 'paternal', mesh: patGrp, nameId: 'Kromosom Homolog Paternal (Alel A–B)', nameLatin: 'Chromosoma paternale',
    layer: '2 Kromatid Saudara Biru', color: '#0ea5e9', explodeVec: [-0.6, 0, 0], detachVec: [-1.7, 0.5, 0.2], pinAnchor: [-0.72, 0.72, 0.15],
    structure: 'Kromosom homolog asal ayah membawa kombinasi alel awal dominan A dan B pada lengan kromatidnya.',
    func: 'Berpasangan paralel dengan homolog maternal membentuk struktur bivalen/tetrad pada Zigoten.',
    clinical: '-'
  });
  vCross.registerPart({
    id: 'maternal', mesh: matGrp, nameId: 'Kromosom Homolog Maternal (Alel a–b)', nameLatin: 'Chromosoma maternale',
    layer: '2 Kromatid Saudara Merah', color: '#f43f5e', explodeVec: [0.6, 0, 0], detachVec: [1.7, 0.5, 0.2], pinAnchor: [0.72, 0.72, 0.15],
    structure: 'Kromosom homolog asal ibu membawa kombinasi alel resesif a dan b pada lokus bersesuaian.',
    func: 'Menyediakan pasangan non-saudara untuk pertukaran materi genetik secara resiprokal.',
    clinical: '-'
  });
  vCross.registerPart({
    id: 'kiasma', mesh: kiasmaGrp, nameId: 'Titik Kiasma & Kompleks Sinaptonemal', nameLatin: 'Chiasma',
    layer: 'Pakiten–Diploten', color: '#facc15', explodeVec: [0, 0, 0.65], detachVec: [0, 1.45, 0.4], pinAnchor: [0, -0.58, 0.24],
    structure: 'Tangga protein sinaptonemal & titik persilangan fisik tempat dua kromatid non-saudara memutus serta menyambung DNA.',
    func: 'Menjadi jangkar pertukaran segmen sekaligus menjaga keselarasan bivalen hingga Metafase I.',
    clinical: 'Ketiadaan kiasma meningkatkan risiko nondisjunction saat Anafase I.'
  });
  vCross.registerPart({
    id: 'rekombinan', mesh: rekGrp, nameId: 'Segmen Kromatid Rekombinan (Ab & aB)', nameLatin: 'Chromatida recombinans',
    layer: 'Hasil Pindah Silang', color: '#22c55e', explodeVec: [0, -0.65, 0.3], detachVec: [0, -1.45, 0.3], pinAnchor: [-0.32, -1.24, 0.16],
    structure: 'Segmen distal hasil tukar tempat antara kromatid non-saudara sehingga tercipta alel kombinasi baru (Ab dan aB).',
    func: 'Meningkatkan variasi genetik gamet (kombinasi baru yang tidak ada pada kedua induk).',
    clinical: '-'
  });
  vCross.finalize();

  let coProg = 55;
  const slCo = document.getElementById('co-prog'), oCo = document.getElementById('o-coprog');
  function updateCrossUI() {
    const u = coProg / 100;
    const gap = Math.abs(u - 0.5) * 0.42;
    patGrp.position.x = -gap;
    matGrp.position.x = gap;
    kiasmaGlow.visible = u >= 0.25 && u <= 0.85;
    kiasmaGlow.scale.setScalar(u >= 0.25 ? 0.6 + Math.sin(u * Math.PI) * 0.6 : 0.01);
    const swapped = u >= 0.5;
    rekTipLeft.material = swapped ? redChrMat : blueChrMat;
    rekTipRight.material = swapped ? blueChrMat : redChrMat;
    spb.visible = swapped; spB.visible = swapped;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rco-tahap', u < 0.25 ? 'Zigoten (Sinapsis Awal)' : (u < 0.65 ? 'Pakiten–Diploten (Kiasma Aktif)' : 'Diakinesis (Segmen Terpisah)'));
    set('rco-gamet', swapped ? 'AB, Ab, aB, ab (Parental + Rekombinan)' : 'AB, AB, ab, ab (Belum Bertukar)');
  }
  if (slCo) slCo.addEventListener('input', () => { coProg = Number(slCo.value); if (oCo) oCo.textContent = coProg + '%'; updateCrossUI(); });
  updateCrossUI();

  /* =======================================================================
     4. GAMETOGENESIS 3D (SEL TRANSLUSEN BERNUKLEUS, SPERMATOZOA BEROMBAK & OVUM CORONA)
     ======================================================================= */
  const vGam = createViewer({
    stage: 'stage-gamet',
    dissectable: false,
    badge: '🥚 Pohon Meiosis Gametogenesis 3D · Sel Bernukleus, Spermatozoa vs Ovum Corona Radiata',
    cam: { pos: [0, 0.15, 5.95], target: [0, -0.05, 0] }
  });

  const spermaGrp = new THREE.Group();
  const oogenGrp = new THREE.Group();
  oogenGrp.visible = false;
  vGam.modelRoot.add(spermaGrp, oogenGrp);

  function addLine(grp, p1, p2) {
    grp.add(new THREE.Mesh(makeTube([p1, p2], 0.018, 6, 6), new THREE.MeshStandardMaterial({ color: 0x64748b })));
  }

  function makeCutawayGametCell(r, shellHex, nucHex, isDiploid) {
    const g = new THREE.Group();
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(r, 22, 16),
      new THREE.MeshPhysicalMaterial({ color: shellHex, roughness: 0.15, transparent: true, opacity: 0.28, depthWrite: false })
    );
    const nuc = new THREE.Mesh(
      new THREE.SphereGeometry(r * 0.56, 16, 12),
      makeOrganicMaterial('nucleus', { color: nucHex })
    );
    g.add(shell, nuc);
    const nChrom = isDiploid ? 2 : 1;
    for (let c = 0; c < nChrom; c++) {
      const ch = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.08, r * 0.24, 4, 6), makeOrganicMaterial('pollen'));
      ch.position.set((c - (nChrom - 1) * 0.5) * r * 0.28, 0, r * 0.58);
      ch.rotation.z = c === 0 ? 0.4 : -0.4;
      g.add(ch);
    }
    return g;
  }

  // --- Spermatogenesis ---
  const spInduk = makeCutawayGametCell(0.27, 0x38bdf8, 0x1d4ed8, true);
  spInduk.position.set(0, 1.38, 0);
  const spIndLbl = makeBadgeSprite('Spermatogonium (2n)', '#0c4a6e', '#38bdf8', '#f8fafc', 380, 68);
  spIndLbl.position.set(1.08, 1.38, 0);
  const spPrim = makeCutawayGametCell(0.30, 0x0ea5e9, 0x0369a1, true);
  spPrim.position.set(0, 0.72, 0);
  const spPrimLbl = makeBadgeSprite('Spermatosit Primer (2n)', '#0c4a6e', '#38bdf8', '#f8fafc', 420, 68);
  spPrimLbl.position.set(1.12, 0.72, 0);
  addLine(spermaGrp, [0, 1.38, 0], [0, 0.72, 0]);
  spermaGrp.add(spInduk, spIndLbl, spPrim, spPrimLbl);

  const spermTails = [];
  [-0.95, 0.95].forEach((sx) => {
    const sec = makeCutawayGametCell(0.23, 0x2dd4bf, 0x0f766e, false);
    sec.position.set(sx, 0.05, 0);
    addLine(spermaGrp, [0, 0.72, 0], [sx, 0.05, 0]);
    spermaGrp.add(sec);
    [-0.42, 0.42].forEach((dx, j) => {
      const fx = sx + dx;
      const tid = makeCutawayGametCell(0.16, 0x22c55e, 0x15803d, false);
      tid.position.set(fx, -0.58, 0);
      addLine(spermaGrp, [sx, 0.05, 0], [fx, -0.58, 0]);
      spermaGrp.add(tid);

      const sperm = new THREE.Group();
      const acro = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), makeOrganicMaterial('pollen', { color: 0xfacc15 }));
      acro.position.y = 0.045;
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), makeOrganicMaterial('antibody', { color: 0x38bdf8 }));
      hd.scale.set(0.84, 1.24, 0.72);
      const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.036, 0.14, 10), makeOrganicMaterial('artery', { color: 0xf97316 }));
      mid.position.y = -0.16;
      const tail = new THREE.Mesh(makeTube([[0, -0.22, 0], [0.08, -0.42, 0], [-0.08, -0.62, 0], [0.06, -0.82, 0]], 0.017, 18, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
      spermTails.push({ tail, ph: j + sx });
      sperm.add(acro, hd, mid, tail);
      sperm.position.set(fx, -1.08, 0);
      addLine(spermaGrp, [fx, -0.58, 0], [fx, -1.02, 0]);
      spermaGrp.add(sperm);
    });
  });

  // --- Oogenesis ---
  const ooInduk = makeCutawayGametCell(0.27, 0xf472b6, 0xbe185d, true);
  ooInduk.position.set(0, 1.38, 0);
  const ooIndLbl = makeBadgeSprite('Oogonium (2n)', '#500724', '#f472b6', '#f8fafc', 320, 68);
  ooIndLbl.position.set(1.02, 1.38, 0);
  const ooPrim = makeCutawayGametCell(0.31, 0xf43f5e, 0x9f1239, true);
  ooPrim.position.set(0, 0.72, 0);
  const ooPrimLbl = makeBadgeSprite('Oosit Primer (2n)', '#500724', '#f43f5e', '#f8fafc', 340, 68);
  ooPrimLbl.position.set(1.05, 0.72, 0);
  addLine(oogenGrp, [0, 1.38, 0], [0, 0.72, 0]);

  const ooSec = makeCutawayGametCell(0.34, 0xfb7185, 0xbe123c, false);
  ooSec.position.set(-0.55, 0.02, 0);
  const pb1 = makeCutawayGametCell(0.12, 0x94a3b8, 0x475569, false);
  pb1.position.set(0.85, 0.02, 0);
  addLine(oogenGrp, [0, 0.72, 0], [-0.55, 0.02, 0]);
  addLine(oogenGrp, [0, 0.72, 0], [0.85, 0.02, 0]);

  // 1 Ovum Besar Fungsional + Zona Pelusida + Cincin Sel Corona Radiata
  const ovumGrp = new THREE.Group();
  const ovCore = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 18), makeOrganicMaterial('pollen', { color: 0xfbbf24 }));
  const ovNuc = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), makeOrganicMaterial('nucleus', { color: 0x3b82f6 }));
  ovNuc.position.set(0.08, 0.06, 0.22);
  const zp = new THREE.Mesh(new THREE.SphereGeometry(0.49, 24, 18), new THREE.MeshPhysicalMaterial({ color: 0xfef08a, transparent: true, opacity: 0.30, roughness: 0.15, depthWrite: false }));
  for (let r = 0; r < 14; r++) {
    const a = (r / 14) * Math.PI * 2;
    const fol = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), makeOrganicMaterial('petal', { color: 0xf9a8d4 }));
    fol.position.set(Math.cos(a) * 0.52, Math.sin(a) * 0.52, ((r % 3) - 1) * 0.06);
    ovumGrp.add(fol);
  }
  const ovLbl = makeBadgeSprite('1 Ovum (n) Fungsional', '#451a03', '#fbbf24', '#fef08a', 400, 68);
  ovLbl.position.set(0, -0.78, 0.15);
  ovumGrp.add(ovCore, ovNuc, zp, ovLbl);
  ovumGrp.position.set(-0.85, -1.02, 0);
  addLine(oogenGrp, [-0.55, 0.02, 0], [-0.85, -1.02, 0]);

  [[-0.12, -0.92, 0], [0.58, -0.92, 0], [1.12, -0.92, 0]].forEach(([px, py, pz], idx) => {
    const pb = makeCutawayGametCell(0.11, 0x94a3b8, 0x475569, false);
    pb.position.set(px, py, pz);
    addLine(oogenGrp, idx === 0 ? [-0.55, 0.02, 0] : [0.85, 0.02, 0], [px, py, pz]);
    oogenGrp.add(pb);
  });
  const polLbl = makeBadgeSprite('3 Badan Polar', '#1e293b', '#94a3b8', '#cbd5e1', 230, 68);
  polLbl.position.set(0.55, -1.32, 0);
  oogenGrp.add(ooInduk, ooIndLbl, ooPrim, ooPrimLbl, ooSec, pb1, ovumGrp, polLbl);

  let gamMode = 'sperma';
  function updateGamUI() {
    const isS = gamMode === 'sperma';
    spermaGrp.visible = isS;
    oogenGrp.visible = !isS;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rg-judul', isS ? 'Spermatogenesis (Tubulus Seminiferus Testis)' : 'Oogenesis (Folikel Ovarium)');
    set('rg-hasil', isS ? '4 Sel Spermatozoa Fungsional Haploid (n)' : '1 Sel Ovum Besar Fungsional (n) + 3 Badan Polar');
    set('rg-beda', isS
      ? 'Sitokinesis simetris rata; berlangsung terus-menerus sejak masa pubertas.'
      : 'Sitokinesis asimetris memusatkan sitoplasma ke ovum; meiosis I tertunda hingga ovulasi & meiosis II tuntas saat fertilisasi.');
  }
  updateGamUI();

  document.querySelectorAll('[data-gam]').forEach((b) => {
    b.addEventListener('click', () => {
      gamMode = b.getAttribute('data-gam');
      document.querySelectorAll('[data-gam]').forEach((x) => x.classList.toggle('primary', x === b));
      updateGamUI();
    });
  });

  vGam.onFrame((t) => {
    spermTails.forEach((s) => {
      s.tail.rotation.z = Math.sin(t * 7.5 + s.ph) * 0.14;
    });
  });
});
