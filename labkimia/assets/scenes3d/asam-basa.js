/* =========================================================================
   LAB KIMIA XI — Adegan 3D Larutan Asam–Basa & Titrasi
   4 Lab Interaktif:
   1. Teori Asam–Basa 3D (Arrhenius, Brønsted–Lowry, Lewis + Animasi Transfer)
   2. Rak 6 Tabung Reaksi Indikator & Skala pH 3D
   3. Praktikum Titrasi Asam–Basa 3D + Kurva pH Real-Time (Biseksi Eksak)
   4. Kekuatan Asam–Basa (Ka, Kb, Derajat Ionisasi α) 3D Mikroskopik
   ========================================================================= */
Chem3D.ready(function ({ THREE, createViewer, makeChemMaterial, makeAtom, makeBond, makeLonePair, makeGlassware, makeLiquidMesh, makeBench }) {

  /* =======================================================================
     HELPER WARNA INDIKATOR AKURAT
     ======================================================================= */
  function lerpHex(c1, c2, t) {
    return new THREE.Color(c1).lerp(new THREE.Color(c2), Math.max(0, Math.min(1, t))).getHex();
  }

  function getIndicatorColor(ind, ph) {
    if (ind === 'pp') {
      if (ph < 8.2) return { hex: 0xdbeafe, name: 'Tak berwarna (jernih)', opacity: 0.34 };
      if (ph > 10.0) return { hex: 0xdb2777, name: 'Merah muda / Magenta pekat', opacity: 0.86 };
      const t = (ph - 8.2) / 1.8;
      return { hex: lerpHex(0xdbeafe, 0xdb2777, t), name: 'Merah muda pucat (transisi)', opacity: 0.34 + 0.50 * t };
    }
    if (ind === 'btb') {
      if (ph <= 6.0) return { hex: 0xfacc15, name: 'Kuning (Asam)', opacity: 0.84 };
      if (ph >= 7.6) return { hex: 0x2563eb, name: 'Biru (Basa)', opacity: 0.84 };
      const t = (ph - 6.0) / 1.6;
      return { hex: lerpHex(0xfacc15, 0x2563eb, t), name: 'Hijau (Netral / Transisi)', opacity: 0.84 };
    }
    if (ind === 'mm') {
      if (ph <= 4.2) return { hex: 0xdc2626, name: 'Merah (Asam)', opacity: 0.84 };
      if (ph >= 6.2) return { hex: 0xfacc15, name: 'Kuning (pH ≥ 6,2)', opacity: 0.84 };
      const t = (ph - 4.2) / 2.0;
      return { hex: lerpHex(0xdc2626, 0xfacc15, t), name: 'Jingga (Transisi)', opacity: 0.84 };
    }
    if (ind === 'mo') {
      if (ph <= 3.1) return { hex: 0xef4444, name: 'Merah (Sangat Asam)', opacity: 0.84 };
      if (ph >= 4.4) return { hex: 0xf59e0b, name: 'Kuning Jingga', opacity: 0.84 };
      const t = (ph - 3.1) / 1.3;
      return { hex: lerpHex(0xef4444, 0xf59e0b, t), name: 'Jingga Kemerahan', opacity: 0.84 };
    }
    if (ind === 'kubis') {
      if (ph < 3.5) return { hex: 0xe11d48, name: 'Merah Muda (Asam Kuat)', opacity: 0.84 };
      if (ph < 6.0) return { hex: 0xa855f7, name: 'Ungu Kemerahan (Asam Lemah)', opacity: 0.84 };
      if (ph < 8.0) return { hex: 0x7c3aed, name: 'Ungu (Netral)', opacity: 0.84 };
      if (ph < 10.5) return { hex: 0x0d9488, name: 'Biru Kehijauan (Basa Lemah)', opacity: 0.84 };
      return { hex: 0x84cc16, name: 'Kuning Kehijauan (Basa Kuat)', opacity: 0.84 };
    }
    // Indikator universal (pH 0-14)
    const stops = [
      [0, 0xdc2626, 'Merah Tua (Asam Sangat Kuat)'],
      [2, 0xef4444, 'Merah (Asam Kuat)'],
      [4, 0xf97316, 'Jingga (Asam Lemah)'],
      [5.5, 0xeab308, 'Kuning (Asam Sangat Lemah)'],
      [7, 0x22c55e, 'Hijau (Netral)'],
      [8.5, 0x14b8a6, 'Hijau Kebiruan (Basa Lemah)'],
      [10.5, 0x2563eb, 'Biru (Basa)'],
      [12.5, 0x6d28d9, 'Ungu Tua (Basa Kuat)'],
      [14, 0x581c87, 'Ungu Pekat (Basa Sangat Kuat)']
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      if (ph <= stops[i + 1][0]) {
        const t = (ph - stops[i][0]) / (stops[i + 1][0] - stops[i][0]);
        return { hex: lerpHex(stops[i][1], stops[i + 1][1], t), name: t < 0.5 ? stops[i][2] : stops[i + 1][2], opacity: 0.86 };
      }
    }
    return { hex: 0x581c87, name: 'Ungu Pekat', opacity: 0.86 };
  }

  /* =======================================================================
     TAB 1: TEORI ASAM–BASA 3D (ARRHENIUS, BRØNSTED–LOWRY, LEWIS)
     ======================================================================= */
  const vT = createViewer({
    stage: 'stage-teori',
    dissectable: false,
    cam: { pos: [0, 1.4, 5.8], target: [0, 0, 0] },
    badge: '⚗️ Model Molekul Asam–Basa 3D · Geser slider tahap reaksi'
  });

  if (vT) {
    const tGroup = new THREE.Group();
    vT.modelRoot.add(tGroup);

    const AB_INFO = {
      bronsted: {
        eq: 'HCl (Asam) + H₂O (Basa) ⇌ Cl⁻ (Basa Konjugasi) + H₃O⁺ (Asam Konjugasi)',
        asam: 'HCl (Donor Proton H⁺)',
        basa: 'H₂O (Akseptor Proton H⁺)',
        part: 'Ion Hidrogen / Proton (H⁺)',
        cakupan: 'Pelarut air maupun non-air'
      },
      arrhenius: {
        eq: 'HCl(aq) → H⁺(aq) + Cl⁻(aq)',
        asam: 'HCl (Melepas ion H⁺ di air)',
        basa: 'NaOH (Melepas ion OH⁻ di air)',
        part: 'Disosiasi Ion H⁺ & Cl⁻',
        cakupan: 'Terbatas pada pelarut air (aq)'
      },
      lewis: {
        eq: 'H₃N: (Basa) + BF₃ (Asam) → H₃N → BF₃ (Ikatan Koordinasi)',
        asam: 'BF₃ (Akseptor PEB)',
        basa: 'NH₃ (Donor PEB)',
        part: 'Pasangan Elektron Bebas (PEB)',
        cakupan: 'Paling luas (tanpa harus ada H⁺)'
      }
    };

    let mode = 'bronsted';
    let prog = 0; // 0..1

    let clAtom, hProton, oAtom, hWater1, hWater2, bondHCl, bondHO, haloPlus;
    let nh3Grp, bf3Grp, lpLobe, coordBond;

    function rebuildTeori(m) {
      mode = m;
      while (tGroup.children.length) tGroup.remove(tGroup.children[0]);

      const d = AB_INFO[m];
      document.getElementById('rab-eq').textContent = d.eq;
      document.getElementById('rab-asam').textContent = d.asam;
      document.getElementById('rab-basa').textContent = d.basa;
      document.getElementById('rab-part').textContent = d.part;
      document.getElementById('rab-cakupan').textContent = d.cakupan;

      if (m === 'bronsted') {
        clAtom = makeAtom('Cl', 1.45);
        hProton = makeAtom('H', 1.25, '#fbbf24');
        oAtom = makeAtom('O', 1.35);
        hWater1 = makeAtom('H', 1.15);
        hWater2 = makeAtom('H', 1.15);

        clAtom.position.set(-1.9, 0, 0);
        oAtom.position.set(1.5, 0, 0);
        hWater1.position.set(2.22, 0.58, 0.25);
        hWater2.position.set(2.22, -0.58, -0.25);

        const b1 = makeBond([1.5, 0, 0], [2.22, 0.58, 0.25], 1);
        const b2 = makeBond([1.5, 0, 0], [2.22, -0.58, -0.25], 1);
        bondHCl = makeBond([-1.9, 0, 0], [-0.95, 0, 0], 1);
        bondHO = makeBond([1.5, 0, 0], [0.55, 0, 0], 1);

        tGroup.add(clAtom, hProton, oAtom, hWater1, hWater2, b1, b2, bondHCl, bondHO);
      } else if (m === 'arrhenius') {
        clAtom = makeAtom('Cl', 1.55);
        hProton = makeAtom('H', 1.35, '#fbbf24');
        bondHCl = makeBond([-0.8, 0, 0], [0.4, 0, 0], 1);
        haloPlus = new THREE.Mesh(
          new THREE.RingGeometry(0.45, 0.55, 32),
          new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
        );
        tGroup.add(clAtom, hProton, bondHCl, haloPlus);
      } else {
        nh3Grp = new THREE.Group();
        const nAtom = makeAtom('N', 1.35);
        nh3Grp.add(nAtom);
        [[-0.78, 0.65, 0], [-0.78, -0.35, 0.6], [-0.78, -0.35, -0.6]].forEach((p) => {
          const h = makeAtom('H', 1.1); h.position.set(...p);
          nh3Grp.add(h, makeBond([0, 0, 0], p, 1));
        });
        lpLobe = makeLonePair([0, 0, 0], [1, 0, 0], 0.95);
        nh3Grp.add(lpLobe);

        bf3Grp = new THREE.Group();
        const bAtom = makeAtom('B', 1.35);
        bf3Grp.add(bAtom);
        [[0.45, 0.85, 0], [0.45, -0.45, 0.75], [0.45, -0.45, -0.75]].forEach((p) => {
          const f = makeAtom('F', 1.2); f.position.set(...p);
          bf3Grp.add(f, makeBond([0, 0, 0], p, 1));
        });

        coordBond = makeBond([-0.75, 0, 0], [0.75, 0, 0], 'coord');
        tGroup.add(nh3Grp, bf3Grp, coordBond);
      }
      updateTeoriPose();
    }

    function updateTeoriPose() {
      if (mode === 'bronsted') {
        const hx = THREE.MathUtils.lerp(-0.95, 0.55, prog);
        const hy = Math.sin(prog * Math.PI) * 0.25;
        hProton.position.set(hx, hy, 0);
        bondHCl.visible = prog < 0.45;
        bondHCl.scale.x = Math.max(0.1, 1 - prog * 2);
        bondHO.visible = prog > 0.55;
      } else if (mode === 'arrhenius') {
        clAtom.position.set(THREE.MathUtils.lerp(-0.65, -1.6, prog), 0, 0);
        hProton.position.set(THREE.MathUtils.lerp(0.45, 1.5, prog), 0, 0);
        haloPlus.position.copy(hProton.position);
        haloPlus.visible = prog > 0.4;
        bondHCl.visible = prog < 0.35;
      } else {
        nh3Grp.position.x = THREE.MathUtils.lerp(-1.65, -0.78, prog);
        bf3Grp.position.x = THREE.MathUtils.lerp(1.65, 0.78, prog);
        coordBond.visible = prog > 0.6;
        lpLobe.visible = prog <= 0.6;
      }
    }

    document.getElementById('ab-mode').addEventListener('change', (e) => rebuildTeori(e.target.value));
    const abSlider = document.getElementById('ab-prog');
    abSlider.addEventListener('input', () => {
      prog = Number(abSlider.value) / 100;
      document.getElementById('o-abprog').textContent = abSlider.value + '%';
      updateTeoriPose();
    });

    rebuildTeori('bronsted');
    vT.onFrame((t) => {
      tGroup.rotation.y = Math.sin(t * 0.45) * 0.22;
      if (haloPlus && haloPlus.visible) haloPlus.lookAt(vT.camera.position);
    });
    vT.finalize();
  }

  /* =======================================================================
     TAB 2: RAK 6 TABUNG REAKSI INDIKATOR & SKALA pH 3D
     ======================================================================= */
  const vInd = createViewer({
    stage: 'stage-indikator',
    dissectable: false,
    cam: { pos: [0, 2.2, 7.2], target: [0, 0.72, 0] },
    badge: '🌈 Rak 6 Tabung Indikator 3D · Geser pH untuk melihat perubahan warna serentak'
  });

  if (vInd) {
    vInd.modelRoot.add(makeBench(9, 5));

    const rackMat = makeChemMaterial('wood', { repeatX: 3, repeatY: 1, roughness: 0.80, clearcoat: 0.04 });
    const baseRack = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.14, 1.15), rackMat);
    baseRack.position.y = 0.07;
    const topRack = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.10, 0.92), rackMat);
    topRack.position.y = 1.05;
    const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.0, 14), rackMat);
    pL.position.set(-2.7, 0.55, 0);
    const pR = pL.clone();
    pR.position.x = 2.7;
    vInd.modelRoot.add(baseRack, topRack, pL, pR);

    const TUBE_INDS = [
      { id: 'universal', label: 'Universal' },
      { id: 'pp',        label: 'PP' },
      { id: 'btb',       label: 'BTB' },
      { id: 'mm',        label: 'Metil Merah' },
      { id: 'mo',        label: 'Metil Jingga' },
      { id: 'kubis',     label: 'Kubis Ungu' }
    ];

    function makePlaqueTex(txt) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 80;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#0b1f38'; ctx.fillRect(0, 0, 256, 80);
      ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 252, 76);
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 28px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(txt, 128, 50);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      return t;
    }

    const tubeMeshes = [];
    const ringMarkers = [];
    TUBE_INDS.forEach((ind, idx) => {
      const x = -2.15 + idx * 0.86;
      const grp = new THREE.Group();
      grp.position.set(x, 0.16, 0);
      const glass = makeGlassware('testtube', { scale: 1.05 });
      const liq = makeLiquidMesh('testtube', 0.68, 0x22c55e, { scale: 1.05 });
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.025, 12, 28),
        new THREE.MeshBasicMaterial({ color: 0xa78bfa })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 1.02;
      ring.visible = idx === 0;
      const plaqueHolder = new THREE.Group();
      plaqueHolder.position.set(0, -0.02, 0.88);
      plaqueHolder.rotation.x = -0.28;
      const plaqueBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.24, 0.04),
        makeChemMaterial('metal', { color: 0x0f172a, roughness: 0.45, metalness: 0.35 })
      );
      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(0.68, 0.21),
        new THREE.MeshBasicMaterial({ map: makePlaqueTex(ind.label) })
      );
      plaque.position.z = 0.022;
      plaqueHolder.add(plaqueBack, plaque);
      grp.add(liq, glass, ring, plaqueHolder);
      vInd.modelRoot.add(grp);
      tubeMeshes.push({ id: ind.id, liq });
      ringMarkers.push({ id: ind.id, ring });
    });

    let curPH = 7.0;
    let curInd = 'universal';

    function updateIndikator() {
      document.getElementById('o-inph').textContent = curPH.toFixed(1).replace('.', ',');
      document.getElementById('in-marker').style.left = ((curPH / 14) * 100) + '%';

      const sifat = curPH < 6.8 ? 'Asam' : curPH > 7.2 ? 'Basa' : 'Netral';
      document.getElementById('rin-sifat').textContent = `pH ${curPH.toFixed(1)} · ${sifat}`;
      document.getElementById('rin-poh').textContent = (14 - curPH).toFixed(1);

      const hVal = Math.pow(10, -curPH);
      const ohVal = Math.pow(10, -(14 - curPH));
      document.getElementById('rin-h').textContent = hVal.toExponential(2).replace('e', '×10^') + ' M';
      document.getElementById('rin-oh').textContent = ohVal.toExponential(2).replace('e', '×10^') + ' M';

      tubeMeshes.forEach((t) => {
        const res = getIndicatorColor(t.id, curPH);
        t.liq.material.color.setHex(res.hex);
        t.liq.material.opacity = res.opacity;
      });
      ringMarkers.forEach((r) => { r.ring.visible = r.id === curInd; });

      const sel = getIndicatorColor(curInd, curPH);
      const cssHex = '#' + sel.hex.toString(16).padStart(6, '0');
      const sw = document.getElementById('rin-swatch');
      sw.innerHTML = `<i style="background:${cssHex}"></i><span>${TUBE_INDS.find((x) => x.id === curInd).label}: ${sel.name}</span>`;
    }

    document.getElementById('in-larutan').addEventListener('change', (e) => {
      curPH = Number(e.target.value);
      document.getElementById('in-ph').value = String(curPH);
      updateIndikator();
    });
    document.getElementById('in-ph').addEventListener('input', (e) => {
      curPH = Number(e.target.value);
      updateIndikator();
    });
    document.getElementById('in-ind').addEventListener('change', (e) => {
      curInd = e.target.value;
      updateIndikator();
    });

    updateIndikator();
    vInd.finalize();
  }

  /* =======================================================================
     TAB 3: TITRASI ASAM–BASA 3D + KURVA pH BISEKSI EKSAK
     ======================================================================= */
  const vTit = createViewer({
    stage: 'stage-titrasi',
    dissectable: false,
    cam: { pos: [1.6, 2.7, 5.8], target: [0, 1.5, 0] },
    badge: '🧪 Titrasi Asam–Basa 3D · Gunakan tombol tetes atau Auto-Titrasi'
  });

  if (vTit) {
    vTit.modelRoot.add(makeBench(9, 5));

    // Statif & buret
    const stand = makeGlassware('stand', { scale: 1.0 });
    const burette = makeGlassware('burette', { scale: 1.0 });
    burette.position.set(0, 1.85, 0);
    const buretteLiq = makeLiquidMesh('burette', 0.92, 0xe0f2fe, { scale: 1.0, material: { opacity: 0.55 } });
    buretteLiq.position.y += 1.85;
    vTit.modelRoot.add(stand, burette, buretteLiq);

    // Pengaduk magnetik (magnetic stirrer) berpelat logam, kenop putar & LED + labu Erlenmeyer
    const stirrer = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.18, 1.65),
      makeChemMaterial('ceramic', { color: 0xf1f5f9 })
    );
    stirrer.position.set(0, 0.19, 0);
    const stirPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 0.03, 36),
      makeChemMaterial('metalSteel')
    );
    stirPlate.position.set(0, 0.295, -0.08);
    const stirKnob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.06, 20),
      makeChemMaterial('metalIron')
    );
    stirKnob.rotation.x = Math.PI / 2;
    stirKnob.position.set(0.55, 0.19, 0.84);
    const stirLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    stirLed.position.set(-0.55, 0.19, 0.83);
    const stirBar = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.045, 0.24, 6, 14),
      makeChemMaterial('ceramic', { color: 0xffffff })
    );
    stirBar.rotation.z = Math.PI / 2;
    stirBar.position.set(0, 0.37, 0);

    const flask = makeGlassware('erlenmeyer', { scale: 0.95 });
    flask.position.set(0, 0.31, 0);
    const flaskLiq = makeLiquidMesh('erlenmeyer', 0.45, 0xdbeafe, { scale: 0.95 });
    flaskLiq.position.y += 0.31;
    vTit.modelRoot.add(stirrer, stirPlate, stirKnob, stirLed, stirBar, flask, flaskLiq);

    // Tetesan jatuh dari ujung buret
    const drops = [];
    const dropGeo = new THREE.SphereGeometry(0.042, 12, 10);
    const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85, roughness: 0.05 });

    function spawnDrop() {
      const d = new THREE.Mesh(dropGeo, dropMat);
      d.position.set(0, 1.82, 0);
      d.userData = { vy: 0 };
      vTit.modelRoot.add(d);
      drops.push(d);
    }

    // Perhitungan pH keseimbangan muatan eksak (biseksi 50 iterasi)
    function computeTitrationPH(sken, vb) {
      const Va = 25.0, Ca = 0.10, Cb = 0.10;
      const Vtot = Va + vb;
      const Kw = 1e-14;
      const KaAc = 1.8e-5;
      const KbNH3 = 1.8e-5;
      const KaNH4 = Kw / KbNH3;

      let lo = 0, hi = 14;
      for (let iter = 0; iter < 52; iter++) {
        const mid = 0.5 * (lo + hi);
        const H = Math.pow(10, -mid);
        const OH = Kw / H;
        let f = 0;
        if (sken === 'kuat') {
          const Cl = (Ca * Va) / Vtot;
          const Na = (Cb * vb) / Vtot;
          f = H + Na - OH - Cl;
        } else if (sken === 'lemah') {
          const Cha = (Ca * Va) / Vtot;
          const Na = (Cb * vb) / Vtot;
          const A = Cha * (KaAc / (H + KaAc));
          f = H + Na - OH - A;
        } else {
          // Basa lemah NH3 (25 mL 0.10 M) + HCl (vb mL 0.10 M)
          const Cb0 = (Ca * Va) / Vtot;
          const Cl = (Cb * vb) / Vtot;
          const BH = Cb0 * (H / (H + KaNH4));
          f = H + BH - OH - Cl;
        }
        if (f > 0) lo = mid; else hi = mid;
      }
      return 0.5 * (lo + hi);
    }

    let sken = 'kuat';
    let ind = 'pp';
    let vol = 0.0;
    let autoRun = false;
    let autoAccum = 0;

    const SKEN_META = {
      kuat: { eqStr: '25,0 mL (pH 7,00)', veq: 25.0 },
      lemah: { eqStr: '25,0 mL (pH 8,72)', veq: 25.0 },
      'basa-lemah': { eqStr: '25,0 mL (pH 5,28)', veq: 25.0 }
    };

    function drawTitrationCurve() {
      const cv = document.getElementById('g-titrasi');
      if (!cv) return;
      const rect = cv.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || 600));
      const h = Math.round(rect.height || 205);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = '#07101f';
      ctx.fillRect(0, 0, w, h);
      const padL = 46, padR = 18, padT = 24, padB = 30;
      const plotW = w - padL - padR, plotH = h - padT - padB;
      const xForV = (v) => padL + (v / 50) * plotW;
      const yForP = (p) => padT + ((14 - p) / 14) * plotH;

      // Pita trayek indikator
      const bands = { pp: [8.3, 10.0, 'rgba(219,39,119,0.22)'], btb: [6.0, 7.6, 'rgba(34,197,94,0.20)'], mm: [4.2, 6.2, 'rgba(239,68,68,0.20)'] };
      const b = bands[ind];
      ctx.fillStyle = b[2];
      ctx.fillRect(padL, yForP(b[1]), plotW, yForP(b[0]) - yForP(b[1]));

      // Grid horizontal pH
      ctx.strokeStyle = 'rgba(148,163,184,0.16)';
      ctx.lineWidth = 1;
      [0, 2, 4, 7, 10, 12, 14].forEach((p) => {
        const y = yForP(p);
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(p, padL - 6, y + 3);
      });

      // V_eq vertical line
      ctx.strokeStyle = 'rgba(167,139,250,0.45)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(xForV(25), padT); ctx.lineTo(xForV(25), h - padB); ctx.stroke();
      ctx.setLineDash([]);

      // X ticks
      [0, 10, 20, 25, 30, 40, 50].forEach((v) => {
        ctx.fillStyle = '#cbd5e1';
        ctx.textAlign = 'center';
        ctx.fillText(v + '', xForV(v), h - 10);
      });

      // Full curve guide (faint)
      ctx.strokeStyle = 'rgba(196,181,253,0.28)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let v = 0; v <= 50; v += 0.5) {
        const p = computeTitrationPH(sken, v);
        if (v === 0) ctx.moveTo(xForV(v), yForP(p)); else ctx.lineTo(xForV(v), yForP(p));
      }
      ctx.stroke();

      // Active traced curve up to current vol
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let v = 0; v <= vol + 0.01; v += 0.25) {
        const vv = Math.min(vol, v);
        const p = computeTitrationPH(sken, vv);
        if (v === 0) ctx.moveTo(xForV(vv), yForP(p)); else ctx.lineTo(xForV(vv), yForP(p));
      }
      ctx.stroke();

      // Current point
      const curP = computeTitrationPH(sken, vol);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(xForV(vol), yForP(curP), 5.5, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#ddd6fe';
      ctx.font = 'bold 11px Space Grotesk, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Kurva Titrasi · Pita = Trayek ${ind.toUpperCase()}`, padL + 4, 15);
    }

    function updateTitrationUI() {
      const ph = computeTitrationPH(sken, vol);
      const col = getIndicatorColor(ind, ph);
      flaskLiq.material.color.setHex(col.hex);
      flaskLiq.material.opacity = col.opacity;

      // Update liquid volume visually in flask & burette
      const flaskRatio = 0.36 + (vol / 50) * 0.48;
      flaskLiq.scale.y = flaskRatio / 0.45;
      flaskLiq.position.y = 0.31 + 0.065 * 0.95 + (1.05 * flaskRatio * 0.95) * 0.5;

      const burRatio = Math.max(0.05, 0.92 - (vol / 50) * 0.85);
      buretteLiq.scale.y = burRatio / 0.92;
      buretteLiq.position.y = 1.85 + 0.42 + (2.4 * burRatio) * 0.5;

      document.getElementById('o-tivol').textContent = vol.toFixed(1).replace('.', ',') + ' mL';
      document.getElementById('ti-vol').value = String(vol);
      document.getElementById('rti-ph').textContent = ph.toFixed(2).replace('.', ',');
      document.getElementById('rti-eq').textContent = SKEN_META[sken].eqStr;
      document.getElementById('rti-warna').textContent = col.name;

      const st = Math.abs(vol - 25.0) < 0.26 ? 'TEPAT TITIK EKUIVALEN!'
               : vol < 25.0 ? 'Sebelum Titik Ekuivalen'
               : 'Melewati Titik Ekuivalen (Kelebihan Titran)';
      document.getElementById('rti-status').textContent = st;
      drawTitrationCurve();
    }

    function addVol(dv) {
      vol = Math.min(50, Math.round((vol + dv) * 10) / 10);
      spawnDrop();
      updateTitrationUI();
    }

    document.getElementById('ti-sken').addEventListener('change', (e) => {
      sken = e.target.value; vol = 0; autoRun = false;
      document.getElementById('ti-auto').textContent = '▶ Auto-Titrasi';
      updateTitrationUI();
    });
    document.getElementById('ti-ind').addEventListener('change', (e) => { ind = e.target.value; updateTitrationUI(); });
    document.getElementById('ti-vol').addEventListener('input', (e) => { vol = Number(e.target.value); updateTitrationUI(); });
    document.getElementById('ti-drop').addEventListener('click', () => addVol(0.5));
    document.getElementById('ti-pour').addEventListener('click', () => addVol(2.0));
    document.getElementById('ti-reset').addEventListener('click', () => {
      vol = 0; autoRun = false;
      document.getElementById('ti-auto').textContent = '▶ Auto-Titrasi';
      updateTitrationUI();
    });
    document.getElementById('ti-auto').addEventListener('click', () => {
      autoRun = !autoRun;
      document.getElementById('ti-auto').textContent = autoRun ? '⏸ Jeda Auto' : '▶ Auto-Titrasi';
    });

    window.addEventListener('resize', drawTitrationCurve);
    window.addEventListener('chem3d:tabchange', (e) => {
      if (e.detail && e.detail.tab === 'titrasi') setTimeout(drawTitrationCurve, 40);
    });

    updateTitrationUI();

    let lastT = null;
    vTit.onFrame((t) => {
      const dt = lastT === null ? 0 : Math.min(0.05, t - lastT);
      lastT = t;
      stirBar.rotation.y += dt * 11;

      if (autoRun) {
        autoAccum += dt;
        if (autoAccum > 0.22) {
          autoAccum = 0;
          if (vol < 50) addVol(0.5);
          else {
            autoRun = false;
            document.getElementById('ti-auto').textContent = '▶ Auto-Titrasi';
          }
        }
      }

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.userData.vy += 9.8 * dt;
        d.position.y -= d.userData.vy * dt;
        if (d.position.y <= 0.72) {
          vTit.modelRoot.remove(d);
          drops.splice(i, 1);
        }
      }
    });
    vTit.finalize();
  }

  /* =======================================================================
     TAB 4: KEKUATAN ASAM–BASA (Ka, Kb, alpha) 3D MIKROSKOPIK
     ======================================================================= */
  const vKuat = createViewer({
    stage: 'stage-kekuatan',
    dissectable: false,
    cam: { pos: [0, 1.9, 5.2], target: [0, 0.85, 0] },
    badge: '🔬 Gelas Kiri: HCl (Terion 100%) · Gelas Kanan: Asam Lemah (Dominan HA)'
  });

  if (vKuat) {
    vKuat.modelRoot.add(makeBench(9, 5));

    const KA_DB = {
      hf:      { ka: 6.6e-4, label: 'HF' },
      hcooh:   { ka: 1.8e-4, label: 'HCOOH' },
      ch3cooh: { ka: 1.8e-5, label: 'CH₃COOH' },
      hcn:     { ka: 6.2e-10, label: 'HCN' }
    };

    const gLeft = new THREE.Group(); gLeft.position.set(-1.35, 0.02, 0);
    const gRight = new THREE.Group(); gRight.position.set(1.35, 0.02, 0);
    gLeft.add(makeLiquidMesh('beaker', 0.72, 0xfca5a5, { material: { opacity: 0.25 } }), makeGlassware('beaker'));
    gRight.add(makeLiquidMesh('beaker', 0.72, 0xddd6fe, { material: { opacity: 0.25 } }), makeGlassware('beaker'));
    vKuat.modelRoot.add(gLeft, gRight);

    const particlesL = new THREE.Group();
    const particlesR = new THREE.Group();
    gLeft.add(particlesL);
    gRight.add(particlesR);

    let selAcid = 'ch3cooh';
    let molar = 0.1;

    function buildParticle(ionized, isLeft) {
      const g = new THREE.Group();
      const matH = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.25, roughness: 0.25 });
      const matA = new THREE.MeshStandardMaterial({ color: isLeft ? 0x22c55e : 0x7c3aed, roughness: 0.25 });
      if (ionized) {
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), matH);
        const a = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), matA);
        h.position.set(-0.18, 0.08, 0);
        a.position.set(0.18, -0.08, 0);
        g.add(h, a);
      } else {
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), matH);
        const a = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), matA);
        h.position.set(-0.075, 0, 0);
        a.position.set(0.055, 0, 0);
        g.add(h, a);
      }
      return g;
    }

    function updateKekuatan() {
      const ka = KA_DB[selAcid].ka;
      const phStrong = -Math.log10(molar);
      const hWeak = (-ka + Math.sqrt(ka * ka + 4 * ka * molar)) / 2;
      const phWeak = -Math.log10(hWeak);
      const alphaPct = (hWeak / molar) * 100;

      document.getElementById('o-kkmol').textContent = molar.toFixed(3).replace('.', ',') + ' M';
      document.getElementById('rkk-phkuat').textContent = `${phStrong.toFixed(2).replace('.', ',')} (α = 100%)`;
      document.getElementById('rkk-phlemah').textContent = phWeak.toFixed(2).replace('.', ',');
      document.getElementById('rkk-alpha').textContent = alphaPct < 0.01 ? alphaPct.toExponential(2) + '%' : alphaPct.toFixed(2).replace('.', ',') + '%';
      document.getElementById('rkk-h').textContent = hWeak.toExponential(2).replace('e', '×10^') + ' M';

      while (particlesL.children.length) particlesL.remove(particlesL.children[0]);
      while (particlesR.children.length) particlesR.remove(particlesR.children[0]);

      const totalPairs = Math.max(8, Math.min(22, Math.round(10 + (Math.log10(molar) + 3) * 4)));
      const ionizedRight = Math.max(1, Math.round((alphaPct / 100) * totalPairs));

      for (let i = 0; i < totalPairs; i++) {
        const ang = i * 2.39996;
        const rad = 0.14 + (i % 4) * 0.10;
        const y = 0.18 + ((i + 0.5) / totalPairs) * 0.78;

        const pL = buildParticle(true, true);
        pL.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
        pL.userData = { base: pL.position.clone(), ph: i * 0.9 };
        particlesL.add(pL);

        const pR = buildParticle(i < ionizedRight, false);
        pR.position.set(Math.cos(ang + 1) * rad, y, Math.sin(ang + 1) * rad);
        pR.userData = { base: pR.position.clone(), ph: i * 1.1 };
        particlesR.add(pR);
      }
    }

    document.getElementById('kk-asam').addEventListener('change', (e) => { selAcid = e.target.value; updateKekuatan(); });
    document.getElementById('kk-mol').addEventListener('input', (e) => {
      molar = Math.pow(10, Number(e.target.value));
      updateKekuatan();
    });

    updateKekuatan();

    vKuat.onFrame((t) => {
      [particlesL, particlesR].forEach((grp) => {
        grp.children.forEach((p) => {
          const ph = p.userData.ph;
          p.position.x = p.userData.base.x + Math.sin(t * 2.2 + ph) * 0.05;
          p.position.y = p.userData.base.y + Math.cos(t * 1.8 + ph) * 0.04;
          p.rotation.y = t * 0.9 + ph;
        });
      });
    });
    vKuat.finalize();
  }
});
