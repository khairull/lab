/* =========================================================================
   LAB KIMIA X — Adegan 3D Ikatan Kimia, VSEPR & Gaya Antarmolekul
   4 Lab Interaktif:
   1. Kisi Kristal Ionik NaCl 3D (Lepas-Pasang + Uji Kerapuhan)
   2. Ikatan Kovalen (Tunggal, Rangkap, Koordinasi) & Lautan Elektron Logam 3D
   3. Geometri Molekul VSEPR 3D (9 Molekul Baku + PEB + Vektor Dipol)
   4. Gaya Antarmolekul 3D (Ikatan Hidrogen Air/Es, Dipol HCl, London CH₄ + Grafik)
   ========================================================================= */
Chem3D.ready(function ({ THREE, createViewer, makeChemMaterial, makeAtom, makeBond, makeLonePair, makeShowcasePedestal }) {

  /* =======================================================================
     TAB 1: KISI KRISTAL IONIK NaCl 3D (3×3×3 LEPAS-PASANG)
     ======================================================================= */
  const vK = createViewer({
    stage: 'stage-kristal',
    partList: 'parts-kristal',
    inspector: 'insp-kristal',
    challenge: 'chal-kristal',
    toolbar: 'tb-kristal',
    cam: { pos: [4.2, 3.2, 5.2], target: [0, 0, 0] },
    badge: '💎 Kisi NaCl 3×3×3 · Klik lapisan / unit oktahedral untuk bedah 3D'
  });

  if (vK) {
    vK.modelRoot.add(makeShowcasePedestal(2.6));
    const step = 0.92;
    const matNa = new THREE.MeshPhysicalMaterial({ color: 0x8b5cf6, roughness: 0.20, metalness: 0.08, clearcoat: 0.78 });
    const matCl = new THREE.MeshPhysicalMaterial({ color: 0x16a34a, roughness: 0.24, metalness: 0.05, clearcoat: 0.72 });
    const geoNa = new THREE.SphereGeometry(0.22, 24, 18);
    const geoCl = new THREE.SphereGeometry(0.34, 26, 20);
    const rodMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, transparent: true, opacity: 0.55 });

    // Kelompokkan 27 ion ke dalam 6 komponen lepas-pasang yang bermakna pedagogis
    const gPusat = new THREE.Group(); // (0,0,0) Na+ pusat + 6 tetangga Cl-
    const gAtas = new THREE.Group();  // Lapisan y=+1 (sisa 8 ion)
    const gBawah = new THREE.Group(); // Lapisan y=-1 (sisa 8 ion)
    const gTengahSisi = new THREE.Group(); // 4 sudut di bidang y=0
    const gKisiGaris = new THREE.Group();  // Kerangka garis kisi
    const gSelSatuan = new THREE.Group();  // Kotak sel satuan kubus

    function addIon(group, ix, iy, iz) {
      const isNa = ((ix + iy + iz) & 1) === 0; // (0,0,0) -> Na+
      const m = new THREE.Mesh(isNa ? geoNa : geoCl, (isNa ? matNa : matCl).clone());
      m.position.set(ix * step, iy * step, iz * step);
      group.add(m);
    }

    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        for (let iz = -1; iz <= 1; iz++) {
          const manhattan = Math.abs(ix) + Math.abs(iy) + Math.abs(iz);
          if (manhattan <= 1) {
            addIon(gPusat, ix, iy, iz);
          } else if (iy === 1) {
            addIon(gAtas, ix, iy, iz);
          } else if (iy === -1) {
            addIon(gBawah, ix, iy, iz);
          } else {
            addIon(gTengahSisi, ix, iy, iz);
          }
        }
      }
    }

    // Ikatan oktahedral di pusat
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    dirs.forEach(([dx, dy, dz]) => {
      gPusat.add(makeBond([0, 0, 0], [dx * step, dy * step, dz * step], 1, { radius: 0.036, color: 0xddd6fe }));
    });

    // Garis kisi penghubung luar
    for (let a = -1; a <= 1; a++) {
      for (let b = -1; b <= 1; b++) {
        const len = step * 2;
        const gx = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, len, 8), rodMat.clone());
        gx.rotation.z = Math.PI / 2;
        gx.position.set(0, a * step, b * step);
        const gy = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, len, 8), rodMat.clone());
        gy.position.set(a * step, 0, b * step);
        const gz = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, len, 8), rodMat.clone());
        gz.rotation.x = Math.PI / 2;
        gz.position.set(a * step, b * step, 0);
        gKisiGaris.add(gx, gy, gz);
      }
    }

    // Kotak transparan sel satuan (1 kuadran)
    const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(step, step, step));
    const wire = new THREE.LineSegments(boxEdges, new THREE.LineBasicMaterial({ color: 0xf59e0b }));
    wire.position.set(step * 0.5, step * 0.5, step * 0.5);
    const boxVol = new THREE.Mesh(
      new THREE.BoxGeometry(step, step, step),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.14, depthWrite: false })
    );
    boxVol.position.copy(wire.position);
    gSelSatuan.add(wire, boxVol);

    vK.registerPart({
      id: 'pusat-okta',
      mesh: gPusat,
      nameId: 'Unit Koordinasi Oktahedral',
      formula: '1 Na⁺ + 6 Cl⁻ (CN = 6)',
      layer: 'Inti Kisi',
      color: '#8b5cf6',
      pinAnchor: [0, 0, 0],
      explodeVec: [0, 0, 0],
      detachVec: [-2.4, 0.2, 0],
      structure: 'Satu kation Na⁺ (r = 102 pm, ungu) di pusat dikelilingi 6 anion Cl⁻ (r = 181 pm, hijau) pada arah ±x, ±y, ±z.',
      func: 'Menunjukkan bilangan koordinasi 6:6 yang menstabilkan gaya tarik elektrostatis secara merata ke tiga dimensi.',
      clinical: 'Energi kisi NaCl mencapai 787 kJ/mol sehingga titik lelehnya tinggi (801 °C).'
    });

    vK.registerPart({
      id: 'lapisan-atas',
      mesh: gAtas,
      nameId: 'Lapisan Kristal Atas (y = +1)',
      formula: 'Bidang (010) Atas',
      layer: 'Lapisan Kisi',
      color: '#16a34a',
      pinAnchor: [step, step, 0],
      explodeVec: [0, 1.35, 0],
      detachVec: [0, 2.2, 0],
      structure: 'Bidang ion berselang-seling Na⁺ dan Cl⁻ di bagian atas kisi kristal.',
      func: 'Saat kristal dipukul dari samping, lapisan atas ini bergeser sejauh 1 jarak ion sehingga ion sejenis berhadapan.',
      clinical: 'Gaya tolak-menolak mendadak menyebabkan kristal ionik terbelah rapi di sepanjang bidang belahannya (rapuh).'
    });

    vK.registerPart({
      id: 'lapisan-bawah',
      mesh: gBawah,
      nameId: 'Lapisan Kristal Bawah (y = −1)',
      formula: 'Bidang (010) Bawah',
      layer: 'Lapisan Kisi',
      color: '#22c55e',
      pinAnchor: [-step, -step, 0],
      explodeVec: [0, -1.35, 0],
      detachVec: [0, -2.2, 0],
      structure: 'Susunan ion Na⁺ dan Cl⁻ di dasar kisi dengan pola catur 3D berlawanan muatan.',
      func: 'Menjaga netralitas muatan dan menopang tarikan elektrostatis lapisan tengah.',
      clinical: 'Dalam keadaan padat, ion terkunci rapat di kisi sehingga tidak menghantarkan listrik.'
    });

    vK.registerPart({
      id: 'sudut-tengah',
      mesh: gTengahSisi,
      nameId: '4 Sudut Bidang Ekuator',
      formula: '4 Kation Na⁺ Sudut (y = 0)',
      layer: 'Ekuator Kisi',
      color: '#a78bfa',
      pinAnchor: [step, 0, step],
      explodeVec: [1.1, 0, 1.1],
      detachVec: [2.4, 0, 0.4],
      structure: 'Empat kation Na⁺ di sudut bidang tengah yang melengkapi susunan kisi kubus berpusat muka (FCC).',
      func: 'Membuktikan setiap ion berada dalam lingkungan tarik-menarik simetris tanpa membentuk molekul diskret.',
      clinical: 'Jika NaCl dilelehkan atau dilarutkan dalam air, ion-ion ini terlepas dan bebas bergerak menghantarkan arus listrik.'
    });

    vK.registerPart({
      id: 'kerangka-kisi',
      mesh: gKisiGaris,
      nameId: 'Jaringan Gaya Elektrostatis',
      formula: 'F = k · q₁q₂ / r²',
      layer: 'Medan Kisi',
      color: '#94a3b8',
      pinAnchor: [0, step, step],
      explodeVec: [0, 0, 0],
      detachVec: [2.6, 1.0, -0.5],
      structure: 'Representasi sumbu gaya Coulomb antar-ion bertetangga dalam kisi kubus sederhana.',
      func: 'Menggambarkan ikatan ion yang bersifat nondireksional (kuat ke segala arah).',
      clinical: 'Semakin kecil jari-jari ion dan semakin besar muatannya (mis. MgO), semakin besar energi kisinya.'
    });

    vK.registerPart({
      id: 'sel-satuan',
      mesh: gSelSatuan,
      nameId: 'Kuadran Sel Satuan Kubus',
      formula: 'Z = 4 pasang NaCl / sel FCC',
      layer: 'Geometri Kristal',
      color: '#f59e0b',
      pinAnchor: [step * 0.5, step * 0.5, step * 0.5],
      explodeVec: [0.6, 0.6, 0.6],
      detachVec: [-2.2, 1.4, 0.5],
      structure: 'Blok terkecil yang berulang secara periodik membentuk kristal makroskopik NaCl berbentuk kubus.',
      func: 'Menjelaskan mengapa garam dapur secara mikroskopis hingga makroskopis berbentuk kubik.',
      clinical: 'Jarak antar-ion Na⁺–Cl⁻ adalah 282 pm dengan parameter kisi a = 564 pm.'
    });

    // Simulasi uji geser lapisan atas
    let sheared = false;
    let shearT = 0;
    const btnGeser = document.getElementById('btn-geser-kisi');
    const stKristal = document.getElementById('rkristal-status');

    btnGeser.addEventListener('click', () => {
      sheared = !sheared;
      btnGeser.textContent = sheared ? '🔄 Kembalikan Posisi Stabil' : '⚡ Uji Geser Lapisan Kristal';
      btnGeser.classList.toggle('active', sheared);
      if (sheared) {
        stKristal.textContent = 'TOLAK-MENOLAK! Ion sejenis berhadapan → Kristal Pecah';
        stKristal.style.background = '#fee2e2';
        stKristal.style.color = '#991b1b';
      } else {
        stKristal.textContent = 'Kisi Stabil (Tarik-menarik)';
        stKristal.style.background = '';
        stKristal.style.color = '';
      }
    });

    vK.onFrame((t) => {
      const targetShear = sheared ? 1 : 0;
      shearT += (targetShear - shearT) * 0.12;
      if (shearT > 0.005) {
        const shiftX = shearT * step;
        const liftY = shearT * shearT * 0.52; // terangkat akibat tolak-menolak Coulomb
        const pAtas = vK.parts.find((p) => p.id === 'lapisan-atas');
        if (pAtas && !pAtas.detached) {
          gAtas.position.x = shiftX;
          gAtas.position.y = liftY + (shearT > 0.65 ? Math.sin(t * 16) * 0.025 : 0);
        }
      }
    });

    vK.finalize();
  }

  /* =======================================================================
     TAB 2: IKATAN KOVALEN & LAUTAN ELEKTRON LOGAM 3D
     ======================================================================= */
  const vI = createViewer({
    stage: 'stage-ikatan',
    dissectable: false,
    cam: { pos: [0, 1.4, 5.4], target: [0, 0, 0] },
    badge: '🔗 Ikatan Kovalen & Logam 3D · Putar untuk mengamati orbital & elektron'
  });

  if (vI) {
    vI.modelRoot.add(makeShowcasePedestal(2.5));
    const ikGroup = new THREE.Group();
    vI.modelRoot.add(ikGroup);

    const IK_DATA = {
      h2: {
        eq: 'H· + ·H → H : H  (H–H)',
        jenis: 'Kovalen Tunggal (Nonpolar)',
        orde: 'Orde 1 (1 PEI = 2 e⁻)',
        energi: '436 kJ/mol · 74 pm',
        sifat: 'Gas ringan, molekul diskret, isolator'
      },
      o2: {
        eq: ':O::O: → O = O  (Rangkap 2)',
        jenis: 'Kovalen Rangkap Dua',
        orde: 'Orde 2 (2 PEI = 4 e⁻)',
        energi: '498 kJ/mol · 121 pm',
        sifat: 'Gas paramagnetik, mendukung pembakaran'
      },
      n2: {
        eq: ':N⋮⋮N: → N ≡ N  (Rangkap 3)',
        jenis: 'Kovalen Rangkap Tiga',
        orde: 'Orde 3 (3 PEI = 6 e⁻)',
        energi: '945 kJ/mol · 110 pm',
        sifat: 'Sangat stabil & sukar bereaksi (inert)'
      },
      nh4: {
        eq: 'H₃N: + H⁺ → [H₃N → H]⁺  (NH₄⁺)',
        jenis: 'Kovalen + Koordinasi',
        orde: '3 Kovalen + 1 Koordinasi',
        energi: 'Tetrahedral 109,5°',
        sifat: 'Donor PEB N ke orbital kosong H⁺'
      },
      logam: {
        eq: 'n Cu(s) → [Cu²⁺]ₙ + 2n e⁻ (Lautan Elektron)',
        jenis: 'Ikatan Logam (Delokalisasi)',
        orde: 'Lautan e⁻ Terdelokalisasi',
        energi: '338 kJ/mol (Cu)',
        sifat: 'Konduktor tinggi, mengilap & dapat ditempa'
      }
    };

    let covAtoms = [];
    let electronDots = [];
    let metalTopRow = [];
    let metalElectrons = [];
    let currentIkMode = 'h2';
    let metalShear = 0;

    function clearGroup(g) {
      while (g.children.length) g.remove(g.children[0]);
    }

    function buildIkatanScene(mode) {
      currentIkMode = mode;
      clearGroup(ikGroup);
      covAtoms = [];
      electronDots = [];
      metalTopRow = [];
      metalElectrons = [];

      const geserWrap = document.getElementById('ik-geser-wrap');
      geserWrap.style.display = mode === 'logam' ? 'block' : 'none';

      const d = IK_DATA[mode];
      document.getElementById('rik-eq').textContent = d.eq;
      document.getElementById('rik-jenis').textContent = d.jenis;
      document.getElementById('rik-orde').textContent = d.orde;
      document.getElementById('rik-pasangan').textContent = d.energi;
      document.getElementById('rik-sifat').textContent = d.sifat;

      const eMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.9, roughness: 0.2
      });
      const eGeo = new THREE.SphereGeometry(0.085, 14, 12);

      if (mode === 'h2' || mode === 'o2' || mode === 'n2') {
        const sym = mode === 'h2' ? 'H' : mode === 'o2' ? 'O' : 'N';
        const order = mode === 'h2' ? 1 : mode === 'o2' ? 2 : 3;
        const half = mode === 'h2' ? 0.72 : mode === 'o2' ? 0.92 : 0.85;
        const a1 = makeAtom(sym, 1.45);
        a1.position.set(-half, 0, 0);
        const a2 = makeAtom(sym, 1.45);
        a2.position.set(half, 0, 0);
        const bond = makeBond([-half, 0, 0], [half, 0, 0], order);

        // Awan elektron tumpang tindih transparan
        const cloud = new THREE.Mesh(
          new THREE.SphereGeometry(0.65, 24, 18),
          makeChemMaterial('electronCloud', { color: 0x38bdf8, opacity: 0.22 })
        );
        cloud.scale.set(1.75, 0.85, 0.85);
        ikGroup.add(a1, a2, bond, cloud);

        const pairCount = order * 2;
        for (let i = 0; i < pairCount; i++) {
          const e = new THREE.Mesh(eGeo, eMat);
          e.userData = { phase: (i / pairCount) * Math.PI * 2, ring: Math.floor(i / 2) };
          ikGroup.add(e);
          electronDots.push(e);
        }
      } else if (mode === 'nh4') {
        const nAtom = makeAtom('N', 1.45);
        ikGroup.add(nAtom);
        const dirs = [
          [0, 1.45, 0],
          [1.37, -0.48, 0],
          [-0.68, -0.48, 1.18],
          [-0.68, -0.48, -1.18]
        ];
        dirs.forEach((pos, idx) => {
          const hAtom = makeAtom('H', 1.35, idx === 0 ? '#fbbf24' : null);
          hAtom.position.set(...pos);
          const bond = makeBond([0, 0, 0], pos, idx === 0 ? 'coord' : 1);
          ikGroup.add(hAtom, bond);
        });
        // Halo muatan +1
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.9, 0.025, 10, 48),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.45 })
        );
        ikGroup.add(ring);
      } else if (mode === 'logam') {
        // Kisi 4x3x2 kation Cu2+ dengan barisan atas dapat digeser
        const catMat = makeChemMaterial('metalCopper');
        const catGeo = new THREE.SphereGeometry(0.32, 24, 18);
        for (let ix = -1.5; ix <= 1.5; ix += 1) {
          for (let iy = -1; iy <= 1; iy += 1) {
            for (let iz = -0.5; iz <= 0.5; iz += 1) {
              const m = new THREE.Mesh(catGeo, catMat);
              m.position.set(ix * 1.1, iy * 1.0, iz * 1.1);
              m.userData.baseX = m.position.x;
              ikGroup.add(m);
              if (iy === 1) metalTopRow.push(m);
            }
          }
        }
        // Lautan elektron bebas (36 elektron)
        for (let i = 0; i < 36; i++) {
          const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), eMat);
          e.userData = {
            x: (Math.random() - 0.5) * 3.8,
            y: (Math.random() - 0.5) * 2.4,
            z: (Math.random() - 0.5) * 1.6,
            vx: 0.7 + Math.random() * 0.9,
            phase: Math.random() * Math.PI * 2
          };
          ikGroup.add(e);
          metalElectrons.push(e);
        }
      }
    }

    document.getElementById('ik-mode').addEventListener('change', (e) => buildIkatanScene(e.target.value));
    const geserSlider = document.getElementById('ik-geser');
    geserSlider.addEventListener('input', () => {
      metalShear = Number(geserSlider.value) / 100;
      document.getElementById('o-ikgeser').textContent = geserSlider.value + '%';
    });

    buildIkatanScene('h2');

    let lastT = null;
    vI.onFrame((t) => {
      const dt = lastT === null ? 0 : Math.min(0.05, t - lastT);
      lastT = t;
      if (currentIkMode === 'h2' || currentIkMode === 'o2' || currentIkMode === 'n2') {
        ikGroup.rotation.y = Math.sin(t * 0.4) * 0.25;
        electronDots.forEach((e) => {
          const ang = t * 3.0 + e.userData.phase;
          const r = 0.28 + e.userData.ring * 0.14;
          e.position.set(Math.sin(ang * 0.5) * 0.16, Math.cos(ang) * r, Math.sin(ang) * r);
        });
      } else if (currentIkMode === 'nh4') {
        ikGroup.rotation.y = t * 0.35;
      } else if (currentIkMode === 'logam') {
        metalTopRow.forEach((m) => {
          m.position.x = m.userData.baseX + metalShear * 1.1;
        });
        metalElectrons.forEach((e) => {
          e.userData.x += e.userData.vx * dt;
          if (e.userData.x > 2.1) e.userData.x = -2.1;
          e.position.set(
            e.userData.x,
            e.userData.y + Math.sin(t * 3 + e.userData.phase) * 0.18,
            e.userData.z + Math.cos(t * 2.5 + e.userData.phase) * 0.15
          );
        });
      }
    });

    vI.finalize();
  }

  /* =======================================================================
     TAB 3: GEOMETRI MOLEKUL VSEPR 3D (9 MOLEKUL BAKU)
     ======================================================================= */
  const vV = createViewer({
    stage: 'stage-vsepr',
    dissectable: false,
    cam: { pos: [0, 1.3, 4.9], target: [0, 0, 0] },
    badge: '🧬 Simulator VSEPR 3D · Amati posisi PEI, PEB & arah momen dipol'
  });

  if (vV) {
    vV.modelRoot.add(makeShowcasePedestal(2.3));
    const vsGroup = new THREE.Group();
    vV.modelRoot.add(vsGroup);

    const S = 1.55;
    const VSEPR_DB = {
      becl2: {
        center: 'Be', lig: 'Cl', tipe: 'AX₂ (2 PEI, 0 PEB)', geom: 'Linear', sudut: '180°', hibrid: 'sp',
        polar: 'Nonpolar (Σμ = 0, kedua dipol saling meniadakan)',
        bonds: [[S, 0, 0], [-S, 0, 0]], lps: [], dipol: null
      },
      bf3: {
        center: 'B', lig: 'F', tipe: 'AX₃ (3 PEI, 0 PEB)', geom: 'Segitiga Planar', sudut: '120°', hibrid: 'sp²',
        polar: 'Nonpolar (Σμ = 0, simetris 120° sebidang)',
        bonds: [[S, 0, 0], [-S * 0.5, 0, S * 0.866], [-S * 0.5, 0, -S * 0.866]], lps: [], dipol: null
      },
      ch4: {
        center: 'C', lig: 'H', tipe: 'AX₄ (4 PEI, 0 PEB)', geom: 'Tetrahedral', sudut: '109,5°', hibrid: 'sp³',
        polar: 'Nonpolar (Σμ = 0, simetris sempurna)',
        bonds: [[0, S, 0], [S * 0.943, -S * 0.333, 0], [-S * 0.471, -S * 0.333, S * 0.816], [-S * 0.471, -S * 0.333, -S * 0.816]],
        lps: [], dipol: null
      },
      nh3: {
        center: 'N', lig: 'H', tipe: 'AX₃E (3 PEI, 1 PEB)', geom: 'Piramida Trigonal', sudut: '107°', hibrid: 'sp³',
        polar: 'Polar (μ = 1,47 D mengarah ke atom N / PEB atas)',
        bonds: [[S * 0.92, -S * 0.40, 0], [-S * 0.46, -S * 0.40, S * 0.797], [-S * 0.46, -S * 0.40, -S * 0.797]],
        lps: [[0, 1, 0]], dipol: [0, 1, 0]
      },
      h2o: {
        center: 'O', lig: 'H', tipe: 'AX₂E₂ (2 PEI, 2 PEB)', geom: 'Bentuk V / Bengkok', sudut: '104,5°', hibrid: 'sp³',
        polar: 'Sangat Polar (μ = 1,85 D ke arah O)',
        bonds: [[S * 0.79, -S * 0.61, 0], [-S * 0.79, -S * 0.61, 0]],
        lps: [[0, 0.72, 0.72], [0, 0.72, -0.72]], dipol: [0, 1, 0]
      },
      pcl5: {
        center: 'P', lig: 'Cl', tipe: 'AX₅ (5 PEI, 0 PEB)', geom: 'Bipiramida Trigonal', sudut: '90° & 120°', hibrid: 'sp³d',
        polar: 'Nonpolar (Σμ = 0, simetris)',
        bonds: [[0, S * 1.05, 0], [0, -S * 1.05, 0], [S, 0, 0], [-S * 0.5, 0, S * 0.866], [-S * 0.5, 0, -S * 0.866]],
        lps: [], dipol: null
      },
      sf4: {
        center: 'S', lig: 'F', tipe: 'AX₄E (4 PEI, 1 PEB)', geom: 'Jungkat-Jungkit (Seesaw)', sudut: '~89° & ~102°', hibrid: 'sp³d',
        polar: 'Polar (μ = 0,63 D, tidak simetris akibat 1 PEB ekuator)',
        bonds: [[0, S * 1.02, -0.08], [0, -S * 1.02, -0.08], [-S * 0.78, 0, -S * 0.58], [-S * 0.78, 0, S * 0.58]],
        lps: [[1, 0, 0]], dipol: [-1, 0, 0]
      },
      sf6: {
        center: 'S', lig: 'F', tipe: 'AX₆ (6 PEI, 0 PEB)', geom: 'Oktahedral', sudut: '90°', hibrid: 'sp³d²',
        polar: 'Nonpolar (Σμ = 0, simetris 6 arah)',
        bonds: [[S, 0, 0], [-S, 0, 0], [0, S, 0], [0, -S, 0], [0, 0, S], [0, 0, -S]],
        lps: [], dipol: null
      },
      xef4: {
        center: 'Xe', lig: 'F', tipe: 'AX₄E₂ (4 PEI, 2 PEB)', geom: 'Segiempat Planar', sudut: '90°', hibrid: 'sp³d²',
        polar: 'Nonpolar (Σμ = 0, F planar simetris & 2 PEB berlawanan)',
        bonds: [[S * 0.8, 0, S * 0.8], [-S * 0.8, 0, S * 0.8], [-S * 0.8, 0, -S * 0.8], [S * 0.8, 0, -S * 0.8]],
        lps: [[0, 1, 0], [0, -1, 0]], dipol: null
      }
    };

    let showPEB = true;
    let showDipol = true;
    let curMol = 'ch4';

    function renderVSEPR(key) {
      curMol = key;
      while (vsGroup.children.length) vsGroup.remove(vsGroup.children[0]);
      const d = VSEPR_DB[key];

      document.getElementById('rvs-tipe').textContent = d.tipe;
      document.getElementById('rvs-geometri').textContent = d.geom;
      document.getElementById('rvs-sudut').textContent = d.sudut;
      document.getElementById('rvs-hibrid').textContent = d.hibrid;
      document.getElementById('rvs-polar').textContent = d.polar;

      const cAtom = makeAtom(d.center, 1.35);
      vsGroup.add(cAtom);

      d.bonds.forEach((pos) => {
        const lig = makeAtom(d.lig, 1.25);
        lig.position.set(...pos);
        const bond = makeBond([0, 0, 0], pos, 1);
        vsGroup.add(lig, bond);
      });

      if (showPEB && d.lps.length) {
        d.lps.forEach((dir) => {
          vsGroup.add(makeLonePair([0, 0, 0], dir, 1.05));
        });
      }

      if (showDipol && d.dipol) {
        const dirVec = new THREE.Vector3(...d.dipol).normalize();
        const arrow = new THREE.ArrowHelper(dirVec, new THREE.Vector3(0, -0.9, 0), 2.35, 0xf97316, 0.36, 0.2);
        vsGroup.add(arrow);
      }
    }

    document.getElementById('vs-mol').addEventListener('change', (e) => renderVSEPR(e.target.value));
    const btnPeb = document.getElementById('vs-peb');
    const btnDipol = document.getElementById('vs-dipol');
    btnPeb.addEventListener('click', () => {
      showPEB = !showPEB;
      btnPeb.classList.toggle('active', showPEB);
      renderVSEPR(curMol);
    });
    btnDipol.addEventListener('click', () => {
      showDipol = !showDipol;
      btnDipol.classList.toggle('active', showDipol);
      renderVSEPR(curMol);
    });

    renderVSEPR('ch4');
    vV.onFrame((t) => { vsGroup.rotation.y = t * 0.28; });
    vV.finalize();
  }

  /* =======================================================================
     TAB 4: GAYA ANTARMOLEKUL & PENGARUH SUHU 3D + GRAFIK HIDRIDA
     ======================================================================= */
  const vA = createViewer({
    stage: 'stage-antar',
    dissectable: false,
    cam: { pos: [0, 2.2, 6.6], target: [0, 0, 0] },
    badge: '💧 Gaya Antarmolekul 3D · Ubah suhu untuk mengamati vibrasi & penguapan'
  });

  if (vA) {
    vA.modelRoot.add(makeShowcasePedestal(2.7));
    const amRoot = new THREE.Group();
    vA.modelRoot.add(amRoot);

    const AM_INFO = {
      'h2o-cair': { gaya: 'Ikatan Hidrogen (O–H···O)', tdK: 373, tdStr: '100 °C (373 K)', tmK: 273, energi: '~20 kJ/mol' },
      'h2o-es':   { gaya: 'Ikatan Hidrogen Heksagonal', tdK: 373, tdStr: '0 °C leleh (ρ = 0,92)', tmK: 273, energi: '~22 kJ/mol' },
      'hcl':      { gaya: 'Dipol–Dipol Permanen', tdK: 188, tdStr: '−85 °C (188 K)', tmK: 159, energi: '~3,3 kJ/mol' },
      'ch4':      { gaya: 'Gaya Dispersi London', tdK: 112, tdStr: '−161 °C (112 K)', tmK: 91, energi: '~1,5 kJ/mol' }
    };

    let molecules = [];
    let hbonds = [];
    let curAmMode = 'h2o-cair';
    let curTemp = 298;

    function buildWaterUnit() {
      const g = new THREE.Group();
      const o = makeAtom('O', 0.85);
      const h1 = makeAtom('H', 0.80); h1.position.set(0.38, -0.28, 0);
      const h2 = makeAtom('H', 0.80); h2.position.set(-0.38, -0.28, 0);
      g.add(o, h1, h2, makeBond([0,0,0], [0.38,-0.28,0], 1, { radius: 0.045 }), makeBond([0,0,0], [-0.38,-0.28,0], 1, { radius: 0.045 }));
      return g;
    }

    function buildHClUnit() {
      const g = new THREE.Group();
      const cl = makeAtom('Cl', 0.95); cl.position.set(-0.24, 0, 0);
      const h = makeAtom('H', 0.85); h.position.set(0.32, 0, 0);
      g.add(cl, h, makeBond([-0.24,0,0], [0.32,0,0], 1, { radius: 0.05 }));
      return g;
    }

    function buildCH4Unit() {
      const g = new THREE.Group();
      const c = makeAtom('C', 0.82);
      g.add(c);
      const s = 0.48;
      [[0, s, 0], [s*0.94, -s*0.33, 0], [-s*0.47, -s*0.33, s*0.82], [-s*0.47, -s*0.33, -s*0.82]].forEach((p) => {
        const h = makeAtom('H', 0.72); h.position.set(...p);
        g.add(h, makeBond([0,0,0], p, 1, { radius: 0.038 }));
      });
      return g;
    }

    function buildAntarScene(mode) {
      curAmMode = mode;
      while (amRoot.children.length) amRoot.remove(amRoot.children[0]);
      molecules = [];
      hbonds = [];

      if (mode === 'h2o-es') {
        // Cincin heksagonal terbuka (6 molekul H2O) + 2 lapis
        const R = 1.65;
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const m = buildWaterUnit();
          const p = new THREE.Vector3(Math.cos(ang) * R, (i % 2 === 0 ? 0.25 : -0.25), Math.sin(ang) * R);
          m.position.copy(p);
          m.rotation.set(0.2, -ang + Math.PI * 0.5, 0);
          m.userData = { base: p.clone(), rot: m.rotation.clone(), phase: i * 1.1 };
          amRoot.add(m);
          molecules.push(m);
        }
        for (let i = 0; i < 6; i++) {
          const p1 = molecules[i].userData.base;
          const p2 = molecules[(i + 1) % 6].userData.base;
          const hb = makeBond(p1, p2, 'hbond', { color: 0x38bdf8 });
          amRoot.add(hb);
          hbonds.push(hb);
        }
      } else {
        const builder = mode === 'h2o-cair' ? buildWaterUnit : mode === 'hcl' ? buildHClUnit : buildCH4Unit;
        const coords = [
          [-1.4, 0.5, -0.5], [0, 0.6, -0.7], [1.4, 0.4, -0.4],
          [-0.9, -0.6, 0.7], [0.5, -0.5, 0.8], [1.6, -0.7, 0.5],
          [-1.6, 0.0, 0.9], [0.1, 0.1, 0.0]
        ];
        coords.forEach((c, idx) => {
          const m = builder();
          const p = new THREE.Vector3(...c);
          m.position.copy(p);
          m.rotation.set(idx * 0.5, idx * 0.9, idx * 0.3);
          m.userData = { base: p.clone(), rot: m.rotation.clone(), phase: idx * 0.85, drift: new THREE.Vector3((idx % 3 - 1) * 0.9, (idx % 2 === 0 ? 0.8 : -0.5), ((idx + 1) % 3 - 1) * 0.7) };
          amRoot.add(m);
          molecules.push(m);
        });
        const hbColor = mode === 'h2o-cair' ? 0x38bdf8 : mode === 'hcl' ? 0xf59e0b : 0x94a3b8;
        [[0,1],[1,2],[0,7],[7,4],[3,7],[4,5],[3,6],[1,7]].forEach(([a, b]) => {
          const hb = makeBond(molecules[a].userData.base, molecules[b].userData.base, 'hbond', { color: hbColor });
          amRoot.add(hb);
          hbonds.push(hb);
        });
      }
      updateAntarReadouts();
    }

    function updateAntarReadouts() {
      const info = AM_INFO[curAmMode];
      document.getElementById('ram-gaya').textContent = info.gaya;
      document.getElementById('ram-td').textContent = info.tdStr;
      document.getElementById('ram-ket').textContent = info.energi;
      const fase = curTemp >= info.tdK ? 'Gas (Uap — Interaksi Putus)'
                 : curTemp >= info.tmK ? 'Cair (Dinamis)'
                 : 'Padat (Terkunci di Kisi)';
      document.getElementById('ram-fase').textContent = fase;
      document.getElementById('o-amsuhu').textContent = `${curTemp} K (${curTemp - 273} °C)`;
      drawBoilingChart();
    }

    function drawBoilingChart() {
      const cv = document.getElementById('g-antar');
      if (!cv) return;
      const rect = cv.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || 600));
      const h = Math.round(rect.height || 205);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, w, h);

      // Background & grid
      ctx.fillStyle = '#07101f';
      ctx.fillRect(0, 0, w, h);
      const padL = 56, padR = 24, padT = 28, padB = 34;
      const plotW = w - padL - padR, plotH = h - padT - padB;
      const yForC = (c) => padT + ((130 - c) / 220) * plotH; // range +130 to -90 C

      ctx.strokeStyle = 'rgba(148,163,184,0.18)';
      ctx.lineWidth = 1;
      [-80, -40, 0, 40, 80, 120].forEach((deg) => {
        const y = yForC(deg);
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px JetBrains Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(deg + '°C', padL - 8, y + 4);
      });

      // Zero line
      ctx.strokeStyle = 'rgba(167,139,250,0.45)';
      ctx.beginPath(); ctx.moveTo(padL, yForC(0)); ctx.lineTo(w - padR, yForC(0)); ctx.stroke();

      // Current temperature marker
      const curC = curTemp - 273;
      if (curC >= -90 && curC <= 130) {
        const yc = yForC(curC);
        ctx.strokeStyle = '#f97316';
        ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(padL, yc); ctx.lineTo(w - padR, yc); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#fdba74';
        ctx.textAlign = 'left';
        ctx.fillText(`Suhu: ${curC}°C`, padL + 6, yc - 5);
      }

      const pts = [
        { lbl: 'H₂O (Mr 18)', c: 100, col: '#38bdf8' },
        { lbl: 'H₂S (Mr 34)', c: -60, col: '#a78bfa' },
        { lbl: 'H₂Se (Mr 81)', c: -41, col: '#a78bfa' },
        { lbl: 'H₂Te (Mr 130)', c: -2, col: '#a78bfa' }
      ];

      ctx.strokeStyle = '#c4b5fd';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        const x = padL + (idx + 0.5) * (plotW / pts.length);
        const y = yForC(pt.c);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      pts.forEach((pt, idx) => {
        const x = padL + (idx + 0.5) * (plotW / pts.length);
        const y = yForC(pt.c);
        ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(x, y, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${pt.c}°C`, x, y - 10);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(pt.lbl, x, h - 10);
      });

      ctx.fillStyle = '#ddd6fe';
      ctx.font = 'bold 12px Space Grotesk, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Grafik Anomali Titik Didih Hidrida Golongan 16', padL, 17);
    }

    document.getElementById('am-mode').addEventListener('change', (e) => buildAntarScene(e.target.value));
    document.getElementById('am-suhu').addEventListener('input', (e) => {
      curTemp = Number(e.target.value);
      updateAntarReadouts();
    });
    window.addEventListener('resize', drawBoilingChart);
    window.addEventListener('chem3d:tabchange', (e) => {
      if (e.detail && e.detail.tab === 'antar-molekul') setTimeout(drawBoilingChart, 40);
    });

    buildAntarScene('h2o-cair');

    vA.onFrame((t) => {
      const info = AM_INFO[curAmMode];
      const isGas = curTemp >= info.tdK;
      const vib = Math.min(0.24, (curTemp / 300) * (curAmMode === 'h2o-es' ? 0.03 : 0.09));
      hbonds.forEach((hb) => { hb.visible = !isGas; });
      molecules.forEach((m) => {
        const ph = m.userData.phase;
        const spread = isGas ? 1.45 : 0;
        const dx = m.userData.drift ? m.userData.drift.x * spread : Math.cos(ph) * spread;
        const dy = m.userData.drift ? m.userData.drift.y * spread : Math.sin(ph) * spread * 0.5;
        const dz = m.userData.drift ? m.userData.drift.z * spread : Math.sin(ph * 1.3) * spread;
        m.position.set(
          m.userData.base.x + dx + Math.sin(t * 7 + ph) * vib,
          m.userData.base.y + dy + Math.cos(t * 6.3 + ph) * vib,
          m.userData.base.z + dz + Math.sin(t * 5.7 + ph) * vib
        );
        if (curAmMode !== 'h2o-es') {
          m.rotation.x = m.userData.rot.x + Math.sin(t * 2.2 + ph) * (isGas ? 0.8 : 0.18);
          m.rotation.y = m.userData.rot.y + Math.cos(t * 1.9 + ph) * (isGas ? 0.8 : 0.18);
        }
      });
    });

    vA.finalize();
  }
});
