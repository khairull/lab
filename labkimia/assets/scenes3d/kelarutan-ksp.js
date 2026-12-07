/* =========================================================================
   LAB KIMIA XI — Adegan 3D Kelarutan & Hasil Kali Kelarutan Ksp (Real PBR Lab)
   1. Gelas Kimia Pelarutan Jenuh 3D (Tak Jenuh -> Jenuh -> Endapan Kristal)
   2. Pencampuran 2 Botol Reagen & Gelas Reaksi Pusat (Qsp vs Ksp)
   3. Efek Ion Senama & pH (2 Gelas Kimia + Plakat 3D Bebas Clipping)
   4. Buret AgNO3 & 3 Lapisan Endapan Bertingkat (AgI, AgBr, AgCl)
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, makeChemMaterial, makeGlassware, makeLiquidMesh,
  makeBench, makeReagentBottle
}) {

  function makeBottleLabelTex(title, sub = 'Reagen Uji Ksp', accent = '#2563eb') {
    const c = document.createElement('canvas'); c.width = 256; c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = accent; ctx.fillRect(0, 0, 256, 44);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(title, 128, 30);
    ctx.fillStyle = '#0f172a'; ctx.font = '600 18px Inter, sans-serif';
    ctx.fillText(sub, 128, 108);
    ctx.strokeStyle = accent; ctx.lineWidth = 5; ctx.strokeRect(4, 4, 248, 184);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makePlaque3D(txt, w = 1.4, h = 0.30) {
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

  /* =======================================================================
     TAB 1: PELARUTAN JENUH & ENDAPAN KRISTAL 3D
     ======================================================================= */
  const vPj = createViewer({
    stage: 'stage-jenuh',
    dissectable: false,
    cam: { pos: [0.3, 2.2, 6.8], target: [0, 1.0, 0] },
    badge: '💎 Pelarutan Jenuh 3D · Geser dosis garam melampaui batas s (100%)'
  });

  if (vPj) {
    vPj.modelRoot.add(makeBench(8.4, 4.8));
    const beaker = makeGlassware('beaker', { scale: 1.25 });
    const liq = makeLiquidMesh('beaker', 0.65, 0x38bdf8, { scale: 1.25, material: { opacity: 0.56 } });

    // Tumpukan kristal garam di dasar gelas
    const moundGrp = new THREE.Group();
    const crystalMat = makeChemMaterial('ceramic', { color: 0xf8fafc, roughness: 0.35 });
    for (let i = 0; i < 20; i++) {
      const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.11 + (i % 3) * 0.03, 0), crystalMat);
      const r = (i % 5) * 0.14;
      const a = i * 1.7;
      c.position.set(Math.cos(a) * r, 0.10 + Math.floor(i / 8) * 0.08, Math.sin(a) * r);
      c.rotation.set(i, i * 0.7, 0);
      moundGrp.add(c);
    }

    // Ion kation & anion bergerak di dalam larutan
    const ions = [];
    for (let i = 0; i < 16; i++) {
      const isCat = i % 2 === 0;
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(isCat ? 0.068 : 0.088, 12, 10),
        new THREE.MeshStandardMaterial({ color: isCat ? 0xc084fc : 0x22c55e, emissive: isCat ? 0x7c3aed : 0x16a34a, emissiveIntensity: 0.35 })
      );
      vPj.modelRoot.add(m);
      ions.push({ m, r: 0.15 + (i % 4) * 0.14, y0: 0.3 + (i % 5) * 0.22, ph: i * 0.9 });
    }

    vPj.modelRoot.add(liq, moundGrp, beaker);

    const SALTS = {
      agcl:    { ksp: 'Ksp = s² = 1,8 × 10⁻¹⁰',  s: '1,34 × 10⁻⁵ M', cCol: 0xf8fafc, lCol: 0xe0f2fe },
      pbi2:    { ksp: 'Ksp = 4s³ = 7,1 × 10⁻⁹',  s: '1,21 × 10⁻³ M', cCol: 0xfacc15, lCol: 0xfef9c3 },
      baso4:   { ksp: 'Ksp = s² = 1,1 × 10⁻¹⁰',  s: '1,05 × 10⁻⁵ M', cCol: 0xf1f5f9, lCol: 0xe0f2fe },
      ag2cro4: { ksp: 'Ksp = 4s³ = 1,1 × 10⁻¹²', s: '6,50 × 10⁻⁵ M', cCol: 0xb91c1c, lCol: 0xfecaca }
    };
    let sKey = 'agcl', pct = 140;

    function updatePjUI() {
      document.getElementById('o-pj').textContent = pct + '%';
      const meta = SALTS[sKey];
      crystalMat.color.setHex(meta.cCol);
      liq.material.color.setHex(meta.lCol);

      const activeIons = Math.min(16, Math.round((Math.min(pct, 100) / 100) * 16));
      ions.forEach((o, i) => { o.m.visible = i < activeIons; });

      if (pct < 100) {
        moundGrp.visible = false;
      } else {
        moundGrp.visible = true;
        const sc = 0.25 + ((pct - 100) / 100) * 0.95;
        moundGrp.scale.set(sc, sc * 0.85, sc);
      }

      document.getElementById('rpj-s').textContent = meta.s;
      document.getElementById('rpj-ksp').textContent = meta.ksp;
      document.getElementById('rpj-stat').textContent =
        pct < 98 ? 'Tak Jenuh (Semua Garam Larut Sempurna)'
        : pct <= 105 ? 'Tepat Jenuh (Batas Maksimum Pelarutan s)'
        : 'Lewat Jenuh (Terbentuk Endapan Kesetimbangan)';
    }

    document.getElementById('pj-garam').addEventListener('change', (e) => { sKey = e.target.value; updatePjUI(); });
    document.getElementById('pj-persen').addEventListener('input', (e) => { pct = Number(e.target.value); updatePjUI(); });
    updatePjUI();

    vPj.onFrame((t) => {
      ions.forEach((o, i) => {
        if (!o.m.visible) return;
        const a = t * 1.1 + o.ph;
        o.m.position.set(Math.cos(a) * o.r, o.y0 + Math.sin(t * 2 + i) * 0.08, Math.sin(a) * o.r);
      });
    });
    vPj.finalize();
  }

  /* =======================================================================
     TAB 2: PREDIKSI Qsp vs Ksp DENGAN 2 BOTOL REAGEN & GELAS REAKSI
     ======================================================================= */
  const vQp = createViewer({
    stage: 'stage-qsp',
    dissectable: false,
    cam: { pos: [0, 2.4, 8.2], target: [0, 1.05, 0] },
    badge: '🔬 Uji Pencampuran Qsp vs Ksp · Amati kejernihan atau endapan gelas tengah'
  });

  if (vQp) {
    vQp.modelRoot.add(makeBench(9.2, 5.0));

    const { group: botL } = makeReagentBottle(
      makeBottleLabelTex('Larutan Kation', 'Ag⁺ / Pb²⁺ / Ba²⁺', '#7c3aed'),
      { capColor: 0x7c3aed, liquidColor: 0xc084fc }
    );
    botL.position.set(-2.35, 0.02, 0);
    const { group: botR } = makeReagentBottle(
      makeBottleLabelTex('Larutan Anion', 'Cl⁻ / I⁻ / SO₄²⁻', '#0284c7'),
      { capColor: 0x0284c7, liquidColor: 0x38bdf8 }
    );
    botR.position.set(2.35, 0.02, 0);

    const beaker = makeGlassware('beaker', { scale: 1.25 });
    const liq = makeLiquidMesh('beaker', 0.65, 0x38bdf8, { scale: 1.25, material: { opacity: 0.56 } });
    const pptDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.80, 0.24, 28),
      makeChemMaterial('ceramic', { color: 0xf8fafc, roughness: 0.72 })
    );
    pptDisc.position.y = 0.14;
    const haze = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.78, 0.95, 24),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.35, depthWrite: false })
    );
    haze.position.y = 0.65;

    vQp.modelRoot.add(botL, botR, liq, pptDisc, haze, beaker);

    const QSP_DATA = {
      agcl:  { ksp: 1.8e-10, stoich: 1, col: 0xf8fafc, name: 'AgCl↓ Putih' },
      pbi2:  { ksp: 7.1e-9,  stoich: 2, col: 0xfacc15, name: 'PbI₂↓ Kuning Emas' },
      baso4: { ksp: 1.1e-10, stoich: 1, col: 0xf1f5f9, name: 'BaSO₄↓ Putih' },
      caco3: { ksp: 3.3e-9,  stoich: 1, col: 0xf8fafc, name: 'CaCO₃↓ Putih' }
    };
    let qKey = 'agcl', logC1 = -4, logC2 = -4;

    function fmtSci(v) {
      const exp = Math.floor(Math.log10(v));
      const mant = v / Math.pow(10, exp);
      return `${mant.toFixed(1).replace('.', ',')} × 10^${exp}`;
    }

    function updateQpUI() {
      const c1 = Math.pow(10, logC1);
      const c2 = Math.pow(10, logC2);
      document.getElementById('o-qpc1').textContent = fmtSci(c1) + ' M';
      document.getElementById('o-qpc2').textContent = fmtSci(c2) + ' M';

      const meta = QSP_DATA[qKey];
      const qsp = meta.stoich === 2 ? c1 * c2 * c2 : c1 * c2;
      const isPpt = qsp > meta.ksp;
      const isSat = Math.abs(Math.log10(qsp / meta.ksp)) < 0.15;

      pptDisc.material.color.setHex(meta.col);
      haze.material.color.setHex(meta.col);
      pptDisc.visible = isPpt;
      haze.visible = isPpt;
      if (isPpt) {
        const excess = Math.min(1, Math.log10(qsp / meta.ksp) / 6);
        pptDisc.scale.y = 0.4 + excess * 1.4;
        haze.material.opacity = 0.18 + excess * 0.42;
      }

      document.getElementById('rqp-qsp').textContent = fmtSci(qsp);
      document.getElementById('rqp-cmp').textContent = isPpt ? 'Qsp > Ksp' : isSat ? 'Qsp ≈ Ksp' : 'Qsp < Ksp';
      document.getElementById('rqp-pred').textContent =
        isPpt ? `TERBENTUK ENDAPAN (${meta.name})`
        : isSat ? 'Tepat Jenuh (Batas Kritis)'
        : 'LARUTAN JERNIH (Tidak Mengendap)';
    }

    document.getElementById('qp-garam').addEventListener('change', (e) => { qKey = e.target.value; updateQpUI(); });
    document.getElementById('qp-c1').addEventListener('input', (e) => { logC1 = Number(e.target.value); updateQpUI(); });
    document.getElementById('qp-c2').addEventListener('input', (e) => { logC2 = Number(e.target.value); updateQpUI(); });
    updateQpUI();
    vQp.finalize();
  }

  /* =======================================================================
     TAB 3: EFEK ION SENAMA & PH (2 GELAS KIMIA + PLAKAT DEPAN)
     ======================================================================= */
  const vIs = createViewer({
    stage: 'stage-senama',
    dissectable: false,
    cam: { pos: [0, 2.45, 7.8], target: [0, 0.95, 0] },
    badge: '⬇️ Efek Ion Senama 3D · Gelas kanan mengandung ion sejenis / basa berlebih'
  });

  if (vIs) {
    vIs.modelRoot.add(makeBench(8.8, 5.0));

    function makeCompBeaker(xPos, labelTxt) {
      const grp = new THREE.Group();
      grp.position.set(xPos, 0.02, 0);
      const glass = makeGlassware('beaker', { scale: 1.08 });
      const liq = makeLiquidMesh('beaker', 0.62, 0x38bdf8, { scale: 1.08, material: { opacity: 0.56 } });
      const ppt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.72, 0.70, 0.16, 24),
        makeChemMaterial('ceramic', { color: 0xf8fafc, roughness: 0.72 })
      );
      ppt.position.y = 0.09;
      const plaque = makePlaque3D(labelTxt, 1.48, 0.30);
      plaque.position.set(0, 0.16, 1.08);
      plaque.rotation.x = -0.25;
      grp.add(liq, ppt, glass, plaque);
      vIs.modelRoot.add(grp);
      return ppt;
    }

    const pptAir = makeCompBeaker(-1.75, 'Air Murni (s₀)');
    const pptIon = makeCompBeaker(1.75, "Ion Senama (s')");

    let mode = 'agcl', sliderVal = 0.10;
    function updateIsUI() {
      if (mode === 'agcl') {
        document.getElementById('l-isval').firstChild.textContent = 'Konsentrasi [NaCl] (Ion Senama Cl⁻) ';
        document.getElementById('o-isval').textContent = sliderVal.toFixed(2).replace('.', ',') + ' M';
        const s0 = 1.34e-5;
        const s1 = 1.8e-10 / sliderVal;
        const factor = Math.round(s0 / s1);
        document.getElementById('ris-s0').textContent = '1,34 × 10⁻⁵ M';
        document.getElementById('ris-s1').textContent = `${s1.toExponential(2).replace('.', ',')} M`;
        document.getElementById('ris-drop').textContent = `Menyusut ~${factor.toLocaleString('id-ID')}× lebih kecil!`;
        pptAir.scale.y = 0.65;
        pptIon.scale.y = 0.95 + sliderVal * 2.1;
      } else {
        const pH = 7.0 + sliderVal * 6.0; // pH 7.06..13.0
        const oh = Math.pow(10, pH - 14);
        const s0 = Math.cbrt(5.6e-12 / 4); // ~1.12e-4
        const s1 = 5.6e-12 / (oh * oh);
        document.getElementById('l-isval').firstChild.textContent = 'Nilai pH Larutan (Mengatur [OH⁻]) ';
        document.getElementById('o-isval').textContent = 'pH ' + pH.toFixed(1).replace('.', ',');
        document.getElementById('ris-s0').textContent = `${s0.toExponential(2).replace('.', ',')} M (Air Netral)`;
        document.getElementById('ris-s1').textContent = `${s1.toExponential(2).replace('.', ',')} M`;
        document.getElementById('ris-drop').textContent = pH > 10.5 ? 'Endapan Mg(OH)₂ menebal tajam!' : 'Kelarutan relatif tinggi di pH rendah';
        pptAir.scale.y = 0.65;
        pptIon.scale.y = 0.75 + sliderVal * 2.3;
      }
    }

    document.getElementById('is-mode').addEventListener('change', (e) => { mode = e.target.value; updateIsUI(); });
    document.getElementById('is-val').addEventListener('input', (e) => { sliderVal = Number(e.target.value); updateIsUI(); });
    updateIsUI();
    vIs.finalize();
  }

  /* =======================================================================
     TAB 4: PENGENDAPAN BERTINGKAT (BURET AgNO3 + 3 LAPISAN ENDAPAN)
     ======================================================================= */
  const vPb = createViewer({
    stage: 'stage-bertingkat',
    dissectable: false,
    cam: { pos: [0.4, 2.7, 9.6], target: [0, 2.05, 0] },
    badge: '🎨 Pengendapan Bertingkat 3D · Urutan Ksp terkecil mengendap dulu (AgI → AgBr → AgCl)'
  });

  if (vPb) {
    vPb.modelRoot.add(makeBench(8.8, 5.0));

    // Statif + buret meneteskan AgNO3 di atas gelas kimia
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 1.0), makeChemMaterial('metalIron'));
    standBase.position.set(-0.7, 0.04, -0.35);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.85, 14), makeChemMaterial('metalSteel'));
    pole.position.set(-1.15, 1.95, -0.35);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.08), makeChemMaterial('metalIron'));
    arm.position.set(-0.55, 2.85, -0.18);
    const burette = makeGlassware('burette', { scale: 0.85 });
    burette.position.set(0, 1.75, 0);

    const beaker = makeGlassware('beaker', { scale: 1.18 });
    const liq = makeLiquidMesh('beaker', 0.62, 0x38bdf8, { scale: 1.18, material: { opacity: 0.50 } });

    // 3 lapisan endapan bertingkat di dasar gelas
    const layerAgI = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.75, 0.14, 24),
      makeChemMaterial('ceramic', { color: 0xfef08a, roughness: 0.72 })
    );
    layerAgI.position.y = 0.08;

    const layerAgBr = new THREE.Mesh(
      new THREE.CylinderGeometry(0.77, 0.76, 0.14, 24),
      makeChemMaterial('ceramic', { color: 0xfde68a, roughness: 0.74 })
    );
    layerAgBr.position.y = 0.22;

    const layerAgCl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.77, 0.14, 24),
      makeChemMaterial('ceramic', { color: 0xf8fafc, roughness: 0.72 })
    );
    layerAgCl.position.y = 0.36;

    vPb.modelRoot.add(standBase, pole, arm, burette, liq, layerAgI, layerAgBr, layerAgCl, beaker);

    let logAg = -11.0;
    function updatePbUI() {
      const ag = Math.pow(10, logAg);
      const exp = Math.floor(Math.log10(ag));
      const mant = ag / Math.pow(10, exp);
      document.getElementById('o-pbag').textContent = `${mant.toFixed(1).replace('.', ',')} × 10^${exp} M`;

      const hasAgI  = ag > 8.3e-16;
      const hasAgBr = ag > 5.0e-12;
      const hasAgCl = ag > 1.8e-9;

      layerAgI.visible = hasAgI;
      layerAgBr.visible = hasAgBr;
      layerAgCl.visible = hasAgCl;

      document.getElementById('rpb-agi').textContent = hasAgI ? 'Mengendap ↓ (Kuning Pucat)' : 'Belum Mengendap';
      document.getElementById('rpb-agbr').textContent = hasAgBr ? 'Mengendap ↓ (Krem)' : 'Belum Mengendap (Br⁻ Larut)';
      document.getElementById('rpb-agcl').textContent = hasAgCl ? 'Mengendap ↓ (Putih)' : 'Belum Mengendap (Cl⁻ Larut)';
    }

    document.getElementById('pb-logag').addEventListener('input', (e) => { logAg = Number(e.target.value); updatePbUI(); });
    updatePbUI();
    vPb.finalize();
  }
});
