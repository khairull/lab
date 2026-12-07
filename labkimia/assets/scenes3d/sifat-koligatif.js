/* =========================================================================
   LAB KIMIA XII — Adegan 3D Sifat Koligatif Larutan (Real PBR Lab)
   1. Tekanan Uap Jenuh 3D (2 Kubah Tertutup: Pelarut Murni vs Larutan)
   2. Kenaikan Titik Didih (ΔTb) & Penurunan Titik Beku (ΔTf) 3D
   3. Osmosis Membran Semipermeabel Tabung U 3D & Osmosis Balik
   4. Diagram Fase P-T 3D + Grafik Kurva P-T & Faktor van't Hoff (i)
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, makeChemMaterial, makeGlassware, makeLiquidMesh,
  makeBench, makeShowcasePedestal, makeBunsenBurner
}) {

  function makePlaque3D(txt, w = 1.6, h = 0.30) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 80;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0b1f38'; ctx.fillRect(0, 0, 320, 80);
    ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 316, 76);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 24px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(txt, 160, 48);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group();
    const back = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.06, h + 0.04, 0.045),
      makeChemMaterial('metalIron', { color: 0x0f172a, roughness: 0.45 })
    );
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    face.position.z = 0.025;
    g.add(back, face);
    return g;
  }

  function makeThermometer(scale = 0.85) {
    const grp = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 14), makeChemMaterial('glass', { opacity: 0.36 }));
    stem.position.y = 1.05;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.10, 18, 14), new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.15 }));
    bulb.position.y = 0.06;
    const colGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.0, 10);
    colGeo.translate(0, 0.5, 0);
    const merc = new THREE.Mesh(colGeo, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.35 }));
    merc.position.y = 0.08;
    grp.add(stem, bulb, merc);
    grp.scale.setScalar(scale);
    return {
      group: grp,
      setTemp(valNorm) { merc.scale.y = THREE.MathUtils.clamp(valNorm, 0.15, 1.85); }
    };
  }

  /* =======================================================================
     TAB 1: PENURUNAN TEKANAN UAP JENUH 3D (2 KUBAH)
     ======================================================================= */
  const vUap = createViewer({
    stage: 'stage-uap',
    dissectable: false,
    cam: { pos: [0, 2.5, 8.2], target: [0, 1.1, 0] },
    badge: '💨 Hukum Raoult 3D · Pelarut Murni (Kiri) vs Larutan Non-Volatil (Kanan)'
  });

  if (vUap) {
    vUap.modelRoot.add(makeBench(9.0, 5.0));

    function makeDomeRig(xPos, labelTxt, hasSolute) {
      const grp = new THREE.Group();
      grp.position.set(xPos, 0.02, 0);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.22, 0.10, 32), makeChemMaterial('metalIron'));
      base.position.y = 0.05;
      const liq = new THREE.Mesh(
        new THREE.CylinderGeometry(1.06, 1.06, 0.72, 28),
        makeChemMaterial('liquid', { color: hasSolute ? 0x818cf8 : 0x38bdf8, opacity: 0.70 })
      );
      liq.position.y = 0.44;

      const domeCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(1.12, 1.12, 1.65, 32, 1, true),
        makeChemMaterial('glass', { opacity: 0.20 })
      );
      domeCyl.position.y = 0.92;
      const domeCap = new THREE.Mesh(
        new THREE.SphereGeometry(1.12, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        makeChemMaterial('glass', { opacity: 0.22 })
      );
      domeCap.position.y = 1.74;

      // Partikel terlarut ungu menghalangi permukaan (khusus kanan)
      const solutes = [];
      if (hasSolute) {
        const sMat = new THREE.MeshPhysicalMaterial({ color: 0xa855f7, roughness: 0.22, clearcoat: 0.7 });
        for (let i = 0; i < 12; i++) {
          const s = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), sMat);
          const a = i * 1.35, r = (i % 3) * 0.34 + 0.15;
          s.position.set(Math.cos(a) * r, 0.74 - (i % 2) * 0.24, Math.sin(a) * r);
          grp.add(s);
          solutes.push(s);
        }
      }

      // Molekul uap air di atas cairan
      const vapors = [];
      const vMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 });
      for (let i = 0; i < 16; i++) {
        const v = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), vMat);
        grp.add(v);
        vapors.push({ m: v, r: 0.18 + (i % 4) * 0.2, y0: 1.05 + (i % 5) * 0.24, ph: i * 0.75 });
      }

      const plaque = makePlaque3D(labelTxt, 1.65, 0.30);
      plaque.position.set(0, 0.16, 1.32);
      plaque.rotation.x = -0.25;

      grp.add(base, liq, domeCyl, domeCap, plaque);
      vUap.modelRoot.add(grp);
      return { solutes, vapors };
    }

    const leftDome = makeDomeRig(-1.9, 'Pelarut Murni (P°)', false);
    const rightDome = makeDomeRig(1.9, 'Larutan (P < P°)', true);

    const P0_TAB = { 25: 23.8, 30: 31.8, 35: 42.2, 40: 55.3, 45: 71.9, 50: 92.5, 55: 118.0, 60: 149.4, 65: 187.5, 70: 233.7, 75: 289.1, 80: 355.1 };
    let xt = 0.20, tempC = 25;

    function updateUapUI() {
      const p0 = P0_TAB[tempC] || 23.8;
      const xp = 1 - xt;
      const p = p0 * xp;
      const dp = p0 * xt;

      document.getElementById('o-skxt').textContent = xt.toFixed(2).replace('.', ',');
      document.getElementById('o-skt').textContent = `${tempC} °C (${p0.toFixed(1).replace('.', ',')} mmHg)`;
      document.getElementById('rsk-p0').textContent = p0.toFixed(1).replace('.', ',') + ' mmHg';
      document.getElementById('rsk-p').textContent = p.toFixed(1).replace('.', ',') + ' mmHg';
      document.getElementById('rsk-dp').textContent = `${dp.toFixed(1).replace('.', ',')} mmHg (Xp = ${xp.toFixed(2).replace('.', ',')})`;

      const nSol = Math.round((xt / 0.4) * 12);
      rightDome.solutes.forEach((s, i) => { s.visible = i < nSol; });

      const nVapL = Math.max(4, Math.round(5 + ((tempC - 25) / 55) * 11));
      const nVapR = Math.max(2, Math.round(nVapL * xp));
      leftDome.vapors.forEach((v, i) => { v.m.visible = i < nVapL; });
      rightDome.vapors.forEach((v, i) => { v.m.visible = i < nVapR; });
    }

    document.getElementById('sk-xt').addEventListener('input', (e) => { xt = Number(e.target.value); updateUapUI(); });
    document.getElementById('sk-t').addEventListener('input', (e) => { tempC = Number(e.target.value); updateUapUI(); });
    updateUapUI();

    vUap.onFrame((t) => {
      const spd = 0.9 + ((tempC - 25) / 55) * 1.4;
      [leftDome, rightDome].forEach((d) => {
        d.vapors.forEach((v, idx) => {
          if (!v.m.visible) return;
          const a = t * spd + v.ph;
          v.m.position.set(Math.cos(a) * v.r, v.y0 + Math.sin(t * spd * 1.8 + idx) * 0.24, Math.sin(a) * v.r);
        });
      });
    });
    vUap.finalize();
  }

  /* =======================================================================
     TAB 2: KENAIKAN TITIK DIDIH & PENURUNAN TITIK BEKU 3D
     ======================================================================= */
  const vDb = createViewer({
    stage: 'stage-db',
    dissectable: false,
    cam: { pos: [0, 2.55, 8.4], target: [0, 1.15, 0] },
    badge: '🌡️ Titik Didih & Beku 3D · Air Murni (Kiri) vs Larutan Elektrolit (Kanan)'
  });

  if (vDb) {
    vDb.modelRoot.add(makeBench(9.0, 5.0));

    function makeDbBeaker(xPos, labelTxt, liqCol) {
      const grp = new THREE.Group();
      grp.position.set(xPos, 0.02, 0);
      const bunsen = makeBunsenBurner(0.75);
      const beaker = makeGlassware('beaker', { scale: 0.95 });
      beaker.position.y = 0.88;
      const liq = makeLiquidMesh('beaker', 0.62, liqCol, { scale: 0.95, material: { opacity: 0.72 } });
      liq.position.y += 0.88;
      const therm = makeThermometer(0.85);
      therm.group.position.set(0.24, 1.05, 0.06);
      therm.group.rotation.z = -0.14;

      const iceBlock = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.35, 1.15),
        makeChemMaterial('glass', { color: 0xa5f3fc, opacity: 0.65 })
      );
      iceBlock.position.y = 0.70;
      iceBlock.visible = false;

      const plaque = makePlaque3D(labelTxt, 1.55, 0.30);
      plaque.position.set(0, 0.16, 1.12);
      plaque.rotation.x = -0.25;

      grp.add(bunsen, iceBlock, liq, beaker, therm.group, plaque);
      vDb.modelRoot.add(grp);
      return { bunsen, iceBlock, therm, liq, flOut: bunsen.getObjectByName('flameOuter') };
    }

    const dbL = makeDbBeaker(-1.85, 'Air Murni', 0x38bdf8);
    const dbR = makeDbBeaker(1.85, 'Larutan Uji', 0x8b5cf6);

    let dbMode = 'didih', iFac = 2, molal = 1.5;
    function updateDbUI() {
      document.getElementById('o-dbm').textContent = molal.toFixed(2).replace('.', ',') + ' m';
      const isBoil = dbMode === 'didih';
      [dbL, dbR].forEach((r) => {
        r.bunsen.visible = isBoil;
        r.iceBlock.visible = !isBoil;
      });

      const dt = isBoil ? molal * 0.52 * iFac : molal * 1.86 * iFac;
      const tempRes = isBoil ? 100 + dt : 0 - dt;
      dbL.therm.setTemp(isBoil ? 1.25 : 0.45);
      dbR.therm.setTemp(isBoil ? (1.25 + dt * 0.12) : Math.max(0.15, 0.45 - dt * 0.03));

      const iTxt = iFac === 1 ? 'i = 1 (Non-elektrolit)' : iFac === 2 ? 'i = 2 (Na⁺ + Cl⁻)' : 'i = 3 (Ca²⁺ + 2 Cl⁻)';
      document.getElementById('rdb-i').textContent = iTxt;
      document.getElementById('rdb-dt').textContent = `${isBoil ? '+' : '−'}${dt.toFixed(2).replace('.', ',')} °C`;
      document.getElementById('rdb-t').textContent = isBoil
        ? `Tb = ${tempRes.toFixed(2).replace('.', ',')} °C (Air: 100 °C)`
        : `Tf = ${tempRes.toFixed(2).replace('.', ',')} °C (Air: 0 °C)`;
    }

    document.querySelectorAll('#db-mode button').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#db-mode button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        dbMode = btn.dataset.db;
        updateDbUI();
      });
    });
    document.getElementById('db-zat').addEventListener('change', (e) => { iFac = Number(e.target.value); updateDbUI(); });
    document.getElementById('db-m').addEventListener('input', (e) => { molal = Number(e.target.value); updateDbUI(); });
    updateDbUI();

    vDb.onFrame((t) => {
      if (dbMode === 'didih') {
        [dbL.flOut, dbR.flOut].forEach((fl, i) => {
          if (fl) fl.scale.set(1 + Math.sin(t * 16 + i) * 0.09, 1 + Math.cos(t * 21 + i) * 0.12, 1);
        });
      }
    });
    vDb.finalize();
  }

  /* =======================================================================
     TAB 3: TABUNG U MEMBRAN SEMIPERMEABEL & OSMOSIS BALIK 3D
     ======================================================================= */
  const vOs = createViewer({
    stage: 'stage-osmosis',
    dissectable: false,
    cam: { pos: [0, 2.3, 7.6], target: [0, 1.35, 0] },
    badge: '💧 Osmosis Membran 3D · Aliran pelarut menembus membran semipermeabel'
  });

  if (vOs) {
    vOs.modelRoot.add(makeBench(8.8, 5.0));

    // Pipa kaca bentuk U (kiri, kanan, lengkung dasar)
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 2.45, 28, 1, true), makeChemMaterial('glass', { opacity: 0.24 }));
    armL.position.set(-1.35, 1.68, 0);
    const armR = armL.clone(); armR.position.x = 1.35;
    const uCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.35, 0.48, 0),
      new THREE.Vector3(-1.1, 0.14, 0),
      new THREE.Vector3(0, 0.12, 0),
      new THREE.Vector3(1.1, 0.14, 0),
      new THREE.Vector3(1.35, 0.48, 0)
    ]);
    const uPipe = new THREE.Mesh(new THREE.TubeGeometry(uCurve, 28, 0.46, 24, false), makeChemMaterial('glass', { opacity: 0.24 }));

    // Membran semipermeabel di tengah dasar tabung U
    const membrane = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.09, 24),
      new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.55, metalness: 0.1 })
    );
    membrane.rotation.z = Math.PI / 2;
    membrane.position.set(0, 0.12, 0);

    // Kolom cairan kiri & kanan (pivot di bawah y = 0.48)
    const colGeoL = new THREE.CylinderGeometry(0.42, 0.42, 1.0, 24);
    colGeoL.translate(0, 0.5, 0);
    const liqL = new THREE.Mesh(colGeoL, makeChemMaterial('liquid', { color: 0x38bdf8, opacity: 0.72 }));
    liqL.position.set(-1.35, 0.48, 0);

    const colGeoR = new THREE.CylinderGeometry(0.42, 0.42, 1.0, 24);
    colGeoR.translate(0, 0.5, 0);
    const liqR = new THREE.Mesh(colGeoR, makeChemMaterial('liquid', { color: 0x8b5cf6, opacity: 0.78 }));
    liqR.position.set(1.35, 0.48, 0);

    // Piston tekanan balik (hanya muncul saat Reverse Osmosis aktif)
    const revPiston = new THREE.Group();
    const rpDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.14, 22), makeChemMaterial('metalSteel'));
    const rpRod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 14), makeChemMaterial('metalBrass'));
    rpRod.position.y = 0.52;
    revPiston.add(rpDisc, rpRod);
    revPiston.position.set(1.35, 2.35, 0);
    revPiston.visible = false;

    // Partikel air menembus membran
    const dots = [];
    for (let i = 0; i < 10; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));
      vOs.modelRoot.add(d);
      dots.push({ m: d, ph: i / 10 });
    }

    const pL = makePlaque3D('Air Murni (Encer)', 1.55, 0.28); pL.position.set(-1.35, 0.16, 1.05); pL.rotation.x = -0.25;
    const pR = makePlaque3D('Larutan (Pekat)', 1.55, 0.28); pR.position.set(1.35, 0.16, 1.05); pR.rotation.x = -0.25;

    vOs.modelRoot.add(uPipe, membrane, liqL, liqR, armL, armR, revPiston, pL, pR);

    let osMol = 0.40, osT = 298, reverseMode = false;
    function updateOsUI() {
      document.getElementById('o-osmol').textContent = osMol.toFixed(2).replace('.', ',') + ' M';
      document.getElementById('o-ost').textContent = `${osT} K (${osT - 273} °C)`;
      const pi = osMol * 0.082 * osT;
      document.getElementById('ros-pi').textContent = pi.toFixed(2).replace('.', ',') + ' atm';

      revPiston.visible = reverseMode;
      const shift = Math.min(0.65, pi / 32);
      if (!reverseMode) {
        liqL.scale.y = 1.15 - shift * 0.55;
        liqR.scale.y = 1.15 + shift * 0.75;
        document.getElementById('ros-arah').textContent = 'Kiri (Encer) → Kanan (Pekat)';
        document.getElementById('ros-app').textContent = 'Penyerapan air akar tanaman & keseimbangan infus';
      } else {
        liqL.scale.y = 1.48;
        liqR.scale.y = 0.85;
        revPiston.position.y = 0.48 + liqR.scale.y + 0.08;
        document.getElementById('ros-arah').textContent = 'Kanan (Pekat) → Kiri (Air Tawar Murni!)';
        document.getElementById('ros-app').textContent = 'Reverse Osmosis: Desalinasi air laut menjadi air tawar';
      }
    }

    document.getElementById('os-mol').addEventListener('input', (e) => { osMol = Number(e.target.value); updateOsUI(); });
    document.getElementById('os-t').addEventListener('input', (e) => { osT = Number(e.target.value); updateOsUI(); });
    document.getElementById('os-rev').addEventListener('click', () => { reverseMode = true; updateOsUI(); });
    document.getElementById('os-norm').addEventListener('click', () => { reverseMode = false; updateOsUI(); });
    updateOsUI();

    vOs.onFrame((t) => {
      dots.forEach((d, i) => {
        const s = (t * 0.45 + d.ph) % 1;
        const x = reverseMode ? THREE.MathUtils.lerp(1.1, -1.1, s) : THREE.MathUtils.lerp(-1.1, 1.1, s);
        d.m.position.set(x, 0.14 + Math.sin(t * 4 + i) * 0.08, Math.cos(i * 1.9) * 0.14);
      });
    });
    vOs.finalize();
  }

  /* =======================================================================
     TAB 4: DIAGRAM FASE P-T 3D & FAKTOR VAN'T HOFF
     ======================================================================= */
  const vDf = createViewer({
    stage: 'stage-fase',
    dissectable: false,
    cam: { pos: [0, 1.9, 7.2], target: [0, 0.1, 0] },
    badge: '📈 Diagram Fase P–T 3D · Celah fasa cair larutan melebar akibat faktor i'
  });

  if (vDf) {
    vDf.modelRoot.add(makeShowcasePedestal(3.0));

    // Dua pita 3D melambangkan kurva Pelarut Murni (biru) vs Larutan (ungu-merah)
    function makeCurveRibbon(ptsArr, col) {
      const curve = new THREE.CatmullRomCurve3(ptsArr.map((p) => new THREE.Vector3(...p)));
      return new THREE.Mesh(
        new THREE.TubeGeometry(curve, 32, 0.075, 12, false),
        new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.25, clearcoat: 0.7 })
      );
    }
    const pureCurve = makeCurveRibbon([[-1.4, 0.95, -0.35], [-0.4, 0.05, -0.35], [1.4, 1.15, -0.35]], 0x38bdf8);
    const solGrp = new THREE.Group();
    vDf.modelRoot.add(pureCurve, solGrp);

    let nIon = 2, alpha = 0.85, molal = 1.0;

    function drawFaseCanvas(iVal, dTf, dTb) {
      const canvas = document.getElementById('g-fase');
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
      ctx.fillText('Tekanan P', 6, 22);
      ctx.fillText('Suhu T (°C)', w - 85, h - 8);

      // Garis 1 atm
      ctx.strokeStyle = 'rgba(250,204,21,0.45)'; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(46, 66); ctx.lineTo(w - 30, 66); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#facc15'; ctx.fillText('1 atm', 52, 61);

      // Kurva air murni (biru)
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(155, 26); ctx.lineTo(185, 118); ctx.lineTo(355, 28); ctx.stroke();
      ctx.strokeStyle = '#38bdf8'; ctx.beginPath(); ctx.moveTo(185, 118); ctx.lineTo(75, 140); ctx.stroke();

      // Kurva larutan bergeser (merah muda-ungu)
      const shiftPx = Math.min(48, iVal * molal * 8);
      ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(155 - shiftPx, 26); ctx.lineTo(185 - shiftPx * 0.5, 128); ctx.lineTo(355 + shiftPx, 28); ctx.stroke();

      ctx.fillStyle = '#38bdf8'; ctx.fillText('Pelarut Murni', w - 185, 26);
      ctx.fillStyle = '#f43f5e'; ctx.fillText(`Larutan (−ΔTf=${dTf.toFixed(1)}, +ΔTb=${dTb.toFixed(1)})`, w - 210, 44);
    }

    function updateDfUI() {
      document.getElementById('o-dfn').textContent = `n = ${nIon}` + (nIon === 1 ? ' (Non-elektrolit)' : '');
      document.getElementById('o-dfa').textContent = `${alpha.toFixed(2).replace('.', ',')} (${Math.round(alpha * 100)}%)`;
      document.getElementById('o-dfm').textContent = molal.toFixed(2).replace('.', ',') + ' m';

      const iVal = nIon === 1 ? 1.0 : 1 + (nIon - 1) * alpha;
      const dTf = molal * 1.86 * iVal;
      const dTb = molal * 0.52 * iVal;

      document.getElementById('rdf-i').textContent = iVal.toFixed(2).replace('.', ',');
      document.getElementById('rdf-range').textContent = `−${dTf.toFixed(2).replace('.', ',')} °C s.d. ${(100 + dTb).toFixed(2).replace('.', ',')} °C`;
      document.getElementById('rdf-jenis').textContent =
        nIon === 1 || alpha === 0 ? 'Non-Elektrolit (Tidak Terion)'
        : alpha >= 0.8 ? 'Elektrolit Kuat (Ionisasi Tinggi)'
        : 'Elektrolit Lemah (Ionisasi Parsial)';

      while (solGrp.children.length) solGrp.remove(solGrp.children[0]);
      const spread = Math.min(0.9, iVal * molal * 0.14);
      solGrp.add(makeCurveRibbon([[-1.4 - spread, 0.95, 0.35], [-0.4, -0.25 - spread * 0.35, 0.35], [1.4 + spread, 1.15, 0.35]], 0xf43f5e));
      drawFaseCanvas(iVal, dTf, dTb);
    }

    document.getElementById('df-n').addEventListener('input', (e) => { nIon = Number(e.target.value); updateDfUI(); });
    document.getElementById('df-alpha').addEventListener('input', (e) => { alpha = Number(e.target.value); updateDfUI(); });
    document.getElementById('df-m').addEventListener('input', (e) => { molal = Number(e.target.value); updateDfUI(); });
    updateDfUI();
    vDf.finalize();
  }
});
