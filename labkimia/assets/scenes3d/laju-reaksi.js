/* =========================================================================
   LAB KIMIA XI — Adegan 3D Laju Reaksi & Teori Tumbukan (Real PBR Lab)
   1. Ruang Tumbukan Molekul A2 + B2 -> 2 AB dengan Sprite Kilatan Efektif
   2. Balapan 2 Labu Erlenmeyer & Balon Gas CO2 (4 Faktor Laju Reaksi)
   3. Kurva Bukit Energi Aktivasi 3D Tanpa vs Dengan Katalis
   4. Kolom Perbandingan Laju 3D & Kurva Orde 0, 1, 2
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, makeChemMaterial, makeAtom, makeBond,
  makeGlassware, makeLiquidMesh, makeBench, makeShowcasePedestal, makeBunsenBurner
}) {

  function makeFlashSprite(colorStr = '#facc15') {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.32, colorStr);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
    return new THREE.Sprite(mat);
  }

  /* =======================================================================
     TAB 1: RUANG TUMBUKAN EFEKTIF 3D (A2 + B2 -> 2 AB)
     ======================================================================= */
  const vTb = createViewer({
    stage: 'stage-tumbukan',
    dissectable: false,
    cam: { pos: [0.3, 2.2, 6.9], target: [0, 1.05, 0] },
    badge: '⚡ Ruang Tumbukan 3D · Kilatan menandai tumbukan efektif (≥ Eₐ)'
  });

  if (vTb) {
    vTb.modelRoot.add(makeBench(8.4, 4.8));

    const boxW = 3.4, boxH = 2.1, boxD = 2.2;
    const chamber = new THREE.Mesh(
      new THREE.BoxGeometry(boxW, boxH, boxD),
      makeChemMaterial('glass', { opacity: 0.16 })
    );
    chamber.position.y = boxH * 0.5 + 0.02;
    const wire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(boxW, boxH, boxD)),
      new THREE.LineBasicMaterial({ color: 0x64748b })
    );
    wire.position.copy(chamber.position);
    vTb.modelRoot.add(chamber, wire);

    function makeDumbbell(col1, col2) {
      const g = new THREE.Group();
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), makeChemMaterial('ceramic', { color: col1, roughness: 0.2 }));
      s1.position.x = -0.11;
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), makeChemMaterial('ceramic', { color: col2, roughness: 0.2 }));
      s2.position.x = 0.11;
      g.add(s1, s2);
      return g;
    }

    const parts = [];
    for (let i = 0; i < 22; i++) {
      const isA = i % 2 === 0;
      const m = makeDumbbell(isA ? 0x38bdf8 : 0xf97316, isA ? 0x38bdf8 : 0xf97316);
      vTb.modelRoot.add(m);
      parts.push({
        mesh: m,
        kind: isA ? 'A' : 'B',
        pos: new THREE.Vector3((Math.sin(i * 3.1) * 0.4) * boxW, 0.35 + ((i * 0.37) % 1.4), (Math.cos(i * 2.3) * 0.38) * boxD),
        vel: new THREE.Vector3(Math.cos(i * 1.7), Math.sin(i * 2.9) * 0.6, Math.sin(i * 1.3)).normalize()
      });
    }

    const flashes = [];
    for (let i = 0; i < 5; i++) {
      const sp = makeFlashSprite('#fde047');
      sp.scale.setScalar(0.85);
      vTb.modelRoot.add(sp);
      flashes.push({ sprite: sp, life: 0 });
    }
    let nextFlash = 0;

    let tempK = 350, kons = 1.5, ea = 45;
    function updateTbStats() {
      document.getElementById('o-tbsuhu').textContent = `${tempK} K (${tempK - 273} °C)`;
      document.getElementById('o-tbkons').textContent = kons.toFixed(2).replace('.', ',') + ' M';
      document.getElementById('o-tbea').textContent = ea + ' kJ/mol';

      const activeCount = Math.max(6, Math.min(22, Math.round(kons * 7.2)));
      parts.forEach((p, idx) => { p.mesh.visible = idx < activeCount; });

      // Faktor Arrhenius relatif & tumbukan total
      const totColl = Math.round(kons * kons * Math.sqrt(tempK / 300) * 14);
      const fracEff = Math.min(0.95, 2.8 * Math.exp((-ea * 1000) / (8.314 * tempK * 4.5))); // skala pedagogis
      const effColl = totColl * fracEff;

      document.getElementById('rtb-tot').textContent = totColl + ' tumbukan/s';
      document.getElementById('rtb-eff').textContent = effColl.toFixed(1).replace('.', ',') + ' /s';
      document.getElementById('rtb-pct').textContent = (fracEff * 100).toFixed(1).replace('.', ',') + '%';
      document.getElementById('rtb-laju').textContent =
        effColl > 18 ? 'Sangat Cepat ⚡'
        : effColl > 7 ? 'Cepat'
        : effColl > 2 ? 'Sedang'
        : 'Lambat';
    }

    document.getElementById('tb-suhu').addEventListener('input', (e) => { tempK = Number(e.target.value); updateTbStats(); });
    document.getElementById('tb-kons').addEventListener('input', (e) => { kons = Number(e.target.value); updateTbStats(); });
    document.getElementById('tb-ea').addEventListener('input', (e) => { ea = Number(e.target.value); updateTbStats(); });
    updateTbStats();

    let lastT = null;
    vTb.onFrame((t) => {
      const dt = lastT === null ? 0 : Math.min(0.05, t - lastT);
      lastT = t;
      const spd = 1.1 + ((tempK - 273) / 327) * 2.6;
      const halfX = boxW * 0.44, halfZ = boxD * 0.42;

      const activeParts = parts.filter((p) => p.mesh.visible);
      for (const p of activeParts) {
        p.pos.addScaledVector(p.vel, dt * spd);
        if (p.pos.x > halfX || p.pos.x < -halfX) { p.vel.x *= -1; p.pos.x = THREE.MathUtils.clamp(p.pos.x, -halfX, halfX); }
        if (p.pos.y > boxH - 0.15 || p.pos.y < 0.25) { p.vel.y *= -1; p.pos.y = THREE.MathUtils.clamp(p.pos.y, 0.25, boxH - 0.15); }
        if (p.pos.z > halfZ || p.pos.z < -halfZ) { p.vel.z *= -1; p.pos.z = THREE.MathUtils.clamp(p.pos.z, -halfZ, halfZ); }
        p.mesh.position.copy(p.pos);
        p.mesh.rotation.y += dt * spd * 1.4;
        p.mesh.rotation.z += dt * spd * 0.9;
      }

      // Deteksi tumbukan A + B terdekat untuk visual kilatan efektif
      const effProb = Math.min(0.95, 2.8 * Math.exp((-ea * 1000) / (8.314 * tempK * 4.5)));
      for (let i = 0; i < activeParts.length; i++) {
        for (let j = i + 1; j < activeParts.length; j++) {
          const p1 = activeParts[i], p2 = activeParts[j];
          if (p1.pos.distanceToSquared(p2.pos) < 0.16) {
            p1.vel.negate(); p2.vel.negate();
            p1.pos.addScaledVector(p1.vel, 0.05);
            if (p1.kind !== p2.kind && Math.random() < effProb) {
              const f = flashes[nextFlash];
              f.sprite.position.lerpVectors(p1.pos, p2.pos, 0.5);
              f.life = 1.0;
              nextFlash = (nextFlash + 1) % flashes.length;
            }
          }
        }
      }
      for (const f of flashes) {
        if (f.life > 0) {
          f.life = Math.max(0, f.life - dt * 3.5);
          f.sprite.material.opacity = f.life * 0.95;
          f.sprite.scale.setScalar(0.65 + (1 - f.life) * 0.7);
        } else {
          f.sprite.material.opacity = 0;
        }
      }
    });
    vTb.finalize();
  }

  /* =======================================================================
     TAB 2: BALAPAN 2 LABU ERLENMEYER (4 FAKTOR LAJU REAKSI)
     ======================================================================= */
  const vFl = createViewer({
    stage: 'stage-faktor',
    dissectable: false,
    cam: { pos: [0, 2.9, 8.6], target: [0, 1.65, 0] },
    badge: '⏱️ Balapan 2 Labu 3D · Bandingkan laju Bejana A (Standar) vs Bejana B'
  });

  if (vFl) {
    vFl.modelRoot.add(makeBench(9.4, 5.2));

    function makeRaceFlask(xPos, balCol) {
      const g = new THREE.Group();
      g.position.set(xPos, 0.02, 0);
      const flask = makeGlassware('erlenmeyer', { scale: 0.96 });
      const liq = makeLiquidMesh('erlenmeyer', 0.48, 0x38bdf8, { scale: 0.96, material: { opacity: 0.68 } });
      const matB = new THREE.MeshPhysicalMaterial({ color: balCol, roughness: 0.34, clearcoat: 0.55 });
      const bal = new THREE.Mesh(new THREE.SphereGeometry(0.40, 28, 20), matB);
      // Lip erlenmeyer scale 0.96 ada pada y = 1.84 * 0.96 = 1.766
      const neck = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.042, 10, 24), matB);
      neck.rotation.x = Math.PI / 2;
      neck.position.y = 1.74;
      bal.position.set(0, 1.88, 0);
      bal.scale.set(0.50, 0.32, 0.50);
      g.add(liq, flask, neck, bal);

      // Granula padatan di dasar labu
      const solids = new THREE.Group();
      const sMat = makeChemMaterial('ceramic', { color: 0xf8fafc, roughness: 0.72 });
      for (let i = 0; i < 10; i++) {
        const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), sMat);
        chunk.position.set(Math.cos(i * 1.9) * 0.25, 0.12, Math.sin(i * 1.9) * 0.25);
        solids.add(chunk);
      }
      g.add(solids);
      vFl.modelRoot.add(g);
      return { g, bal, liq, solids };
    }

    const rigA = makeRaceFlask(-1.85, 0x64748b);
    const rigB = makeRaceFlask(1.85, 0x7c3aed);

    // Pembakar Bunsen untuk Bejana B (hanya aktif di mode Suhu)
    const bunsen = makeBunsenBurner(0.75);
    bunsen.position.set(3.25, 0.02, 0.45);
    const flOut = bunsen.getObjectByName('flameOuter');
    const flIn = bunsen.getObjectByName('flameInner');
    vFl.modelRoot.add(bunsen);

    const FAKTOR = {
      luas:    { rateA: 0.12, rateB: 0.45, rasio: '≈ 3,8× lebih cepat', info: 'Serbuk memperluas bidang sentuh CaCO₃–HCl', colB: 0x38bdf8 },
      kons:    { rateA: 0.10, rateB: 0.42, rasio: '≈ 4,0× lebih cepat', info: 'HCl 2,0 M memiliki 4× lebih banyak partikel H⁺ per liter', colB: 0x2563eb },
      suhu:    { rateA: 0.10, rateB: 0.52, rasio: '≈ 5,2× lebih cepat', info: 'Pemanasan 55 °C melipatgandakan fraksi partikel ≥ Eₐ', colB: 0xf97316 },
      katalis: { rateA: 0.06, rateB: 0.55, rasio: '≈ 9,0× lebih cepat', info: 'MnO₂ menurunkan Eₐ penguraian H₂O₂ menjadi O₂', colB: 0x10b981 }
    };

    let faktor = 'luas', running = false, progA = 0, progB = 0, elapsed = 0;

    function updateFlUI() {
      const meta = FAKTOR[faktor];
      rigB.liq.material.color.setHex(meta.colB);
      rigB.solids.scale.setScalar(faktor === 'luas' ? 0.45 : 1.0);
      if (flOut) flOut.visible = faktor === 'suhu';
      if (flIn) flIn.visible = faktor === 'suhu';
      bunsen.visible = faktor === 'suhu';

      const sA = 0.50 + progA * 0.95;
      rigA.bal.scale.set(sA, sA * 1.15, sA);
      rigA.bal.position.y = 1.71 + sA * 0.38;

      const sB = 0.50 + progB * 0.95;
      rigB.bal.scale.set(sB, sB * 1.15, sB);
      rigB.bal.position.y = 1.71 + sB * 0.38;

      document.getElementById('rfl-a').textContent = `${Math.round(progA * 100)}% (t = ${elapsed.toFixed(1).replace('.', ',')} s)`;
      document.getElementById('rfl-b').textContent = `${Math.round(progB * 100)}% (t = ${elapsed.toFixed(1).replace('.', ',')} s)`;
      document.getElementById('rfl-rasio').textContent = meta.rasio;
      document.getElementById('rfl-info').textContent = meta.info;
    }

    document.getElementById('fl-faktor').addEventListener('change', (e) => {
      faktor = e.target.value; running = false; progA = 0; progB = 0; elapsed = 0; updateFlUI();
    });
    document.getElementById('fl-run').addEventListener('click', () => { running = true; });
    document.getElementById('fl-reset').addEventListener('click', () => { running = false; progA = 0; progB = 0; elapsed = 0; updateFlUI(); });

    updateFlUI();
    let lastT = null;
    vFl.onFrame((t) => {
      const dt = lastT === null ? 0 : Math.min(0.05, t - lastT);
      lastT = t;
      if (flOut && flOut.visible) flOut.scale.set(1 + Math.sin(t * 16) * 0.1, 1 + Math.cos(t * 21) * 0.14, 1);
      if (running) {
        const meta = FAKTOR[faktor];
        if (progA < 1 || progB < 1) elapsed += dt;
        progA = Math.min(1, progA + dt * meta.rateA);
        progB = Math.min(1, progB + dt * meta.rateB);
        updateFlUI();
        if (progA >= 1 && progB >= 1) running = false;
      }
    });
    vFl.finalize();
  }

  /* =======================================================================
     TAB 3: BUKIT ENERGI AKTIVASI 3D (TANPA VS DENGAN KATALIS)
     ======================================================================= */
  const vKt = createViewer({
    stage: 'stage-katalis',
    dissectable: false,
    cam: { pos: [0, 2.0, 7.8], target: [0, 0.2, 0] },
    badge: '⛰️ Bukit Energi Potensial 3D · Jalur berkatalis berenergi aktivasi rendah'
  });

  if (vKt) {
    vKt.modelRoot.add(makeShowcasePedestal(3.2));
    const curveGrp = new THREE.Group();
    vKt.modelRoot.add(curveGrp);

    let eaVal = 70, dEa = 25, tempK = 300;
    const ballsUn = [], ballsCat = [];
    let tubeUn = null, tubeCat = null;

    function hillY(u, peakH) {
      // u in [-1, 1]: awal y=0.25, puncak=peakH, akhir y=-0.45 (eksoterm)
      const base = 0.25 - ((u + 1) * 0.5) * 0.70;
      const bump = Math.exp(-u * u * 5.2) * peakH;
      return base + bump;
    }

    function rebuildCurves() {
      if (tubeUn) curveGrp.remove(tubeUn);
      if (tubeCat) curveGrp.remove(tubeCat);

      const hUn = 0.7 + (eaVal / 100) * 1.85;
      const hCat = 0.7 + (Math.max(10, eaVal - dEa) / 100) * 1.85;

      function makeTrack(zOff, peakH, col) {
        const pts = [];
        for (let i = 0; i <= 40; i++) {
          const u = -1 + (i / 40) * 2;
          pts.push(new THREE.Vector3(u * 2.55, hillY(u, peakH), zOff));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const geo = new THREE.TubeGeometry(curve, 64, 0.085, 14, false);
        const mat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.22, clearcoat: 0.75 });
        return new THREE.Mesh(geo, mat);
      }

      tubeUn = makeTrack(-0.65, hUn, 0xa855f7);
      tubeCat = makeTrack(0.65, hCat, 0x10b981);
      curveGrp.add(tubeUn, tubeCat);

      document.getElementById('o-ktea').textContent = eaVal + ' kJ/mol';
      document.getElementById('o-ktdea').textContent = dEa + ' kJ/mol';
      document.getElementById('o-ktsuhu').textContent = tempK + ' K';

      const eaCat = Math.max(10, eaVal - dEa);
      const speedup = Math.exp(((eaVal - eaCat) * 1000) / (8.314 * tempK));
      document.getElementById('rkt-ea').textContent = `${eaVal} vs ${eaCat} kJ/mol`;
      document.getElementById('rkt-f').textContent = speedup > 1000 ? speedup.toExponential(1).replace('.', ',') + ' kali' : Math.round(speedup) + ' kali';
    }

    for (let i = 0; i < 6; i++) {
      const bu = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x9333ea, emissiveIntensity: 0.4 }));
      const bc = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.45 }));
      vKt.modelRoot.add(bu, bc);
      ballsUn.push({ m: bu, ph: i / 6 });
      ballsCat.push({ m: bc, ph: i / 6 });
    }

    document.getElementById('kt-ea').addEventListener('input', (e) => { eaVal = Number(e.target.value); rebuildCurves(); });
    document.getElementById('kt-dea').addEventListener('input', (e) => { dEa = Number(e.target.value); rebuildCurves(); });
    document.getElementById('kt-suhu').addEventListener('input', (e) => { tempK = Number(e.target.value); rebuildCurves(); });
    rebuildCurves();

    vKt.onFrame((t) => {
      const hUn = 0.7 + (eaVal / 100) * 1.85;
      const hCat = 0.7 + (Math.max(10, eaVal - dEa) / 100) * 1.85;
      const rateUn = 0.22 * (tempK / 300);
      const rateCat = rateUn * 1.85;

      ballsUn.forEach((b, idx) => {
        const s = (t * rateUn + b.ph) % 1;
        // Separuh partikel di jalur tanpa katalis memantul sebelum puncak
        const u = idx % 2 === 0 ? (-1 + s * 2) : (-1 + Math.sin(s * Math.PI) * 0.72);
        b.m.position.set(u * 2.55, hillY(u, hUn) + 0.16, -0.65);
      });
      ballsCat.forEach((b) => {
        const s = (t * rateCat + b.ph) % 1;
        const u = -1 + s * 2;
        b.m.position.set(u * 2.55, hillY(u, hCat) + 0.16, 0.65);
      });
    });
    vKt.finalize();
  }

  /* =======================================================================
     TAB 4: KOLOM PERBANDINGAN LAJU 3D & KURVA ORDE REAKSI
     ======================================================================= */
  const vOr = createViewer({
    stage: 'stage-orde',
    dissectable: false,
    cam: { pos: [0, 2.0, 7.2], target: [0, 0.35, 0] },
    badge: '📊 Kolom Laju 3D · Perbandingan laju pada [A] = 1×, 2×, 3× konsentrasi'
  });

  if (vOr) {
    vOr.modelRoot.add(makeShowcasePedestal(2.8));

    const cols = [0x38bdf8, 0x8b5cf6, 0xf43f5e];
    const bars = [];
    [-1.4, 0, 1.4].forEach((x, idx) => {
      const geo = new THREE.CylinderGeometry(0.36, 0.36, 1.0, 24);
      geo.translate(0, 0.5, 0);
      const bar = new THREE.Mesh(
        geo,
        new THREE.MeshPhysicalMaterial({ color: cols[idx], roughness: 0.22, metalness: 0.35, clearcoat: 0.7 })
      );
      bar.position.set(x, -1.68, 0);
      vOr.modelRoot.add(bar);
      bars.push(bar);
    });

    let ordType = 'orde1', concA = 2.0, concB = 1.0;

    function calcRate(a, b) {
      if (ordType === 'orde0') return 1.0;
      if (ordType === 'orde1') return a;
      if (ordType === 'orde2') return a * a;
      return a * a * b;
    }

    function drawOrdeGraph() {
      const canvas = document.getElementById('g-orde');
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
      ctx.fillText('Laju (v)', 8, 22);
      ctx.fillText('Konsentrasi [A] (0 → 3 M)', w - 165, h - 8);

      const maxV = Math.max(3, calcRate(3.0, concB));
      ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const a = (i / 50) * 3.0;
        const v = calcRate(a, concB);
        const px = 46 + (a / 3.0) * (w - 86);
        const py = (h - 24) - (v / maxV) * (h - 46);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Titik aktif [A]
      const curV = calcRate(concA, concB);
      const dotX = 46 + (concA / 3.0) * (w - 86);
      const dotY = (h - 24) - (curV / maxV) * (h - 46);
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(dotX, dotY, 5.5, 0, Math.PI * 2); ctx.fill();
    }

    function updateOrdeUI() {
      document.getElementById('o-ora').textContent = concA.toFixed(1).replace('.', ',') + ' M';
      document.getElementById('o-orb').textContent = concB.toFixed(1).replace('.', ',') + ' M';

      const vals = [calcRate(1, concB), calcRate(2, concB), calcRate(3, concB)];
      const maxVal = Math.max(...vals, 1);
      vals.forEach((v, i) => {
        bars[i].scale.y = Math.max(0.25, (v / maxVal) * 2.85);
      });

      const curV = calcRate(concA, concB);
      document.getElementById('ror-v').textContent = curV.toFixed(2).replace('.', ',') + ' satuan';
      document.getElementById('ror-x2').textContent =
        ordType === 'orde0' ? '1× (tetap konstan)'
        : ordType === 'orde1' ? '2× lebih cepat'
        : '4× lebih cepat (kuadrat)';
      const k = 0.2;
      document.getElementById('ror-t12').textContent =
        ordType === 'orde0' ? `${(concA / (2 * k)).toFixed(2).replace('.', ',')} detik (berbanding [A])`
        : ordType === 'orde1' ? `${(0.693 / k).toFixed(2).replace('.', ',')} detik (konstan)`
        : `${(1 / (k * concA)).toFixed(2).replace('.', ',')} detik (berbanding 1/[A])`;
      drawOrdeGraph();
    }

    document.getElementById('or-jenis').addEventListener('change', (e) => { ordType = e.target.value; updateOrdeUI(); });
    document.getElementById('or-a').addEventListener('input', (e) => { concA = Number(e.target.value); updateOrdeUI(); });
    document.getElementById('or-b').addEventListener('input', (e) => { concB = Number(e.target.value); updateOrdeUI(); });
    updateOrdeUI();
    vOr.finalize();
  }
});
