/* =========================================================================
   LAB KIMIA X — Adegan 3D Larutan Elektrolit & Konsep Redoks (Real Photogrammetry)
   1. Rangkaian Alat Uji Daya Hantar 3D (Bohlam Fotogrametri Poly Haven lightbulb_01)
   2. Model Mikroskopik Ionisasi Kuat/Lemah/Non + Sakelar Medan Listrik DC
   3. Simulasi Pencelupan Zn(s) dalam CuSO4(aq) 3D + Kristal Endapan Cu
   4. Visualisasi Transfer Elektron Redoks 3D + Diagram Jembatan Biloks 2D
   ========================================================================= */
Chem3D.ready(function ({ THREE, loadRealModel, createViewer, makeChemMaterial, makeGlassware, makeLiquidMesh, makeBench }) {

  /* =======================================================================
     TAB 1: RANGKAIAN ALAT UJI DAYA HANTAR LISTRIK 3D (POLY HAVEN LIGHTBULB)
     ======================================================================= */
  const vDh = createViewer({
    stage: 'stage-hantar',
    dissectable: false,
    cam: { pos: [0.4, 2.5, 5.8], target: [0, 1.1, 0] },
    badge: '💡 Bohlam Fotogrametri Nyata & Gelas BORO 3.3 · Uji nyala lampu larutan'
  });

  if (vDh) {
    vDh.modelRoot.add(makeBench(9.2, 5.2));

    // Gelas kimia BORO 3.3 + larutan meniskus + 2 elektroda grafit berpenjepit
    const beaker = makeGlassware('beaker', { scale: 1.05 });
    beaker.position.set(-0.7, 0.02, 0);
    const liq = makeLiquidMesh('beaker', 0.72, 0xdbeafe, { scale: 1.05, material: { opacity: 0.45 } });
    liq.position.set(-0.7, 0.02, 0);

    const elecMat = makeChemMaterial('rubber', { color: 0x1e293b });
    const elecL = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1.55, 20), elecMat);
    elecL.position.set(-1.02, 0.92, 0);
    const elecR = elecL.clone();
    elecR.position.x = -0.38;

    const clipL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    clipL.position.set(-1.02, 1.70, 0);
    const clipR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    clipR.position.set(-0.38, 1.70, 0);

    // Baterai Lab 6V berlabel CanvasTexture
    const batt = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.88, 0.68), new THREE.MeshPhysicalMaterial({ color: 0x1e1b4b, roughness: 0.35, clearcoat: 0.4 }));
    batt.position.set(1.55, 0.45, 0.2);
    const bc = document.createElement('canvas'); bc.width = 256; bc.height = 192;
    const bctx = bc.getContext('2d');
    bctx.fillStyle = '#0f172a'; bctx.fillRect(0, 0, 256, 192);
    bctx.fillStyle = '#7c3aed'; bctx.fillRect(0, 0, 256, 48);
    bctx.fillStyle = '#fff'; bctx.font = 'bold 26px Space Grotesk, sans-serif'; bctx.textAlign = 'center';
    bctx.fillText('CATU DAYA DC', 128, 34);
    bctx.fillStyle = '#facc15'; bctx.font = 'bold 46px JetBrains Mono, monospace';
    bctx.fillText('6,0 V', 128, 128);
    const bTex = new THREE.CanvasTexture(bc); bTex.colorSpace = THREE.SRGBColorSpace;
    const bLbl = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.62), new THREE.MeshBasicMaterial({ map: bTex }));
    bLbl.position.set(1.55, 0.45, 0.545);

    const termP = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 14), makeChemMaterial('metalCopper'));
    termP.position.set(1.30, 0.96, 0.2);
    const termN = termP.clone(); termN.position.x = 1.80;

    // Fitting lampu kuningan + Bohlam Fotogrametri Poly Haven lightbulb_01
    const lampSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.28, 24), makeChemMaterial('metalBrass'));
    lampSocket.position.set(1.55, 1.56, -0.35);

    const bulbLight = new THREE.PointLight(0xfacc15, 2.4, 7);
    bulbLight.position.set(1.55, 2.15, -0.35);
    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 128; haloCanvas.height = 128;
    const hCtx = haloCanvas.getContext('2d');
    const hGrad = hCtx.createRadialGradient(64, 64, 4, 64, 64, 64);
    hGrad.addColorStop(0.0, 'rgba(254, 240, 138, 0.95)');
    hGrad.addColorStop(0.35, 'rgba(250, 204, 21, 0.45)');
    hGrad.addColorStop(1.0, 'rgba(250, 204, 21, 0.0)');
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(0, 0, 128, 128);
    const haloTex = new THREE.CanvasTexture(haloCanvas);
    const bulbHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xfef08a,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    bulbHalo.scale.set(1.45, 1.45, 1);
    bulbHalo.position.set(1.55, 2.18, -0.35);

    const bulbMats = [];
    loadRealModel('models3d/polyhaven/lightbulb_01/lightbulb_01_1k.gltf', 0.92).then((bulbModel) => {
      bulbModel.position.set(1.55, 1.66, -0.35);
      bulbModel.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          const arr = Array.isArray(obj.material) ? obj.material : [obj.material];
          arr.forEach((m) => {
            if (!m) return;
            if (m.emissiveMap || (m.name && /filament|glass/i.test(m.name))) {
              m.emissive = new THREE.Color(0xfacc15);
            }
            bulbMats.push(m);
          });
        }
      });
      vDh.modelRoot.add(bulbModel);
      updateDH(document.getElementById('dh-lar').value);
    }).catch(() => {
      // Fallback bohlam bila file gagal muat
      const fb = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 24, 18),
        new THREE.MeshPhysicalMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.4, roughness: 0.15, transparent: true, opacity: 0.88 })
      );
      fb.position.set(1.55, 2.02, -0.35);
      bulbMats.push(fb.material);
      vDh.modelRoot.add(fb);
    });

    const wireMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
    const wireMatB = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 });
    function makeWire(pts, mat) {
      const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      return new THREE.Mesh(new THREE.TubeGeometry(c, 26, 0.032, 10, false), mat);
    }
    const w1 = makeWire([[-1.02, 1.72, 0], [-1.02, 2.25, 0], [0.35, 2.25, -0.2], [1.35, 1.62, -0.35]], wireMat);
    const w2 = makeWire([[1.76, 1.62, -0.35], [1.80, 0.96, 0.2]], wireMat);
    const w3 = makeWire([[1.30, 0.96, 0.2], [0.45, 1.85, 0.15], [-0.38, 1.72, 0]], wireMatB);

    const bubbles = [];
    const bGeo = new THREE.SphereGeometry(0.035, 10, 8);
    const bMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 24; i++) {
      const b = new THREE.Mesh(bGeo, bMat);
      b.userData = { side: i % 2 === 0 ? -1.02 : -0.38, y: 0.25 + (i % 6) * 0.15, ph: i * 0.7 };
      vDh.modelRoot.add(b);
      bubbles.push(b);
    }

    vDh.modelRoot.add(liq, beaker, elecL, elecR, clipL, clipR, batt, bLbl, termP, termN, lampSocket, bulbLight, bulbHalo, w1, w2, w3);

    const DH_DB = {
      nacl:    { eq: 'NaCl(aq) → Na⁺(aq) + Cl⁻(aq)', klas: 'Elektrolit Kuat', alpha: 'α = 1 (100%)', lampu: 'Menyala Terang', gel: 'Banyak Sekali', glow: 1.8, bubRate: 1.0 },
      hcl:     { eq: 'HCl(aq) + H₂O(l) → H₃O⁺(aq) + Cl⁻(aq)', klas: 'Elektrolit Kuat', alpha: 'α = 1 (100%)', lampu: 'Menyala Terang', gel: 'Banyak Sekali', glow: 1.8, bubRate: 1.0 },
      ch3cooh: { eq: 'CH₃COOH(aq) ⇌ CH₃COO⁻(aq) + H⁺(aq)', klas: 'Elektrolit Lemah', alpha: '0 < α ≪ 1 (~1,3%)', lampu: 'Redup / Padam', gel: 'Sedikit Gelembung', glow: 0.25, bubRate: 0.25 },
      nh3:     { eq: 'NH₃(aq) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq)', klas: 'Elektrolit Lemah', alpha: '0 < α ≪ 1 (~1,3%)', lampu: 'Redup / Padam', gel: 'Sedikit Gelembung', glow: 0.22, bubRate: 0.25 },
      gula:    { eq: 'C₁₂H₂₂O₁₁(s) → C₁₂H₂₂O₁₁(aq) (Molekul Netral)', klas: 'Nonelektrolit', alpha: 'α = 0 (0%)', lampu: 'Padam Total', gel: 'Tidak Ada Gelembung', glow: 0.0, bubRate: 0.0 },
      akuades: { eq: 'H₂O(l) (Swai-ionisasi sangat kecil 10⁻⁷ M)', klas: 'Nonelektrolit', alpha: 'α ≈ 0', lampu: 'Padam Total', gel: 'Tidak Ada Gelembung', glow: 0.0, bubRate: 0.0 }
    };

    let curBubRate = 1.0;

    function updateDH(key) {
      const d = DH_DB[key];
      document.getElementById('rdh-eq').textContent = d.eq;
      document.getElementById('rdh-klas').textContent = d.klas;
      document.getElementById('rdh-alpha').textContent = d.alpha;
      document.getElementById('rdh-lampu').textContent = d.lampu;
      document.getElementById('rdh-gel').textContent = d.gel;

      bulbLight.intensity = d.glow * 1.6;
      bulbHalo.visible = d.glow > 0.1;
      bulbHalo.material.opacity = d.glow > 1 ? 0.34 : 0.10;
      bulbMats.forEach((m) => {
        if (m.emissive) {
          m.emissive.setHex(0xfacc15);
          m.emissiveIntensity = d.glow * 1.4;
        }
      });
      curBubRate = d.bubRate;
    }

    document.getElementById('dh-lar').addEventListener('change', (e) => updateDH(e.target.value));
    updateDH('nacl');

    let lastT = null;
    vDh.onFrame((t) => {
      const dt = lastT === null ? 0 : Math.min(0.05, t - lastT);
      lastT = t;
      const activeCount = Math.round(curBubRate * bubbles.length);
      bubbles.forEach((b, idx) => {
        b.visible = idx < activeCount;
        if (b.visible) {
          b.userData.y += dt * (0.65 + curBubRate * 0.7);
          if (b.userData.y > 1.05) b.userData.y = 0.22;
          b.position.set(b.userData.side + Math.sin(t * 6 + b.userData.ph) * 0.09, b.userData.y, Math.cos(t * 5 + b.userData.ph) * 0.09);
        }
      });
    });
    vDh.finalize();
  }

  /* =======================================================================
     TAB 2: MODEL MIKROSKOPIK IONISASI & MEDAN LISTRIK DC 3D
     ======================================================================= */
  const vIo = createViewer({
    stage: 'stage-ion',
    dissectable: false,
    cam: { pos: [0, 1.6, 5.2], target: [0, 0.9, 0] },
    badge: '⚡ Mikroskopik Ionisasi 3D · Kation (+) → Katoda (−) | Anion (−) → Anoda (+)'
  });

  if (vIo) {
    vIo.modelRoot.add(makeBench(8.5, 4.5));
    const beaker = makeGlassware('beaker', { scale: 1.25 });
    const liq = makeLiquidMesh('beaker', 0.78, 0x38bdf8, { scale: 1.25, material: { opacity: 0.22 } });
    const katoda = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.75, 0.45), makeChemMaterial('metalSteel', { color: 0x3b82f6 }));
    katoda.position.set(-0.62, 0.95, 0);
    const anoda = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.75, 0.45), makeChemMaterial('metalCopper', { color: 0xef4444 }));
    anoda.position.set(0.62, 0.95, 0);
    vIo.modelRoot.add(liq, beaker, katoda, anoda);

    const particles = new THREE.Group();
    vIo.modelRoot.add(particles);

    let ioJenis = 'kuat';
    let medanOn = false;

    function buildIonParticles() {
      while (particles.children.length) particles.remove(particles.children[0]);
      const matKat = new THREE.MeshPhysicalMaterial({ color: 0xa78bfa, emissive: 0x7c3aed, emissiveIntensity: 0.35, clearcoat: 0.8 });
      const matAn = new THREE.MeshPhysicalMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.35, clearcoat: 0.8 });
      const matNeu = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.25, clearcoat: 0.7 });

      const nTotal = 16;
      const nIon = ioJenis === 'kuat' ? 16 : ioJenis === 'lemah' ? 2 : 0;

      for (let i = 0; i < nTotal; i++) {
        const x0 = ((i % 4) - 1.5) * 0.25;
        const y0 = 0.25 + Math.floor(i / 4) * 0.28;
        const z0 = ((i % 3) - 1) * 0.18;
        if (i < nIon) {
          const pKat = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), matKat);
          pKat.position.set(x0 - 0.1, y0, z0);
          pKat.userData = { kind: 'kat', base: pKat.position.clone(), ph: i * 0.9 };
          const pAn = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), matAn);
          pAn.position.set(x0 + 0.1, y0 + 0.06, -z0);
          pAn.userData = { kind: 'an', base: pAn.position.clone(), ph: i * 1.1 };
          particles.add(pKat, pAn);
        } else {
          const mol = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), matNeu);
          mol.position.set(x0, y0, z0);
          mol.userData = { kind: 'neu', base: mol.position.clone(), ph: i * 0.8 };
          particles.add(mol);
        }
      }

      document.getElementById('rio-part').textContent = ioJenis === 'kuat' ? '16 Pasang Ion Bebas (100%)' : ioJenis === 'lemah' ? '2 Pasang Ion + 14 Molekul Netral' : '16 Molekul Netral (0 Ion)';
      document.getElementById('rio-kat').textContent = medanOn && nIon > 0 ? 'Bergerak ke Katoda (−) di Kiri' : 'Acak / Diam (Gerak Termal)';
      document.getElementById('rio-an').textContent = medanOn && nIon > 0 ? 'Bergerak ke Anoda (+) di Kanan' : 'Acak / Diam (Gerak Termal)';
    }

    document.getElementById('io-jenis').addEventListener('change', (e) => { ioJenis = e.target.value; buildIonParticles(); });
    const btnMedan = document.getElementById('io-medan');
    btnMedan.addEventListener('click', () => {
      medanOn = !medanOn;
      btnMedan.textContent = medanOn ? '⚡ Sakelar Medan Listrik DC: NYALA' : '⚡ Sakelar Medan Listrik DC: MATI';
      btnMedan.classList.toggle('active', medanOn);
      buildIonParticles();
    });

    buildIonParticles();
    vIo.onFrame((t) => {
      particles.children.forEach((p) => {
        const ph = p.userData.ph;
        let tx = p.userData.base.x + Math.sin(t * 2.1 + ph) * 0.08;
        if (medanOn) {
          if (p.userData.kind === 'kat') tx = -0.44 + Math.sin(t * 1.5 + ph) * 0.05;
          else if (p.userData.kind === 'an') tx = 0.44 + Math.sin(t * 1.5 + ph) * 0.05;
        }
        p.position.x += (tx - p.position.x) * 0.08;
        p.position.y = p.userData.base.y + Math.cos(t * 1.9 + ph) * 0.05;
      });
    });
    vIo.finalize();
  }

  /* =======================================================================
     TAB 3: SIMULASI PENCELUPAN Zn(s) DALAM CuSO4(aq) + KRISTAL ENDAPAN Cu
     ======================================================================= */
  const vBl = createViewer({
    stage: 'stage-biloks',
    dissectable: false,
    cam: { pos: [0, 1.9, 4.6], target: [0, 0.9, 0] },
    badge: '🔄 Reaksi Zn(s) + CuSO₄(aq) 3D · Warna biru memudar & endapan kristal Cu tumbuh'
  });

  if (vBl) {
    vBl.modelRoot.add(makeBench(7.5, 4.5));
    const beaker = makeGlassware('beaker', { scale: 1.15 });
    const liq = makeLiquidMesh('beaker', 0.72, 0x0284c7, { scale: 1.15, material: { opacity: 0.78 } });
    const znPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 1.88, 0.08),
      makeChemMaterial('metalZinc')
    );
    znPlate.position.set(0, 1.06, 0);
    znPlate.rotation.z = -0.14;

    // Gugusan butiran kristal endapan Cu realistis di lempeng & dasar gelas
    const cuCluster = new THREE.Group();
    const cuMat = makeChemMaterial('metalCopper', { color: 0xb45309, roughness: 0.55 });
    const cuNodes = [];
    for (let i = 0; i < 42; i++) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055 + (i % 3) * 0.018, 0), cuMat);
      const onPlate = i < 30;
      if (onPlate) {
        const py = 0.22 + (i / 30) * 0.85;
        m.position.set((py - 1.06) * 0.14 + ((i % 3) - 1) * 0.14, py, (i % 2 === 0 ? 0.06 : -0.06));
      } else {
        const a = i * 1.7;
        m.position.set(Math.cos(a) * 0.35, 0.10, Math.sin(a) * 0.35);
      }
      m.scale.setScalar(0.01);
      cuCluster.add(m);
      cuNodes.push(m);
    }

    vBl.modelRoot.add(liq, beaker, znPlate, cuCluster);

    const BILOKS_DB = {
      h2so4:   { nilai: 'S = +6', hitung: '2(+1) + S + 4(−2) = 0 → S = +6' },
      kmno4:   { nilai: 'Mn = +7', hitung: '(+1) + Mn + 4(−2) = 0 → Mn = +7' },
      k2cr2o7: { nilai: 'Cr = +6', hitung: '2(+1) + 2Cr + 7(−2) = 0 → Cr = +6' },
      nh4:     { nilai: 'N = −3', hitung: 'N + 4(+1) = +1 → N = −3' },
      no3:     { nilai: 'N = +5', hitung: 'N + 3(−2) = −1 → N = +5' },
      h2o2:    { nilai: 'O = −1 (Peroksida)', hitung: '2(+1) + 2O = 0 → O = −1' }
    };

    document.getElementById('bl-prog').addEventListener('input', (e) => {
      const p = Number(e.target.value) / 100;
      document.getElementById('o-blprog').textContent = e.target.value + '%';
      const col = new THREE.Color(0x0284c7).lerp(new THREE.Color(0xe0f2fe), p * 0.9);
      liq.material.color.copy(col);
      liq.material.opacity = 0.78 - p * 0.42;
      cuNodes.forEach((m, idx) => {
        const thr = idx / cuNodes.length;
        const s = p > thr ? Math.min(1, (p - thr) * 3.5) : 0.01;
        m.scale.setScalar(s);
      });
    });

    document.getElementById('bl-spesies').addEventListener('change', (e) => {
      const d = BILOKS_DB[e.target.value];
      document.getElementById('rbl-nilai').textContent = d.nilai;
      document.getElementById('rbl-hitung').textContent = d.hitung;
    });
    vBl.finalize();
  }

  /* =======================================================================
     TAB 4: ANALISIS REAKSI REDOKS & DIAGRAM JEMBATAN BILOKS
     ======================================================================= */
  const vRd = createViewer({
    stage: 'stage-redoks',
    dissectable: false,
    cam: { pos: [0, 1.5, 5.2], target: [0, 0, 0] },
    badge: '🔋 Transfer Elektron Redoks 3D · Reduktor melepas e⁻ ke Oksidator'
  });

  if (vRd) {
    const rdGroup = new THREE.Group();
    vRd.modelRoot.add(rdGroup);

    const spA = new THREE.Mesh(new THREE.SphereGeometry(0.75, 36, 24), makeChemMaterial('metalZinc'));
    spA.position.set(-1.75, 0, 0);
    const spB = new THREE.Mesh(new THREE.SphereGeometry(0.75, 36, 24), makeChemMaterial('metalCopper'));
    spB.position.set(1.75, 0, 0);
    rdGroup.add(spA, spB);

    const eDots = [];
    const eMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.95 });
    for (let i = 0; i < 6; i++) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), eMat);
      e.userData = { offset: i / 6 };
      rdGroup.add(e);
      eDots.push(e);
    }

    const RD_DB = {
      'zn-cu': {
        red: 'Zn (0 → +2)', oks: 'Cu²⁺ (+2 → 0)', ho: 'Zn²⁺', hr: 'Cu',
        info: 'Redoks Biasa · 2 mol e⁻ dari Zn → Cu²⁺',
        colA: 0x94a3b8, colB: 0xd97706,
        bridges: [
          { label: 'Oksidasi: Zn (0) → Zn²⁺ (+2) [−2e⁻]', color: '#f97316', y: 78 },
          { label: 'Reduksi: Cu²⁺ (+2) → Cu (0) [+2e⁻]', color: '#38bdf8', y: 142 }
        ]
      },
      'fe-co': {
        red: 'CO (+2 → +4)', oks: 'Fe₂O₃ (+3 → 0)', ho: 'CO₂', hr: 'Fe',
        info: 'Redoks Tanur Tiup · 6 mol e⁻ per mol Fe₂O₃',
        colA: 0x334155, colB: 0xb91c1c,
        bridges: [
          { label: 'Oksidasi: 3 C (+2) → 3 C (+4) [−6e⁻]', color: '#f97316', y: 78 },
          { label: 'Reduksi: 2 Fe (+3) → 2 Fe (0) [+6e⁻]', color: '#38bdf8', y: 142 }
        ]
      },
      'cl2-naoh': {
        red: 'Cl₂ (0 → +1 pada NaClO)', oks: 'Cl₂ (0 → −1 pada NaCl)', ho: 'NaClO', hr: 'NaCl',
        info: 'Autoredoks (Disproporsionasi) · Cl₂ sekaligus reduktor & oksidator',
        colA: 0x22c55e, colB: 0x16a34a,
        bridges: [
          { label: 'Oksidasi: Cl₂ (0) → ClO⁻ (+1) [naik +1]', color: '#f97316', y: 78 },
          { label: 'Reduksi: Cl₂ (0) → Cl⁻ (−1) [turun −1]', color: '#38bdf8', y: 142 }
        ]
      },
      'mno4-fe': {
        red: 'Fe²⁺ (+2 → +3)', oks: 'MnO₄⁻ (+7 → +2)', ho: 'Fe³⁺', hr: 'Mn²⁺',
        info: 'Redoks Titrasi · 5 mol e⁻ dari 5 Fe²⁺ → 1 MnO₄⁻',
        colA: 0xc2410c, colB: 0x7e22ce,
        bridges: [
          { label: 'Oksidasi: 5 Fe²⁺ (+2) → 5 Fe³⁺ (+3) [−5e⁻]', color: '#f97316', y: 78 },
          { label: 'Reduksi: Mn (+7) → Mn²⁺ (+2) [+5e⁻]', color: '#a78bfa', y: 142 }
        ]
      }
    };

    function drawRedoksBridge(key) {
      const cv = document.getElementById('g-redoks');
      if (!cv) return;
      const rect = cv.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || 600));
      const h = Math.round(rect.height || 205);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#07101f';
      ctx.fillRect(0, 0, w, h);

      const d = RD_DB[key];
      ctx.fillStyle = '#ddd6fe'; ctx.font = 'bold 12px Space Grotesk, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('Diagram Perubahan Bilangan Oksidasi (Jembatan Redoks)', 24, 24);

      d.bridges.forEach((br) => {
        ctx.strokeStyle = br.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(42, br.y);
        ctx.quadraticCurveTo(w * 0.5, br.y - 26, w - 42, br.y);
        ctx.stroke();
        ctx.fillStyle = br.color;
        ctx.beginPath();
        ctx.moveTo(w - 42, br.y);
        ctx.lineTo(w - 54, br.y - 7);
        ctx.lineTo(w - 54, br.y + 7);
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 12px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(br.label, w * 0.5, br.y + 22);
      });
    }

    function updateRedoks(key) {
      const d = RD_DB[key];
      document.getElementById('rrd-red').textContent = d.red;
      document.getElementById('rrd-oks').textContent = d.oks;
      document.getElementById('rrd-ho').textContent = d.ho;
      document.getElementById('rrd-hr').textContent = d.hr;
      document.getElementById('rrd-info').textContent = d.info;
      spA.material.color.setHex(d.colA);
      spB.material.color.setHex(d.colB);
      drawRedoksBridge(key);
    }

    document.getElementById('rd-sel').addEventListener('change', (e) => updateRedoks(e.target.value));
    window.addEventListener('resize', () => drawRedoksBridge(document.getElementById('rd-sel').value));
    window.addEventListener('chem3d:tabchange', (e) => {
      if (e.detail && e.detail.tab === 'redoks') setTimeout(() => drawRedoksBridge(document.getElementById('rd-sel').value), 40);
    });

    updateRedoks('zn-cu');
    vRd.onFrame((t) => {
      eDots.forEach((e) => {
        const u = (t * 0.55 + e.userData.offset) % 1;
        e.position.set(THREE.MathUtils.lerp(-1.1, 1.1, u), Math.sin(u * Math.PI) * 0.55, 0);
      });
    });
    vRd.finalize();
  }
});
