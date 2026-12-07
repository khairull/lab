/* =========================================================================
   LAB KIMIA XI — Adegan 3D Hidrolisis Garam & Larutan Penyangga (Real PBR Lab)
   1. Uji pH 4 Gelas Garam BORO 3.3 + Pita Indikator + 4 Plakat 3D Bebas Clipping
   2. Animasi Molekul Mekanisme Hidrolisis Kation vs Anion vs Hidrasi 3D
   3. Uji Kerja Larutan Penyangga vs Air Murni + Pipet Tetes & Tetesan 3D
   4. Penampang Pembuluh Darah 3D · Sistem Buffer H2CO3 / HCO3-
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, makeChemMaterial, makeAtom, makeBond,
  makeGlassware, makeLiquidMesh, makeBench, makeShowcasePedestal
}) {

  function makePlaque3D(txt, w = 1.05, h = 0.30) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 80;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0b1f38'; ctx.fillRect(0, 0, 256, 80);
    ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 252, 76);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 28px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(txt, 128, 50);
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

  function universalColor(pH) {
    if (pH < 3.0) return 0xef4444;
    if (pH < 5.2) return 0xf97316;
    if (pH < 6.4) return 0xeab308;
    if (pH <= 7.5) return 0x22c55e;
    if (pH < 9.5) return 0x14b8a6;
    if (pH < 11.2) return 0x3b82f6;
    return 0x7c3aed;
  }

  /* =======================================================================
     TAB 1: UJI 4 JENIS LARUTAN GARAM 3D
     ======================================================================= */
  const vHg = createViewer({
    stage: 'stage-garam',
    dissectable: false,
    cam: { pos: [0, 2.35, 8.2], target: [0, 0.8, 0] },
    badge: '🧪 4 Gelas Garam 3D · Pita indikator universal berubah sesuai sifat hidrolisis'
  });

  if (vHg) {
    vHg.modelRoot.add(makeBench(9.4, 5.2));

    const GARAM = [
      { id: 'nacl',     label: 'NaCl',      x: -2.4, jenis: 'Tidak Terhidrolisis (AK + BK)', ion: 'Tidak ada (hanya hidrasi Na⁺ & Cl⁻)' },
      { id: 'nh4cl',    label: 'NH₄Cl',     x: -0.8, jenis: 'Hidrolisis Sebagian Kation (Asam)', ion: 'NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺' },
      { id: 'ch3coona', label: 'CH₃COONa',  x:  0.8, jenis: 'Hidrolisis Sebagian Anion (Basa)',  ion: 'CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻' },
      { id: 'nh4cn',    label: 'NH₄CN',     x:  2.4, jenis: 'Hidrolisis Total (Kb > Ka → Basa)', ion: 'NH₄⁺ & CN⁻ keduanya terhidrolisis' }
    ];

    const rigs = {};
    GARAM.forEach((g) => {
      const grp = new THREE.Group();
      grp.position.set(g.x, 0.02, 0);

      const glass = makeGlassware('beaker', { scale: 0.92 });
      const liq = makeLiquidMesh('beaker', 0.62, 0xe0f2fe, { scale: 0.92, material: { opacity: 0.52 } });

      // Pita kertas indikator universal mencelup sebagian ke larutan
      const stripTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.02), makeChemMaterial('ceramic', { color: 0xfef3c7, roughness: 0.85 }));
      stripTop.position.set(0.18, 1.08, 0.12);
      stripTop.rotation.z = -0.18;
      const stripTip = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.42, 0.024), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 }));
      stripTip.position.set(0.08, 0.56, 0.12);
      stripTip.rotation.z = -0.18;

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.032, 12, 32),
        new THREE.MeshBasicMaterial({ color: 0xa78bfa })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.04;
      ring.visible = g.id === 'nacl';

      // Plakat 3D terpisah jauh di depan gelas kimia (z = 1.05, y = 0.16)
      const plaque = makePlaque3D(g.label, 0.95, 0.28);
      plaque.position.set(0, 0.16, 1.05);
      plaque.rotation.x = -0.26;

      grp.add(liq, stripTop, stripTip, glass, ring, plaque);
      vHg.modelRoot.add(grp);
      rigs[g.id] = { meta: g, stripTip, ring, liq };
    });

    let curId = 'nacl', concM = 0.10;
    function calcSaltPH(id, M) {
      const Kw = 1e-14, KaAc = 1.8e-5, KbNH3 = 1.8e-5, KaHCN = 6.2e-10;
      if (id === 'nacl') return 7.0;
      if (id === 'nh4cl') return -Math.log10(Math.sqrt((Kw / KbNH3) * M));
      if (id === 'ch3coona') return 14 + Math.log10(Math.sqrt((Kw / KaAc) * M));
      return -Math.log10(Math.sqrt((Kw * KaHCN) / KbNH3)); // NH4CN: tak bergantung M
    }

    function updateGaramUI() {
      document.getElementById('o-hgmol').textContent = concM.toFixed(concM < 0.05 ? 3 : 2).replace('.', ',') + ' M';
      GARAM.forEach((g) => {
        const ph = calcSaltPH(g.id, concM);
        const col = universalColor(ph);
        rigs[g.id].stripTip.material.color.setHex(col);
        rigs[g.id].ring.visible = g.id === curId;
      });

      const activePH = calcSaltPH(curId, concM);
      const sifat = Math.abs(activePH - 7) < 0.05 ? 'Netral' : activePH < 7 ? 'Asam' : 'Basa';
      const activeMeta = rigs[curId].meta;
      document.getElementById('rhg-ph').textContent = `pH ${activePH.toFixed(2).replace('.', ',')} · ${sifat}`;
      document.getElementById('rhg-jenis').textContent = activeMeta.jenis;
      document.getElementById('rhg-ion').textContent = activeMeta.ion;
    }

    document.getElementById('hg-garam').addEventListener('change', (e) => { curId = e.target.value; updateGaramUI(); });
    document.getElementById('hg-mol').addEventListener('input', (e) => { concM = Math.pow(10, Number(e.target.value)); updateGaramUI(); });
    updateGaramUI();
    vHg.finalize();
  }

  /* =======================================================================
     TAB 2: MEKANISME HIDROLISIS KATION VS ANION VS HIDRASI 3D
     ======================================================================= */
  const vMh = createViewer({
    stage: 'stage-mekanisme',
    dissectable: false,
    cam: { pos: [0, 1.3, 6.4], target: [0, 0, 0] },
    badge: '⚛️ Mekanisme Hidrolisis 3D · Geser tahap reaksi dengan molekul air'
  });

  if (vMh) {
    vMh.modelRoot.add(makeShowcasePedestal(2.7));
    const mhGrp = new THREE.Group();
    vMh.modelRoot.add(mhGrp);

    let mhMode = 'kation', mhProg = 0;

    function rebuildMhScene() {
      while (mhGrp.children.length) mhGrp.remove(mhGrp.children[0]);

      // Molekul H2O selalu ada di sisi kanan (x = +1.35)
      const oPos = new THREE.Vector3(1.35, 0.15, 0);
      const oAtom = makeAtom('O', 1.0); oAtom.position.copy(oPos);
      const hw1Pos = new THREE.Vector3(1.95, 0.65, 0.2);
      const hw2Pos = new THREE.Vector3(1.95, -0.38, -0.2);
      const hw1 = makeAtom('H', 0.82); hw1.position.copy(hw1Pos);
      const hw2 = makeAtom('H', 0.82); hw2.position.copy(hw2Pos);
      mhGrp.add(oAtom, hw1, hw2, makeBond(oPos, hw1Pos, 1), makeBond(oPos, hw2Pos, 1));

      if (mhMode === 'kation') {
        const nPos = new THREE.Vector3(-1.35, 0.15, 0);
        const nAtom = makeAtom('N', 1.02); nAtom.position.copy(nPos);
        mhGrp.add(nAtom);
        [
          [-2.05, 0.72, 0.3], [-2.05, -0.45, 0.3], [-1.55, 0.15, -0.85]
        ].forEach((off) => {
          const hp = new THREE.Vector3(...off);
          const hm = makeAtom('H', 0.8); hm.position.copy(hp);
          mhGrp.add(hm, makeBond(nPos, hp, 1));
        });
        // Proton H+ berpindah dari NH4+ (x = -0.35) ke H2O (x = +0.55)
        const protPos = new THREE.Vector3(THREE.MathUtils.lerp(-0.45, 0.55, mhProg), 0.15, 0);
        const prot = makeAtom('H', 0.88, '#facc15'); prot.position.copy(protPos);
        mhGrp.add(prot);
        if (mhProg < 0.55) mhGrp.add(makeBond(nPos, protPos, 1));
        if (mhProg > 0.45) mhGrp.add(makeBond(oPos, protPos, 1, { color: 0xfacc15 }));

        document.getElementById('rmh-eq').textContent = 'NH₄⁺(aq) + H₂O(l) ⇌ NH₃(aq) + H₃O⁺(aq)';
        document.getElementById('rmh-hasil').textContent = mhProg > 0.5 ? 'Ion H₃O⁺ terbentuk (Asam, pH < 7)' : 'Transfer H⁺ menuju air...';
        document.getElementById('rmh-h2o').textContent = 'Akseptor proton (Basa Brønsted–Lowry)';
      } else if (mhMode === 'anion') {
        // Anion asetat R-COO- di kiri (x = -1.35) menarik H+ dari air
        const cPos = new THREE.Vector3(-1.6, 0.15, 0);
        const oaPos = new THREE.Vector3(-0.75, 0.55, 0);
        const obPos = new THREE.Vector3(-0.75, -0.35, 0);
        const ca = makeAtom('C', 0.95); ca.position.copy(cPos);
        const oa = makeAtom('O', 0.92); oa.position.copy(oaPos);
        const ob = makeAtom('O', 0.92); ob.position.copy(obPos);
        mhGrp.add(ca, oa, ob, makeBond(cPos, oaPos, 2), makeBond(cPos, obPos, 1));
        // Proton berpindah dari O air (x=+0.70) ke O asetat (x=-0.10)
        const protPos = new THREE.Vector3(THREE.MathUtils.lerp(0.65, -0.10, mhProg), -0.35, 0);
        const prot = makeAtom('H', 0.88, '#facc15'); prot.position.copy(protPos);
        mhGrp.add(prot);
        if (mhProg < 0.55) mhGrp.add(makeBond(oPos, protPos, 1));
        if (mhProg > 0.45) mhGrp.add(makeBond(obPos, protPos, 1, { color: 0xfacc15 }));

        document.getElementById('rmh-eq').textContent = 'CH₃COO⁻(aq) + H₂O(l) ⇌ CH₃COOH(aq) + OH⁻(aq)';
        document.getElementById('rmh-hasil').textContent = mhProg > 0.5 ? 'Ion OH⁻ terbentuk (Basa, pH > 7)' : 'CH₃COO⁻ menarik proton H⁺ dari air...';
        document.getElementById('rmh-h2o').textContent = 'Donor proton (Asam Brønsted–Lowry)';
      } else {
        // Na+ dan Cl- terhidrasi tanpa pemutusan H2O
        const na = makeAtom('Na', 1.15); na.position.set(-1.35, 0.15, 0);
        const cl = makeAtom('Cl', 1.2); cl.position.set(0.05, -0.75, 0.2);
        mhGrp.add(na, cl, makeBond([-1.35, 0.15, 0], [1.35, 0.15, 0], 'hbond'));
        document.getElementById('rmh-eq').textContent = 'NaCl(aq) → Na⁺(aq) + Cl⁻(aq) (H₂O Tetap Utuh)';
        document.getElementById('rmh-hasil').textContent = 'Tidak ada H₃O⁺ maupun OH⁻ berlebih (pH = 7,00)';
        document.getElementById('rmh-h2o').textContent = 'Hanya membentuk cangkang hidrasi (dipol-ion)';
      }
      document.getElementById('o-mhprog').textContent = Math.round(mhProg * 100) + '%';
    }

    document.getElementById('mh-mode').addEventListener('change', (e) => { mhMode = e.target.value; rebuildMhScene(); });
    document.getElementById('mh-prog').addEventListener('input', (e) => { mhProg = Number(e.target.value) / 100; rebuildMhScene(); });
    rebuildMhScene();
    vMh.onFrame((t) => { mhGrp.rotation.y = Math.sin(t * 0.45) * 0.2; });
    vMh.finalize();
  }

  /* =======================================================================
     TAB 3: UJI KERJA BUFFER ASAM/BASA VS AIR MURNI 3D
     ======================================================================= */
  const vBf = createViewer({
    stage: 'stage-buffer',
    dissectable: false,
    cam: { pos: [0, 2.5, 7.8], target: [0, 1.05, 0] },
    badge: '🛡️ Air Murni (Kiri) vs Larutan Penyangga (Kanan) · Teteskan HCl / NaOH'
  });

  if (vBf) {
    vBf.modelRoot.add(makeBench(8.8, 5.0));

    function makeBufRig(xPos, labelTxt) {
      const grp = new THREE.Group();
      grp.position.set(xPos, 0.02, 0);
      const beaker = makeGlassware('beaker', { scale: 1.08 });
      const liq = makeLiquidMesh('beaker', 0.62, 0x22c55e, { scale: 1.08, material: { opacity: 0.72 } });

      // Pipet tetes melayang di atas gelas
      const pipGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.02, 0.95, 14),
        makeChemMaterial('glass', { opacity: 0.45 })
      );
      pipGlass.position.y = 2.35;
      const pipBulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 12),
        makeChemMaterial('rubber', { color: 0xef4444 })
      );
      pipBulb.position.y = 2.86;
      const drop = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      drop.position.y = 1.82;
      drop.visible = false;

      const plaque = makePlaque3D(labelTxt, 1.48, 0.30);
      plaque.position.set(0, 0.16, 1.08);
      plaque.rotation.x = -0.25;

      grp.add(liq, beaker, pipGlass, pipBulb, drop, plaque);
      vBf.modelRoot.add(grp);
      return { liq, drop };
    }

    const leftRig = makeBufRig(-1.75, 'Air Murni');
    const rightRig = makeBufRig(1.75, 'Larutan Buffer');

    let bufKind = 'asam';
    let molHClAdded = 0; // dalam mmol (bisa negatif jika NaOH)
    let dropAnim = 0;

    function computeBufferPH() {
      // Gelas Air Murni (100 mL): 0.2 mmol H+ per klik (+2 mL HCl 0.1 M)
      let pHAir = 7.0;
      if (molHClAdded > 0.01) pHAir = -Math.log10((molHClAdded / 100));
      else if (molHClAdded < -0.01) pHAir = 14 + Math.log10((-molHClAdded / 100));
      pHAir = THREE.MathUtils.clamp(pHAir, 1.0, 13.0);

      // Gelas Buffer (100 mL): 20 mmol asam + 20 mmol basa konjugasi (0.20 M masing-masing)
      let pHBuf = 4.74;
      if (bufKind === 'asam') {
        const acid = Math.max(0.1, 20 + molHClAdded);
        const conj = Math.max(0.1, 20 - molHClAdded);
        pHBuf = 4.74 + Math.log10(conj / acid);
      } else {
        const base = Math.max(0.1, 20 - molHClAdded);
        const conjAcid = Math.max(0.1, 20 + molHClAdded);
        const pOH = 4.74 + Math.log10(conjAcid / base);
        pHBuf = 14 - pOH;
      }
      return { pHAir, pHBuf: THREE.MathUtils.clamp(pHBuf, 1.2, 12.8) };
    }

    function updateBufUI(lastAdded = 'none') {
      const { pHAir, pHBuf } = computeBufferPH();
      leftRig.liq.material.color.setHex(universalColor(pHAir));
      rightRig.liq.material.color.setHex(universalColor(pHBuf));

      const volNet = Math.abs(Math.round(molHClAdded * 10));
      document.getElementById('rbf-add').textContent =
        molHClAdded === 0 ? '0 mL (Kondisi Awal)'
        : molHClAdded > 0 ? `+${volNet} mL HCl 0,1 M`
        : `+${volNet} mL NaOH 0,1 M`;

      document.getElementById('rbf-air').textContent =
        `pH ${pHAir.toFixed(2).replace('.', ',')} ` + (Math.abs(pHAir - 7) > 1 ? '(Berubah Drastis!)' : '(Netral)');
      document.getElementById('rbf-buf').textContent =
        `pH ${pHBuf.toFixed(2).replace('.', ',')} (Sangat Stabil)`;

      if (lastAdded === 'hcl') {
        document.getElementById('rbf-komp').textContent =
          bufKind === 'asam' ? 'CH₃COO⁻ menangkap H⁺ → CH₃COOH' : 'NH₃ menangkap H⁺ → NH₄⁺';
      } else if (lastAdded === 'naoh') {
        document.getElementById('rbf-komp').textContent =
          bufKind === 'asam' ? 'CH₃COOH menetralkan OH⁻ → CH₃COO⁻ + H₂O' : 'NH₄⁺ menetralkan OH⁻ → NH₃ + H₂O';
      } else {
        document.getElementById('rbf-komp').textContent = 'Menunggu penambahan H⁺ atau OH⁻';
      }
    }

    document.getElementById('bf-jenis').addEventListener('change', (e) => {
      bufKind = e.target.value; molHClAdded = 0; updateBufUI('none');
    });
    document.getElementById('bf-hcl').addEventListener('click', () => {
      molHClAdded += 0.2; dropAnim = 1.0; updateBufUI('hcl');
    });
    document.getElementById('bf-naoh').addEventListener('click', () => {
      molHClAdded -= 0.2; dropAnim = 1.0; updateBufUI('naoh');
    });
    document.getElementById('bf-reset').addEventListener('click', () => {
      molHClAdded = 0; dropAnim = 0; updateBufUI('none');
    });

    updateBufUI('none');
    let lastT = null;
    vBf.onFrame((t) => {
      const dt = lastT === null ? 0 : Math.min(0.05, t - lastT);
      lastT = t;
      if (dropAnim > 0) {
        dropAnim = Math.max(0, dropAnim - dt * 1.8);
        const dy = 0.75 + dropAnim * 1.1;
        [leftRig.drop, rightRig.drop].forEach((d) => {
          d.visible = true;
          d.position.y = dy;
          d.material.color.setHex(molHClAdded >= 0 ? 0xf97316 : 0x3b82f6);
        });
      } else {
        leftRig.drop.visible = false;
        rightRig.drop.visible = false;
      }
    });
    vBf.finalize();
  }

  /* =======================================================================
     TAB 4: BUFFER DARAH H2CO3 / HCO3- DI PEMBULUH DARAH 3D
     ======================================================================= */
  const vBd = createViewer({
    stage: 'stage-darah',
    dissectable: false,
    cam: { pos: [0, 1.8, 7.0], target: [0, 0.15, 0] },
    badge: '🩸 Penampang Pembuluh Darah 3D · Kesetimbangan H₂CO₃ / HCO₃⁻'
  });

  if (vBd) {
    vBd.modelRoot.add(makeShowcasePedestal(3.0));

    // Dinding pembuluh darah terbuka menghadap ke kamera (+Z terbuka)
    const vesselWall = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 4.4, 28, 1, true, Math.PI * 0.65, Math.PI * 1.15),
      new THREE.MeshPhysicalMaterial({ color: 0x991b1b, roughness: 0.48, clearcoat: 0.35, side: THREE.DoubleSide })
    );
    vesselWall.rotation.z = Math.PI / 2;
    vesselWall.position.y = 0.05;
    const plasma = new THREE.Mesh(
      new THREE.CylinderGeometry(1.06, 1.06, 4.3, 24),
      new THREE.MeshPhysicalMaterial({ color: 0xdc2626, transparent: true, opacity: 0.25, roughness: 0.15, depthWrite: false })
    );
    plasma.rotation.z = Math.PI / 2;
    plasma.position.y = 0.05;
    vBd.modelRoot.add(vesselWall, plasma);

    // Sel darah merah (bikonkaf pipih) & ion buffer
    const rbcs = [];
    const rbcMat = new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.32, clearcoat: 0.65 });
    for (let i = 0; i < 6; i++) {
      const cell = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.11, 14, 24), rbcMat);
      cell.scale.set(1, 1, 0.55);
      vBd.modelRoot.add(cell);
      rbcs.push({ m: cell, x0: -1.8 + i * 0.72, y0: ((i % 3) - 1) * 0.28, z0: ((i % 2) - 0.5) * 0.4 });
    }

    const ionGrp = new THREE.Group();
    vBd.modelRoot.add(ionGrp);
    const ions = [];
    for (let i = 0; i < 16; i++) {
      const isBicarb = i < 12;
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(isBicarb ? 0.11 : 0.09, 14, 10),
        new THREE.MeshStandardMaterial({ color: isBicarb ? 0x38bdf8 : 0xfacc15, emissive: isBicarb ? 0x0284c7 : 0xca8a04, emissiveIntensity: 0.3 })
      );
      ionGrp.add(m);
      ions.push({ m, x0: -1.7 + (i % 8) * 0.48, y0: ((i % 4) - 1.5) * 0.28, z0: Math.sin(i * 2.1) * 0.38 });
    }

    let ratio = 20;
    function updateBloodUI() {
      document.getElementById('o-bdrasio').textContent = ratio + ' : 1';
      const ph = 6.10 + Math.log10(ratio);
      const isOk = ph >= 7.35 && ph <= 7.45;
      const isAcid = ph < 7.35;

      document.getElementById('rbd-ph').textContent =
        `${ph.toFixed(2).replace('.', ',')} ` + (isOk ? '(Normal · Sehat)' : isAcid ? '(Asidosis)' : '(Alkalosis)');
      document.getElementById('rbd-stat').textContent =
        isOk ? 'Rentang Aman (7,35 – 7,45)' : isAcid ? 'Darah Terlalu Asam (< 7,35)!' : 'Darah Terlalu Basa (> 7,45)!';
      document.getElementById('rbd-resp').textContent =
        isOk ? 'Laju napas normal menjaga CO₂ stabil'
        : isAcid ? 'Paru-paru bernapas lebih cepat membuang CO₂ + ginjal menahan HCO₃⁻'
        : 'Paru-paru memperlambat napas untuk menahan CO₂ membentuk H₂CO₃';

      plasma.material.color.setHex(isOk ? 0xdc2626 : isAcid ? 0x9333ea : 0x2563eb);
    }

    document.getElementById('bd-kondisi').addEventListener('change', (e) => {
      ratio = e.target.value === 'normal' ? 20 : e.target.value === 'asidosis' ? 12 : 29;
      document.getElementById('bd-rasio').value = String(ratio);
      updateBloodUI();
    });
    document.getElementById('bd-rasio').addEventListener('input', (e) => {
      ratio = Number(e.target.value);
      updateBloodUI();
    });

    updateBloodUI();
    vBd.onFrame((t) => {
      rbcs.forEach((c, idx) => {
        const x = ((c.x0 + 2.0 + t * 0.55) % 4.0) - 2.0;
        c.m.position.set(x, c.y0 + Math.sin(t * 2 + idx) * 0.05, c.z0);
        c.m.rotation.y = t * 0.8 + idx;
        c.m.rotation.x = t * 0.4;
      });
      ions.forEach((o, idx) => {
        const x = ((o.x0 + 2.0 + t * 0.72) % 4.0) - 2.0;
        o.m.position.set(x, o.y0 + Math.cos(t * 2.4 + idx) * 0.06, o.z0);
      });
    });
    vBd.finalize();
  }
});
