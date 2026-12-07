/* =========================================================================
   LAB KIMIA XI — Adegan 3D Termokimia & Perubahan Entalpi (Real PBR Lab)
   1. Gelas BORO 3.3, Termometer & Panah Kalor (Eksoterm vs Endoterm)
   2. Kalorimeter Termos Nyata Poly Haven + Bejana Potong-Silang & Botol Reagen
   3. Tangga Entalpi Hukum Hess 3D (Jalur Langsung vs 2 Tahap)
   4. Animasi Pemutusan & Pembentukan Ikatan 3D (Energi Ikatan Rata-rata)
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, loadRealModel, makeChemMaterial, makeAtom, makeBond,
  makeGlassware, makeLiquidMesh, makeBench, makeShowcasePedestal, makeReagentBottle
}) {

  function makeBottleLabelTex(title, sub = 'Reagen Lab 25 °C', accent = '#2563eb') {
    const c = document.createElement('canvas'); c.width = 256; c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = accent; ctx.fillRect(0, 0, 256, 44);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(title, 128, 30);
    ctx.fillStyle = '#0f172a'; ctx.font = '600 20px Inter, sans-serif';
    ctx.fillText(sub, 128, 108);
    ctx.strokeStyle = accent; ctx.lineWidth = 5; ctx.strokeRect(4, 4, 248, 184);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /* ---------- Helper: Termometer Lab 3D ---------- */
  function makeThermometer(scale = 1) {
    const grp = new THREE.Group();
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 2.1, 16),
      makeChemMaterial('glass', { opacity: 0.36 })
    );
    stem.position.y = 1.1;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 20, 16),
      new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.15, clearcoat: 0.9 })
    );
    bulb.position.y = 0.05;
    const colGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.0, 12);
    colGeo.translate(0, 0.5, 0);
    const mercury = new THREE.Mesh(
      colGeo,
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.35 })
    );
    mercury.position.y = 0.08;
    grp.add(stem, bulb, mercury);
    grp.scale.setScalar(scale);
    return {
      group: grp,
      setTemp(tempC) {
        const frac = Math.max(0.12, Math.min(1.85, (tempC + 5) / 48));
        mercury.scale.y = frac;
      }
    };
  }

  /* =======================================================================
     TAB 1: REAKSI EKSOTERM VS ENDOTERM + MINI DIAGRAM ENTALPI
     ======================================================================= */
  const vEk = createViewer({
    stage: 'stage-ekso',
    dissectable: false,
    cam: { pos: [0.2, 2.2, 6.8], target: [0, 1.05, 0] },
    badge: '🔥 Termokimia 3D · Amati arah panah aliran kalor & kolom termometer'
  });

  if (vEk) {
    vEk.modelRoot.add(makeBench(8.4, 4.8));
    const beaker = makeGlassware('beaker', { scale: 1.25 });
    const liq = makeLiquidMesh('beaker', 0.62, 0x38bdf8, { scale: 1.25, material: { opacity: 0.72 } });
    const therm = makeThermometer(1.0);
    therm.group.position.set(0.32, 0.25, 0.1);
    therm.group.rotation.z = -0.14;
    vEk.modelRoot.add(liq, beaker, therm.group);

    // Panah aliran kalor 3D (4 arah horizontal)
    const heatArrows = [];
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const pivot = new THREE.Group();
      pivot.position.set(0, 0.95, 0);
      pivot.rotation.y = ang;

      const arrow = new THREE.Group();
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.62, 12),
        new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.55 })
      );
      shaft.rotation.z = -Math.PI / 2;
      const head = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.22, 14),
        new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.6 })
      );
      head.rotation.z = -Math.PI / 2;
      head.position.x = 0.38;
      arrow.add(shaft, head);
      pivot.add(arrow);
      vEk.modelRoot.add(pivot);
      heatArrows.push({ arrow, shaft, head });
    }

    const RX = {
      naoh:   { dh: -57.3, tEnd: 38.5, exo: true,  liqCol: 0x38bdf8, jenis: 'Eksoterm (ΔH = −57,3 kJ/mol)', arah: 'Sistem → Lingkungan (Melepas kalor)', rasa: 'Dinding gelas terasa hangat / panas' },
      cao:    { dh: -65.2, tEnd: 46.0, exo: true,  liqCol: 0xf8fafc, jenis: 'Eksoterm (ΔH = −65,2 kJ/mol)', arah: 'Sistem → Lingkungan (Melepas kalor)', rasa: 'Dinding gelas terasa panas menyengat' },
      nh4no3: { dh: +25.7, tEnd: 11.5, exo: false, liqCol: 0x06b6d4, jenis: 'Endoterm (ΔH = +25,7 kJ/mol)', arah: 'Lingkungan → Sistem (Menyerap kalor)', rasa: 'Dinding gelas terasa dingin (kompres instan)' },
      bah2o:  { dh: +80.3, tEnd: -4.0, exo: false, liqCol: 0xa5f3fc, jenis: 'Endoterm Kuat (ΔH = +80,3 kJ/mol)', arah: 'Lingkungan → Sistem (Menyerap kalor)', rasa: 'Sangat dingin hingga mengembun / membeku' }
    };

    let curKey = 'naoh';
    let running = false;
    let prog = 0;

    function drawEksoGraph() {
      const canvas = document.getElementById('g-ekso');
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 560, h = canvas.clientHeight || 168;
      canvas.width = w * dpr; canvas.height = h * dpr;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.fillStyle = '#071222'; ctx.fillRect(0, 0, w, h);

      const meta = RX[curKey];
      const yR = meta.exo ? 46 : 122;
      const yP = meta.exo ? 122 : 46;

      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(46, 18); ctx.lineTo(46, h - 24); ctx.lineTo(w - 24, h - 24); ctx.stroke();
      ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillText('Entalpi (H)', 8, 22);
      ctx.fillText('Koordinat Reaksi →', w - 130, h - 8);

      // Level reaktan & produk
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(75, yR); ctx.lineTo(205, yR); ctx.stroke();
      ctx.strokeStyle = meta.exo ? '#f97316' : '#22d3ee'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(295, yP); ctx.lineTo(445, yP); ctx.stroke();

      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 12px Inter, sans-serif';
      ctx.fillText('Reaktan (H₁)', 95, yR - 8);
      ctx.fillText('Produk (H₂)', 330, yP - 8);

      // Kurva energi aktivasi halus
      const yPeak = 24;
      ctx.strokeStyle = 'rgba(167,139,250,0.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(205, yR); ctx.quadraticCurveTo(250, yPeak, 295, yP); ctx.stroke();

      // Panah ΔH
      ctx.strokeStyle = meta.exo ? '#fb7185' : '#34d399'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(250, yR); ctx.lineTo(250, yP); ctx.stroke();
      ctx.fillStyle = meta.exo ? '#fb7185' : '#34d399';
      ctx.fillText(`ΔH = ${meta.dh > 0 ? '+' : ''}${meta.dh} kJ/mol`, 262, (yR + yP) * 0.5 + 4);
    }

    function updateEkUI() {
      const meta = RX[curKey];
      const temp = 25.0 + (meta.tEnd - 25.0) * prog;
      therm.setTemp(temp);
      if (liq.material && liq.material.color) liq.material.color.setHex(meta.liqCol);

      const colHex = meta.exo ? 0xf97316 : 0x06b6d4;
      heatArrows.forEach(({ shaft, head }) => {
        shaft.material.color.setHex(colHex); shaft.material.emissive.setHex(colHex);
        head.material.color.setHex(colHex); head.material.emissive.setHex(colHex);
      });

      document.getElementById('rek-jenis').textContent = meta.jenis;
      document.getElementById('rek-arah').textContent = meta.arah;
      document.getElementById('rek-suhu').textContent = temp.toFixed(1).replace('.', ',') + ' °C';
      document.getElementById('rek-rasa').textContent = prog < 0.08 ? 'Suhu ruang awal (25,0 °C)' : meta.rasa;
      drawEksoGraph();
    }

    document.getElementById('ek-rx').addEventListener('change', (e) => {
      curKey = e.target.value; running = false; prog = 0; updateEkUI();
    });
    document.getElementById('ek-run').addEventListener('click', () => { running = true; });
    document.getElementById('ek-reset').addEventListener('click', () => { running = false; prog = 0; updateEkUI(); });

    updateEkUI();
    let lastT = null;
    vEk.onFrame((t) => {
      const dt = lastT === null ? 0 : Math.min(0.05, t - lastT);
      lastT = t;
      if (running && prog < 1) {
        prog = Math.min(1, prog + dt * 0.42);
        updateEkUI();
      }
      const meta = RX[curKey];
      heatArrows.forEach(({ arrow }, idx) => {
        arrow.visible = prog > 0.04;
        const wave = ((t * 1.1 + idx * 0.2) % 1);
        arrow.position.x = meta.exo ? (1.15 + wave * 0.75) : (2.15 - wave * 0.75);
        arrow.rotation.y = meta.exo ? 0 : Math.PI;
      });
    });
    vEk.finalize();
  }

  /* =======================================================================
     TAB 2: KALORIMETER TERMOS NYATA (POLY HAVEN) & BEJANA POTONG-SILANG
     ======================================================================= */
  const vKl = createViewer({
    stage: 'stage-kalor',
    dissectable: false,
    cam: { pos: [0.3, 2.5, 8.2], target: [0, 1.15, 0] },
    badge: '🌡️ Kalorimeter Termos Poly Haven Nyata & Penampang Bejana Reaksi'
  });

  if (vKl) {
    vKl.modelRoot.add(makeBench(9.4, 5.2));

    // Model fotogrametri Poly Haven plastic_thermos di kiri
    loadRealModel('models3d/polyhaven/plastic_thermos/plastic_thermos_1k.gltf', 2.0)
      .then((thermos) => {
        thermos.position.set(-2.05, 0.01, 0);
        vKl.modelRoot.add(thermos);
      })
      .catch(() => {});

    // Bejana kalorimeter potong-silang di tengah
    const cutGrp = new THREE.Group();
    cutGrp.position.set(0.25, 0.02, 0);
    const outerCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.90, 1.85, 28, 1, true, 0.55, Math.PI * 1.45),
      makeChemMaterial('ceramic', { color: 0xe2e8f0, roughness: 0.35 })
    );
    outerCup.position.y = 0.93;
    const foamLayer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.82, 1.75, 24, 1, true, 0.55, Math.PI * 1.45),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.92, side: THREE.DoubleSide })
    );
    foamLayer.position.y = 0.90;
    const innerAl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.74, 1.62, 24, 1, true, 0.45, Math.PI * 1.55),
      makeChemMaterial('metalSilver')
    );
    innerAl.position.y = 0.86;
    const calFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.90, 0.08, 28),
      makeChemMaterial('metalIron')
    );
    calFloor.position.y = 0.04;
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.0, 0.14, 28),
      makeChemMaterial('rubber', { color: 0x334155 })
    );
    lid.position.y = 1.90;

    const calLiq = new THREE.Mesh(
      new THREE.CylinderGeometry(0.73, 0.71, 0.95, 24),
      makeChemMaterial('liquid', { color: 0x38bdf8, opacity: 0.78 })
    );
    calLiq.position.y = 0.54;

    // Pengaduk & termometer di atas tutup
    const stirrer = new THREE.Group();
    const stirRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 12), makeChemMaterial('metalSteel'));
    stirRod.position.set(-0.22, 1.35, 0);
    const stirRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 10, 24), makeChemMaterial('metalSteel'));
    stirRing.rotation.x = Math.PI / 2;
    stirRing.position.set(-0.22, 0.40, 0);
    stirrer.add(stirRod, stirRing);

    const klTherm = makeThermometer(1.05);
    klTherm.group.position.set(0.24, 0.35, 0);

    cutGrp.add(calFloor, outerCup, foamLayer, innerAl, lid, calLiq, stirrer, klTherm.group);
    vKl.modelRoot.add(cutGrp);

    // Botol Reagen di kanan
    const { group: bottle } = makeReagentBottle(
      makeBottleLabelTex('HCl 1,0 M', 'Kalorimetri 25 °C', '#2563eb'),
      { capColor: 0x2563eb, liquidColor: 0x38bdf8 }
    );
    bottle.position.set(2.35, 0.01, 0.1);
    vKl.modelRoot.add(bottle);

    const CAL_RX = {
      netral: { dh: -57.3, col: 0x38bdf8 },
      koh:    { dh: -55.8, col: 0x60a5fa },
      nh4:    { dh: +14.8, col: 0x06b6d4 }
    };
    let rxK = 'netral', volML = 100, mol = 1.0, t1 = 25.0;
    let stirring = false, stirProg = 0;

    function updateKalorUI() {
      document.getElementById('o-klvol').textContent = volML + ' mL';
      document.getElementById('o-klmol').textContent = mol.toFixed(2).replace('.', ',') + ' M';
      document.getElementById('o-klt1').textContent = t1.toFixed(1).replace('.', ',') + ' °C';

      const meta = CAL_RX[rxK];
      const nMol = (volML * 0.5 / 1000) * mol; // setengah volume masing-masing reaktan (kecuali NH4Cl pakai vol penuh)
      const effMol = rxK === 'nh4' ? (volML / 1000) * mol : nMol;
      const qRxKJ = -meta.dh * effMol; // > 0 bila eksoterm memanaskan larutan
      const dTFull = (qRxKJ * 1000) / (volML * 4.18);
      const curDT = dTFull * stirProg;
      const curT = t1 + curDT;

      klTherm.setTemp(curT);
      calLiq.material.color.setHex(meta.col);
      calLiq.scale.y = 0.65 + (volML / 200) * 0.55;

      const dTStr = (dTFull >= 0 ? '+' : '') + dTFull.toFixed(2).replace('.', ',');
      document.getElementById('rkl-t2').textContent = `${curT.toFixed(1).replace('.', ',')} °C (ΔT maks = ${dTStr} °C)`;
      document.getElementById('rkl-q').textContent = `${Math.abs(qRxKJ).toFixed(2).replace('.', ',')} kJ`;
      document.getElementById('rkl-dh').textContent = `${meta.dh > 0 ? '+' : ''}${meta.dh.toFixed(1).replace('.', ',')} kJ/mol`;
    }

    document.getElementById('kl-rx').addEventListener('change', (e) => { rxK = e.target.value; stirProg = 0; stirring = false; updateKalorUI(); });
    document.getElementById('kl-vol').addEventListener('input', (e) => { volML = Number(e.target.value); updateKalorUI(); });
    document.getElementById('kl-mol').addEventListener('input', (e) => { mol = Number(e.target.value); updateKalorUI(); });
    document.getElementById('kl-t1').addEventListener('input', (e) => { t1 = Number(e.target.value); updateKalorUI(); });
    document.getElementById('kl-run').addEventListener('click', () => { stirring = true; });
    document.getElementById('kl-reset').addEventListener('click', () => { stirring = false; stirProg = 0; updateKalorUI(); });

    updateKalorUI();
    let lastT = null;
    vKl.onFrame((t) => {
      const dt = lastT === null ? 0 : Math.min(0.05, t - lastT);
      lastT = t;
      if (stirring) {
        stirrer.position.y = Math.sin(t * 9) * 0.22;
        if (stirProg < 1) {
          stirProg = Math.min(1, stirProg + dt * 0.45);
          updateKalorUI();
        }
      } else {
        stirrer.position.y = 0;
      }
    });
    vKl.finalize();
  }

  /* =======================================================================
     TAB 3: DIAGRAM TANGGA ENTALPI HUKUM HESS 3D
     ======================================================================= */
  const vHs = createViewer({
    stage: 'stage-hess',
    dissectable: false,
    cam: { pos: [0, 1.85, 7.6], target: [0, 0.25, 0] },
    badge: '🪜 Tangga Entalpi Hukum Hess 3D · Kesetaraan ΔH₁ = ΔH₂ + ΔH₃'
  });

  if (vHs) {
    vHs.modelRoot.add(makeShowcasePedestal(3.1));

    // Tiga platform tingkat energi
    const platMatTop = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.4, clearcoat: 0.5 });
    const platMatMid = new THREE.MeshPhysicalMaterial({ color: 0xa855f7, roughness: 0.25, metalness: 0.4, clearcoat: 0.5 });
    const platMatBot = new THREE.MeshPhysicalMaterial({ color: 0x22c55e, roughness: 0.25, metalness: 0.4, clearcoat: 0.5 });

    const pTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 1.15), platMatTop); pTop.position.set(-1.6, 1.45, 0);
    const pMid = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 1.15), platMatMid); pMid.position.set(1.6, 0.45, 0);
    const pBot = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 1.25), platMatBot); pBot.position.set(0.0, -0.95, 0);
    vHs.modelRoot.add(pTop, pMid, pBot);

    // Molekul hiasan di atas tiap anak tangga
    function addMiniMol(pos, syms) {
      const g = new THREE.Group();
      g.position.copy(pos);
      syms.forEach((s, i) => {
        const a = makeAtom(s, 0.65);
        a.position.x = (i - (syms.length - 1) * 0.5) * 0.45;
        g.add(a);
      });
      vHs.modelRoot.add(g);
    }
    addMiniMol(new THREE.Vector3(-1.6, 1.85, 0), ['C', 'O', 'O']);
    addMiniMol(new THREE.Vector3(1.6, 0.85, 0), ['C', 'O']);
    addMiniMol(new THREE.Vector3(0, -0.55, 0), ['O', 'C', 'O']);

    // Panah jalur langsung (hijau) vs bertahap (ungu)
    function makeArrow(a, b, col) {
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      const g = new THREE.Group();
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, len - 0.25, 14),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.45 })
      );
      shaft.position.copy(mid); shaft.quaternion.copy(q);
      const head = new THREE.Mesh(
        new THREE.ConeGeometry(0.13, 0.26, 16),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55 })
      );
      head.position.copy(b); head.quaternion.copy(q);
      g.add(shaft, head);
      return g;
    }
    vHs.modelRoot.add(
      makeArrow(new THREE.Vector3(-1.6, 1.32, 0.1), new THREE.Vector3(-0.35, -0.78, 0.1), 0x22c55e),
      makeArrow(new THREE.Vector3(-0.70, 1.42, -0.1), new THREE.Vector3(0.85, 0.62, -0.1), 0xa855f7),
      makeArrow(new THREE.Vector3(1.35, 0.35, 0.1), new THREE.Vector3(0.45, -0.78, 0.1), 0xa855f7)
    );

    const tracerDirect = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 0.8 })
    );
    const tracerStep = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 0.8 })
    );
    vHs.modelRoot.add(tracerDirect, tracerStep);

    const HESS = {
      co2:  { h1: '−393,5 kJ', h2: '−110,5 kJ (C → CO)', h3: '−283,0 kJ (CO → CO₂)', sum: '−393,5 kJ = −393,5 kJ' },
      so3:  { h1: '−395,7 kJ', h2: '−296,8 kJ (S → SO₂)', h3: '−98,9 kJ (SO₂ → SO₃)', sum: '−395,7 kJ = −395,7 kJ' },
      naoh: { h1: '−101,8 kJ', h2: '−44,5 kJ (Pelarutan NaOH)', h3: '−57,3 kJ (Netralisasi HCl)', sum: '−101,8 kJ = −101,8 kJ' }
    };
    let hKey = 'co2', stepPct = 1.0;

    function updateHessUI() {
      document.getElementById('o-hsstep').textContent = Math.round(stepPct * 100) + '%';
      const meta = HESS[hKey];
      document.getElementById('rhs-h1').textContent = meta.h1;
      document.getElementById('rhs-h2').textContent = meta.h2;
      document.getElementById('rhs-h3').textContent = meta.h3;
      document.getElementById('rhs-sum').textContent = meta.sum;

      tracerDirect.position.lerpVectors(new THREE.Vector3(-1.6, 1.32, 0.1), new THREE.Vector3(-0.35, -0.78, 0.1), stepPct);
      if (stepPct <= 0.5) {
        tracerStep.position.lerpVectors(new THREE.Vector3(-0.70, 1.42, -0.1), new THREE.Vector3(0.85, 0.62, -0.1), stepPct * 2);
      } else {
        tracerStep.position.lerpVectors(new THREE.Vector3(1.35, 0.35, 0.1), new THREE.Vector3(0.45, -0.78, 0.1), (stepPct - 0.5) * 2);
      }
    }

    document.getElementById('hs-sel').addEventListener('change', (e) => { hKey = e.target.value; updateHessUI(); });
    document.getElementById('hs-step').addEventListener('input', (e) => { stepPct = Number(e.target.value) / 100; updateHessUI(); });
    updateHessUI();
    vHs.finalize();
  }

  /* =======================================================================
     TAB 4: ENERGI IKATAN RATA-RATA 3D (PUTUS VS BENTUK)
     ======================================================================= */
  const vEi = createViewer({
    stage: 'stage-ikatan',
    dissectable: false,
    cam: { pos: [0, 1.5, 7.2], target: [0, -0.1, 0] },
    badge: '🔗 Pemutusan & Pembentukan Ikatan 3D · Geser tahap 0% → 50% → 100%'
  });

  if (vEi) {
    vEi.modelRoot.add(makeShowcasePedestal(2.9));
    const eiGrp = new THREE.Group();
    eiGrp.position.y = 0.05;
    vEi.modelRoot.add(eiGrp);

    const EI_DATA = {
      ch4: {
        putus: '4(413) + 2(495) = 2.642 kJ', bentuk: '2(799) + 4(463) = 3.450 kJ', dh: '−808 kJ/mol (Eksoterm)',
        atoms: [
          { s: 'C',  r: [-1.4, 0, 0],     p: [-1.4, 0.15, 0] },
          { s: 'H',  r: [-2.2, 0.7, 0],   p: [1.1, 0.85, 0.4] },
          { s: 'H',  r: [-2.2, -0.7, 0],  p: [2.3, 0.85, 0.4] },
          { s: 'H',  r: [-0.6, 0.7, 0.5], p: [1.1, -0.65, -0.4] },
          { s: 'H',  r: [-0.6, -0.7, -0.5], p: [2.3, -0.65, -0.4] },
          { s: 'O',  r: [1.0, 0.55, 0],   p: [-2.35, 0.15, 0] },
          { s: 'O',  r: [2.1, 0.55, 0],   p: [-0.45, 0.15, 0] },
          { s: 'O',  r: [1.0, -0.55, 0],  p: [1.7, 0.55, 0] },
          { s: 'O',  r: [2.1, -0.55, 0],  p: [1.7, -0.95, 0] }
        ],
        rBonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[5,6,2],[7,8,2]],
        pBonds: [[0,5,2],[0,6,2],[7,1,1],[7,2,1],[8,3,1],[8,4,1]]
      },
      hcl: {
        putus: '436 + 242 = 678 kJ', bentuk: '2(431) = 862 kJ', dh: '−184 kJ/mol (Eksoterm)',
        atoms: [
          { s: 'H',  r: [-1.6, 0.25, 0],  p: [-1.5, 0.4, 0] },
          { s: 'H',  r: [-0.6, 0.25, 0],  p: [0.9, -0.4, 0] },
          { s: 'Cl', r: [0.8, 0.25, 0],   p: [-0.3, 0.4, 0] },
          { s: 'Cl', r: [2.0, 0.25, 0],   p: [2.1, -0.4, 0] }
        ],
        rBonds: [[0,1,1],[2,3,1]],
        pBonds: [[0,2,1],[1,3,1]]
      },
      c2h4: {
        putus: '614 + 436 = 1.050 kJ (π+H₂)', bentuk: '348 + 2(413) = 1.174 kJ', dh: '−124 kJ/mol (Eksoterm)',
        atoms: [
          { s: 'C', r: [-1.2, 0.1, 0],   p: [-0.7, 0, 0] },
          { s: 'C', r: [0.1, 0.1, 0],    p: [0.7, 0, 0] },
          { s: 'H', r: [-1.9, 0.8, 0.3], p: [-1.4, 0.8, 0.3] },
          { s: 'H', r: [-1.9, -0.6, -0.3], p: [-1.4, -0.7, -0.3] },
          { s: 'H', r: [0.8, 0.8, 0.3],  p: [1.4, 0.8, 0.3] },
          { s: 'H', r: [0.8, -0.6, -0.3], p: [1.4, -0.7, -0.3] },
          { s: 'H', r: [-0.9, -1.2, 0],  p: [-0.9, -0.8, 0.65] },
          { s: 'H', r: [0.2, -1.2, 0],   p: [0.9, -0.8, 0.65] }
        ],
        rBonds: [[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1],[6,7,1]],
        pBonds: [[0,1,1],[0,2,1],[0,3,1],[1,4,1],[1,5,1],[0,6,1],[1,7,1]]
      }
    };

    let eiKey = 'ch4', eiProg = 0;
    function renderEI() {
      while (eiGrp.children.length) eiGrp.remove(eiGrp.children[0]);
      const data = EI_DATA[eiKey];
      const posList = data.atoms.map((a, idx) => {
        const vr = new THREE.Vector3(...a.r);
        const vp = new THREE.Vector3(...a.p);
        const vFree = new THREE.Vector3().lerpVectors(vr, vp, 0.5).add(new THREE.Vector3(0, Math.sin(idx * 1.9) * 0.65, Math.cos(idx * 1.4) * 0.4));
        const cur = eiProg < 0.5
          ? new THREE.Vector3().lerpVectors(vr, vFree, eiProg * 2)
          : new THREE.Vector3().lerpVectors(vFree, vp, (eiProg - 0.5) * 2);
        const atom = makeAtom(a.s, 0.85);
        atom.position.copy(cur);
        eiGrp.add(atom);
        return cur;
      });

      if (eiProg < 0.42) {
        data.rBonds.forEach(([i, j, ord]) => eiGrp.add(makeBond(posList[i], posList[j], ord, { radius: 0.055 })));
      } else if (eiProg > 0.58) {
        data.pBonds.forEach(([i, j, ord]) => eiGrp.add(makeBond(posList[i], posList[j], ord, { radius: 0.055, color: 0x38bdf8 })));
      }

      document.getElementById('o-eiprog').textContent = Math.round(eiProg * 100) + '%';
      document.getElementById('rei-putus').textContent = data.putus;
      document.getElementById('rei-bentuk').textContent = data.bentuk;
      document.getElementById('rei-dh').textContent = data.dh;
      document.getElementById('rei-fase').textContent =
        eiProg < 0.30 ? 'Ikatan reaktan masih utuh'
        : eiProg < 0.65 ? 'Atom bebas (energi pemutusan diserap)'
        : 'Ikatan produk terbentuk (energi dilepaskan)';
    }

    document.getElementById('ei-sel').addEventListener('change', (e) => { eiKey = e.target.value; renderEI(); });
    document.getElementById('ei-prog').addEventListener('input', (e) => { eiProg = Number(e.target.value) / 100; renderEI(); });
    renderEI();
    vEi.onFrame((t) => { eiGrp.rotation.y = Math.sin(t * 0.4) * 0.22; });
    vEi.finalize();
  }
});
