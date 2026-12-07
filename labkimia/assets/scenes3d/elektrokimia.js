/* =========================================================================
   LAB KIMIA XII — Adegan 3D Elektrokimia (Real PBR Lab)
   1. Sel Volta Daniell 3D Lepas-Pasang (5 Komponen + Aliran Elektron & Voltmeter)
   2. Deret Volta & Pengukur Potensial Sel Standar (E°sel) 3D
   3. Sel Elektrolisis Penyepuhan Logam 3D (Hukum Faraday)
   4. Simulasi Korosi 4 Paku Besi 3D & Proteksi Katodik Anoda Korban Mg
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, makeChemMaterial, makeGlassware, makeLiquidMesh, makeBench
}) {

  function makePlaque3D(txt, w = 1.5, h = 0.28) {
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
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    face.position.z = 0.025;
    g.add(back, face);
    return g;
  }

  function makeVoltmeterBox() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.88, 0.56), makeChemMaterial('metalIron', { color: 0x1e293b }));
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.54), new THREE.MeshBasicMaterial({ map: tex }));
    screen.position.set(0, 0.04, 0.285);
    g.add(body, screen);

    function setVoltage(vStr) {
      ctx.fillStyle = '#062018'; ctx.fillRect(0, 0, 256, 128);
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 4; ctx.strokeRect(4, 4, 248, 120);
      ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 20px Inter, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('VOLTMETER DC', 128, 32);
      ctx.fillStyle = '#34d399'; ctx.font = 'bold 48px JetBrains Mono, monospace';
      ctx.fillText(vStr, 128, 92);
      tex.needsUpdate = true;
    }
    setVoltage('+1.10 V');
    return { group: g, setVoltage };
  }

  /* =======================================================================
     TAB 1: SEL VOLTA DANIELL 3D (5 KOMPONEN LEPAS-PASANG)
     ======================================================================= */
  const vVl = createViewer({
    stage: 'stage-volta',
    partList: 'parts-volta',
    inspector: 'insp-volta',
    challenge: 'chal-volta',
    toolbar: 'tb-volta',
    dissectable: true,
    cam: { pos: [0.3, 2.75, 9.6], target: [0, 1.35, 0] },
    badge: '🔋 Sel Volta Daniell 3D · Klik komponen untuk inspeksi & uji jembatan garam'
  });

  if (vVl) {
    vVl.modelRoot.add(makeBench(9.4, 5.2));

    // Gelas kaca tetap di meja (wadah luar)
    const glassL = makeGlassware('beaker', { scale: 1.05 }); glassL.position.set(-1.9, 0.02, 0);
    const glassR = makeGlassware('beaker', { scale: 1.05 }); glassR.position.set(1.9, 0.02, 0);
    vVl.modelRoot.add(glassL, glassR);

    // 1. Anoda Zn (-)
    const gZn = new THREE.Group();
    const plateZn = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.65, 0.14), makeChemMaterial('metalZinc'));
    plateZn.position.set(-2.15, 0.95, 0);
    gZn.add(plateZn);

    // 2. Katoda Cu (+)
    const gCu = new THREE.Group();
    const plateCu = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.65, 0.14), makeChemMaterial('metalCopper'));
    plateCu.position.set(2.15, 0.95, 0);
    gCu.add(plateCu);

    // 3. Jembatan Garam (pipa U kaca berisi agar KNO3)
    const gBridge = new THREE.Group();
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.45, 0.55, 0),
      new THREE.Vector3(-1.35, 1.78, 0),
      new THREE.Vector3(0, 1.85, 0),
      new THREE.Vector3(1.35, 1.78, 0),
      new THREE.Vector3(1.45, 0.55, 0)
    ]);
    const bPipe = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 28, 0.16, 16, false), makeChemMaterial('glass', { opacity: 0.42 }));
    const bAgar = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 28, 0.11, 14, false), new THREE.MeshStandardMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.72 }));
    gBridge.add(bAgar, bPipe);

    // 4. Voltmeter & Kabel Penghubung
    const gVolt = new THREE.Group();
    const vm = makeVoltmeterBox();
    vm.group.position.set(0, 2.75, -0.2);
    const wCurveL = new THREE.CatmullRomCurve3([new THREE.Vector3(-2.15, 1.78, 0), new THREE.Vector3(-1.4, 2.65, -0.1), new THREE.Vector3(-0.72, 2.75, -0.2)]);
    const wCurveR = new THREE.CatmullRomCurve3([new THREE.Vector3(0.72, 2.75, -0.2), new THREE.Vector3(1.4, 2.65, -0.1), new THREE.Vector3(2.15, 1.78, 0)]);
    const wireL = new THREE.Mesh(new THREE.TubeGeometry(wCurveL, 18, 0.035, 10, false), makeChemMaterial('rubber', { color: 0x334155 }));
    const wireR = new THREE.Mesh(new THREE.TubeGeometry(wCurveR, 18, 0.035, 10, false), makeChemMaterial('rubber', { color: 0xdc2626 }));
    gVolt.add(vm.group, wireL, wireR);

    // 5. Larutan Elektrolit ZnSO4 & CuSO4
    const gSol = new THREE.Group();
    const liqL = makeLiquidMesh('beaker', 0.62, 0xe2e8f0, { scale: 1.05, material: { opacity: 0.56 } }); liqL.position.set(-1.9, 0.02, 0);
    const liqR = makeLiquidMesh('beaker', 0.62, 0x0284c7, { scale: 1.05, material: { opacity: 0.72 } }); liqR.position.set(1.9, 0.02, 0);
    gSol.add(liqL, liqR);

    // Partikel elektron bergerak di kabel atas
    const eCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.15, 1.80, 0),
      new THREE.Vector3(-1.2, 2.72, -0.1),
      new THREE.Vector3(0, 2.82, -0.2),
      new THREE.Vector3(1.2, 2.72, -0.1),
      new THREE.Vector3(2.15, 1.80, 0)
    ]);
    const eDots = [];
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      vVl.modelRoot.add(m);
      eDots.push({ m, ph: i / 10 });
    }

    vVl.registerPart({
      id: 'anoda-zn', mesh: gZn, nameId: 'Anoda Seng (Zn, Kutub −)', formula: 'Zn(s) → Zn²⁺ + 2e⁻ · E°=−0,76 V', layer: 'Oksidasi (−)', color: '#94a3b8',
      pinAnchor: [-2.35, 1.80, 0], explodeVec: [-0.8, 0.5, 0.2], detachVec: [-1.4, 1.1, 0.4],
      structure: 'Lempeng logam seng tempat terjadinya reaksi oksidasi pelepasan elektron.',
      func: 'Sumber elektron aliran listrik sehingga massanya berangsur berkurang larut menjadi ion Zn²⁺.',
      clinical: 'Kutub negatif Sel Volta karena merupakan sumber elektron.'
    });
    vVl.registerPart({
      id: 'katoda-cu', mesh: gCu, nameId: 'Katoda Tembaga (Cu, Kutub +)', formula: 'Cu²⁺ + 2e⁻ → Cu(s) · E°=+0,34 V', layer: 'Reduksi (+)', color: '#d97706',
      pinAnchor: [2.35, 1.80, 0], explodeVec: [0.8, 0.5, 0.2], detachVec: [1.4, 1.1, 0.4],
      structure: 'Lempeng logam tembaga tempat terjadinya reduksi ion Cu²⁺ menerima elektron dari kawat.',
      func: 'Menghasilkan endapan tembaga baru sehingga massa katoda makin bertambah.',
      clinical: 'Katoda pada Sel Volta selalu bertanda kutub positif (+).'
    });
    vVl.registerPart({
      id: 'jembatan-garam', mesh: gBridge, nameId: 'Jembatan Garam (KNO₃)', formula: 'Penyeimbang Kation & Anion', layer: 'Sirkuit Dalam', color: '#facc15',
      pinAnchor: [0, 1.90, 0.25], explodeVec: [0, 0.65, 0.6], detachVec: [0, 1.2, 0.9],
      structure: 'Tabung U berisi gel agar jenuh garam netral seperti KNO₃ atau Na₂SO₄.',
      func: 'Menyeimbangkan kelebihan muatan positif di anoda (oleh NO₃⁻) dan kelebihan muatan negatif di katoda (oleh K⁺).',
      clinical: 'Tanpa jembatan garam, arus listrik terhenti seketika (0,00 V).'
    });
    vVl.registerPart({
      id: 'voltmeter', mesh: gVolt, nameId: 'Voltmeter & Kawat Luar', formula: 'E°sel = 1,10 V (Spontan)', layer: 'Sirkuit Luar', color: '#10b981',
      pinAnchor: [0, 3.25, -0.2], explodeVec: [0, 0.95, -0.3], detachVec: [0, 1.35, -0.5],
      structure: 'Alat ukur beda potensial listrik terhubung kawat konduktor antara anoda dan katoda.',
      func: 'Menunjukkan besarnya GGL sel: +0,34 − (−0,76) = +1,10 V.',
      clinical: 'Aliran elektron mengalir pada kawat luar dari anoda Zn menuju katoda Cu.'
    });
    vVl.registerPart({
      id: 'larutan-elektrolit', mesh: gSol, nameId: 'Larutan Elektrolit (ZnSO₄ & CuSO₄)', formula: 'Medium Ion 1,0 M (25 °C)', layer: 'Fase Cair', color: '#38bdf8',
      pinAnchor: [-1.9, 0.62, 0.65], explodeVec: [0, -0.2, 0.7], detachVec: [0, 0.4, 1.1],
      structure: 'Larutan bening ZnSO₄ di ruang anoda dan larutan biru CuSO₄ di ruang katoda.',
      func: 'Menyediakan ion-ion bebas bergerak dan ion Cu²⁺ yang direduksi di katoda.',
      clinical: 'Seiring sel bekerja, warna biru Cu²⁺ memudar karena tereduksi menjadi Cu.'
    });

    let bridgeOn = true;
    document.getElementById('vl-bridge').addEventListener('change', (e) => {
      bridgeOn = e.target.checked;
      gBridge.visible = bridgeOn;
      vm.setVoltage(bridgeOn ? '+1.10 V' : '0.00 V');
      document.getElementById('rvl-v').textContent = bridgeOn
        ? '1,10 V (Arus Mengalir Zn → Cu)'
        : '0,00 V (Rangkaian Terputus Tanpa Jembatan Garam!)';
    });

    vVl.onFrame((t) => {
      eDots.forEach((d) => {
        d.m.visible = bridgeOn;
        if (!bridgeOn) return;
        const pos = eCurve.getPointAt((t * 0.35 + d.ph) % 1);
        d.m.position.copy(pos);
      });
    });
    vVl.finalize();
  }

  /* =======================================================================
     TAB 2: DERET VOLTA & POTENSIAL SEL STANDAR
     ======================================================================= */
  const vDv = createViewer({
    stage: 'stage-deret',
    dissectable: false,
    cam: { pos: [0, 2.55, 8.8], target: [0, 1.3, 0] },
    badge: '⚡ Deret Volta 3D · Arah elektron & elektroda otomatis sesuai nilai E°'
  });

  if (vDv) {
    vDv.modelRoot.add(makeBench(9.0, 5.0));

    const glL = makeGlassware('beaker', { scale: 1.0 }); glL.position.set(-1.95, 0.02, 0);
    const glR = makeGlassware('beaker', { scale: 1.0 }); glR.position.set(1.95, 0.02, 0);
    const lqL = makeLiquidMesh('beaker', 0.62, 0x38bdf8, { scale: 1.0, material: { opacity: 0.56 } }); lqL.position.set(-1.95, 0.02, 0);
    const lqR = makeLiquidMesh('beaker', 0.62, 0x38bdf8, { scale: 1.0, material: { opacity: 0.56 } }); lqR.position.set(1.95, 0.02, 0);
    const elL = new THREE.Mesh(new THREE.BoxGeometry(0.40, 1.60, 0.14), makeChemMaterial('metalZinc')); elL.position.set(-1.95, 0.92, 0);
    const elR = new THREE.Mesh(new THREE.BoxGeometry(0.40, 1.60, 0.14), makeChemMaterial('metalCopper')); elR.position.set(1.95, 0.92, 0);

    const dvVm = makeVoltmeterBox();
    dvVm.group.position.set(0, 2.65, 0);
    const dvCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.95, 1.74, 0),
      new THREE.Vector3(-1.1, 2.55, 0),
      new THREE.Vector3(1.1, 2.55, 0),
      new THREE.Vector3(1.95, 1.74, 0)
    ]);
    const dvWire = new THREE.Mesh(new THREE.TubeGeometry(dvCurve, 28, 0.035, 10, false), makeChemMaterial('rubber'));
    const dvDots = [];
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      vDv.modelRoot.add(m);
      dvDots.push({ m, ph: i / 8 });
    }
    vDv.modelRoot.add(lqL, lqR, glL, glR, elL, elR, dvWire, dvVm.group);

    const E0 = {
      Mg: { v: -2.37, col: 0xe2e8f0, sol: 0xf1f5f9, ion: 'Mg²⁺' },
      Al: { v: -1.66, col: 0xcbd5e1, sol: 0xf1f5f9, ion: 'Al³⁺' },
      Zn: { v: -0.76, col: 0x94a3b8, sol: 0xe2e8f0, ion: 'Zn²⁺' },
      Fe: { v: -0.44, col: 0x475569, sol: 0x86efac, ion: 'Fe²⁺' },
      Pb: { v: -0.13, col: 0x64748b, sol: 0xe2e8f0, ion: 'Pb²⁺' },
      Cu: { v: +0.34, col: 0xd97706, sol: 0x0284c7, ion: 'Cu²⁺' },
      Ag: { v: +0.80, col: 0xf8fafc, sol: 0xe0f2fe, ion: 'Ag⁺' }
    };
    let mL = 'Zn', mR = 'Cu', dirFlow = 1;

    function updateDvUI() {
      const a = E0[mL], b = E0[mR];
      elL.material.color.setHex(a.col); lqL.material.color.setHex(a.sol);
      elR.material.color.setHex(b.col); lqR.material.color.setHex(b.sol);

      const eSel = Math.abs(a.v - b.v);
      dvVm.setVoltage(`+${eSel.toFixed(2)} V`);

      if (mL === mR) {
        dirFlow = 0;
        document.getElementById('rdv-e0').textContent = '0,00 V (Elektroda Identik)';
        document.getElementById('rdv-ak').textContent = 'Tidak ada beda potensial';
        document.getElementById('rdv-not').textContent = `${mL} | ${a.ion} || ${a.ion} | ${mL}`;
      } else {
        const leftIsAnode = a.v < b.v;
        dirFlow = leftIsAnode ? 1 : -1;
        const an = leftIsAnode ? mL : mR, anIon = leftIsAnode ? a.ion : b.ion;
        const kt = leftIsAnode ? mR : mL, ktIon = leftIsAnode ? b.ion : a.ion;
        document.getElementById('rdv-e0').textContent = `+${eSel.toFixed(2).replace('.', ',')} V (Spontan · Elektron ${an} → ${kt})`;
        document.getElementById('rdv-ak').textContent = `Anoda (−): ${an} · Katoda (+): ${kt}`;
        document.getElementById('rdv-not').textContent = `${an}(s) | ${anIon}(aq) || ${ktIon}(aq) | ${kt}(s)`;
      }
    }

    document.getElementById('dv-l').addEventListener('change', (e) => { mL = e.target.value; updateDvUI(); });
    document.getElementById('dv-r').addEventListener('change', (e) => { mR = e.target.value; updateDvUI(); });
    updateDvUI();

    vDv.onFrame((t) => {
      dvDots.forEach((d) => {
        d.m.visible = dirFlow !== 0;
        if (dirFlow === 0) return;
        const u = dirFlow > 0 ? ((t * 0.35 + d.ph) % 1) : (1 - ((t * 0.35 + d.ph) % 1));
        d.m.position.copy(dvCurve.getPointAt(u));
      });
    });
    vDv.finalize();
  }

  /* =======================================================================
     TAB 3: SEL ELEKTROLISIS & HUKUM FARADAY 3D
     ======================================================================= */
  const vEl = createViewer({
    stage: 'stage-elektro',
    dissectable: false,
    cam: { pos: [0, 2.45, 7.8], target: [0, 1.15, 0] },
    badge: '⚙️ Elektrolisis Penyepuhan 3D · Pelapisan logam katoda sesuai Hukum Faraday'
  });

  if (vEl) {
    vEl.modelRoot.add(makeBench(8.8, 5.0));

    const bath = makeGlassware('beaker', { scale: 1.38 });
    const bathLiq = makeLiquidMesh('beaker', 0.66, 0x0284c7, { scale: 1.38, material: { opacity: 0.65 } });
    const anode = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.55, 0.14), makeChemMaterial('metalCopper'));
    anode.position.set(-0.45, 1.05, 0);
    const cathodeCore = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.55, 0.14), makeChemMaterial('metalIron'));
    cathodeCore.position.set(0.45, 1.05, 0);
    const coatLayer = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.10, 0.18), makeChemMaterial('metalCopper'));
    coatLayer.position.set(0.45, 0.80, 0);

    // Sumber Daya DC di kanan
    const psu = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.05, 0.95), makeChemMaterial('metalIron', { color: 0x0f172a }));
    psu.position.set(2.35, 0.54, 0);
    const pL = makePlaque3D('Anoda (+) / Katoda (−)', 2.0, 0.28);
    pL.position.set(0, 0.16, 1.25); pL.rotation.x = -0.25;

    vEl.modelRoot.add(bathLiq, anode, cathodeCore, coatLayer, bath, psu, pL);

    const EL_DATA = {
      cu: { ar: 63.5, z: 2, sym: 'Cu', col: 0xd97706, sol: 0x0284c7, rx: 'Cu²⁺(aq) + 2e⁻ → Cu(s)' },
      ag: { ar: 108,  z: 1, sym: 'Ag', col: 0xf8fafc, sol: 0xe0f2fe, rx: 'Ag⁺(aq) + e⁻ → Ag(s)' },
      ni: { ar: 58.7, z: 2, sym: 'Ni', col: 0xa1b0c4, sol: 0x22c55e, rx: 'Ni²⁺(aq) + 2e⁻ → Ni(s)' },
      cr: { ar: 52.0, z: 3, sym: 'Cr', col: 0xe2e8f0, sol: 0x8b5cf6, rx: 'Cr³⁺(aq) + 3e⁻ → Cr(s)' }
    };
    let elKey = 'cu', arus = 5.0, menit = 30;

    function updateElUI() {
      const m = EL_DATA[elKey];
      const detik = menit * 60;
      const q = arus * detik;
      const faraday = q / 96500;
      const w = (m.ar / m.z) * faraday;

      document.getElementById('o-elarus').textContent = arus.toFixed(1).replace('.', ',') + ' A';
      document.getElementById('o-elwaktu').textContent = `${menit} menit (${detik.toLocaleString('id-ID')} s)`;
      document.getElementById('rel-q').textContent = `${q.toLocaleString('id-ID')} C (${faraday.toFixed(3).replace('.', ',')} F)`;
      document.getElementById('rel-w').textContent = `${w.toFixed(2).replace('.', ',')} gram ${m.sym}`;
      document.getElementById('rel-kat').textContent = m.rx;

      anode.material.color.setHex(m.col);
      coatLayer.material.color.setHex(m.col);
      bathLiq.material.color.setHex(m.sol);

      const factor = THREE.MathUtils.clamp(w / 15, 0.15, 1.0);
      coatLayer.scale.set(1 + factor * 0.45, 1, 1 + factor * 0.45);
      anode.scale.x = Math.max(0.45, 1.0 - factor * 0.45);
    }

    document.getElementById('el-logam').addEventListener('change', (e) => { elKey = e.target.value; updateElUI(); });
    document.getElementById('el-arus').addEventListener('input', (e) => { arus = Number(e.target.value); updateElUI(); });
    document.getElementById('el-waktu').addEventListener('input', (e) => { menit = Number(e.target.value); updateElUI(); });
    updateElUI();
    vEl.finalize();
  }

  /* =======================================================================
     TAB 4: KOROSI 4 PAKU BESI 3D & ANODA KORBAN Mg
     ======================================================================= */
  const vKr = createViewer({
    stage: 'stage-korosi',
    dissectable: false,
    cam: { pos: [0, 2.4, 8.8], target: [0, 0.9, 0] },
    badge: '🛡️ Korosi 4 Paku Besi 3D · Bandingkan laju karat vs proteksi cat & pita Mg'
  });

  if (vKr) {
    vKr.modelRoot.add(makeBench(9.2, 5.0));

    const NAILS = [
      { id: 'lembap', label: '1. Lembap',  x: -2.4, rustRate: 0.65, colLiq: 0x38bdf8, hasMg: false, painted: false },
      { id: 'garam',  label: '2. NaCl',    x: -0.8, rustRate: 1.00, colLiq: 0xe0f2fe, hasMg: false, painted: false },
      { id: 'cat',    label: '3. Cat/Oli', x:  0.8, rustRate: 0.00, colLiq: 0x38bdf8, hasMg: false, painted: true },
      { id: 'mg',     label: '4. Pita Mg', x:  2.4, rustRate: 0.00, colLiq: 0x38bdf8, hasMg: true,  painted: false }
    ];

    const nailRigs = [];
    NAILS.forEach((n) => {
      const grp = new THREE.Group();
      grp.position.set(n.x, 0.02, 0);
      const tube = makeGlassware('testtube', { scale: 1.15 });
      const liq = makeLiquidMesh('testtube', 0.55, n.colLiq, { scale: 1.15, material: { opacity: 0.52 } });

      // Paku besi di dalam tabung
      const nailMat = n.painted
        ? new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.28, clearcoat: 0.8 })
        : makeChemMaterial('metalIron');
      const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.015, 1.35, 14), nailMat);
      nail.position.y = 0.78;
      nail.rotation.z = -0.14;
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16), nailMat);
      head.position.set(0.09, 1.44, 0);
      head.rotation.z = -0.14;

      // Selubung karat oranye-coklat
      const rustMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.92, transparent: true, opacity: 0.0 });
      const rust = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.032, 1.10, 14), rustMat);
      rust.position.y = 0.68;
      rust.rotation.z = -0.14;

      let mgCoil = null;
      if (n.hasMg) {
        mgCoil = new THREE.Mesh(
          new THREE.TorusGeometry(0.08, 0.026, 10, 20),
          makeChemMaterial('metalSilver')
        );
        mgCoil.position.set(-0.02, 0.55, 0);
        mgCoil.rotation.x = Math.PI / 2;
        grp.add(mgCoil);
      }

      const plaque = makePlaque3D(n.label, 1.18, 0.28);
      plaque.position.set(0, 0.16, 1.05);
      plaque.rotation.x = -0.25;

      grp.add(liq, nail, head, rust, tube, plaque);
      vKr.modelRoot.add(grp);
      nailRigs.push({ meta: n, rustMat, mgCoil });
    });

    let hari = 20;
    function updateKrUI() {
      document.getElementById('o-krhari').textContent = hari + ' Hari';
      const frac = hari / 30;
      nailRigs.forEach((r) => {
        r.rustMat.opacity = Math.min(0.95, frac * r.meta.rustRate);
        if (r.mgCoil) r.mgCoil.scale.setScalar(1.0 - frac * 0.35);
      });
      document.getElementById('rkr-1').textContent = hari < 4 ? 'Masih bersih' : `Berkarat ${Math.round(frac * 65)}%`;
      document.getElementById('rkr-2').textContent = hari < 2 ? 'Baru mulai teroksidasi' : `Korosi parah ${Math.round(frac * 100)}%`;
      document.getElementById('rkr-3').textContent = '0% Karat (Lapisan kedap udara & air)';
      document.getElementById('rkr-4').textContent = '0% Karat Besi (Pita Mg terkikis berkorban)';
    }

    document.getElementById('kr-hari').addEventListener('input', (e) => { hari = Number(e.target.value); updateKrUI(); });
    updateKrUI();
    vKr.finalize();
  }
});
