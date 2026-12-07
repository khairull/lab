/* =========================================================================
   LAB KIMIA XII — Adegan 3D Kimia Unsur & Senyawa Kompleks (Real PBR Lab)
   1. Uji Nyala Logam Alkali & Alkali Tanah 3D (Bunsen + Nikrom + Sprite Pendar)
   2. Wujud Fisis Halogen (F2-I2) & Tabung Pendar Gas Mulia (He-Kr)
   3. Tren Periodik Periode 3 & Warna 7 Ion Transisi Periode 4
   4. Geometri Ruang Ion Kompleks 3D (Linear, Tetrahedral, Planar, Oktahedral)
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, makeChemMaterial, makeAtom, makeBond, makeGlassware,
  makeLiquidMesh, makeBench, makeShowcasePedestal, makeBunsenBurner, makeReagentBottle
}) {

  function makeBottleLabelTex(title, sub = 'Garam Uji Klorida', accent = '#6d28d9') {
    const c = document.createElement('canvas'); c.width = 256; c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = accent; ctx.fillRect(0, 0, 256, 44);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(title, 128, 30);
    ctx.fillStyle = '#0f172a'; ctx.font = '600 18px Inter, sans-serif';
    ctx.fillText(sub, 128, 108);
    ctx.strokeStyle = accent; ctx.lineWidth = 5; ctx.strokeRect(4, 4, 248, 184);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makePlaque3D(txt, w = 1.25, h = 0.28) {
    const c = document.createElement('canvas'); c.width = 280; c.height = 80;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0b1f38'; ctx.fillRect(0, 0, 280, 80);
    ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 276, 76);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 24px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(txt, 140, 48);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group();
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.04, 0.045), makeChemMaterial('metalIron', { color: 0x0f172a }));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    face.position.z = 0.025;
    g.add(back, face);
    return g;
  }

  function makeGlowSprite(colHex) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const col = new THREE.Color(colHex).getStyle();
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.28, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85 }));
  }

  /* =======================================================================
     TAB 1: UJI NYALA LOGAM ALKALI & ALKALI TANAH 3D
     ======================================================================= */
  const vUn = createViewer({
    stage: 'stage-nyala',
    dissectable: false,
    cam: { pos: [0.3, 2.25, 7.6], target: [0.2, 1.05, 0] },
    badge: '🎆 Uji Nyala Bunsen 3D · Eksitasi elektron memancarkan warna khas'
  });

  if (vUn) {
    vUn.modelRoot.add(makeBench(8.8, 5.0));

    // Pembakar Bunsen tanpa kasa/kaki tiga (pakai komposit dasar pembakar)
    const burner = makeBunsenBurner(1.1);
    burner.position.set(-0.6, 0.02, 0);
    // Sembunyikan kaki tiga & kasa agar nyala api uji terlihat langsung
    burner.children.forEach((ch) => {
      if (ch.position.y > 0.50 && ch.name !== 'flameInner' && ch.name !== 'flameOuter' && ch.geometry?.type !== 'CylinderGeometry') {
        ch.visible = false;
      }
      if (ch.geometry?.type === 'CylinderGeometry' && ch.position.y > 0.52 && ch.position.y < 0.65) {
        ch.visible = false; // kaki tripod
      }
    });
    const flOuter = burner.getObjectByName('flameOuter');
    const flInner = burner.getObjectByName('flameInner');
    if (flOuter) { flOuter.scale.set(1.35, 1.7, 1.35); flOuter.position.y = 1.05; }
    if (flInner) { flInner.scale.set(1.2, 1.4, 1.2); flInner.position.y = 0.92; }

    // Sprite pendar cahaya lembut sekitar nyala uji
    let flameGlow = makeGlowSprite(0xfacc15);
    flameGlow.position.set(-0.6, 1.25, 0);
    flameGlow.scale.setScalar(1.9);

    // Kawat nikrom pegangan kaca masuk ke nyala
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.15, 12), makeChemMaterial('glass', { opacity: 0.55 }));
    handle.rotation.z = Math.PI / 2 - 0.18;
    handle.position.set(0.65, 1.02, 0);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.95, 10), makeChemMaterial('metalSteel'));
    wire.rotation.z = Math.PI / 2 - 0.18;
    wire.position.set(-0.15, 1.18, 0);

    // 2 botol reagen uji di kanan dengan CanvasTexture label resmi
    const { group: bot1 } = makeReagentBottle(makeBottleLabelTex('HCl Pekat', 'Pencuci Kawat', '#dc2626'), { capColor: 0xdc2626, liquidColor: 0xe2e8f0 });
    bot1.scale.setScalar(0.68); bot1.position.set(1.85, 0.02, -0.35);
    const { group: bot2 } = makeReagentBottle(makeBottleLabelTex('Garam Uji', 'Larutan Klorida', '#6d28d9'), { capColor: 0x6d28d9, liquidColor: 0xfacc15 });
    bot2.scale.setScalar(0.68); bot2.position.set(3.0, 0.02, 0.25);

    vUn.modelRoot.add(burner, flameGlow, handle, wire, bot1, bot2);

    const FLAME = {
      Li: { col: 0xef4444, glow: '#ef4444', w: 'Merah Karmin (λ ≈ 671 nm)', gol: 'Alkali (IA) · [He] 2s¹', air: 'Bereaksi perlahan: 2Li + 2H₂O → 2LiOH + H₂↑' },
      Na: { col: 0xfacc15, glow: '#facc15', w: 'Kuning Keemasan (λ ≈ 589 nm)', gol: 'Alkali (IA) · [Ne] 3s¹', air: 'Bereaksi cepat & menyala: 2Na + 2H₂O → 2NaOH + H₂↑' },
      K:  { col: 0xc084fc, glow: '#c084fc', w: 'Ungu Lilac (λ ≈ 766 / 404 nm)', gol: 'Alkali (IA) · [Ar] 4s¹', air: 'Sangat reaktif meletup: 2K + 2H₂O → 2KOH + H₂↑' },
      Ca: { col: 0xf97316, glow: '#f97316', w: 'Merah Bata / Jingga (λ ≈ 622 nm)', gol: 'Alkali Tanah (IIA) · [Ar] 4s²', air: 'Bereaksi lambat dgn air dingin menghasilkan Ca(OH)₂' },
      Sr: { col: 0xdc2626, glow: '#dc2626', w: 'Merah Tua / Crimson (λ ≈ 650 nm)', gol: 'Alkali Tanah (IIA) · [Kr] 5s²', air: 'Bereaksi membentuk basa Sr(OH)₂ + gas H₂' },
      Ba: { col: 0x4ade80, glow: '#4ade80', w: 'Hijau Apel / Kuning-Hijau (λ ≈ 524 nm)', gol: 'Alkali Tanah (IIA) · [Xe] 6s²', air: 'Cukup reaktif membentuk Ba(OH)₂ mudah larut' },
      Cu: { col: 0x06b6d4, glow: '#06b6d4', w: 'Hijau–Biru Kehijauan (λ ≈ 510 nm)', gol: 'Transisi (IB) · [Ar] 3d¹⁰ 4s¹', air: 'Tidak bereaksi dengan air dingin (logam mulia ringan)' }
    };
    let curEl = 'Na';

    function updateFlameUI() {
      const m = FLAME[curEl];
      if (flOuter) flOuter.material.color.setHex(m.col);
      if (flInner) flInner.material.color.setHex(m.col);
      vUn.modelRoot.remove(flameGlow);
      flameGlow = makeGlowSprite(m.glow);
      flameGlow.position.set(-0.6, 1.25, 0);
      flameGlow.scale.setScalar(1.95);
      vUn.modelRoot.add(flameGlow);

      document.getElementById('run-warna').textContent = m.w;
      document.getElementById('run-gol').textContent = m.gol;
      document.getElementById('run-air').textContent = m.air;
    }

    document.getElementById('un-logam').addEventListener('change', (e) => { curEl = e.target.value; updateFlameUI(); });
    updateFlameUI();

    vUn.onFrame((t) => {
      if (flOuter) flOuter.scale.set(1.35 + Math.sin(t * 16) * 0.1, 1.7 + Math.cos(t * 21) * 0.16, 1.35);
      flameGlow.material.opacity = 0.72 + Math.sin(t * 14) * 0.14;
    });
    vUn.finalize();
  }

  /* =======================================================================
     TAB 2: HALOGEN (VIIA) & TABUNG PENDAR GAS MULIA (VIIIA)
     ======================================================================= */
  const vHm = createViewer({
    stage: 'stage-halogen',
    dissectable: false,
    cam: { pos: [0, 2.35, 8.2], target: [0, 0.9, 0] },
    badge: '🧪 Wujud Halogen (F₂–I₂) & Tabung Gas Mulia (He–Kr) 3D'
  });

  if (vHm) {
    vHm.modelRoot.add(makeBench(9.2, 5.0));

    const halGrp = new THREE.Group();
    const mulGrp = new THREE.Group();
    vHm.modelRoot.add(halGrp, mulGrp);

    const HALOGENS = [
      { label: 'F₂ (Gas)', x: -2.4, gasCol: 0xfef08a, gasOp: 0.25, liq: false, solid: false },
      { label: 'Cl₂ (Gas)', x: -0.8, gasCol: 0xa3e635, gasOp: 0.38, liq: false, solid: false },
      { label: 'Br₂ (Cair)', x:  0.8, gasCol: 0xd97706, gasOp: 0.42, liq: true,  solid: false },
      { label: 'I₂ (Padat)', x:  2.4, gasCol: 0xa855f7, gasOp: 0.42, liq: false, solid: true }
    ];
    HALOGENS.forEach((h) => {
      const g = new THREE.Group();
      g.position.set(h.x, 0.02, 0);
      const tube = makeGlassware('testtube', { scale: 1.15 });
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 18), makeChemMaterial('rubber'));
      cap.position.y = 1.82;
      const vapor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.19, 1.55, 18),
        new THREE.MeshBasicMaterial({ color: h.gasCol, transparent: true, opacity: h.gasOp, depthWrite: false })
      );
      vapor.position.y = 0.95;
      g.add(vapor, tube, cap);
      if (h.liq) {
        g.add(makeLiquidMesh('testtube', 0.42, 0x9a3412, { scale: 1.15, material: { opacity: 0.92 } }));
      }
      if (h.solid) {
        const crys = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), makeChemMaterial('metalIron', { color: 0x3b0764 }));
        crys.position.y = 0.22;
        g.add(crys);
      }
      const pl = makePlaque3D(h.label, 1.15, 0.28);
      pl.position.set(0, 0.16, 1.05); pl.rotation.x = -0.25;
      g.add(pl);
      halGrp.add(g);
    });

    const NOBLES = [
      { label: 'He (Merah-Jambu)', x: -2.4, col: 0xfda4af },
      { label: 'Ne (Jingga Terang)', x: -0.8, col: 0xf97316 },
      { label: 'Ar (Biru-Ungu)', x:  0.8, col: 0x60a5fa },
      { label: 'Kr (Putih-Hijau)', x:  2.4, col: 0x6ee7b7 }
    ];
    NOBLES.forEach((n) => {
      const g = new THREE.Group();
      g.position.set(n.x, 0.02, 0);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 0.14, 18), makeChemMaterial('metalIron'));
      base.position.y = 0.07;
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.085, 1.65, 16),
        new THREE.MeshStandardMaterial({ color: n.col, emissive: n.col, emissiveIntensity: 0.95 })
      );
      core.position.y = 1.0;
      const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 1.72, 18), makeChemMaterial('glass', { opacity: 0.32 }));
      outer.position.y = 1.0;
      const topCap = base.clone(); topCap.position.y = 1.88;
      const pl = makePlaque3D(n.label.split(' ')[0], 1.10, 0.28);
      pl.position.set(0, 0.16, 1.05); pl.rotation.x = -0.25;
      g.add(base, core, outer, topCap, pl);
      mulGrp.add(g);
    });
    mulGrp.visible = false;

    document.querySelectorAll('#hm-seg button').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#hm-seg button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const isHal = btn.dataset.hm === 'halogen';
        halGrp.visible = isHal;
        mulGrp.visible = !isHal;
        if (isHal) {
          document.getElementById('rhm-tren').textContent = 'F₂(g) → Cl₂(g) → Br₂(l) → I₂(s) makin pekat & titik didih naik';
          document.getElementById('rhm-reak').textContent = 'F₂ > Cl₂ > Br₂ > I₂ (F₂ oksidator terkuat)';
          document.getElementById('rhm-guna').textContent = 'Cl₂ disinfektan, Br₂ obat/film, I₂ antiseptik & garam beryodium';
        } else {
          document.getElementById('rhm-tren').textContent = 'Monoatomik tak berwarna · pendar khas saat dialiri tegangan tinggi';
          document.getElementById('rhm-reak').textContent = 'Sangat inert (oktet/duplet stabil); hanya Kr & Xe membentuk fluorida';
          document.getElementById('rhm-guna').textContent = 'He pengisi balon/MRI, Ne lampu reklame, Ar pelindung las, Kr lampu kilat';
        }
      });
    });
    vHm.finalize();
  }

  /* =======================================================================
     TAB 3: TREN PERIODE 3 & WARNA ION TRANSISI PERIODE 4
     ======================================================================= */
  const vPt = createViewer({
    stage: 'stage-periode',
    dissectable: false,
    cam: { pos: [0, 2.0, 8.0], target: [0, 0.25, 0] },
    badge: '📊 Tren Unsur Periode 3 (Na → Ar) & Ion Transisi 3D'
  });

  if (vPt) {
    vPt.modelRoot.add(makeShowcasePedestal(3.4));
    const barGrp = new THREE.Group();
    const transGrp = new THREE.Group();
    vPt.modelRoot.add(barGrp, transGrp);

    const P3_VALS = {
      jari:  { vals: [1.86, 1.60, 1.43, 1.18, 1.10, 1.04, 0.99, 0.97], cols: [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x14b8a6, 0x38bdf8, 0x6366f1, 0xa855f7], tren: 'Jari-jari menyusut dari Na (186 pm) ke Cl (99 pm) akibat tarikan inti naik' },
      ei:    { vals: [0.50, 0.74, 0.58, 0.79, 1.01, 1.00, 1.25, 1.52], cols: [0x38bdf8, 0x38bdf8, 0xfacc15, 0x38bdf8, 0xa855f7, 0xfacc15, 0x22c55e, 0xec4899], tren: 'Energi Ionisasi naik (Na→Ar) dengan lekukan kecil di Al (3p¹) & S (3p⁴)' },
      leleh: { vals: [0.35, 0.95, 0.98, 2.25, 0.25, 0.32, 0.15, 0.12], cols: [0x94a3b8, 0x94a3b8, 0xcbd5e1, 0xf97316, 0xeab308, 0xfacc15, 0x22c55e, 0x38bdf8], tren: 'Titik leleh memuncak tajam pada Silikon (1414 °C) karena jaringan kovalen raksasa' }
    };

    const p3Bars = [];
    for (let i = 0; i < 8; i++) {
      const geo = new THREE.BoxGeometry(0.46, 1.0, 0.46);
      geo.translate(0, 0.5, 0);
      const m = new THREE.Mesh(geo, makeChemMaterial('ceramic', { color: 0x38bdf8 }));
      m.position.set(-2.45 + i * 0.70, -1.68, 0);
      barGrp.add(m);
      p3Bars.push(m);
    }

    const TRANS_IONS = [
      { sym: 'Ti³⁺', col: 0xa855f7 },
      { sym: 'Cr³⁺', col: 0x15803d },
      { sym: 'Mn²⁺', col: 0xfbcfe8 },
      { sym: 'Fe³⁺', col: 0xf59e0b },
      { sym: 'Co²⁺', col: 0xf43f5e },
      { sym: 'Ni²⁺', col: 0x22c55e },
      { sym: 'Cu²⁺', col: 0x0284c7 }
    ];
    TRANS_IONS.forEach((ti, idx) => {
      const x = -2.1 + idx * 0.70;
      const g = new THREE.Group();
      g.position.set(x, -1.68, 0);
      const t = makeGlassware('testtube', { scale: 1.05 });
      const l = makeLiquidMesh('testtube', 0.70, ti.col, { scale: 1.05, material: { opacity: 0.85 } });
      g.add(l, t);
      transGrp.add(g);
    });
    transGrp.visible = false;

    function updatePtUI(mode) {
      if (mode === 'transisi') {
        barGrp.visible = false; transGrp.visible = true;
        document.getElementById('rpt-tren').textContent = '7 warna ion transisi: Ti³⁺(ungu) · Cr³⁺(hijau) · Mn²⁺(pink) · Fe³⁺(kuning) · Co²⁺(merah) · Ni²⁺(hijau) · Cu²⁺(biru)';
        document.getElementById('rpt-ok').textContent = 'Orbital 3d belum penuh menyebabkan penyerapan cahaya tampak';
      } else {
        barGrp.visible = true; transGrp.visible = false;
        const d = P3_VALS[mode];
        d.vals.forEach((v, i) => {
          p3Bars[i].scale.y = Math.max(0.25, v * 1.45);
          p3Bars[i].material.color.setHex(d.cols[i]);
        });
        document.getElementById('rpt-tren').textContent = d.tren;
        document.getElementById('rpt-ok').textContent = 'Na₂O/MgO (Basa) → Al₂O₃ (Amfoter) → SiO₂–Cl₂O₇ (Asam)';
      }
    }

    document.getElementById('pt-mode').addEventListener('change', (e) => updatePtUI(e.target.value));
    updatePtUI('jari');
    vPt.finalize();
  }

  /* =======================================================================
     TAB 4: GEOMETRI ION KOMPLEKS 3D
     ======================================================================= */
  const vIk = createViewer({
    stage: 'stage-kompleks',
    dissectable: false,
    cam: { pos: [0, 1.5, 6.4], target: [0, -0.1, 0] },
    badge: '🔮 Ion Kompleks 3D · Ikatan kovalen koordinasi ligan ke atom pusat'
  });

  if (vIk) {
    vIk.modelRoot.add(makeShowcasePedestal(2.9));
    const ikGrp = new THREE.Group();
    ikGrp.position.y = 0.05;
    vIk.modelRoot.add(ikGrp);

    const KOMPLEKS = {
      linear: {
        cCol: '#e2e8f0', lCol: '#38bdf8',
        dirs: [[-1.65, 0, 0], [1.65, 0, 0]],
        nama: 'Ion diamminargentat(I) / diamminperak(I)',
        pusat: 'Ag⁺ (biloks +1 · 4d¹⁰)', ligan: '2 ligan NH₃ (monodentat) · BK = 2', geo: 'Linear (180°) · sp'
      },
      tetra: {
        cCol: '#f43f5e', lCol: '#22c55e',
        dirs: [[0, 1.55, 0], [1.46, -0.52, 0], [-0.73, -0.52, 1.26], [-0.73, -0.52, -1.26]],
        nama: 'Ion tetraklorokobaltat(II)',
        pusat: 'Co²⁺ (biloks +2 · 3d⁷)', ligan: '4 ligan Cl⁻ (monodentat) · BK = 4', geo: 'Tetrahedral (109,5°) · sp³'
      },
      planar: {
        cCol: '#cbd5e1', lCol: '#3b82f6', lAlt: '#22c55e',
        dirs: [[-1.6, 0, 0], [1.6, 0, 0], [0, 0, 1.6], [0, 0, -1.6]],
        nama: 'Diammindikloroplatina(II) (Cisplatin)',
        pusat: 'Pt²⁺ (biloks +2 · 5d⁸)', ligan: '2 ligan NH₃ + 2 ligan Cl⁻ · BK = 4', geo: 'Segi Empat Planar (90°) · dsp²'
      },
      okta: {
        cCol: '#f59e0b', lCol: '#8b5cf6',
        dirs: [[-1.65, 0, 0], [1.65, 0, 0], [0, 1.65, 0], [0, -1.65, 0], [0, 0, 1.65], [0, 0, -1.65]],
        nama: 'Ion heksasianoferat(II)',
        pusat: 'Fe²⁺ (biloks +2 · 3d⁶)', ligan: '6 ligan CN⁻ (monodentat) · BK = 6', geo: 'Oktahedral (90°) · d²sp³'
      }
    };

    function buildComplex(key) {
      while (ikGrp.children.length) ikGrp.remove(ikGrp.children[0]);
      const m = KOMPLEKS[key];
      const center = makeAtom('Fe', 1.25, m.cCol);
      ikGrp.add(center);

      m.dirs.forEach((d, idx) => {
        const p = new THREE.Vector3(...d);
        const col = m.lAlt && idx >= 2 ? m.lAlt : m.lCol;
        const lig = makeAtom('N', 0.92, col);
        lig.position.copy(p);
        // Panah ikatan kovalen koordinasi dari ligan -> atom pusat
        ikGrp.add(lig, makeBond(p, new THREE.Vector3(0, 0, 0), 'coord'));
      });

      document.getElementById('rik-nama').textContent = m.nama;
      document.getElementById('rik-pusat').textContent = m.pusat;
      document.getElementById('rik-ligan').textContent = m.ligan;
      document.getElementById('rik-geo').textContent = m.geo;
    }

    document.getElementById('ik-sel').addEventListener('change', (e) => buildComplex(e.target.value));
    buildComplex('okta');
    vIk.onFrame((t) => { ikGrp.rotation.y = t * 0.32; });
    vIk.finalize();
  }
});
