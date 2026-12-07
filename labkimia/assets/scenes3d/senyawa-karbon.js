/* =========================================================================
   LAB KIMIA XII — Adegan 3D Senyawa Karbon & Gugus Fungsi (Real PBR Lab)
   1. Atlas 3D 7 Gugus Fungsi Senyawa Turunan Alkana
   2. Cermin Kiralitas 3D & Uji Superposisi Enantiomer Asam Laktat
   3. Uji Tabung Reaksi Tollens, Fehling & Esterifikasi 3D
   4. Model 3D Aplikasi Senyawa Organik Sehari-hari
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, makeChemMaterial, makeAtom, makeBond, makeGlassware,
  makeLiquidMesh, makeBench, makeShowcasePedestal
}) {

  function makePlaque3D(txt, w = 1.55, h = 0.28) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 80;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0b1f38'; ctx.fillRect(0, 0, 320, 80);
    ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 316, 76);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 24px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(txt, 160, 48);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group();
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.04, 0.045), makeChemMaterial('metalIron', { color: 0x0f172a }));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    face.position.z = 0.025;
    g.add(back, face);
    return g;
  }

  /* ---------- Helper pembuat molekul sederhana dari koordinat ---------- */
  function buildMolFromSpec(parent, atoms, bonds, haloIdx = []) {
    const vecs = atoms.map(([sym, x, y, z, col]) => {
      const m = makeAtom(sym, sym === 'H' ? 0.78 : 0.96, col || null);
      const v = new THREE.Vector3(x, y, z);
      m.position.copy(v);
      parent.add(m);
      return v;
    });
    bonds.forEach(([i, j, ord]) => parent.add(makeBond(vecs[i], vecs[j], ord || 1)));
    if (haloIdx.length) {
      const cx = haloIdx.reduce((s, idx) => s + vecs[idx].x, 0) / haloIdx.length;
      const cy = haloIdx.reduce((s, idx) => s + vecs[idx].y, 0) / haloIdx.length;
      const cz = haloIdx.reduce((s, idx) => s + vecs[idx].z, 0) / haloIdx.length;
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 22, 16),
        makeChemMaterial('electronCloud', { color: 0xa78bfa, opacity: 0.24 })
      );
      halo.position.set(cx, cy, cz);
      parent.add(halo);
    }
  }

  /* =======================================================================
     TAB 1: ATLAS 3D 7 GUGUS FUNGSI
     ======================================================================= */
  const vGf = createViewer({
    stage: 'stage-gugus',
    dissectable: false,
    cam: { pos: [0, 1.4, 6.8], target: [0, -0.1, 0] },
    badge: '🔬 Atlas 7 Gugus Fungsi 3D · Halo ungu menandai gugus aktif penciri golongan'
  });

  if (vGf) {
    vGf.modelRoot.add(makeShowcasePedestal(2.9));
    const gfGrp = new THREE.Group();
    gfGrp.position.y = 0.05;
    vGf.modelRoot.add(gfGrp);

    const GF_SPECS = {
      alkohol: {
        rumus: '–OH · CₙH₂ₙ₊₂O', iupac: 'Etanol (akhiran -ol)', iso: 'Berisomer fungsi dengan Eter (–O–)',
        sifat: 'Membentuk ikatan hidrogen antarmolekul; titik didih tinggi (+78 °C)',
        atoms: [['C',-1.35,-0.1,0],['C',-0.15,0.25,0],['O',1.05,-0.15,0],['H',1.75,0.28,0],['H',-2.0,0.4,0.45],['H',-2.0,-0.6,-0.35],['H',-0.15,1.0,0.4]],
        bonds: [[0,1,1],[1,2,1],[2,3,1],[0,4,1],[0,5,1],[1,6,1]], halo: [2,3]
      },
      eter: {
        rumus: '–O– · CₙH₂ₙ₊₂O', iupac: 'Metoksimetana / Dimetil eter', iso: 'Berisomer fungsi dengan Alkohol (–OH)',
        sifat: 'Tidak membentuk ikatan hidrogen sesama eter; sangat mudah menguap (−24 °C)',
        atoms: [['C',-1.25,-0.2,0],['O',0,0.35,0],['C',1.25,-0.2,0],['H',-1.95,0.3,0.4],['H',-1.75,-0.8,-0.4],['H',1.95,0.3,0.4],['H',1.75,-0.8,-0.4]],
        bonds: [[0,1,1],[1,2,1],[0,3,1],[0,4,1],[2,5,1],[2,6,1]], halo: [1]
      },
      aldehida: {
        rumus: '–CHO · CₙH₂ₙO', iupac: 'Etanal (akhiran -al)', iso: 'Berisomer fungsi dengan Keton (–CO–)',
        sifat: 'Karbonil di ujung rantai; mudah dioksidasi oleh pereaksi Tollens & Fehling',
        atoms: [['C',-1.2,0,0],['C',0.15,0,0],['O',0.95,0.95,0],['H',0.95,-0.85,0],['H',-1.85,0.6,0.4],['H',-1.85,-0.6,-0.4]],
        bonds: [[0,1,1],[1,2,2],[1,3,1],[0,4,1],[0,5,1]], halo: [1,2,3]
      },
      keton: {
        rumus: '–CO– · CₙH₂ₙO', iupac: 'Propanon / Aseton (akhiran -on)', iso: 'Berisomer fungsi dengan Aldehida (–CHO)',
        sifat: 'Karbonil diapit dua karbon; pelarut polar aprotik & negatif uji Tollens',
        atoms: [['C',-1.3,-0.3,0],['C',0,0.2,0],['C',1.3,-0.3,0],['O',0,1.4,0],['H',-2.0,-0.8,0.3],['H',2.0,-0.8,-0.3]],
        bonds: [[0,1,1],[1,2,1],[1,3,2],[0,4,1],[2,5,1]], halo: [1,3]
      },
      karboksilat: {
        rumus: '–COOH · CₙH₂ₙO₂', iupac: 'Asam Etanoat / Cuka (asam -oat)', iso: 'Berisomer fungsi dengan Ester (–COO–)',
        sifat: 'Bersifat asam lemah & membentuk dimer ikatan hidrogen sangat kuat',
        atoms: [['C',-1.35,0,0],['C',0.05,0,0],['O',0.65,1.05,0],['O',0.85,-0.95,0],['H',1.75,-0.85,0],['H',-2.0,0.6,0.35],['H',-2.0,-0.6,-0.35]],
        bonds: [[0,1,1],[1,2,2],[1,3,1],[3,4,1],[0,5,1],[0,6,1]], halo: [1,2,3,4]
      },
      ester: {
        rumus: '–COO– · CₙH₂ₙO₂', iupac: 'Metil Etanoat (alkil alkanoat)', iso: 'Berisomer fungsi dengan Asam Karboksilat',
        sifat: 'Menghasilkan aroma wangi buah-buahan & bunga; sukar membentuk H-bond',
        atoms: [['C',-1.55,0,0],['C',-0.2,0,0],['O',0.3,1.05,0],['O',0.65,-0.9,0],['C',1.95,-0.75,0],['H',-2.2,0.55,0.35],['H',2.55,-1.25,0.35]],
        bonds: [[0,1,1],[1,2,2],[1,3,1],[3,4,1],[0,5,1],[4,6,1]], halo: [1,2,3]
      },
      halo: {
        rumus: 'R–X · CₙH₂ₙ₊₁X', iupac: 'Kloroetana (awalan halo-)', iso: 'Isomer posisi letak atom halogen X',
        sifat: 'Ikatan C–Cl polar; mengalami reaksi substitusi nukleofilik & eliminasi',
        atoms: [['C',-1.3,-0.15,0],['C',0,0.2,0],['Cl',1.35,-0.25,0],['H',-1.95,0.4,0.4],['H',-1.95,-0.6,-0.4],['H',0,1.0,0.4]],
        bonds: [[0,1,1],[1,2,1],[0,3,1],[0,4,1],[1,5,1]], halo: [2]
      }
    };

    function renderGF(key) {
      while (gfGrp.children.length) gfGrp.remove(gfGrp.children[0]);
      const d = GF_SPECS[key];
      buildMolFromSpec(gfGrp, d.atoms, d.bonds, d.halo);
      document.getElementById('rgf-rumus').textContent = d.rumus;
      document.getElementById('rgf-iupac').textContent = d.iupac;
      document.getElementById('rgf-iso').textContent = d.iso;
      document.getElementById('rgf-sifat').textContent = d.sifat;
    }

    document.getElementById('gf-sel').addEventListener('change', (e) => renderGF(e.target.value));
    renderGF('alkohol');
    vGf.onFrame((t) => { gfGrp.rotation.y = Math.sin(t * 0.45) * 0.45; });
    vGf.finalize();
  }

  /* =======================================================================
     TAB 2: CERMIN KIRALITAS & UJI SUPERPOSISI ENANTIOMER 3D
     ======================================================================= */
  const vIo = createViewer({
    stage: 'stage-isomer',
    dissectable: false,
    cam: { pos: [0, 1.55, 7.6], target: [0, -0.05, 0] },
    badge: '🪞 Cermin Kiralitas 3D · Enantiomer bayangan cermin tidak dapat saling berhimpit'
  });

  if (vIo) {
    vIo.modelRoot.add(makeShowcasePedestal(3.2));

    const mirrorPlane = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 2.75, 2.5),
      makeChemMaterial('glass', { color: 0x38bdf8, opacity: 0.34 })
    );
    mirrorPlane.position.y = -0.15;
    vIo.modelRoot.add(mirrorPlane);

    function makeChiralHalf(mirrorSign) {
      const g = new THREE.Group();
      const cPos = new THREE.Vector3(0, 0, 0);
      g.add(makeAtom('C', 1.05));
      // 4 gugus berbeda: atas (-COOH merah), depan-bawah (-OH biru), belakang-bawah (-CH3 hijau), sisi (-H putih)
      const subs = [
        ['O', 0, 1.25, 0, '#ef4444'],
        ['N', mirrorSign * 1.05, -0.45, 0.72, '#38bdf8'],
        ['C', mirrorSign * 1.05, -0.45, -0.72, '#22c55e'],
        ['H', -mirrorSign * 1.05, -0.45, 0, '#f8fafc']
      ];
      subs.forEach(([s, x, y, z, col]) => {
        const p = new THREE.Vector3(x, y, z);
        const a = makeAtom(s, 0.95, col); a.position.copy(p);
        g.add(a, makeBond(cPos, p, 1));
      });
      return g;
    }

    const molL = makeChiralHalf(-1); molL.position.set(-1.65, 0.05, 0);
    const molR = makeChiralHalf(+1); molR.position.set(1.65, 0.05, 0);
    vIo.modelRoot.add(molL, molR);

    let superpose = false;
    let slideT = 0;

    document.getElementById('io-super').addEventListener('click', () => {
      superpose = true;
      mirrorPlane.visible = false;
      document.getElementById('rio-hasil').textContent = 'TIDAK BERHIMPIT! Gugus biru & hijau tetap bertukar posisi ruang.';
    });
    document.getElementById('io-reset').addEventListener('click', () => {
      superpose = false;
      mirrorPlane.visible = true;
      document.getElementById('rio-hasil').textContent = 'Posisi cermin terpisah (seperti tangan kiri & kanan)';
    });

    vIo.onFrame((t) => {
      const targetSlide = superpose ? 1 : 0;
      slideT += (targetSlide - slideT) * 0.1;
      molL.position.x = THREE.MathUtils.lerp(-1.65, -0.35, slideT);
      molR.position.x = THREE.MathUtils.lerp(1.65, 0.35, slideT);
      molR.rotation.y = slideT * Math.PI; // diputar 180° mencoba menumpuk -> tetap tidak cocok z!
    });
    vIo.finalize();
  }

  /* =======================================================================
     TAB 3: TABUNG UJI TOLLENS, FEHLING & ESTERIFIKASI 3D
     ======================================================================= */
  const vUk = createViewer({
    stage: 'stage-ujikarbon',
    dissectable: false,
    cam: { pos: [0, 2.25, 7.2], target: [0, 0.85, 0] },
    badge: '🧪 Uji Aldehida vs Keton 3D · Amati cermin perak Tollens & endapan Fehling'
  });

  if (vUk) {
    vUk.modelRoot.add(makeBench(9.0, 5.0));

    // Rak kayu 2 tabung reaksi
    const wood = makeChemMaterial('wood', { repeatX: 2, repeatY: 1, roughness: 0.8 });
    const baseR = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 1.05), wood); baseR.position.y = 0.07;
    const topR = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.10, 0.85), wood); topR.position.y = 1.02;
    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.96, 14), wood); postL.position.set(-1.9, 0.54, 0);
    const postR = postL.clone(); postR.position.x = 1.9;
    vUk.modelRoot.add(baseR, topR, postL, postR);

    function makeTestRig(xPos, labelTxt) {
      const grp = new THREE.Group();
      grp.position.set(xPos, 0.16, 0);
      const glass = makeGlassware('testtube', { scale: 1.08 });
      const liq = makeLiquidMesh('testtube', 0.65, 0x38bdf8, { scale: 1.08, material: { opacity: 0.72 } });
      const silverCoat = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.18, 0.88, 22, 1, false),
        new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, metalness: 1.0, roughness: 0.05, clearcoat: 1.0, envMapIntensity: 2.8 })
      );
      silverCoat.position.y = 0.54;
      silverCoat.visible = false;
      const pptBrick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.165, 0.13, 0.24, 18),
        makeChemMaterial('ceramic', { color: 0xb91c1c, roughness: 0.75 })
      );
      pptBrick.position.y = 0.18;
      pptBrick.visible = false;

      const pl = makePlaque3D(labelTxt, 1.55, 0.28);
      pl.position.set(0, 0.02, 0.95); pl.rotation.x = -0.26;
      grp.add(liq, silverCoat, pptBrick, glass, pl);
      vUk.modelRoot.add(grp);
      return { liq, silverCoat, pptBrick };
    }

    const leftTube = makeTestRig(-1.05, 'Aldehida (Etanal)');
    const rightTube = makeTestRig(1.05, 'Keton (Propanon)');

    let ukMode = 'tollens', heated = false;
    function updateUkUI() {
      leftTube.silverCoat.visible = false;
      leftTube.pptBrick.visible = false;
      rightTube.silverCoat.visible = false;
      rightTube.pptBrick.visible = false;

      if (ukMode === 'tollens') {
        leftTube.liq.material.color.setHex(heated ? 0xcbd5e1 : 0xe0f2fe);
        rightTube.liq.material.color.setHex(0xe0f2fe);
        if (heated) leftTube.silverCoat.visible = true;
        document.getElementById('ruk-l').textContent = heated ? 'POSITIF! Terbentuk cermin perak Ag(s) mengkilap' : 'Siap dipanaskan dengan pereaksi Tollens';
        document.getElementById('ruk-r').textContent = heated ? 'NEGATIF — Tetap jernih (keton tak teroksidasi)' : 'Propanon (CH₃COCH₃)';
        document.getElementById('ruk-eq').textContent = 'R–CHO + 2[Ag(NH₃)₂]⁺ + 3OH⁻ → R–COO⁻ + 2Ag↓ + 4NH₃ + 2H₂O';
      } else if (ukMode === 'fehling') {
        leftTube.liq.material.color.setHex(heated ? 0xf97316 : 0x2563eb);
        rightTube.liq.material.color.setHex(0x2563eb);
        if (heated) leftTube.pptBrick.visible = true;
        document.getElementById('ruk-l').textContent = heated ? 'POSITIF! Terbentuk endapan merah bata Cu₂O↓' : 'Siap dipanaskan dengan Fehling biru (Cu²⁺)';
        document.getElementById('ruk-r').textContent = heated ? 'NEGATIF — Larutan tetap biru Cu²⁺' : 'Propanon (CH₃COCH₃)';
        document.getElementById('ruk-eq').textContent = 'R–CHO + 2 Cu²⁺(biru) + 5 OH⁻ → R–COO⁻ + Cu₂O↓(merah bata) + 3H₂O';
      } else {
        leftTube.liq.material.color.setHex(heated ? 0xfde047 : 0xf8fafc);
        rightTube.liq.material.color.setHex(0xe0f2fe);
        document.getElementById('ruk-l').textContent = heated ? 'Terbentuk lapisan ester Etil Asetat beraroma buah!' : 'Campuran CH₃COOH + Etanol + H₂SO₄ pekat';
        document.getElementById('ruk-r').textContent = 'Kontrol tanpa katalis asam (laju lambat)';
        document.getElementById('ruk-eq').textContent = 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ (Etil Asetat) + H₂O';
      }
    }

    document.getElementById('uk-mode').addEventListener('change', (e) => { ukMode = e.target.value; heated = false; updateUkUI(); });
    document.getElementById('uk-run').addEventListener('click', () => { heated = true; updateUkUI(); });
    document.getElementById('uk-reset').addEventListener('click', () => { heated = false; updateUkUI(); });
    updateUkUI();
    vUk.finalize();
  }

  /* =======================================================================
     TAB 4: APLIKASI SENYAWA ORGANIK 3D
     ======================================================================= */
  const vAo = createViewer({
    stage: 'stage-aplikasi',
    dissectable: false,
    cam: { pos: [0, 1.4, 6.8], target: [0, -0.1, 0] },
    badge: '🌿 Senyawa Organik Terapan 3D · Struktur molekul & aspek K3 penggunaan'
  });

  if (vAo) {
    vAo.modelRoot.add(makeShowcasePedestal(3.0));
    const aoGrp = new THREE.Group();
    aoGrp.position.y = 0.05;
    vAo.modelRoot.add(aoGrp);

    const APP_DATA = {
      etanol:     { gol: 'Alkohol Primer · C₂H₅OH', guna: 'Antiseptik 70%, pelarut parfum, bahan bakar bioetanol', k3: 'Mudah terbakar (GHS02); jauhkan dari nyala api terbuka', atoms: [['C',-1.2,0,0],['C',0,0.25,0],['O',1.15,-0.15,0],['H',1.8,0.3,0],['H',-1.9,0.5,0.4],['H',-1.9,-0.5,-0.4]], bonds: [[0,1,1],[1,2,1],[2,3,1],[0,4,1],[0,5,1]] },
      aseton:     { gol: 'Keton · CH₃COCH₃', guna: 'Pelarut pembersih cat kuku (kuteks), pengering alat gelas lab', k3: 'Uap mudah terbakar & mengiritasi mata (GHS02/GHS07)', atoms: [['C',-1.3,-0.3,0],['C',0,0.2,0],['C',1.3,-0.3,0],['O',0,1.4,0]], bonds: [[0,1,1],[1,2,1],[1,3,2]] },
      asetat:     { gol: 'Asam Karboksilat · CH₃COOH', guna: 'Cuka dapur (3–5%), pengawet acar, bahan baku industri rayon', k3: 'Asam asetat glasial (>99%) bersifat korosif kuat (GHS05)', atoms: [['C',-1.2,0,0],['C',0.15,0,0],['O',0.75,1.0,0],['O',0.9,-0.9,0],['H',1.75,-0.8,0]], bonds: [[0,1,1],[1,2,2],[1,3,1],[3,4,1]] },
      etilasetat: { gol: 'Ester · CH₃COOC₂H₅', guna: 'Essence aroma pir/buah pada pangan, pelarut bebas kafein', k3: 'Mudah menguap dan menyala (simpan di lemari berventilasi)', atoms: [['C',-1.6,0,0],['C',-0.35,0,0],['O',0.1,1.0,0],['O',0.55,-0.8,0],['C',1.75,-0.5,0],['C',2.8,0.25,0]], bonds: [[0,1,1],[1,2,2],[1,3,1],[3,4,1],[4,5,1]] },
      formalin:   { gol: 'Aldehida · HCHO (Larutan 37%)', guna: 'Pembuatan resin plastik, pengawet spesimen anatomi biologi', k3: 'BERACUN & KARSINOGEN (GHS06/GHS08); DILARANG pada makanan!', atoms: [['C',0,0,0],['O',0,1.25,0],['H',-1.05,-0.65,0],['H',1.05,-0.65,0]], bonds: [[0,1,2],[0,2,1],[0,3,1]] },
      kloroform:  { gol: 'Haloalkana · CHCl₃', guna: 'Pelarut ekstraksi nonpolar laboratorium & bahan baku kimia', k3: 'Uap depresan sistem saraf pusat; wajib dipakai di lemari asam', atoms: [['C',0,0.25,0],['H',0,1.35,0],['Cl',1.35,-0.35,0],['Cl',-0.68,-0.35,1.15],['Cl',-0.68,-0.35,-1.15]], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1]] }
    };

    function renderAo(k) {
      while (aoGrp.children.length) aoGrp.remove(aoGrp.children[0]);
      const d = APP_DATA[k];
      buildMolFromSpec(aoGrp, d.atoms, d.bonds);
      document.getElementById('rao-gol').textContent = d.gol;
      document.getElementById('rao-guna').textContent = d.guna;
      document.getElementById('rao-k3').textContent = d.k3;
    }

    document.getElementById('ao-sel').addEventListener('change', (e) => renderAo(e.target.value));
    renderAo('etanol');
    vAo.onFrame((t) => { aoGrp.rotation.y = t * 0.35; });
    vAo.finalize();
  }
});
