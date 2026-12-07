/* =========================================================================
   LAB KIMIA XI — Adegan 3D Kesetimbangan Kimia & Le Chatelier (Real PBR Lab)
   1. Bejana Tertutup N2O4 <-> 2 NO2 + Kurva Kesetimbangan Dinamis
   2. Reaktor Piston Kaca 3D Le Chatelier (Tekanan, Suhu, Konsentrasi)
   3. Visualisasi Komposisi Molekul Kc & Kp
   4. Pabrik Sintesis Amonia Haber-Bosch 3D (5 Unit Lepas-Pasang)
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, makeChemMaterial, makeAtom, makeBond, makeBench, makeShowcasePedestal
}) {

  /* =======================================================================
     TAB 1: KESETIMBANGAN DINAMIS N2O4 <-> 2 NO2
     ======================================================================= */
  const vDn = createViewer({
    stage: 'stage-dinamis',
    dissectable: false,
    cam: { pos: [0.3, 2.2, 7.0], target: [0, 1.15, 0] },
    badge: '⚖️ Bejana Kaca Tertutup N₂O₄ ⇌ 2 NO₂ · Laju maju = laju balik'
  });

  if (vDn) {
    vDn.modelRoot.add(makeBench(8.4, 4.8));

    const vesGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 2.35, 32),
      makeChemMaterial('glass', { opacity: 0.20 })
    );
    vesGlass.position.y = 1.22;
    const vesCap = new THREE.Mesh(
      new THREE.CylinderGeometry(1.20, 1.20, 0.14, 32),
      makeChemMaterial('rubber')
    );
    vesCap.position.y = 2.42;
    const vesBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.20, 1.24, 0.10, 32),
      makeChemMaterial('metalIron')
    );
    vesBase.position.y = 0.05;
    const gasTint = new THREE.Mesh(
      new THREE.CylinderGeometry(1.09, 1.09, 2.22, 28),
      new THREE.MeshBasicMaterial({ color: 0xb45309, transparent: true, opacity: 0.18, depthWrite: false })
    );
    gasTint.position.y = 1.18;
    vDn.modelRoot.add(vesBase, gasTint, vesGlass, vesCap);

    // Partikel dimer (N2O4) vs monomer (NO2)
    const mols = [];
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 10),
        new THREE.MeshPhysicalMaterial({ color: 0x92400e, roughness: 0.25, clearcoat: 0.5 })
      );
      vDn.modelRoot.add(m);
      mols.push({
        m,
        pos: new THREE.Vector3(Math.cos(i * 1.4) * 0.65, 0.35 + (i % 6) * 0.28, Math.sin(i * 1.4) * 0.65),
        vel: new THREE.Vector3(Math.sin(i * 2.1), Math.cos(i * 1.7) * 0.6, Math.cos(i * 2.5)).normalize()
      });
    }

    let tempK = 298;
    let timeRun = 6.0; // mulai dalam kondisi sudah mendekati setimbang atau reset ke 0

    function eqFracNO2() {
      // Endoterm: makin panas makin banyak NO2 (0.25 di 260K -> 0.85 di 360K)
      return THREE.MathUtils.clamp(0.22 + ((tempK - 260) / 100) * 0.64, 0.18, 0.88);
    }

    function drawDynGraph() {
      const canvas = document.getElementById('g-dinamis');
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 560, h = canvas.clientHeight || 168;
      canvas.width = w * dpr; canvas.height = h * dpr;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.fillStyle = '#071222'; ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(46, 18); ctx.lineTo(46, h - 24); ctx.lineTo(w - 24, h - 24); ctx.stroke();
      ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillText('Konsentrasi', 6, 22);
      ctx.fillText('Waktu (t) → Kesetimbangan', w - 165, h - 8);

      const fNO2 = eqFracNO2();
      const maxX = w - 76;
      const curT = Math.min(6, timeRun);

      // Kurva N2O4 (biru) & NO2 (oranye-coklat)
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const s = (i / 50) * curT;
        const c1 = 1 - fNO2 * 0.55 * (1 - Math.exp(-s * 1.1));
        const px = 46 + (s / 6) * maxX;
        const py = (h - 24) - c1 * (h - 46);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const s = (i / 50) * curT;
        const c2 = fNO2 * (1 - Math.exp(-s * 1.1));
        const px = 46 + (s / 6) * maxX;
        const py = (h - 24) - c2 * (h - 46);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = '#38bdf8'; ctx.fillText('[N₂O₄]', w - 120, 26);
      ctx.fillStyle = '#f97316'; ctx.fillText('[NO₂]', w - 65, 26);
    }

    function updateDnUI() {
      document.getElementById('o-dnsuhu').textContent = `${tempK} K (${tempK - 273} °C)`;
      const f = eqFracNO2() * (1 - Math.exp(-timeRun * 1.1));
      gasTint.material.opacity = 0.04 + f * 0.44;
      const no2Count = Math.round(f * 18);
      mols.forEach((o, i) => {
        const isNO2 = i < no2Count;
        o.m.material.color.setHex(isNO2 ? 0xd97706 : 0xe2e8f0);
        o.m.scale.setScalar(isNO2 ? 0.85 : 1.25);
      });

      const rateEq = 0.14 + ((tempK - 260) / 100) * 0.28;
      const v1 = rateEq * (1 + Math.exp(-timeRun * 1.1) * 0.8);
      const v2 = rateEq * (1 - Math.exp(-timeRun * 1.1));
      document.getElementById('rdn-v1').textContent = v1.toFixed(2).replace('.', ',') + ' M/s';
      document.getElementById('rdn-v2').textContent = v2.toFixed(2).replace('.', ',') + ' M/s';
      document.getElementById('rdn-stat').textContent = timeRun > 3.2 ? 'Setimbang Dinamis (v₁ = v₂)' : 'Menuju Kesetimbangan...';
      document.getElementById('rdn-warna').textContent =
        f < 0.28 ? 'Hampir bening (dominan N₂O₄)'
        : f < 0.56 ? 'Coklat jingga sedang'
        : 'Coklat kemerahan pekat (dominan NO₂)';
      drawDynGraph();
    }

    document.getElementById('dn-suhu').addEventListener('input', (e) => { tempK = Number(e.target.value); updateDnUI(); });
    document.getElementById('dn-reset').addEventListener('click', () => { timeRun = 0.05; updateDnUI(); });

    let lastT = null;
    vDn.onFrame((t) => {
      const dt = lastT === null ? 0 : Math.min(0.05, t - lastT);
      lastT = t;
      if (timeRun < 6.0) {
        timeRun = Math.min(6.0, timeRun + dt * 1.15);
        updateDnUI();
      }
      const spd = 0.7 + ((tempK - 260) / 100) * 1.3;
      for (const o of mols) {
        o.pos.addScaledVector(o.vel, dt * spd);
        const r = Math.hypot(o.pos.x, o.pos.z);
        if (r > 0.88) { o.vel.x *= -1; o.vel.z *= -1; o.pos.x *= 0.85 / r; o.pos.z *= 0.85 / r; }
        if (o.pos.y > 2.15 || o.pos.y < 0.25) { o.vel.y *= -1; o.pos.y = THREE.MathUtils.clamp(o.pos.y, 0.25, 2.15); }
        o.m.position.copy(o.pos);
      }
    });
    updateDnUI();
    vDn.finalize();
  }

  /* =======================================================================
     TAB 2: REAKTOR PISTON LE CHATELIER 3D
     ======================================================================= */
  const vLc = createViewer({
    stage: 'stage-lechat',
    dissectable: false,
    cam: { pos: [0.3, 2.4, 7.2], target: [0, 1.3, 0] },
    badge: '🔧 Piston Le Chatelier 3D · Uji volume/tekanan, suhu & tambah spesi'
  });

  if (vLc) {
    vLc.modelRoot.add(makeBench(8.4, 4.8));

    const cylGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 2.75, 32, 1, true),
      makeChemMaterial('glass', { opacity: 0.22 })
    );
    cylGlass.position.y = 1.42;
    const cylBase = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.26, 0.12, 32), makeChemMaterial('metalIron'));
    cylBase.position.y = 0.06;

    const mediumGeo = new THREE.CylinderGeometry(1.09, 1.09, 1.0, 28);
    mediumGeo.translate(0, 0.5, 0);
    const mediumMesh = new THREE.Mesh(
      mediumGeo,
      new THREE.MeshPhysicalMaterial({ color: 0xd97706, transparent: true, opacity: 0.35, roughness: 0.12, depthWrite: false })
    );
    mediumMesh.position.y = 0.12;

    const pistonHead = new THREE.Group();
    const pDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.11, 1.11, 0.16, 30), makeChemMaterial('rubber'));
    const pRim = new THREE.Mesh(new THREE.TorusGeometry(1.10, 0.04, 12, 30), makeChemMaterial('metalSteel'));
    pRim.rotation.x = Math.PI / 2;
    const pRod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.45, 16), makeChemMaterial('metalSteel'));
    pRod.position.y = 0.78;
    const pKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.10, 20), makeChemMaterial('metalBrass'));
    pKnob.position.y = 1.50;
    pistonHead.add(pDisc, pRim, pRod, pKnob);
    pistonHead.position.y = 1.65;

    vLc.modelRoot.add(cylBase, mediumMesh, cylGlass, pistonHead);

    let sys = 'n2o4', vol = 1.0, temp = 298, concBias = 0, lastAction = 'normal';

    function updateLcUI() {
      document.getElementById('o-lcvol').textContent = `${vol.toFixed(1).replace('.', ',')} L (${(1 / vol).toFixed(2).replace('.', ',')} atm)`;
      document.getElementById('o-lctemp').textContent = `${temp} K (${temp - 273} °C)`;

      const h = 0.75 + ((vol - 0.5) / 1.5) * 1.75;
      pistonHead.position.y = h;
      mediumMesh.scale.y = Math.max(0.65, h - 0.16);

      // Hitung pergeseran total ke kanan (positif = produk)
      let shift = ((temp - 298) / 75) * 0.45 + concBias;
      if (sys === 'n2o4') shift += (vol - 1.0) * 0.40; // V besar -> kanan (1 -> 2 mol gas)

      const fracRight = THREE.MathUtils.clamp(0.45 + shift, 0.08, 0.95);
      if (sys === 'n2o4') {
        mediumMesh.material.color.setHex(0xd97706);
        mediumMesh.material.opacity = 0.08 + fracRight * 0.48;
      } else {
        const cPink = new THREE.Color(0xf472b6);
        const cBlue = new THREE.Color(0x2563eb);
        mediumMesh.material.color.copy(cPink).lerp(cBlue, fracRight);
        mediumMesh.material.opacity = 0.65;
      }

      let arahTxt = 'Setimbang Awal', alasanTxt = 'Tidak ada gangguan aktif';
      if (lastAction === 'addR') {
        arahTxt = 'Bergeser ke Kanan (Produk)';
        alasanTxt = 'Konsentrasi reaktan dinaikkan → sistem menghabiskan kelebihan reaktan';
      } else if (lastAction === 'addP') {
        arahTxt = 'Bergeser ke Kiri (Reaktan)';
        alasanTxt = 'Konsentrasi produk dinaikkan → sistem mengurangi kelebihan produk';
      } else if (Math.abs(vol - 1.0) > 0.15 && sys === 'n2o4') {
        arahTxt = vol < 1.0 ? 'Bergeser ke Kiri (N₂O₄)' : 'Bergeser ke Kanan (NO₂)';
        alasanTxt = vol < 1.0 ? 'Volume kecil (tekanan naik) → menuju koefisien gas terkecil (1 mol)' : 'Volume besar (tekanan turun) → menuju koefisien gas terbesar (2 mol)';
      } else if (Math.abs(temp - 298) >= 15) {
        arahTxt = temp > 298 ? 'Bergeser ke Kanan (Endoterm)' : 'Bergeser ke Kiri (Eksoterm)';
        alasanTxt = temp > 298 ? 'Suhu naik menggeser kesetimbangan ke arah reaksi endoterm (ΔH > 0)' : 'Suhu turun menggeser kesetimbangan ke arah reaksi eksoterm';
      }

      document.getElementById('rlc-arah').textContent = arahTxt;
      document.getElementById('rlc-alasan').textContent = alasanTxt;
      document.getElementById('rlc-k').textContent =
        Math.abs(temp - 298) >= 15
          ? (temp > 298 ? 'Nilai K MENINGKAT (karena suhu naik & ΔH > 0)' : 'Nilai K MENURUN (karena suhu turun & ΔH > 0)')
          : 'Nilai K TETAP (suhu tidak berubah)';
    }

    document.getElementById('lc-sys').addEventListener('change', (e) => { sys = e.target.value; lastAction = 'normal'; concBias = 0; updateLcUI(); });
    document.getElementById('lc-vol').addEventListener('input', (e) => { vol = Number(e.target.value); lastAction = 'vol'; updateLcUI(); });
    document.getElementById('lc-temp').addEventListener('input', (e) => { temp = Number(e.target.value); lastAction = 'temp'; updateLcUI(); });
    document.getElementById('lc-addR').addEventListener('click', () => { concBias = 0.35; lastAction = 'addR'; updateLcUI(); });
    document.getElementById('lc-addP').addEventListener('click', () => { concBias = -0.35; lastAction = 'addP'; updateLcUI(); });
    document.getElementById('lc-norm').addEventListener('click', () => {
      vol = 1.0; temp = 298; concBias = 0; lastAction = 'normal';
      document.getElementById('lc-vol').value = '1.0';
      document.getElementById('lc-temp').value = '298';
      updateLcUI();
    });

    updateLcUI();
    vLc.finalize();
  }

  /* =======================================================================
     TAB 3: KALKULATOR KC & KP + KOMPOSISI MOLEKUL 3D
     ======================================================================= */
  const vKc = createViewer({
    stage: 'stage-kckp',
    dissectable: false,
    cam: { pos: [0, 2.15, 8.6], target: [0, -0.05, 0] },
    badge: '🧮 Komposisi Setimbang 3D · Bola kiri (Reaktan) vs bola kanan (Produk)'
  });

  if (vKc) {
    vKc.modelRoot.add(makeShowcasePedestal(3.0));
    const kcGrp = new THREE.Group();
    vKc.modelRoot.add(kcGrp);

    const RX_KC = {
      nh3:  { a: 1, b: 3, c: 2, dn: -2, colR1: 0x2563eb, colR2: 0xf8fafc, colP: 0x8b5cf6 },
      hi:   { a: 1, b: 1, c: 2, dn: 0,  colR1: 0xf8fafc, colR2: 0xa855f7, colP: 0xf43f5e },
      so3:  { a: 2, b: 1, c: 2, dn: -1, colR1: 0xeab308, colR2: 0xef4444, colP: 0x22c55e },
      pcl5: { a: 1, b: 0, c: 2, dn: 1,  colR1: 0xf97316, colR2: 0xf97316, colP: 0x10b981 }
    };

    let rxKey = 'nh3', n0 = 2.0, alpha = 0.5, vol = 2.0, tempK = 500;

    function rebuildKcScene(nR, nP) {
      while (kcGrp.children.length) kcGrp.remove(kcGrp.children[0]);
      const meta = RX_KC[rxKey];
      const countL = Math.max(1, Math.min(12, Math.round(nR * 3)));
      const countR = Math.max(1, Math.min(12, Math.round(nP * 3)));
      for (let i = 0; i < countL; i++) {
        const s = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 16, 12),
          makeChemMaterial('ceramic', { color: i % 2 === 0 ? meta.colR1 : meta.colR2, roughness: 0.2 })
        );
        s.position.set(-1.6 + (i % 3) * 0.52, -1.25 + Math.floor(i / 3) * 0.48, ((i % 2) - 0.5) * 0.45);
        kcGrp.add(s);
      }
      for (let i = 0; i < countR; i++) {
        const s = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 16, 12),
          makeChemMaterial('ceramic', { color: meta.colP, roughness: 0.2 })
        );
        s.position.set(0.65 + (i % 3) * 0.52, -1.25 + Math.floor(i / 3) * 0.48, ((i % 2) - 0.5) * 0.45);
        kcGrp.add(s);
      }
    }

    function updateKcUI() {
      document.getElementById('o-kcmol').textContent = n0.toFixed(1).replace('.', ',') + ' mol';
      document.getElementById('o-kcalpha').textContent = Math.round(alpha * 100) + '%';
      document.getElementById('o-kcv').textContent = vol.toFixed(1).replace('.', ',') + ' L';
      document.getElementById('o-kct').textContent = tempK + ' K';

      const m = RX_KC[rxKey];
      const nReact = n0 * alpha;
      const eqA = Math.max(0.05, n0 - nReact);
      const eqB = m.b > 0 ? Math.max(0.05, n0 * (m.b / m.a) - nReact * (m.b / m.a)) : 0;
      const eqC = nReact * (m.c / m.a);

      const cA = eqA / vol, cB = eqB / vol, cC = eqC / vol;
      let kc = 1;
      if (rxKey === 'nh3') kc = (cC * cC) / (cA * Math.pow(cB, 3));
      else if (rxKey === 'hi') kc = (cC * cC) / (cA * cB);
      else if (rxKey === 'so3') kc = (cC * cC) / (cA * cA * cB);
      else kc = Math.pow(cC * 0.5, 2) / cA; // PCl5 -> PCl3 + Cl2

      const kp = kc * Math.pow(0.0821 * tempK, m.dn);
      const fmt = (v) => (v < 0.01 || v > 999) ? v.toExponential(2).replace('.', ',') : v.toFixed(2).replace('.', ',');

      document.getElementById('rkc-kc').textContent = fmt(kc);
      document.getElementById('rkc-kp').textContent = fmt(kp);
      document.getElementById('rkc-dn').textContent = `Δn = ${m.dn > 0 ? '+' : ''}${m.dn}`;
      rebuildKcScene(eqA, eqC);
    }

    document.getElementById('kc-rx').addEventListener('change', (e) => { rxKey = e.target.value; updateKcUI(); });
    document.getElementById('kc-mol').addEventListener('input', (e) => { n0 = Number(e.target.value); updateKcUI(); });
    document.getElementById('kc-alpha').addEventListener('input', (e) => { alpha = Number(e.target.value); updateKcUI(); });
    document.getElementById('kc-v').addEventListener('input', (e) => { vol = Number(e.target.value); updateKcUI(); });
    document.getElementById('kc-t').addEventListener('input', (e) => { tempK = Number(e.target.value); updateKcUI(); });

    updateKcUI();
    vKc.onFrame((t) => { kcGrp.rotation.y = Math.sin(t * 0.45) * 0.22; });
    vKc.finalize();
  }

  /* =======================================================================
     TAB 4: PABRIK PROSES HABER-BOSCH 3D (5 UNIT LEPAS-PASANG)
     ======================================================================= */
  const vHb = createViewer({
    stage: 'stage-haber',
    partList: 'parts-haber',
    inspector: 'insp-haber',
    challenge: 'chal-haber',
    toolbar: 'tb-haber',
    dissectable: true,
    cam: { pos: [0.4, 2.9, 10.2], target: [0, 1.35, 0] },
    badge: '🏭 Pabrik Haber–Bosch 3D · Klik tiap unit untuk inspeksi atau Mode Rakit'
  });

  if (vHb) {
    vHb.modelRoot.add(makeBench(9.4, 5.2));

    // Pipa penghubung dasar
    const pipeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.2, 12), makeChemMaterial('metalSteel'));
    pipeBase.rotation.z = Math.PI / 2;
    pipeBase.position.set(0, 0.45, -0.35);
    vHb.modelRoot.add(pipeBase);

    // 1. Kompresor Gas
    const gKomp = new THREE.Group();
    gKomp.position.set(-2.9, 0.02, 0);
    const kBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.85), makeChemMaterial('metalIron'));
    kBody.position.y = 0.53;
    const kTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 0.55, 18), makeChemMaterial('metalBrass'));
    kTop.position.y = 1.32;
    gKomp.add(kBody, kTop);

    // 2. Penukar Panas
    const gHeat = new THREE.Group();
    gHeat.position.set(-1.45, 0.02, 0.25);
    const hBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.65, 22), makeChemMaterial('metalCopper'));
    hBody.position.y = 0.83;
    gHeat.add(hBody);

    // 3. Reaktor Katalis Fe
    const gReak = new THREE.Group();
    gReak.position.set(0, 0.02, -0.15);
    const rBody = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 2.35, 26), makeChemMaterial('metalSteel'));
    rBody.position.y = 1.18;
    const rDome = new THREE.Mesh(new THREE.SphereGeometry(0.65, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), makeChemMaterial('metalIron'));
    rDome.position.y = 2.35;
    gReak.add(rBody, rDome);

    // 4. Kondensor Pendingin NH3
    const gKond = new THREE.Group();
    gKond.position.set(1.5, 0.02, 0.25);
    const cShell = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.75, 22), makeChemMaterial('glass', { opacity: 0.35 }));
    cShell.position.y = 0.88;
    const cCoil = new THREE.Mesh(new THREE.TorusKnotGeometry(0.22, 0.045, 48, 8, 2, 3), makeChemMaterial('metalSilver'));
    cCoil.position.y = 0.90;
    const cLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.42, 20), makeChemMaterial('liquid', { color: 0x38bdf8, opacity: 0.8 }));
    cLiq.position.y = 0.22;
    gKond.add(cLiq, cCoil, cShell);

    // 5. Pompa Daur Ulang N2 & H2
    const gDaur = new THREE.Group();
    gDaur.position.set(2.9, 0.02, -0.1);
    const dTank = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 1.05, 20), makeChemMaterial('ceramic', { color: 0x22c55e }));
    dTank.position.y = 0.53;
    gDaur.add(dTank);

    vHb.registerPart({
      id: 'kompresor', mesh: gKomp, nameId: 'Kompresor Gas (200 atm)', formula: 'N₂ + 3 H₂ Masuk', layer: 'Tahap 1 · Tekanan', color: '#eab308',
      pinAnchor: [-3.15, 1.85, 0.2], explodeVec: [-0.8, 0.3, 0.4], detachVec: [-1.2, 1.0, 0.6],
      structure: 'Kompresor bertekanan tinggi memampatkan campuran gas N₂ dan H₂ (rasio 1:3) hingga ~200 atm.',
      func: 'Menaikkan tekanan gas sehingga kesetimbangan bergeser ke kanan (jumlah mol gas lebih sedikit).',
      clinical: 'Tekanan jauh di atas 300 atm terlalu mahal biaya konstruksi bejana bajanya.'
    });
    vHb.registerPart({
      id: 'heat-exchanger', mesh: gHeat, nameId: 'Penukar Panas', formula: 'Pemanas Awal ~450 °C', layer: 'Tahap 2 · Suhu', color: '#f97316',
      pinAnchor: [-1.45, 1.75, 0.25], explodeVec: [-0.3, 0.4, 0.6], detachVec: [-0.5, 1.1, 0.8],
      structure: 'Tabung penukar kalor tembaga memanfaatkan panas gas keluar reaktor untuk memanaskan umpan gas segar.',
      func: 'Menghemat energi bahan bakar saat membawa suhu umpan menuju suhu optimal 450 °C.',
      clinical: 'Efisiensi termal pabrik sangat bergantung pada pemulihan panas reaksi eksoterm.'
    });
    vHb.registerPart({
      id: 'reaktor-fe', mesh: gReak, nameId: 'Reaktor Katalis Besi (Fe)', formula: 'N₂ + 3H₂ ⇌ 2NH₃ · ΔH=−92 kJ', layer: 'Tahap 3 · Reaksi Inti', color: '#64748b',
      pinAnchor: [0, 2.85, -0.15], explodeVec: [0, 0.9, -0.3], detachVec: [0, 1.4, -0.4],
      structure: 'Bejana baja tebal berisi lapisan katalis serbuk besi berpori dengan promotor K₂O dan Al₂O₃.',
      func: 'Mempercepat pemutusan ikatan rangkap tiga N≡N sehingga kesetimbangan tercapai cepat pada suhu kompromi.',
      clinical: 'Katalis Fe tidak mengubah nilai K ataupun rendemen kesetimbangan, hanya mempercepat laju.'
    });
    vHb.registerPart({
      id: 'kondensor', mesh: gKond, nameId: 'Kondensor Pendingin NH₃', formula: 'Pencairan NH₃(l) (−33 °C)', layer: 'Tahap 4 · Pemisahan', color: '#38bdf8',
      pinAnchor: [1.5, 1.85, 0.25], explodeVec: [0.4, 0.4, 0.6], detachVec: [0.7, 1.1, 0.8],
      structure: 'Pendingin spiral yang mengembunkan uap NH₃ menjadi amonia cair sementara N₂ dan H₂ tetap gas.',
      func: 'Mengeluarkan produk NH₃ cair secara terus-menerus agar kesetimbangan terdorong terus ke kanan.',
      clinical: 'Titik didih NH₃ (−33 °C) jauh lebih tinggi dibanding N₂ (−196 °C) dan H₂ (−253 °C).'
    });
    vHb.registerPart({
      id: 'daur-ulang', mesh: gDaur, nameId: 'Pompa Daur Ulang Gas', formula: 'Recycle N₂ & H₂ Sisa', layer: 'Tahap 5 · Sirkulasi', color: '#22c55e',
      pinAnchor: [3.15, 1.45, 0.2], explodeVec: [0.8, 0.3, -0.3], detachVec: [1.2, 1.0, -0.5],
      structure: 'Sirkulator tertutup yang mengembalikan gas nitrogen dan hidrogen yang belum bereaksi kembali ke reaktor.',
      func: 'Meningkatkan konversi total bahan baku dari ~28% sekali lewat menjadi >97% secara keseluruhan.',
      clinical: 'Daur ulang mencegah pemborosan gas hidrogen dan meningkatkan ekonomi proses.'
    });

    let pAtm = 200, tCel = 450;
    function updateHaberUI() {
      document.getElementById('o-hbp').textContent = pAtm + ' atm';
      document.getElementById('o-hbt').textContent = tCel + ' °C';
      // Perkiraan rendemen empiris Haber-Bosch
      const yld = THREE.MathUtils.clamp(68 - (tCel - 300) * 0.175 + (pAtm - 150) * 0.085, 4, 82);
      document.getElementById('rhb-yield').textContent =
        `${yld.toFixed(1).replace('.', ',')}% ` +
        (tCel >= 400 && tCel <= 475 && pAtm >= 175 ? '(Optimal Ekonomis)' : tCel < 375 ? '(Rendemen Tinggi, Laju Lambat)' : '(Laju Cepat, Rendemen Rendah)');
      document.getElementById('rhb-rate').textContent =
        tCel < 375 ? 'Terlalu Lambat secara Kinetika'
        : tCel <= 500 ? 'Cepat & Stabil (Katalis Fe Aktif)'
        : 'Sangat Cepat (Risiko Sintering Katalis)';
    }

    document.getElementById('hb-p').addEventListener('input', (e) => { pAtm = Number(e.target.value); updateHaberUI(); });
    document.getElementById('hb-t').addEventListener('input', (e) => { tCel = Number(e.target.value); updateHaberUI(); });
    updateHaberUI();
    vHb.finalize();
  }
});
