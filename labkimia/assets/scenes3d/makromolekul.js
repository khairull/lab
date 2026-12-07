/* =========================================================================
   LAB KIMIA XII — Adegan 3D Polimer & Biomolekul (Real PBR Lab)
   1. Polimerisasi Adisi (Etena -> PE) vs Kondensasi (Nilon-6,6 + H2O) 3D
   2. Unit Monomer Plastik #1-#6 & Ikatan Silang Termoset Bakelit 3D
   3. Model 3D Karbohidrat (Piranosa), Protein (Heliks-Alfa) & Lipid (Trigliserida)
   4. 4 Tabung Uji Kualitatif Biomolekul (Benedict, Iodin, Biuret, Xantoproteat)
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, makeChemMaterial, makeAtom, makeBond, makeGlassware,
  makeLiquidMesh, makeBench, makeShowcasePedestal
}) {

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

  /* =======================================================================
     TAB 1: POLIMERISASI ADISI VS KONDENSASI 3D
     ======================================================================= */
  const vPm = createViewer({
    stage: 'stage-polimer',
    dissectable: false,
    cam: { pos: [0, 1.85, 7.6], target: [0, 0, 0] },
    badge: '🔗 Polimerisasi 3D · Geser progres penggabungan monomer menjadi rantai panjang'
  });

  if (vPm) {
    vPm.modelRoot.add(makeShowcasePedestal(3.1));
    const pmGrp = new THREE.Group();
    vPm.modelRoot.add(pmGrp);

    let pmMode = 'adisi', pmProg = 1.0;

    function renderPm() {
      while (pmGrp.children.length) pmGrp.remove(pmGrp.children[0]);

      if (pmMode === 'adisi') {
        // 4 unit etena (-CH2-CH2-) berjajar, makin mendekat dan berikatan tunggal saat pmProg -> 1
        const gap = THREE.MathUtils.lerp(1.45, 0.85, pmProg);
        const nodes = [];
        for (let i = 0; i < 4; i++) {
          const cx = (i - 1.5) * gap * 1.15;
          const p1 = new THREE.Vector3(cx - 0.35, -0.15, 0);
          const p2 = new THREE.Vector3(cx + 0.35, 0.15, 0);
          const a1 = makeAtom('C', 0.85); a1.position.copy(p1);
          const a2 = makeAtom('C', 0.85); a2.position.copy(p2);
          pmGrp.add(a1, a2, makeBond(p1, p2, pmProg < 0.45 ? 2 : 1, { radius: 0.055 }));
          [p1, p2].forEach((p, idx) => {
            const hp = new THREE.Vector3(p.x, p.y + (idx === 0 ? -0.58 : 0.58), 0.3);
            const h = makeAtom('H', 0.65); h.position.copy(hp);
            pmGrp.add(h, makeBond(p, hp, 1, { radius: 0.04 }));
          });
          nodes.push([p1, p2]);
        }
        if (pmProg > 0.5) {
          for (let i = 0; i < 3; i++) {
            pmGrp.add(makeBond(nodes[i][1], nodes[i + 1][0], 1, { color: 0xa78bfa, radius: 0.065 }));
          }
        }
        document.getElementById('rpm-eq').textContent = 'n CH₂=CH₂ → −[−CH₂−CH₂−]ₙ− (Tanpa Produk Samping)';
        document.getElementById('rpm-mono').textContent = 'Etena (CH₂=CH₂, ikatan rangkap π terbuka)';
        document.getElementById('rpm-samping').textContent = 'Tidak ada (100% atom tergabung)';
        document.getElementById('rpm-prod').textContent = 'Polietilena (kantong & botol HDPE/LDPE)';
      } else {
        // Kondensasi: 4 blok di-asam (merah) & diamina (biru) + 3 molekul H2O naik ke atas saat pmProg > 0.5
        const gap = THREE.MathUtils.lerp(1.55, 1.18, pmProg);
        const blocks = [];
        for (let i = 0; i < 4; i++) {
          const x = (i - 1.5) * gap;
          const isAcid = i % 2 === 0;
          const p = new THREE.Vector3(x, 0, 0);
          const block = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.28, 0.36, 8, 16),
            makeChemMaterial('ceramic', { color: isAcid ? 0xf97316 : 0x3b82f6, roughness: 0.28 })
          );
          block.rotation.z = Math.PI / 2;
          block.position.copy(p);
          pmGrp.add(block);
          blocks.push(p);
        }
        if (pmProg > 0.45) {
          for (let i = 0; i < 3; i++) {
            const pA = blocks[i].clone().add(new THREE.Vector3(0.4, 0, 0));
            const pB = blocks[i + 1].clone().add(new THREE.Vector3(-0.4, 0, 0));
            pmGrp.add(makeBond(pA, pB, 1, { color: 0xfacc15, radius: 0.07 }));
            // Molekul H2O kecil terlepas ke atas
            const h2o = new THREE.Mesh(
              new THREE.SphereGeometry(0.16, 14, 10),
              new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 })
            );
            h2o.position.set((blocks[i].x + blocks[i + 1].x) * 0.5, 0.45 + (pmProg - 0.45) * 1.4, 0);
            pmGrp.add(h2o);
          }
        }
        document.getElementById('rpm-eq').textContent = 'HOOC–R–COOH + H₂N–R\'–NH₂ → Nilon-6,6 + (2n−1) H₂O↑';
        document.getElementById('rpm-mono').textContent = 'Asam Adipat (–COOH) + Heksametilendiamina (–NH₂)';
        document.getElementById('rpm-samping').textContent = pmProg > 0.45 ? 'Melepaskan molekul kecil H₂O!' : 'Siap melepaskan H₂O saat bertaut';
        document.getElementById('rpm-prod').textContent = 'Serat Nilon-6,6, poliester PET & protein';
      }
      document.getElementById('o-pmprog').textContent = Math.round(pmProg * 100) + '%';
    }

    document.querySelectorAll('#pm-seg button').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#pm-seg button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        pmMode = btn.dataset.pm;
        renderPm();
      });
    });
    document.getElementById('pm-prog').addEventListener('input', (e) => { pmProg = Number(e.target.value) / 100; renderPm(); });
    renderPm();
    vPm.onFrame((t) => { pmGrp.rotation.y = Math.sin(t * 0.4) * 0.25; });
    vPm.finalize();
  }

  /* =======================================================================
     TAB 2: PLASTIK #1-#6 & JARINGAN IKATAN SILANG TERMOSET 3D
     ======================================================================= */
  const vPl = createViewer({
    stage: 'stage-plastik',
    dissectable: false,
    cam: { pos: [0, 1.75, 7.0], target: [0, 0, 0] },
    badge: '♻️ Plastik #1–#6 & Termoset 3D · Rantai linier vs jaringan ikatan silang'
  });

  if (vPl) {
    vPl.modelRoot.add(makeShowcasePedestal(3.0));
    const plGrp = new THREE.Group();
    vPl.modelRoot.add(plGrp);

    const PLASTICS = {
      pet:     { col: '#38bdf8', cross: false, jenis: 'Termoplas (#1 PET · Dapat Didaur Ulang)', mono: 'Asam Tereftalat + Etilena Glikol · Kondensasi', k3: 'Sekali pakai untuk air dingin; jangan diisi air panas berulang' },
      hdpe:    { col: '#22c55e', cross: false, jenis: 'Termoplas (#2 HDPE · Rantai Lurus Rapat)', mono: 'Etena (CH₂=CH₂) · Adisi', k3: 'Aman untuk wadah susu/galon & mudah didaur ulang menjadi perabot' },
      pvc:     { col: '#eab308', cross: false, jenis: 'Termoplas (#3 PVC · Mengandung Klorin)', mono: 'Vinil Klorida (CH₂=CHCl) · Adisi', k3: 'Pipa bangunan kuat; hindari kemasan makanan hangat / pembakaran terbuka' },
      pp:      { col: '#a855f7', cross: false, jenis: 'Termoplas (#5 PP · Tahan Panas ~130 °C)', mono: 'Propena (CH₂=CHCH₃) · Adisi', k3: 'Pilihan terbaik dan relatif aman untuk kotak makan microwave & botol bayi' },
      ps:      { col: '#f97316', cross: false, jenis: 'Termoplas (#6 PS · Styrofoam)', mono: 'Stirena (C₆H₅CH=CH₂) · Adisi', k3: 'Mudah melepaskan monomer stirena bila terkena makanan berminyak/panas' },
      bakelit: { col: '#dc2626', cross: true,  jenis: 'Termoset (Ikatan Silang 3D · Tidak Meleleh Ulang)', mono: 'Fenol + Formaldehida · Kondensasi Cross-Link', k3: 'Isolator panas gagang panci & stop kontak; hangus jika dipanaskan ekstrem' }
    };

    function renderPl(k) {
      while (plGrp.children.length) plGrp.remove(plGrp.children[0]);
      const d = PLASTICS[k];
      if (!d.cross) {
        // Dua rantai polimer linier sejajar (mudah bergeser saat dipanaskan -> termoplas)
        [-0.55, 0.55].forEach((yRow) => {
          let prev = null;
          for (let i = 0; i < 6; i++) {
            const p = new THREE.Vector3(-2.0 + i * 0.80, yRow + (i % 2 === 0 ? -0.15 : 0.15), 0);
            const a = makeAtom('C', 0.85, i % 2 === 0 ? '#475569' : d.col);
            a.position.copy(p);
            plGrp.add(a);
            if (prev) plGrp.add(makeBond(prev, p, 1));
            prev = p;
          }
        });
      } else {
        // Jaringan 2 rantai dengan jembatan ikatan silang (cross-link -> termoset kaku!)
        const rows = [[], []];
        [-0.75, 0.75].forEach((yRow, rIdx) => {
          let prev = null;
          for (let i = 0; i < 5; i++) {
            const p = new THREE.Vector3(-1.8 + i * 0.90, yRow, 0);
            const a = makeAtom('C', 0.88, d.col); a.position.copy(p);
            plGrp.add(a);
            if (prev) plGrp.add(makeBond(prev, p, 1));
            rows[rIdx].push(p);
            prev = p;
          }
        });
        [1, 3].forEach((idx) => {
          plGrp.add(makeBond(rows[0][idx], rows[1][idx], 1, { color: 0xfacc15, radius: 0.085 }));
        });
      }
      document.getElementById('rpl-jenis').textContent = d.jenis;
      document.getElementById('rpl-mono').textContent = d.mono;
      document.getElementById('rpl-k3').textContent = d.k3;
    }

    document.getElementById('pl-sel').addEventListener('change', (e) => renderPl(e.target.value));
    renderPl('hdpe');
    vPl.onFrame((t) => { plGrp.rotation.y = Math.sin(t * 0.4) * 0.3; });
    vPl.finalize();
  }

  /* =======================================================================
     TAB 3: KARBOHIDRAT, PROTEIN & LIPID 3D
     ======================================================================= */
  const vBm = createViewer({
    stage: 'stage-bio',
    dissectable: false,
    cam: { pos: [0, 1.85, 7.2], target: [0, 0.05, 0] },
    badge: '🧬 Biomolekul 3D · Cincin glukosa, heliks peptida protein & trigliserida lipid'
  });

  if (vBm) {
    vBm.modelRoot.add(makeShowcasePedestal(3.0));
    const bmGrp = new THREE.Group();
    vBm.modelRoot.add(bmGrp);

    function renderBio(kind) {
      while (bmGrp.children.length) bmGrp.remove(bmGrp.children[0]);

      if (kind === 'karbo') {
        // Dua cincin piranosa glukosa terhubung ikatan glikosidik (-O-)
        [-1.35, 1.35].forEach((xOff, rIdx) => {
          const pts = [];
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const p = new THREE.Vector3(xOff + Math.cos(a) * 0.85, (i % 2 === 0 ? 0.12 : -0.12), Math.sin(a) * 0.85);
            pts.push(p);
            const isO = i === 0;
            const at = makeAtom(isO ? 'O' : 'C', 0.85); at.position.copy(p);
            bmGrp.add(at);
          }
          for (let i = 0; i < 6; i++) bmGrp.add(makeBond(pts[i], pts[(i + 1) % 6], 1));
          if (rIdx === 0) {
            const oGly = makeAtom('O', 0.90, '#ef4444'); oGly.position.set(0, -0.25, 0);
            bmGrp.add(oGly, makeBond(pts[3], oGly.position, 1));
          } else {
            bmGrp.add(makeBond(new THREE.Vector3(0, -0.25, 0), pts[0], 1));
          }
        });
        document.getElementById('rbm-mono').textContent = 'Monosakarida (Glukosa C₆H₁₂O₆ · cincin piranosa)';
        document.getElementById('rbm-ikat').textContent = 'Ikatan Glikosidik (–C–O–C–)';
        document.getElementById('rbm-fung').textContent = 'Amilum & glikogen (cadangan energi); selulosa (serat tumbuhan)';
      } else if (kind === 'protein') {
        // Heliks-alfa polipeptida warna-warni asam amino
        let prev = null;
        for (let i = 0; i < 18; i++) {
          const a = i * 0.65;
          const p = new THREE.Vector3(Math.cos(a) * 0.85, -1.15 + i * 0.15, Math.sin(a) * 0.85);
          const col = i % 3 === 0 ? '#3b82f6' : i % 3 === 1 ? '#ec4899' : '#22c55e';
          const at = makeAtom('N', 0.88, col); at.position.copy(p);
          bmGrp.add(at);
          if (prev) bmGrp.add(makeBond(prev, p, 1, { color: 0xfacc15, radius: 0.065 }));
          prev = p;
        }
        document.getElementById('rbm-mono').textContent = '20 jenis Asam α-Amino (gugus –NH₂ & –COOH)';
        document.getElementById('rbm-ikat').textContent = 'Ikatan Peptida (–CO–NH–) membentuk heliks-α / lembaran-β';
        document.getElementById('rbm-fung').textContent = 'Enzim biokatalis, antibodi imun, hormon, kolagen & otot';
      } else {
        // Trigliserida: kepala gliserol (3 O merah di kiri) + 3 ekor asam lemak (satu ekor bengkok cis!)
        [-0.75, 0, 0.75].forEach((yOff, row) => {
          const head = makeAtom('O', 0.92, '#ef4444'); head.position.set(-2.0, yOff, 0);
          bmGrp.add(head);
          let prev = head.position;
          for (let i = 1; i <= 6; i++) {
            const kinkY = (row === 2 && i >= 3) ? (yOff - (i - 2) * 0.28) : (yOff + (i % 2 === 0 ? 0.1 : -0.1));
            const p = new THREE.Vector3(-2.0 + i * 0.62, kinkY, 0);
            const c = makeAtom('C', 0.74); c.position.copy(p);
            bmGrp.add(c, makeBond(prev, p, (row === 2 && i === 3) ? 2 : 1, { radius: 0.048 }));
            prev = p;
          }
        });
        bmGrp.add(makeBond([-2.0, -0.75, 0], [-2.0, 0.75, 0], 1, { color: 0x94a3b8 }));
        document.getElementById('rbm-mono').textContent = '1 Gliserol + 3 Asam Lemak (Jenuh lurus & Tak Jenuh bengkok cis)';
        document.getElementById('rbm-ikat').textContent = 'Ikatan Ester (Triasilgliserol)';
        document.getElementById('rbm-fung').textContent = 'Cadangan energi berdensitas tinggi, insulasi panas & membran sel';
      }
    }

    document.querySelectorAll('#bm-seg button').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#bm-seg button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderBio(btn.dataset.bm);
      });
    });
    renderBio('karbo');
    vBm.onFrame((t) => { bmGrp.rotation.y = t * 0.3; });
    vBm.finalize();
  }

  /* =======================================================================
     TAB 4: 4 TABUNG UJI BIOMOLEKUL 3D (BENEDICT, IODIN, BIURET, XANTO)
     ======================================================================= */
  const vUb = createViewer({
    stage: 'stage-ujibio',
    dissectable: false,
    cam: { pos: [0, 2.35, 8.2], target: [0, 0.9, 0] },
    badge: '🧪 4 Tabung Uji Biomolekul 3D · Benedict, Iodin, Biuret & Xantoproteat'
  });

  if (vUb) {
    vUb.modelRoot.add(makeBench(9.2, 5.0));

    const wood = makeChemMaterial('wood', { repeatX: 3, repeatY: 1, roughness: 0.8 });
    const baseR = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.14, 1.1), wood); baseR.position.y = 0.07;
    const topR = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.10, 0.9), wood); topR.position.y = 1.02;
    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.96, 14), wood); postL.position.set(-2.8, 0.54, 0);
    const postR = postL.clone(); postR.position.x = 2.8;
    vUb.modelRoot.add(baseR, topR, postL, postR);

    const TESTS = [
      { id: 'benedict', label: 'Benedict',     x: -2.1, initCol: 0x0284c7, finalCol: 0xb91c1c, txtOn: 'POSITIF: Endapan Merah Bata Cu₂O↓ (Gula Pereduksi)', txtOff: 'Siap uji (pereaksi biru Cu²⁺)' },
      { id: 'iodin',    label: 'Iodin',        x: -0.7, initCol: 0xf8fafc, finalCol: 0x1e1b4b, txtOn: 'POSITIF: Kompleks Amilum–Iodin Biru Kehitaman',     txtOff: 'Siap uji (suspensi pati putih)' },
      { id: 'biuret',   label: 'Biuret',       x:  0.7, initCol: 0x38bdf8, finalCol: 0x7e22ce, txtOn: 'POSITIF: Larutan Ungu Kompleks Cu²⁺–Peptida',        txtOff: 'Siap uji (larutan CuSO₄ + NaOH)' },
      { id: 'xanto',    label: 'Xantoproteat', x:  2.1, initCol: 0xfef3c7, finalCol: 0xf97316, txtOn: 'POSITIF: Kuning–Jingga (Protein Cincin Aromatik)',   txtOff: 'Siap uji (albumin + HNO₃ pekat)' }
    ];

    const uRigs = [];
    TESTS.forEach((ts) => {
      const grp = new THREE.Group();
      grp.position.set(ts.x, 0.16, 0);
      const glass = makeGlassware('testtube', { scale: 1.05 });
      const liq = makeLiquidMesh('testtube', 0.66, ts.initCol, { scale: 1.05, material: { opacity: 0.82 } });
      const pl = makePlaque3D(ts.label, 1.15, 0.28);
      pl.position.set(0, 0.02, 0.92); pl.rotation.x = -0.26;
      grp.add(liq, glass, pl);
      vUb.modelRoot.add(grp);
      uRigs.push({ ts, liq });
    });

    function setTested(on) {
      uRigs.forEach(({ ts, liq }, i) => {
        liq.material.color.setHex(on ? ts.finalCol : ts.initCol);
        document.getElementById('rub-' + (i + 1)).textContent = on ? ts.txtOn : ts.txtOff;
      });
    }

    document.getElementById('ub-run').addEventListener('click', () => setTested(true));
    document.getElementById('ub-reset').addEventListener('click', () => setTested(false));
    setTested(false);
    vUb.finalize();
  }
});
