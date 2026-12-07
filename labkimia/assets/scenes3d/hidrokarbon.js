/* =========================================================================
   LAB KIMIA XI — Adegan 3D Hidrokarbon & Minyak Bumi (Real PBR Lab)
   1. Hibridisasi Karbon 3D (sp3, sp2, sp + awan orbital pi)
   2. Pembentuk Deret Homolog Alkana, Alkena, Alkuna & Isomer 3D
   3. Menara Distilasi Bertingkat Minyak Bumi 3D (6 Fraksi Lepas-Pasang)
   4. Perbandingan Struktur 3D n-Heptana vs Isooktana & Simulasi Emisi
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, makeChemMaterial, makeAtom, makeBond, makeBench, makeShowcasePedestal
}) {

  /* =======================================================================
     TAB 1: HIBRIDISASI KARBON 3D (sp3, sp2, sp)
     ======================================================================= */
  const vHb = createViewer({
    stage: 'stage-hibridisasi',
    dissectable: false,
    cam: { pos: [0, 1.35, 6.2], target: [0, -0.15, 0] },
    badge: '⚛️ Hibridisasi Karbon 3D · Putar untuk mengamati sudut ikatan & awan π'
  });

  if (vHb) {
    vHb.modelRoot.add(makeShowcasePedestal(2.6));
    const molGrp = new THREE.Group();
    molGrp.position.y = 0.05;
    vHb.modelRoot.add(molGrp);

    let mode = 'sp3';
    let showPi = true;
    const piMeshes = [];

    function addPiLobe(x1, x2, axis = 'y', color = 0x8b5cf6) {
      const mat = makeChemMaterial('electronCloud', { color, opacity: 0.36 });
      const midX = (x1 + x2) * 0.5;
      const len = Math.abs(x2 - x1) + 0.65;
      [-0.58, 0.58].forEach((off) => {
        const geo = new THREE.CapsuleGeometry(0.24, Math.max(0.2, len - 0.5), 10, 18);
        const m = new THREE.Mesh(geo, mat);
        m.rotation.z = Math.PI / 2;
        if (axis === 'y') m.position.set(midX, off, 0);
        else m.position.set(midX, 0, off);
        molGrp.add(m);
        piMeshes.push(m);
      });
    }

    function buildHybrid() {
      while (molGrp.children.length) molGrp.remove(molGrp.children[0]);
      piMeshes.length = 0;

      if (mode === 'sp3') {
        const cPos = new THREE.Vector3(0, 0, 0);
        const c = makeAtom('C', 1.15); c.position.copy(cPos); molGrp.add(c);
        const dirs = [
          [0, 1, 0],
          [0.943, -0.333, 0],
          [-0.471, -0.333, 0.816],
          [-0.471, -0.333, -0.816]
        ];
        dirs.forEach((d) => {
          const p = new THREE.Vector3(...d).multiplyScalar(1.38);
          const h = makeAtom('H', 1.05); h.position.copy(p);
          molGrp.add(h, makeBond(cPos, p, 1));
        });
      } else if (mode === 'sp2') {
        const c1 = new THREE.Vector3(-0.78, 0, 0);
        const c2 = new THREE.Vector3(0.78, 0, 0);
        const a1 = makeAtom('C', 1.12); a1.position.copy(c1);
        const a2 = makeAtom('C', 1.12); a2.position.copy(c2);
        molGrp.add(a1, a2, makeBond(c1, c2, 2));
        const hs = [
          [c1, new THREE.Vector3(-1.55, 0, 1.02)],
          [c1, new THREE.Vector3(-1.55, 0, -1.02)],
          [c2, new THREE.Vector3(1.55, 0, 1.02)],
          [c2, new THREE.Vector3(1.55, 0, -1.02)]
        ];
        hs.forEach(([cp, hp]) => {
          const hm = makeAtom('H', 1.02); hm.position.copy(hp);
          molGrp.add(hm, makeBond(cp, hp, 1));
        });
        addPiLobe(-0.78, 0.78, 'y', 0x8b5cf6);
      } else {
        const c1 = new THREE.Vector3(-0.72, 0, 0);
        const c2 = new THREE.Vector3(0.72, 0, 0);
        const a1 = makeAtom('C', 1.12); a1.position.copy(c1);
        const a2 = makeAtom('C', 1.12); a2.position.copy(c2);
        molGrp.add(a1, a2, makeBond(c1, c2, 3));
        const h1Pos = new THREE.Vector3(-1.95, 0, 0);
        const h2Pos = new THREE.Vector3(1.95, 0, 0);
        const h1 = makeAtom('H', 1.02); h1.position.copy(h1Pos);
        const h2 = makeAtom('H', 1.02); h2.position.copy(h2Pos);
        molGrp.add(h1, h2, makeBond(c1, h1Pos, 1), makeBond(c2, h2Pos, 1));
        addPiLobe(-0.72, 0.72, 'y', 0x8b5cf6);
        addPiLobe(-0.72, 0.72, 'z', 0x0ea5e9);
      }
      piMeshes.forEach((m) => { m.visible = showPi; });

      const meta = {
        sp3: { s: 'Tetrahedral · 109,5°', i: '4 ikatan σ (tunggal)', j: 'Jenuh (Alkana)', r: 'Bebas berputar' },
        sp2: { s: 'Trigonal Planar · 120°', i: '1 ikatan σ + 1 ikatan π (rangkap 2)', j: 'Tak Jenuh (Alkena)', r: 'Terkunci oleh bidang π' },
        sp:  { s: 'Linear · 180°', i: '1 ikatan σ + 2 ikatan π (rangkap 3)', j: 'Tak Jenuh (Alkuna)', r: 'Terkunci 2 bidang π tegak lurus' }
      }[mode];
      document.getElementById('rhb-sudut').textContent = meta.s;
      document.getElementById('rhb-ikatan').textContent = meta.i;
      document.getElementById('rhb-jenuh').textContent = meta.j;
      document.getElementById('rhb-rot').textContent = meta.r;
    }

    document.querySelectorAll('#hb-seg button').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#hb-seg button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        mode = btn.dataset.hb;
        buildHybrid();
      });
    });
    document.getElementById('hb-pi').addEventListener('change', (e) => {
      showPi = e.target.checked;
      piMeshes.forEach((m) => { m.visible = showPi; });
    });

    buildHybrid();
    vHb.onFrame((t) => { molGrp.rotation.y = t * 0.28; });
    vHb.finalize();
  }

  /* =======================================================================
     TAB 2: DERET HOMOLOG ALKANA, ALKENA, ALKUNA & ISOMER 3D
     ======================================================================= */
  const vDh = createViewer({
    stage: 'stage-homolog',
    dissectable: false,
    cam: { pos: [0, 1.4, 7.6], target: [0, -0.1, 0] },
    badge: '🧪 Rantai Karbon 3D · Bandingkan alkana, alkena, alkuna & isomer bercabang'
  });

  if (vDh) {
    vDh.modelRoot.add(makeShowcasePedestal(3.2));
    const dhGrp = new THREE.Group();
    dhGrp.position.y = 0.05;
    vDh.modelRoot.add(dhGrp);

    let seri = 'alkana';
    let nC = 4;
    let iso = 'lurus';

    const PREFIX = { 2: 'Et', 3: 'Prop', 4: 'But', 5: 'Pent', 6: 'Heks' };
    const BP = {
      alkana: { 2: -88.6, 3: -42.1, 4: -0.5, 5: 36.1, 6: 68.7 },
      alkena: { 2: -103.7, 3: -47.6, 4: -6.3, 5: 30.0, 6: 63.5 },
      alkuna: { 2: -84.0, 3: -23.2, 4: 8.1, 5: 40.2, 6: 71.4 }
    };
    const SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
    function toSub(num) {
      return String(num).split('').map((d) => SUB[Number(d)] || d).join('');
    }

    function addHCloud(pos, dirs, bondLen = 0.85) {
      dirs.forEach((d) => {
        const hp = pos.clone().add(d.clone().normalize().multiplyScalar(bondLen));
        const h = makeAtom('H', 0.85);
        h.position.copy(hp);
        dhGrp.add(h, makeBond(pos, hp, 1, { radius: 0.055 }));
      });
    }

    function buildHomolog() {
      while (dhGrp.children.length) dhGrp.remove(dhGrp.children[0]);
      document.getElementById('o-dhn').textContent = 'n = ' + nC;

      const canBranch = nC >= 4;
      const isoBtns = document.querySelectorAll('#dh-iso button');
      isoBtns.forEach((b) => {
        if (b.dataset.iso === 'cabang') b.disabled = !canBranch;
      });
      if (!canBranch && iso === 'cabang') {
        iso = 'lurus';
        isoBtns.forEach((b) => b.classList.toggle('active', b.dataset.iso === 'lurus'));
      }

      const mainLen = iso === 'cabang' ? nC - 1 : nC;
      const coords = [];
      const spacing = 1.15;
      const startX = -((mainLen - 1) * spacing) * 0.5;
      for (let i = 0; i < mainLen; i++) {
        const x = startX + i * spacing;
        const y = seri === 'alkuna' && i <= 1 ? 0 : (i % 2 === 0 ? -0.32 : 0.32);
        coords.push(new THREE.Vector3(x, y, 0));
      }

      coords.forEach((p) => {
        const cm = makeAtom('C', 0.96);
        cm.position.copy(p);
        dhGrp.add(cm);
      });

      for (let i = 0; i < coords.length - 1; i++) {
        const ord = i === 0 ? (seri === 'alkena' ? 2 : seri === 'alkuna' ? 3 : 1) : 1;
        dhGrp.add(makeBond(coords[i], coords[i + 1], ord));
      }

      // Cabang metil pada karbon ke-2 (index 1 atau index 2 jika alkuna)
      const branchIdx = seri === 'alkuna' && mainLen >= 4 ? 2 : (mainLen >= 3 ? 1 : -1);
      if (iso === 'cabang' && branchIdx >= 0) {
        const host = coords[branchIdx];
        const bPos = new THREE.Vector3(host.x, host.y + (host.y >= 0 ? 1.12 : -1.12), 0);
        const bm = makeAtom('C', 0.96);
        bm.position.copy(bPos);
        dhGrp.add(bm, makeBond(host, bPos, 1));
        const dirY = bPos.y > host.y ? 1 : -1;
        addHCloud(bPos, [
          new THREE.Vector3(-0.75, 0.45 * dirY, 0.55),
          new THREE.Vector3(0.75, 0.45 * dirY, 0.55),
          new THREE.Vector3(0, 0.45 * dirY, -0.82)
        ], 0.78);
      }

      // Hidrogen pelengkap rantai utama
      coords.forEach((p, i) => {
        const isFirst = i === 0;
        const isLast = i === coords.length - 1;
        const hasBranchHere = iso === 'cabang' && i === branchIdx;
        let needed = 2;
        if (isFirst) needed = seri === 'alkuna' ? 1 : seri === 'alkena' ? 2 : 3;
        else if (i === 1 && seri !== 'alkana') needed = seri === 'alkuna' ? 0 : 1;
        if (isLast) needed += 1;
        if (hasBranchHere) needed = Math.max(0, needed - 1);

        const upSign = p.y >= 0 ? 1 : -1;
        const dirs = [];
        if (needed >= 1) dirs.push(new THREE.Vector3(isFirst ? -0.9 : isLast ? 0.9 : 0, 0.55 * upSign, 0.72));
        if (needed >= 2) dirs.push(new THREE.Vector3(isFirst ? -0.9 : isLast ? 0.9 : 0, 0.55 * upSign, -0.72));
        if (needed >= 3) dirs.push(new THREE.Vector3(isFirst ? -0.95 : 0.95, -0.45 * upSign, 0));
        addHCloud(p, dirs, 0.76);
      });

      const hCount = seri === 'alkana' ? 2 * nC + 2 : seri === 'alkena' ? 2 * nC : 2 * nC - 2;
      const suffix = seri === 'alkana' ? 'ana' : seri === 'alkena' ? 'ena' : 'una';
      let iupac = '';
      if (iso === 'lurus') {
        iupac = (seri === 'alkana' && nC >= 4 ? 'n-' : (seri !== 'alkana' && nC >= 4 ? '1-' : '')) + PREFIX[nC] + suffix;
      } else {
        const posM = seri === 'alkuna' ? (nC >= 5 ? '3-metil-1-' : '3-metil-1-') : '2-metil';
        const root = PREFIX[nC - 1].toLowerCase() + suffix;
        iupac = seri === 'alkana' ? `2-metil${root}`
              : seri === 'alkena' ? `2-metil-1-${root}`
              : `${posM}${root}`;
      }
      const bp = BP[seri][nC] - (iso === 'cabang' ? 8.5 : 0);

      document.getElementById('rdh-iupac').textContent = iupac;
      document.getElementById('rdh-rumus').textContent = `C${toSub(nC)}H${toSub(hCount)}`;
      document.getElementById('rdh-mr').textContent = `${12 * nC + hCount} g/mol`;
      document.getElementById('rdh-td').textContent = bp.toFixed(1).replace('.', ',') + ' °C';
    }

    document.getElementById('dh-seri').addEventListener('change', (e) => { seri = e.target.value; buildHomolog(); });
    document.getElementById('dh-n').addEventListener('input', (e) => { nC = Number(e.target.value); buildHomolog(); });
    document.querySelectorAll('#dh-iso button').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        document.querySelectorAll('#dh-iso button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        iso = btn.dataset.iso;
        buildHomolog();
      });
    });

    buildHomolog();
    vDh.onFrame((t) => { dhGrp.rotation.y = Math.sin(t * 0.45) * 0.35; });
    vDh.finalize();
  }

  /* =======================================================================
     TAB 3: MENARA DISTILASI BERTINGKAT MINYAK BUMI 3D (LEPAS-PASANG)
     ======================================================================= */
  const vDis = createViewer({
    stage: 'stage-distilasi',
    partList: 'parts-dist',
    inspector: 'insp-dist',
    challenge: 'chal-dist',
    toolbar: 'tb-dist',
    dissectable: true,
    cam: { pos: [0.6, 2.75, 10.6], target: [0, 2.25, 0] },
    badge: '🏭 Menara Distilasi 3D · Klik tray fraksi untuk inspeksi atau geser suhu'
  });

  if (vDis) {
    vDis.modelRoot.add(makeBench(9.4, 5.2));

    // Tungku pemanas minyak mentah (bagian dasar)
    const furnace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.90, 1.0, 0.72, 28),
      makeChemMaterial('metalIron', { color: 0x334155 })
    );
    furnace.position.y = 0.38;
    const fireGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 0.18, 24),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.72 })
    );
    fireGlow.position.y = 0.26;

    // Jendela kolom kaca + inti gradien suhu
    const colGlass = makeChemMaterial('glass', { opacity: 0.24 });
    const columnOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.78, 3.05, 28, 1, true), colGlass);
    columnOuter.position.y = 2.24;
    const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.64, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), makeChemMaterial('metalSteel'));
    capDome.position.y = 3.76;
    vDis.modelRoot.add(furnace, fireGlow, columnOuter, capDome);

    const FRAKSI = [
      { id: 'lpg',     y: 3.45, xSide: -1.95, tMin: 0,   tMax: 40,  col: 0x38bdf8, rantai: 'C₁ – C₄',   didih: '< 40 °C',      name: 'Gas LPG & Eter Petroleum', guna: 'Bahan bakar gas rumah tangga (LPG) & umpan industri', desc: 'Fraksi paling ringan bertitik didih di bawah 40 °C mengembun di puncak kolom.', clip: 'Propan & butana dicairkan di bawah tekanan sedang sebagai LPG.' },
      { id: 'bensin',  y: 2.95, xSide:  1.95, tMin: 40,  tMax: 175, col: 0xa855f7, rantai: 'C₅ – C₁₀',  didih: '40 – 175 °C',  name: 'Bensin / Nafta Ringan',    guna: 'Bahan bakar kendaraan bermotor & bahan baku plastik', desc: 'Mengandung hidrokarbon berantai 5–10 karbon yang mudah menguap dan menyala bersih.', clip: 'Fraksi nafta diolah lebih lanjut melalui reforming menjadi bensin oktan tinggi.' },
      { id: 'kerosin', y: 2.45, xSide: -1.95, tMin: 175, tMax: 250, col: 0x22c55e, rantai: 'C₁₁ – C₁₄', didih: '175 – 250 °C', name: 'Kerosin & Avtur',          guna: 'Bahan bakar jet pesawat (avtur) & pemanas',            desc: 'Fraksi cair jernih berantai menengah dengan titik nyala lebih tinggi daripada bensin.', clip: 'Avtur memerlukan titik beku sangat rendah agar tidak membeku di atmosfer tinggi.' },
      { id: 'solar',   y: 1.95, xSide:  1.95, tMin: 250, tMax: 350, col: 0xeab308, rantai: 'C₁₅ – C₁₈', didih: '250 – 350 °C', name: 'Solar / Minyak Diesel',    guna: 'Mesin diesel truk, kapal, kereta & generator',         desc: 'Hidrokarbon berantai lebih panjang dengan viskositas lebih kental.', clip: 'Mutu bahan bakar diesel dinyatakan dengan bilangan setana.' },
      { id: 'pelumas', y: 1.45, xSide: -1.95, tMin: 350, tMax: 400, col: 0xf97316, rantai: 'C₁₉ – C₂₅', didih: '350 – 400 °C', name: 'Minyak Pelumas & Lilin',   guna: 'Oli pelumas mesin, vaselin & lilin parafin',          desc: 'Fraksi berat kental yang mengembun di bagian bawah menara fraksionasi.', clip: 'Molekul rantai panjang mengurangi gesekan antar komponen logam mesin.' },
      { id: 'aspal',   y: 0.95, xSide:  1.95, tMin: 400, tMax: 999, col: 0x64748b, rantai: '> C₂₅',     didih: '> 400 °C',     name: 'Aspal / Residu Bitumen',   guna: 'Perkerasan jalan raya & lapisan kedap atap',           desc: 'Residu padat-kental tidak menguap yang keluar dari dasar kolom distilasi.', clip: 'Dapat dipecah menjadi fraksi ringan melalui perengkahan katalitik (cracking).' }
    ];

    const trayRings = [];
    FRAKSI.forEach((f, idx) => {
      const grp = new THREE.Group();
      grp.position.set(0, f.y, 0);

      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.66, 0.66, 0.06, 24),
        new THREE.MeshPhysicalMaterial({ color: f.col, roughness: 0.25, metalness: 0.45, clearcoat: 0.4 })
      );
      const dir = f.xSide > 0 ? 1 : -1;
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 1.25, 14),
        makeChemMaterial('metalSteel')
      );
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(dir * 1.12, 0, 0);

      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.36, 20),
        new THREE.MeshPhysicalMaterial({ color: f.col, roughness: 0.22, metalness: 0.3, clearcoat: 0.65 })
      );
      drum.position.set(f.xSide, -0.05, 0);

      grp.add(plate, pipe, drum);
      trayRings.push({ f, plate, drum });

      vDis.registerPart({
        id: f.id,
        mesh: grp,
        nameId: f.name,
        formula: `${f.rantai} · ${f.didih}`,
        layer: `Tray #${6 - idx}`,
        color: '#' + f.col.toString(16).padStart(6, '0'),
        pinAnchor: [f.xSide * 1.12, f.y + 0.08, 0.22],
        explodeVec: [dir * 0.7, (idx - 2.5) * 0.12, 0.25],
        detachVec: [dir * 1.15, 0.25, 0.45],
        structure: f.desc,
        func: f.guna,
        clinical: f.clip
      });
    });

    // Partikel uap minyak naik di dalam kolom
    const vapors = [];
    const vapGeo = new THREE.SphereGeometry(0.055, 10, 8);
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(vapGeo, new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.78 }));
      m.userData = { ph: i * 0.45, r: 0.18 + (i % 4) * 0.1 };
      vDis.modelRoot.add(m);
      vapors.push(m);
    }

    let curTemp = 150;
    function updateDistUI() {
      document.getElementById('o-dssuhu').textContent = curTemp + ' °C';
      const active = FRAKSI.find((f) => curTemp >= f.tMin && curTemp < f.tMax) || FRAKSI[FRAKSI.length - 1];
      document.getElementById('rds-fraksi').textContent = active.name;
      document.getElementById('rds-rantai').textContent = active.rantai;
      document.getElementById('rds-didih').textContent = active.didih;
      document.getElementById('rds-guna').textContent = active.guna;
      trayRings.forEach(({ f, drum }) => {
        drum.scale.setScalar(f.id === active.id ? 1.24 : 1.0);
      });
    }

    document.getElementById('ds-suhu').addEventListener('input', (e) => {
      curTemp = Number(e.target.value);
      updateDistUI();
    });
    updateDistUI();

    vDis.onFrame((t) => {
      const active = FRAKSI.find((f) => curTemp >= f.tMin && curTemp < f.tMax) || FRAKSI[FRAKSI.length - 1];
      const maxH = active.y;
      vapors.forEach((v, idx) => {
        const span = Math.max(0.4, maxH - 0.9);
        const h = 0.9 + ((t * 0.9 + v.userData.ph) % span);
        const a = t * 1.6 + idx * 0.8;
        v.position.set(Math.cos(a) * v.userData.r, h, Math.sin(a) * v.userData.r);
      });
    });
    vDis.finalize();
  }

  /* =======================================================================
     TAB 4: BILANGAN OKTAN (n-HEPTANA VS ISOOKTANA) & EMISI
     ======================================================================= */
  const vOk = createViewer({
    stage: 'stage-oktan',
    dissectable: false,
    cam: { pos: [0, 2.0, 8.6], target: [0, 0.35, 0] },
    badge: '⛽ Perbandingan 3D n-Heptana (RON 0) vs Isooktana (RON 100)'
  });

  if (vOk) {
    vOk.modelRoot.add(makeShowcasePedestal(3.8));

    function makePlaque(txt, xPos) {
      const c = document.createElement('canvas'); c.width = 320; c.height = 80;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#0b1f38'; ctx.fillRect(0, 0, 320, 80);
      ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 316, 76);
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 24px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(txt, 160, 48);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const grp = new THREE.Group();
      grp.position.set(xPos, -1.42, 1.55);
      grp.rotation.x = -0.32;
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.38, 0.05), makeChemMaterial('metalIron'));
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.40, 0.34), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.z = 0.028;
      grp.add(back, face);
      vOk.modelRoot.add(grp);
    }
    makePlaque('n-Heptana (RON 0)', -1.95);
    makePlaque('Isooktana (RON 100)', 1.95);

    // Kiri: n-Heptana (7 C lurus zigzag)
    const hepGrp = new THREE.Group();
    hepGrp.position.set(-1.95, 0.15, 0);
    const hepC = [];
    for (let i = 0; i < 7; i++) {
      const p = new THREE.Vector3(-1.35 + i * 0.45, i % 2 === 0 ? -0.18 : 0.18, 0);
      hepC.push(p);
      const a = makeAtom('C', 0.68); a.position.copy(p); hepGrp.add(a);
      if (i > 0) hepGrp.add(makeBond(hepC[i - 1], p, 1, { radius: 0.05 }));
      const up = i % 2 === 0 ? -1 : 1;
      [new THREE.Vector3(0, 0.45 * up, 0.35), new THREE.Vector3(0, 0.45 * up, -0.35)].forEach((off) => {
        const hp = p.clone().add(off);
        const h = makeAtom('H', 0.58); h.position.copy(hp);
        hepGrp.add(h, makeBond(p, hp, 1, { radius: 0.035 }));
      });
    }
    vOk.modelRoot.add(hepGrp);

    // Kanan: Isooktana (2,2,4-trimetilpentana — 5 C rantai utama + 3 cabang metil)
    const isoGrp = new THREE.Group();
    isoGrp.position.set(1.95, 0.15, 0);
    const isoMain = [];
    for (let i = 0; i < 5; i++) {
      const p = new THREE.Vector3(-1.1 + i * 0.55, i % 2 === 0 ? -0.20 : 0.20, 0);
      isoMain.push(p);
      const a = makeAtom('C', 0.72); a.position.copy(p); isoGrp.add(a);
      if (i > 0) isoGrp.add(makeBond(isoMain[i - 1], p, 1, { radius: 0.055 }));
    }
    // 2 cabang metil pada C2 (idx 1) + 1 cabang metil pada C4 (idx 3)
    const branches = [
      [isoMain[1], new THREE.Vector3(isoMain[1].x, isoMain[1].y + 0.68, 0.36)],
      [isoMain[1], new THREE.Vector3(isoMain[1].x, isoMain[1].y + 0.68, -0.36)],
      [isoMain[3], new THREE.Vector3(isoMain[3].x, isoMain[3].y + 0.72, 0)]
    ];
    branches.forEach(([host, bp]) => {
      const c = makeAtom('C', 0.70); c.position.copy(bp);
      isoGrp.add(c, makeBond(host, bp, 1, { radius: 0.05 }));
      [new THREE.Vector3(-0.32, 0.32, 0.22), new THREE.Vector3(0.32, 0.32, -0.22)].forEach((off) => {
        const hp = bp.clone().add(off);
        const h = makeAtom('H', 0.56); h.position.copy(hp);
        isoGrp.add(h, makeBond(bp, hp, 1, { radius: 0.032 }));
      });
    });
    vOk.modelRoot.add(isoGrp);

    // Partikel gas buang (atas tengah)
    const exhaust = [];
    const exGeo = new THREE.SphereGeometry(0.085, 10, 8);
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.75 });
      const m = new THREE.Mesh(exGeo, mat);
      m.userData = { ph: i * 0.4, x0: ((i % 5) - 2) * 0.35 };
      vOk.modelRoot.add(m);
      exhaust.push(m);
    }

    let ron = 92;
    let modeBakar = 'sempurna';

    function updateOkUI() {
      document.getElementById('o-okron').textContent = 'RON ' + ron;
      document.getElementById('rok-komp').textContent = `${ron}% Isooktana · ${100 - ron}% n-Heptana`;
      document.getElementById('rok-ketuk').textContent =
        ron >= 95 ? 'Sangat Baik (Mesin Rasio Kompresi Tinggi)'
        : ron >= 91 ? 'Baik (Mesin Kompresi Menengah)'
        : 'Cukup (Khusus Kompresi Rendah)';

      if (modeBakar === 'sempurna') {
        document.getElementById('rok-eq').textContent = '2 C₈H₁₈ + 25 O₂ → 16 CO₂ + 18 H₂O + Energi';
        document.getElementById('rok-emisi').textContent = 'CO₂ + Uap H₂O (Nyala Biru Bersih)';
        document.getElementById('rok-dampak').textContent = 'Efek rumah kaca CO₂ (tanpa CO beracun)';
        exhaust.forEach((m, i) => m.material.color.setHex(i % 2 === 0 ? 0xe2e8f0 : 0x38bdf8));
      } else {
        document.getElementById('rok-eq').textContent = '2 C₈H₁₈ + 17 O₂ → 16 CO(g) + 18 H₂O (atau Jelaga C)';
        document.getElementById('rok-emisi').textContent = 'Gas Beracun CO + Jelaga Karbon (Asap Gelap)';
        document.getElementById('rok-dampak').textContent = 'CO mengikat hemoglobin & jelaga mengotori udara';
        exhaust.forEach((m, i) => m.material.color.setHex(i % 3 === 0 ? 0x1e293b : 0xf97316));
      }
    }

    document.getElementById('ok-ron').addEventListener('input', (e) => { ron = Number(e.target.value); updateOkUI(); });
    document.querySelectorAll('#ok-bakar button').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#ok-bakar button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        modeBakar = btn.dataset.bk;
        updateOkUI();
      });
    });

    updateOkUI();
    vOk.onFrame((t) => {
      hepGrp.rotation.y = Math.sin(t * 0.6) * 0.25;
      isoGrp.rotation.y = -Math.sin(t * 0.6) * 0.25;
      exhaust.forEach((m, i) => {
        const y = 0.9 + ((t * 0.8 + m.userData.ph) % 1.4);
        m.position.set(m.userData.x0 + Math.sin(t * 2 + i) * 0.14, y, Math.cos(t + i) * 0.14);
        m.material.opacity = Math.max(0.1, 1 - (y - 0.9) / 1.4);
      });
    });
    vOk.finalize();
  }
});
