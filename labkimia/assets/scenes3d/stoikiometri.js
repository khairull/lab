/* =========================================================================
   LAB KIMIA X — Adegan 3D Hukum Dasar Kimia & Stoikiometri (Real PBR Lab)
   1. Neraca Analitik Digital 3D Lavoisier (Tertutup vs Terbuka) & Proust
   2. Neraca Atom Penyetaraan Persamaan Reaksi 3D
   3. Konsep Mol & Pereaksi Pembatas 3D
   4. Perbandingan Unit Rumus Empiris vs Rumus Molekul + Grafik % Massa
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, makeChemMaterial, makeAtom, makeBond,
  makeGlassware, makeLiquidMesh, makeBench, makeDigitalBalance
}) {

  /* =======================================================================
     TAB 1: NERACA ANALITIK DIGITAL LAVOISIER 3D
     ======================================================================= */
  const vLav = createViewer({
    stage: 'stage-lavoisier',
    dissectable: false,
    cam: { pos: [0.75, 3.0, 8.0], target: [0, 1.85, 0] },
    badge: '⚖️ Neraca Analitik 3D & Labu PYREX · Uji sistem tertutup vs terbuka'
  });

  if (vLav) {
    vLav.modelRoot.add(makeBench(8.8, 5.0));

    const { group: balanceGrp, setMass } = makeDigitalBalance();
    vLav.modelRoot.add(balanceGrp);

    const flask = makeGlassware('erlenmeyer', { scale: 0.92 });
    flask.position.y = 0.44;
    const liq = makeLiquidMesh('erlenmeyer', 0.48, 0x38bdf8, { scale: 0.92, material: { opacity: 0.65 } });
    liq.position.y += 0.44;

    // Granula CaCO3 di dasar labu
    const powderGrp = new THREE.Group();
    const pMat = makeChemMaterial('ceramic', { color: 0xf8fafc, roughness: 0.75 });
    for (let i = 0; i < 18; i++) {
      const g = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 0), pMat);
      const a = i * 2.1, r = 0.08 + (i % 4) * 0.09;
      g.position.set(Math.cos(a) * r, 0.54, Math.sin(a) * r);
      powderGrp.add(g);
    }

    // Balon lateks karet realistis
    const balloonMat = new THREE.MeshPhysicalMaterial({ color: 0x7c3aed, roughness: 0.34, clearcoat: 0.55, sheen: 0.4 });
    const balloon = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 32, 24),
      balloonMat
    );
    balloon.position.set(0, 2.26, 0);
    balloon.scale.set(0.55, 0.35, 0.55);

    const balloonNeck = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.045, 10, 24),
      balloonMat
    );
    balloonNeck.position.set(0, 2.10, 0);
    balloonNeck.rotation.x = Math.PI / 2;

    const bubbles = [];
    const bubGeo = new THREE.SphereGeometry(0.045, 10, 8);
    const bubMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.80 });
    for (let i = 0; i < 18; i++) {
      const b = new THREE.Mesh(bubGeo, bubMat);
      b.visible = false;
      b.userData = { ph: i * 0.6, y: 0.60 + (i % 5) * 0.25 };
      vLav.modelRoot.add(b);
      bubbles.push(b);
    }

    vLav.modelRoot.add(liq, powderGrp, flask, balloonNeck, balloon);

    let sistem = 'tertutup';
    let running = false;
    let prog = 0;

    function updateLavUI() {
      balloon.visible = sistem === 'tertutup';
      balloonNeck.visible = sistem === 'tertutup';
      const massLoss = sistem === 'terbuka' ? prog * 4.4 : 0;
      const curMass = 142.0 - massLoss;
      setMass(curMass);
      document.getElementById('rlv-massa').textContent = curMass.toFixed(1).replace('.', ',') + ' g';
      document.getElementById('rlv-gas').textContent =
        prog < 0.05 ? 'Belum Bereaksi'
        : sistem === 'tertutup' ? (prog >= 0.99 ? 'Tertampung di Balon (Tetap)' : 'Mengisi Balon...')
        : (prog >= 0.99 ? '4,4 g CO₂ Terlepas ke Udara' : 'Gas CO₂ Menguap Keluar...');

      powderGrp.scale.setScalar(Math.max(0.05, 1 - prog * 0.95));
      if (sistem === 'tertutup') {
        const s = 0.55 + prog * 1.15;
        balloon.scale.set(s, s * 1.18, s);
        balloon.position.y = 2.06 + s * 0.40;
      }
    }

    document.getElementById('lv-sistem').addEventListener('change', (e) => {
      sistem = e.target.value; running = false; prog = 0; updateLavUI();
    });
    document.getElementById('lv-run').addEventListener('click', () => { running = true; });
    document.getElementById('lv-reset').addEventListener('click', () => { running = false; prog = 0; updateLavUI(); });

    function updateProust() {
      const fe = Number(document.getElementById('pr-fe').value);
      const s = Number(document.getElementById('pr-s').value);
      document.getElementById('o-prfe').textContent = fe + ' g';
      document.getElementById('o-prs').textContent = s + ' g';
      const u = Math.min(fe / 7, s / 4);
      const usedFe = u * 7, usedS = u * 4;
      const fes = usedFe + usedS;
      const remFe = fe - usedFe, remS = s - usedS;
      const sisaTxt = remFe > 0.05 ? `Sisa Besi (Fe) = ${remFe.toFixed(1)} g`
                    : remS > 0.05 ? `Sisa Belerang (S) = ${remS.toFixed(1)} g`
                    : 'Tepat Habis Bereaksi (Tanpa Sisa)';
      document.getElementById('rpr-hasil').textContent = `FeS terbentuk = ${fes.toFixed(1)} g · ${sisaTxt}`;
    }
    document.getElementById('pr-fe').addEventListener('input', updateProust);
    document.getElementById('pr-s').addEventListener('input', updateProust);
    updateProust();
    updateLavUI();

    let lastT = null;
    vLav.onFrame((t) => {
      const dt = lastT === null ? 0 : Math.min(0.05, t - lastT);
      lastT = t;
      if (running && prog < 1) {
        prog = Math.min(1, prog + dt * 0.28);
        updateLavUI();
      }
      const bubbling = running && prog > 0.02 && prog < 0.98;
      bubbles.forEach((b) => {
        b.visible = bubbling;
        if (bubbling) {
          b.userData.y += dt * 1.4;
          const maxY = sistem === 'terbuka' ? 3.4 : 2.3;
          if (b.userData.y > maxY) b.userData.y = 0.58;
          b.position.set(Math.sin(t * 5 + b.userData.ph) * 0.12, b.userData.y, Math.cos(t * 4 + b.userData.ph) * 0.12);
        }
      });
    });
    vLav.finalize();
  }

  /* =======================================================================
     TAB 2: NERACA ATOM PENYETARAAN REAKSI 3D
     ======================================================================= */
  const vSet = createViewer({
    stage: 'stage-setara',
    dissectable: false,
    cam: { pos: [0, 2.2, 6.2], target: [0, 0.8, 0] },
    badge: '⚗️ Neraca Atom 3D · Seimbangkan jumlah atom kiri dan kanan'
  });

  if (vSet) {
    vSet.modelRoot.add(makeBench(9, 5));

    const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.1, 20), makeChemMaterial('metalIron'));
    fulcrum.position.y = 0.55;
    const beamGrp = new THREE.Group();
    beamGrp.position.y = 1.15;
    const beamBar = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.10, 0.16), makeChemMaterial('metalSilver'));
    const panL = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.95, 0.08, 36), makeChemMaterial('metalCopper'));
    panL.position.set(-1.9, -0.04, 0);
    const panR = panL.clone(); panR.position.x = 1.9;
    const molsL = new THREE.Group(); molsL.position.set(-1.9, 0.24, 0);
    const molsR = new THREE.Group(); molsR.position.set(1.9, 0.24, 0);
    beamGrp.add(beamBar, panL, panR, molsL, molsR);
    vSet.modelRoot.add(fulcrum, beamGrp);

    const RX_DB = {
      h2o: {
        left:  [{ label: 'H₂', atoms: { H: 2 }, build: () => pairMol('H','H') }, { label: 'O₂', atoms: { O: 2 }, build: () => pairMol('O','O',2) }],
        right: [{ label: 'H₂O', atoms: { H: 2, O: 1 }, build: () => waterMol() }]
      },
      nh3: {
        left:  [{ label: 'N₂', atoms: { N: 2 }, build: () => pairMol('N','N',3) }, { label: 'H₂', atoms: { H: 2 }, build: () => pairMol('H','H') }],
        right: [{ label: 'NH₃', atoms: { N: 1, H: 3 }, build: () => nh3Mol() }]
      },
      ch4: {
        left:  [{ label: 'CH₄', atoms: { C: 1, H: 4 }, build: () => ch4Mol() }, { label: 'O₂', atoms: { O: 2 }, build: () => pairMol('O','O',2) }],
        right: [{ label: 'CO₂', atoms: { C: 1, O: 2 }, build: () => co2Mol() }, { label: 'H₂O', atoms: { H: 2, O: 1 }, build: () => waterMol() }]
      },
      c2h6: {
        left:  [{ label: 'C₂H₆', atoms: { C: 2, H: 6 }, build: () => c2h6Mol() }, { label: 'O₂', atoms: { O: 2 }, build: () => pairMol('O','O',2) }],
        right: [{ label: 'CO₂', atoms: { C: 1, O: 2 }, build: () => co2Mol() }, { label: 'H₂O', atoms: { H: 2, O: 1 }, build: () => waterMol() }]
      }
    };

    function pairMol(a, b, ord = 1) {
      const g = new THREE.Group();
      const m1 = makeAtom(a, 0.42); m1.position.x = -0.18;
      const m2 = makeAtom(b, 0.42); m2.position.x = 0.18;
      g.add(m1, m2, makeBond([-0.18,0,0], [0.18,0,0], ord, { radius: 0.03 }));
      return g;
    }
    function waterMol() {
      const g = new THREE.Group();
      const o = makeAtom('O', 0.42);
      const h1 = makeAtom('H', 0.4); h1.position.set(0.18, -0.14, 0);
      const h2 = makeAtom('H', 0.4); h2.position.set(-0.18, -0.14, 0);
      g.add(o, h1, h2);
      return g;
    }
    function nh3Mol() {
      const g = new THREE.Group();
      g.add(makeAtom('N', 0.44));
      [[0.18,-0.1,0],[-0.1, -0.1, 0.16],[-0.1, -0.1, -0.16]].forEach((p) => { const h = makeAtom('H', 0.36); h.position.set(...p); g.add(h); });
      return g;
    }
    function ch4Mol() {
      const g = new THREE.Group();
      g.add(makeAtom('C', 0.44));
      [[0,0.2,0],[0.18,-0.08,0],[-0.1,-0.08,0.16],[-0.1,-0.08,-0.16]].forEach((p) => { const h = makeAtom('H', 0.34); h.position.set(...p); g.add(h); });
      return g;
    }
    function co2Mol() {
      const g = new THREE.Group();
      g.add(makeAtom('C', 0.42));
      const o1 = makeAtom('O', 0.4); o1.position.x = -0.26;
      const o2 = makeAtom('O', 0.4); o2.position.x = 0.26;
      g.add(o1, o2);
      return g;
    }
    function c2h6Mol() {
      const g = new THREE.Group();
      const c1 = makeAtom('C', 0.4); c1.position.x = -0.14;
      const c2 = makeAtom('C', 0.4); c2.position.x = 0.14;
      g.add(c1, c2);
      return g;
    }

    let curRx = 'h2o';
    let coefL = [1, 1], coefR = [1, 1];
    let targetTilt = 0;

    function buildControls() {
      const rx = RX_DB[curRx];
      const box = document.getElementById('st-controls');
      box.innerHTML = '';

      function addRow(side, idx, item) {
        const val = side === 'L' ? coefL[idx] : coefR[idx];
        const row = document.createElement('div');
        row.className = 'ctrl';
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.style.justifyContent = 'space-between';
        row.innerHTML = `<span style="font-weight:700;font-size:.88rem">${side === 'L' ? 'Reaktan' : 'Produk'}: ${item.label}</span>` +
          `<div style="display:flex;align-items:center;gap:8px">` +
          `<button type="button" class="btn" data-d="-1" style="min-height:34px;padding:0 10px">−</button>` +
          `<b class="mono" style="min-width:20px;text-align:center">${val}</b>` +
          `<button type="button" class="btn" data-d="1" style="min-height:34px;padding:0 10px">+</button></div>`;
        row.querySelectorAll('button').forEach((btn) => {
          btn.addEventListener('click', () => {
            const arr = side === 'L' ? coefL : coefR;
            arr[idx] = Math.max(1, Math.min(8, arr[idx] + Number(btn.getAttribute('data-d'))));
            buildControls();
            updateSetara();
          });
        });
        box.appendChild(row);
      }

      rx.left.forEach((it, i) => addRow('L', i, it));
      rx.right.forEach((it, i) => addRow('R', i, it));
    }

    function updateSetara() {
      const rx = RX_DB[curRx];
      const eqL = rx.left.map((it, i) => `${coefL[i]} ${it.label}`).join(' + ');
      const eqR = rx.right.map((it, i) => `${coefR[i]} ${it.label}`).join(' + ');
      document.getElementById('rst-eq').textContent = `${eqL} → ${eqR}`;

      const cntL = {}, cntR = {};
      rx.left.forEach((it, i) => {
        Object.entries(it.atoms).forEach(([el, k]) => { cntL[el] = (cntL[el] || 0) + k * coefL[i]; });
      });
      rx.right.forEach((it, i) => {
        Object.entries(it.atoms).forEach(([el, k]) => { cntR[el] = (cntR[el] || 0) + k * coefR[i]; });
      });

      const els = Array.from(new Set([...Object.keys(cntL), ...Object.keys(cntR)]));
      let balanced = true, sumL = 0, sumR = 0;
      const rows = els.map((el) => {
        const l = cntL[el] || 0, r = cntR[el] || 0;
        sumL += l; sumR += r;
        if (l !== r) balanced = false;
        return `<tr><td><b>${el}</b></td><td>${l}</td><td>${r}</td><td>${l === r ? '✅ Sama' : '❌ Beda'}</td></tr>`;
      }).join('');

      document.getElementById('rst-table').innerHTML = `<table style="width:100%;border-collapse:collapse;text-align:center">` +
        `<tr style="background:#f1f5f9"><th>Unsur</th><th>Kiri</th><th>Kanan</th><th>Status</th></tr>${rows}</table>`;

      const stEl = document.getElementById('rst-status');
      stEl.textContent = balanced ? 'SETARA! Jumlah Atom Kiri = Kanan' : 'Belum Setara (Kiri ≠ Kanan)';
      targetTilt = balanced ? 0 : Math.max(-0.22, Math.min(0.22, (sumL - sumR) * 0.035));

      while (molsL.children.length) molsL.remove(molsL.children[0]);
      while (molsR.children.length) molsR.remove(molsR.children[0]);
      let idxL = 0;
      rx.left.forEach((it, i) => {
        for (let k = 0; k < coefL[i]; k++) {
          const m = it.build();
          m.position.set(((idxL % 3) - 1) * 0.45, Math.floor(idxL / 3) * 0.42, (idxL % 2 === 0 ? 0.18 : -0.18));
          molsL.add(m);
          idxL++;
        }
      });
      let idxR = 0;
      rx.right.forEach((it, i) => {
        for (let k = 0; k < coefR[i]; k++) {
          const m = it.build();
          m.position.set(((idxR % 3) - 1) * 0.45, Math.floor(idxR / 3) * 0.42, (idxR % 2 === 0 ? 0.18 : -0.18));
          molsR.add(m);
          idxR++;
        }
      });
    }

    document.getElementById('st-rx').addEventListener('change', (e) => {
      curRx = e.target.value;
      coefL = [1, 1]; coefR = [1, 1];
      buildControls();
      updateSetara();
    });

    buildControls();
    updateSetara();
    vSet.onFrame(() => { beamGrp.rotation.z += (targetTilt - beamGrp.rotation.z) * 0.12; });
    vSet.finalize();
  }

  /* =======================================================================
     TAB 3: KONSEP MOL & PEREAKSI PEMBATAS 3D
     ======================================================================= */
  const vMol = createViewer({
    stage: 'stage-mol',
    dissectable: false,
    cam: { pos: [0, 2.5, 6.2], target: [0, 0.7, 0] },
    badge: '🧪 Simulasi Pereaksi Pembatas 3D · Produk vs Molekul Sisa'
  });

  if (vMol) {
    vMol.modelRoot.add(makeBench(9, 5));
    const molGroup = new THREE.Group();
    vMol.modelRoot.add(molGroup);

    const MOL_RX = {
      nh3: { nameA: 'N₂', nameB: 'H₂', prod: 'NH₃', cA: 1, cB: 3, cP: 2, mrP: 17 },
      h2o: { nameA: 'H₂', nameB: 'O₂', prod: 'H₂O', cA: 2, cB: 1, cP: 2, mrP: 18 }
    };

    function updateMol() {
      const key = document.getElementById('mol-rx').value;
      const rx = MOL_RX[key];
      const nA = Number(document.getElementById('mol-a').value);
      const nB = Number(document.getElementById('mol-b').value);
      document.getElementById('l-mola').innerHTML = `Mol Awal ${rx.nameA} <output id="o-mola">${nA.toFixed(1).replace('.', ',')} mol</output>`;
      document.getElementById('l-molb').innerHTML = `Mol Awal ${rx.nameB} <output id="o-molb">${nB.toFixed(1).replace('.', ',')} mol</output>`;

      const rA = nA / rx.cA, rB = nB / rx.cB;
      const ext = Math.min(rA, rB);
      const prodMol = ext * rx.cP;
      const remA = nA - ext * rx.cA;
      const remB = nB - ext * rx.cB;

      document.getElementById('rmol-batas').textContent = Math.abs(rA - rB) < 1e-6 ? 'Habis Bersama (Ekuivalen)' : (rA < rB ? `${rx.nameA} (habis)` : `${rx.nameB} (habis)`);
      document.getElementById('rmol-prod').textContent = `${prodMol.toFixed(2).replace('.', ',')} mol ${rx.prod}`;
      document.getElementById('rmol-massa').textContent = `${(prodMol * rx.mrP).toFixed(1).replace('.', ',')} g`;
      document.getElementById('rmol-stp').textContent = `${(prodMol * 22.4).toFixed(1).replace('.', ',')} L`;
      document.getElementById('rmol-sisa').textContent =
        remA > 0.05 ? `${remA.toFixed(2).replace('.', ',')} mol ${rx.nameA}`
        : remB > 0.05 ? `${remB.toFixed(2).replace('.', ',')} mol ${rx.nameB}`
        : 'Tidak ada pereaksi tersisa (0 mol)';

      while (molGroup.children.length) molGroup.remove(molGroup.children[0]);
      const nShowProd = Math.round(prodMol * 2);
      for (let i = 0; i < nShowProd; i++) {
        const g = new THREE.Group();
        const center = makeAtom(key === 'nh3' ? 'N' : 'O', 0.65);
        const s1 = makeAtom('H', 0.55); s1.position.set(0.24, -0.14, 0);
        const s2 = makeAtom('H', 0.55); s2.position.set(-0.24, -0.14, 0);
        g.add(center, s1, s2);
        if (key === 'nh3') { const s3 = makeAtom('H', 0.55); s3.position.set(0, -0.14, 0.24); g.add(s3); }
        g.position.set(-2.5 + (i % 4) * 0.72, 0.5 + Math.floor(i / 4) * 0.62, ((i % 2) - 0.5) * 0.6);
        g.userData = { base: g.position.clone(), ph: i * 0.8 };
        molGroup.add(g);
      }
      const nShowRem = Math.round((remA + remB) * 2);
      const remSym = remA > remB ? (key === 'nh3' ? 'N' : 'H') : (key === 'nh3' ? 'H' : 'O');
      for (let i = 0; i < nShowRem; i++) {
        const g = new THREE.Group();
        const a1 = makeAtom(remSym, 0.65); a1.position.x = -0.16;
        const a2 = makeAtom(remSym, 0.65); a2.position.x = 0.16;
        g.add(a1, a2, makeBond([-0.16,0,0], [0.16,0,0], 1, { radius: 0.03 }));
        g.position.set(1.2 + (i % 3) * 0.72, 0.5 + Math.floor(i / 3) * 0.62, ((i % 2) - 0.5) * 0.6);
        g.userData = { base: g.position.clone(), ph: i * 1.1 };
        molGroup.add(g);
      }
    }

    document.getElementById('mol-rx').addEventListener('change', updateMol);
    document.getElementById('mol-a').addEventListener('input', updateMol);
    document.getElementById('mol-b').addEventListener('input', updateMol);
    updateMol();

    vMol.onFrame((t) => {
      molGroup.children.forEach((m) => {
        m.position.y = m.userData.base.y + Math.sin(t * 2.2 + m.userData.ph) * 0.08;
        m.rotation.y = t * 0.5 + m.userData.ph;
      });
    });
    vMol.finalize();
  }

  /* =======================================================================
     TAB 4: RUMUS EMPIRIS VS RUMUS MOLEKUL 3D + GRAFIK % MASSA
     ======================================================================= */
  const vEmp = createViewer({
    stage: 'stage-empiris',
    dissectable: false,
    cam: { pos: [0, 1.8, 5.4], target: [0, 0, 0] },
    badge: '📐 Kiri: Unit Rumus Empiris · Kanan: Struktur Rumus Molekul'
  });

  if (vEmp) {
    const empGroup = new THREE.Group();
    vEmp.modelRoot.add(empGroup);

    const EMP_DB = {
      glukosa: { re: 'CH₂O (Mr = 30)', rm: 'C₆H₁₂O₆ (Mr = 180)', nStr: 'n = 180 / 30 = 6', n: 6, pctStr: '40,0% C · 6,7% H · 53,3% O', bars: [['C', 40.0, '#64748b'], ['H', 6.7, '#e2e8f0'], ['O', 53.3, '#ef4444']], reAtoms: [['C',0,0,0], ['O',0.65,0,0], ['H',-0.5,0.4,0], ['H',-0.5,-0.4,0]] },
      asetat:  { re: 'CH₂O (Mr = 30)', rm: 'C₂H₄O₂ (Mr = 60)', nStr: 'n = 60 / 30 = 2', n: 2, pctStr: '40,0% C · 6,7% H · 53,3% O', bars: [['C', 40.0, '#64748b'], ['H', 6.7, '#e2e8f0'], ['O', 53.3, '#ef4444']], reAtoms: [['C',0,0,0], ['O',0.65,0,0], ['H',-0.5,0.4,0], ['H',-0.5,-0.4,0]] },
      benzena: { re: 'CH (Mr = 13)', rm: 'C₆H₆ (Mr = 78)', nStr: 'n = 78 / 13 = 6', n: 6, pctStr: '92,3% C · 7,7% H', bars: [['C', 92.3, '#64748b'], ['H', 7.7, '#e2e8f0']], reAtoms: [['C',-0.25,0,0], ['H',0.35,0,0]] },
      etanol:  { re: 'C₂H₆O (Mr = 46)', rm: 'C₂H₆O (Mr = 46)', nStr: 'n = 46 / 46 = 1', n: 1, pctStr: '52,2% C · 13,0% H · 34,8% O', bars: [['C', 52.2, '#64748b'], ['H', 13.0, '#e2e8f0'], ['O', 34.8, '#ef4444']], reAtoms: [['C',-0.5,0,0], ['C',0.2,0.2,0], ['O',0.8,-0.1,0], ['H',-0.8,0.5,0], ['H',-0.8,-0.4,0], ['H',0.2,0.7,0]] },
      urea:    { re: 'CH₄N₂O (Mr = 60)', rm: 'CH₄N₂O (Mr = 60)', nStr: 'n = 60 / 60 = 1', n: 1, pctStr: '20,0% C · 6,7% H · 46,7% N · 26,6% O', bars: [['C', 20.0, '#64748b'], ['H', 6.7, '#e2e8f0'], ['N', 46.7, '#3b82f6'], ['O', 26.6, '#ef4444']], reAtoms: [['C',0,0,0], ['O',0,0.65,0], ['N',-0.6,-0.3,0], ['N',0.6,-0.3,0]] }
    };

    function drawEmpGraph(bars, key) {
      const cv = document.getElementById('g-empiris');
      if (!cv) return;
      const rect = cv.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || 600));
      const h = Math.round(rect.height || 205);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#07101f';
      ctx.fillRect(0, 0, w, h);

      const padL = 50, padR = 24, padT = 30, padB = 34;
      const plotW = w - padL - padR, plotH = h - padT - padB;

      ctx.strokeStyle = 'rgba(148,163,184,0.18)';
      [0, 25, 50, 75, 100].forEach((p) => {
        const y = padT + ((100 - p) / 100) * plotH;
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
        ctx.fillStyle = '#94a3b8'; ctx.font = '10px JetBrains Mono, monospace'; ctx.textAlign = 'right';
        ctx.fillText(p + '%', padL - 6, y + 3);
      });

      const barW = Math.min(72, plotW / (bars.length * 1.8));
      bars.forEach(([sym, pct, col], idx) => {
        const x = padL + (idx + 0.5) * (plotW / bars.length) - barW / 2;
        const bh = (pct / 100) * plotH;
        const y = padT + plotH - bh;
        ctx.fillStyle = col;
        ctx.fillRect(x, y, barW, bh);
        ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 11px Inter, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(pct.toFixed(1) + '%', x + barW / 2, y - 6);
        ctx.fillStyle = '#ddd6fe';
        ctx.fillText('Unsur ' + sym, x + barW / 2, h - 10);
      });

      ctx.fillStyle = '#ddd6fe'; ctx.font = 'bold 11px Space Grotesk, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`Komposisi Persentase Massa Unsur (${key.toUpperCase()})`, padL, 17);
    }

    function buildEmpScene(key) {
      while (empGroup.children.length) empGroup.remove(empGroup.children[0]);
      const d = EMP_DB[key];
      document.getElementById('rre-re').textContent = d.re;
      document.getElementById('rre-rm').textContent = d.rm;
      document.getElementById('rre-n').textContent = d.nStr;
      document.getElementById('rre-pct').textContent = d.pctStr;

      const gLeft = new THREE.Group();
      gLeft.position.set(-1.6, 0, 0);
      d.reAtoms.forEach(([sym, x, y, z]) => {
        const a = makeAtom(sym, 0.85);
        a.position.set(x, y, z);
        gLeft.add(a);
      });
      empGroup.add(gLeft);

      const gRight = new THREE.Group();
      gRight.position.set(1.4, 0, 0);
      if (key === 'benzena') {
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const c = makeAtom('C', 0.72); c.position.set(Math.cos(ang) * 0.82, Math.sin(ang) * 0.82, 0);
          const h = makeAtom('H', 0.65); h.position.set(Math.cos(ang) * 1.42, Math.sin(ang) * 1.42, 0);
          gRight.add(c, h, makeBond(c.position, h.position, 1, { radius: 0.04 }));
          const nextAng = ((i + 1) / 6) * Math.PI * 2;
          gRight.add(makeBond(c.position, [Math.cos(nextAng) * 0.82, Math.sin(nextAng) * 0.82, 0], i % 2 === 0 ? 2 : 1, { radius: 0.04 }));
        }
      } else {
        for (let k = 0; k < d.n; k++) {
          const unit = gLeft.clone();
          unit.scale.setScalar(d.n > 2 ? 0.56 : 0.78);
          unit.position.set(((k % 3) - (d.n > 2 ? 1 : 0.5)) * 0.85, Math.floor(k / 3) * 0.85 - (d.n > 2 ? 0.4 : 0), 0);
          gRight.add(unit);
        }
      }
      empGroup.add(gRight);
      drawEmpGraph(d.bars, key);
    }

    document.getElementById('re-senyawa').addEventListener('change', (e) => buildEmpScene(e.target.value));
    window.addEventListener('resize', () => buildEmpScene(document.getElementById('re-senyawa').value));
    window.addEventListener('chem3d:tabchange', (e) => {
      if (e.detail && e.detail.tab === 'rumus-empiris') setTimeout(() => buildEmpScene(document.getElementById('re-senyawa').value), 40);
    });

    buildEmpScene('glukosa');
    vEmp.onFrame((t) => {
      empGroup.children.forEach((g, idx) => { g.rotation.y = t * (idx === 0 ? 0.4 : -0.35); });
    });
    vEmp.finalize();
  }
});
