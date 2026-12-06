/* =========================================================================
   LAB BIOLOGI 3D — MATERI GENETIK & SINTESIS PROTEIN (Kelas XII · Fase F)
   1. Kromosom Metafase (Giemsa G-Banding + Bump), Kinetokor & Oktamer Histon + DNA Nukleosom 3D
   2. DNA Double Helix (Cincin Aromatik Purin/Pirimidin Ekstrusi, Lekuk Mayor/Minor, Ikatan H) & RNA 3D
   3. Simulasi Garpu Replikasi Semikonservatif 3D (Helikase, SSB, Klip β Pol III, Okazaki & Ligase)
   4. Transkripsi (RNA Polimerase II) & Translasi (Ribosom 80S + tRNA Antikodon + Polipeptida) 3D
   ========================================================================= */
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  function makeExtrudedHexagon(rad = 0.095, depth = 0.032) {
    const sh = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
      if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
    }
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 1 });
    g.rotateX(Math.PI / 2);
    g.translate(0, depth * 0.5, 0);
    return g;
  }

  function makeExtrudedPurine(len = 0.25, depth = 0.032) {
    // Cincin bisiklik terpadu (heksagon + pentagon) khas Adenin & Guanin
    const sh = new THREE.Shape();
    const r = len * 0.28;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = -r * 0.65 + Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
    }
    sh.closePath();
    const g1 = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 1 });
    g1.rotateX(Math.PI / 2);

    const sh2 = new THREE.Shape();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const x = r * 0.85 + Math.cos(a) * (r * 0.78), y = Math.sin(a) * (r * 0.78);
      if (i === 0) sh2.moveTo(x, y); else sh2.lineTo(x, y);
    }
    sh2.closePath();
    const g2 = new THREE.ExtrudeGeometry(sh2, { depth, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 1 });
    g2.rotateX(Math.PI / 2);
    return [g1, g2];
  }

  function makePentoseGeo(rad = 0.068, depth = 0.032) {
    const sh = new THREE.Shape();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
      if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
    }
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 1 });
    g.rotateX(Math.PI / 2);
    return g;
  }

  /* =======================================================================
     1. KROMOSOM METAFASE & OKTAMER HISTON 3D (5 BAGIAN LEPAS-PASANG)
     ======================================================================= */
  const vKromo = createViewer({
    stage: 'stage-kromo',
    toolbar: 'tb-kromo',
    challenge: 'chal-kromo',
    partList: 'parts-kromo',
    inspector: 'insp-kromo',
    badge: '🧬 Bedah Kromosom & Nukleosom 3D · Serat Kromatin, G-Banding & Oktamer Histon',
    cam: { pos: [0.35, 0.45, 4.95], target: [0.25, 0, 0] }
  });

  function buildGiemsaTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 1024;
    const ctx = c.getContext('2d');
    const cb = document.createElement('canvas'); cb.width = 512; cb.height = 1024;
    const ctxB = cb.getContext('2d');
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(0, 0, 512, 1024);
    ctxB.fillStyle = '#808080'; ctxB.fillRect(0, 0, 512, 1024);

    const bands = [
      [60, 48, '#0f3f66'], [164, 70, '#e0f2fe'], [278, 56, '#1d4ed8'],
      [390, 44, '#0f172a'], [496, 72, '#7dd3fc'], [616, 62, '#1e3a8a'],
      [730, 54, '#bae6fd'], [840, 66, '#0c4a6e'], [940, 44, '#f59e0b']
    ];
    bands.forEach(([y, h, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, y, 512, h);
    });
    // Serabut superkoil kromatin halus di seluruh kromatid
    for (let y = 0; y < 1024; y += 10) {
      ctx.fillStyle = (y % 20 === 0) ? 'rgba(255,255,255,0.08)' : 'rgba(2,6,23,0.12)';
      ctx.fillRect(0, y, 512, 4);
      ctxB.fillStyle = (y % 20 === 0) ? '#c8c8c8' : '#3a3a3a';
      ctxB.fillRect(0, y, 512, 5);
    }
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    const bumpMap = new THREE.CanvasTexture(cb);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    return { map, bumpMap };
  }

  const giemsaTextures = buildGiemsaTex();
  const giemsaMat = new THREE.MeshPhysicalMaterial({
    map: giemsaTextures.map, bumpMap: giemsaTextures.bumpMap, bumpScale: 0.025,
    roughness: 0.42, metalness: 0.06, clearcoat: 0.25, clearcoatRoughness: 0.35
  });
  const teloMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15, emissive: 0xea580c, emissiveIntensity: 0.65, roughness: 0.25
  });
  const centMat = makeOrganicMaterial('antibody', { color: 0x06b6d4 });
  const kinetMat = makeOrganicMaterial('artery', { color: 0xf43f5e });

  const chromatidGrp = new THREE.Group();
  const teloGrp = new THREE.Group();
  const centGrp = new THREE.Group();
  chromatidGrp.position.x = -0.85;
  teloGrp.position.x = -0.85;
  centGrp.position.x = -0.85;

  function rebuildChromosomeMorph(type) {
    [chromatidGrp, teloGrp, centGrp].forEach((g) => {
      while (g.children.length) g.remove(g.children[0]);
    });
    const presets = {
      metasentrik:    { cy: 0.0,  pLen: 1.05, qLen: 1.05, ratio: '50% : 50% (Simetris)', form: 'Huruf V', pVis: true },
      submetasentrik: { cy: 0.42, pLen: 0.68, qLen: 1.40, ratio: '33% : 67% (p < q)', form: 'Huruf L / J', pVis: true },
      akrosentrik:    { cy: 0.78, pLen: 0.34, qLen: 1.72, ratio: '16% : 84% (p sangat pendek)', form: 'Huruf J miring', pVis: true },
      telosentrik:    { cy: 1.02, pLen: 0.06, qLen: 1.98, ratio: '0% : 100% (1 lengan q)', form: 'Huruf I (batang)', pVis: false }
    };
    const cfg = presets[type] || presets.metasentrik;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rk-arm', cfg.ratio);
    set('rk-desc', cfg.form);

    [-1, 1].forEach((side) => {
      const xCent = side * 0.20;
      const xTip = side * 0.42;
      const qPts = [];
      for (let i = 0; i <= 36; i++) {
        const u = i / 36;
        const y = cfg.cy - u * cfg.qLen;
        const x = xCent + (xTip - xCent) * Math.pow(u, 0.85) + Math.cos(u * 20) * 0.032;
        const z = Math.sin(u * 20) * 0.032;
        qPts.push([x, y, z]);
      }
      chromatidGrp.add(new THREE.Mesh(makeTube(qPts, 0.20, 40, 14), giemsaMat));
      const tipB = new THREE.Mesh(new THREE.SphereGeometry(0.205, 16, 12), teloMat);
      tipB.position.set(xTip, cfg.cy - cfg.qLen, 0);
      teloGrp.add(tipB);

      if (cfg.pVis) {
        const pPts = [];
        for (let i = 0; i <= 26; i++) {
          const u = i / 26;
          const y = cfg.cy + u * cfg.pLen;
          const x = xCent + (xTip - xCent) * Math.pow(u, 0.85) + Math.cos(u * 16) * 0.030;
          const z = Math.sin(u * 16) * 0.030;
          pPts.push([x, y, z]);
        }
        chromatidGrp.add(new THREE.Mesh(makeTube(pPts, 0.195, 32, 14), giemsaMat));
        const tipT = new THREE.Mesh(new THREE.SphereGeometry(0.198, 16, 12), teloMat);
        tipT.position.set(xTip, cfg.cy + cfg.pLen, 0);
        teloGrp.add(tipT);
      } else {
        const tipT = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), teloMat);
        tipT.position.set(xCent, cfg.cy + 0.06, 0);
        teloGrp.add(tipT);
      }

      // Pelat kinetokor bilaminar + soket mikrotubulus
      const kPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.055, 16), kinetMat);
      kPlate.rotation.z = Math.PI / 2;
      kPlate.position.set(xCent + side * 0.14, cfg.cy, 0);
      const kRim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 16), makeOrganicMaterial('pollen'));
      kRim.rotation.y = Math.PI / 2;
      kRim.position.set(xCent + side * 0.17, cfg.cy, 0);
      centGrp.add(kPlate, kRim);
    });

    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.44, 16), centMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.y = cfg.cy;
    centGrp.add(bridge);
  }
  rebuildChromosomeMorph('metasentrik');

  // 4. Pembesaran Nukleosom (2 Oktamer Histon 8 Subunit + H1 Linker + Cincin Callout)
  const histonGrp = new THREE.Group();
  const subCols = [0x22c55e, 0x16a34a, 0x3b82f6, 0x2563eb, 0xf97316, 0xea580c, 0xa855f7, 0x7e22ce];
  const dnaWrapGrp = new THREE.Group();
  const dnaStrandMat = makeOrganicMaterial('artery', { color: 0xf43f5e });
  const dnaStrand2Mat = makeOrganicMaterial('nerve', { color: 0xfbbf24 });

  [[0.95, 0.46, 0], [1.45, -0.46, 0.12]].forEach(([hx, hy, hz]) => {
    const oct = new THREE.Group();
    for (let s = 0; s < 8; s++) {
      const a = (s / 4) * Math.PI * 2 + (s >= 4 ? Math.PI * 0.25 : 0);
      const layerY = s < 4 ? 0.11 : -0.11;
      const sub = new THREE.Mesh(makeOrganicBlob(0.14, 0.12, 0.14, 12, s + 1), makeOrganicMaterial('golgi', { color: subCols[s] }));
      sub.position.set(Math.cos(a) * 0.13, layerY, Math.sin(a) * 0.13);
      oct.add(sub);
    }
    const h1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 6, 10), makeOrganicMaterial('ribosome', { color: 0x14b8a6 }));
    h1.position.set(-0.24, 0, 0.16);
    oct.add(h1);
    oct.position.set(hx, hy, hz);
    histonGrp.add(oct);

    [-1, 1].forEach((strand, si) => {
      const wrapPts = [];
      for (let i = 0; i <= 38; i++) {
        const u = i / 38;
        const a = u * Math.PI * 3.3 + si * Math.PI;
        const r = 0.295;
        const y = hy + (u - 0.5) * 0.34;
        wrapPts.push([hx + Math.cos(a) * r, y, hz + Math.sin(a) * r]);
      }
      dnaWrapGrp.add(new THREE.Mesh(makeTube(wrapPts, 0.024, 44, 8), si ? dnaStrandMat : dnaStrand2Mat));
    });
  });
  dnaWrapGrp.add(new THREE.Mesh(makeTube([[-0.35, -0.25, 0], [0.45, 0.45, 0.1], [0.68, 0.38, 0.18]], 0.022, 18, 8), dnaStrandMat));
  dnaWrapGrp.add(new THREE.Mesh(makeTube([[0.95, 0.28, 0.26], [1.20, -0.05, 0.24], [1.45, -0.28, 0.26]], 0.022, 18, 8), dnaStrand2Mat));

  vKromo.registerPart({
    id: 'kromatid', mesh: chromatidGrp, nameId: 'Kromatid Saudara (G-Banding)', nameLatin: 'Chromatida sororia',
    layer: 'Lengan p (Pendek) & q (Panjang)', color: '#38bdf8', explodeVec: [-0.6, 0, 0], detachVec: [-1.8, 0.4, 0.3], pinAnchor: [-1.25, 0.55, 0.2],
    structure: 'Dua salinan identik serabut kromatin 300–700 nm dengan pola pita Giemsa gelap–terang (eukromatin vs heterokromatin).',
    func: 'Menampung ribuan lokus gen identik yang siap dipisahkan ke sel anakan saat anafase.',
    clinical: 'Analisis G-banding mendeteksi kelainan kromosom seperti Trisomi 21 (Sindrom Down).'
  });
  vKromo.registerPart({
    id: 'sentromer', mesh: centGrp, nameId: 'Sentromer & Kinetokor', nameLatin: 'Centromerus',
    layer: 'Konstriksi Primer', color: '#06b6d4', explodeVec: [0, 0, 0.5], detachVec: [-0.9, 1.35, 0.4], pinAnchor: [-0.85, 0.0, 0.28],
    structure: 'Daerah menyempit tempat bertautnya kedua kromatid serta pelat kinetokor bilaminar merah.',
    func: 'Titik perlekatan benang spindel mikrotubulus guna menarik kromatid ke kutub pembelahan.',
    clinical: '-'
  });
  vKromo.registerPart({
    id: 'telomer', mesh: teloGrp, nameId: 'Telomer Pelindung Ujung', nameLatin: 'Telomerus (TTAGGG)',
    layer: 'Ujung Terminal Kromatid', color: '#facc15', explodeVec: [-0.3, -0.5, 0.3], detachVec: [-1.7, -1.25, 0.4], pinAnchor: [-1.28, -1.05, 0.22],
    structure: 'Rangkaian sekuens berulang non-penyandi (TTAGGG) yang menyegel keempat ujung kromosom.',
    func: 'Mencegah ujung kromosom terurai atau menempel dengan kromosom lain selama replikasi.',
    clinical: 'Pemendekan telomer berkaitan langsung dengan penuaan seluler (senesens).'
  });
  vKromo.registerPart({
    id: 'histon', mesh: histonGrp, nameId: 'Oktamer Protein Histon (8 Subunit)', nameLatin: 'Histonum (H2A·H2B·H3·H4)',
    layer: 'Inti Nukleosom + Histon H1', color: '#22c55e', explodeVec: [0.6, 0.2, 0], detachVec: [1.65, 0.7, 0.3], pinAnchor: [0.95, 0.52, 0.32],
    structure: 'Delapan subunit protein basa kaya lisin & arginin bermuatan positif yang membentuk gelendong oktamer plus penjepit H1.',
    func: 'Memadatkan untai DNA sepanjang ~2 meter per sel agar muat di dalam nukleus berukuran mikro.',
    clinical: 'Asetilasi ekor histon melonggarkan kromatin agar gen aktif ditranskripsi.'
  });
  vKromo.registerPart({
    id: 'dna-lilitan', mesh: dnaWrapGrp, nameId: 'Untai DNA Nukleosom & Linker', nameLatin: 'DNA superhelicalis',
    layer: '146 bp per Oktamer', color: '#f43f5e', explodeVec: [0.7, -0.3, 0.3], detachVec: [1.75, -0.8, 0.4], pinAnchor: [1.45, -0.52, 0.32],
    structure: 'Heliks DNA bermuatan negatif yang melilit 1,65 putaran mengelilingi setiap oktamer histon.',
    func: 'Menyimpan informasi genetik tersembunyi (heterokromatin) atau terbuka (eukromatin) sesuai kepadatan lilitan.',
    clinical: '-'
  });
  vKromo.finalize();

  const krSel = document.getElementById('kr-type');
  if (krSel) krSel.addEventListener('change', () => rebuildChromosomeMorph(krSel.value));

  /* =======================================================================
     2. DNA DOUBLE HELIX & RNA 3D (CINCIN AROMATIK EKSTRUSI + IKATAN H)
     ======================================================================= */
  const vDna = createViewer({
    stage: 'stage-dna',
    toolbar: 'tb-dna',
    challenge: 'chal-dna',
    partList: 'parts-dna',
    inspector: 'insp-dna',
    badge: '🧬 Heliks Ganda B-DNA 3D · Cincin Aromatik Purin/Pirimidin, Lekuk Mayor/Minor & H-Bond',
    cam: { pos: [0.25, 0.35, 4.75], target: [0, 0, 0] }
  });

  const backGrp = new THREE.Group();
  const purGrp = new THREE.Group();
  const pyrGrp = new THREE.Group();
  const hbGrp = new THREE.Group();
  const rnaOhGrp = new THREE.Group();

  const phosMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.25 });
  const sugMat = makeOrganicMaterial('pollen', { color: 0xfde047 });
  const strandMat1 = makeOrganicMaterial('capsid', { color: 0x0ea5e9 });
  const strandMat2 = makeOrganicMaterial('mitochondria', { color: 0xf97316 });
  const adeMat = makeOrganicMaterial('chloroplast', { color: 0x22c55e });
  const guaMat = makeOrganicMaterial('antibody', { color: 0x38bdf8 });
  const thyMat = makeOrganicMaterial('pollen', { color: 0xfacc15 });
  const cytMat = makeOrganicMaterial('artery', { color: 0xf43f5e });
  const uraMat = makeOrganicMaterial('peptidoglycan', { color: 0xa855f7 });
  const hbMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x94a3b8, emissiveIntensity: 0.45 });

  const pentGeo = makePentoseGeo(0.068, 0.032);
  const pyrGeo = makeExtrudedHexagon(0.095, 0.030);
  const [purG1, purG2] = makeExtrudedPurine(0.28, 0.030);

  let naMode = 'dna';
  const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const SEQS = {
    atrich:   'AATTATAGCGATTA',
    balanced: 'ATGCTAGCATCGAT',
    gcrich:   'GCGGCGTACGCGCG'
  };
  let curSeqKey = 'atrich';

  function buildNucleicAcid(mode, seqKey) {
    [backGrp, purGrp, pyrGrp, hbGrp, rnaOhGrp].forEach((g) => {
      while (g.children.length) g.remove(g.children[0]);
    });
    const seq = SEQS[seqKey] || SEQS.atrich;
    const n = seq.length;
    const isRNA = mode === 'rna';

    let cA = 0, cT = 0, cG = 0, cC = 0;
    for (const b of seq) {
      if (b === 'A') cA++; else if (b === 'T') cT++; else if (b === 'G') cG++; else if (b === 'C') cC++;
    }
    const atPct = Math.round(((cA + cT) / n) * 50);
    const gcPct = 50 - atPct;
    const compStr = seq.split('').map(b => isRNA ? ({ A: 'U', T: 'A', G: 'C', C: 'G' }[b]) : COMP[b]).join('');
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rd-at', isRNA ? 'RNA untai tunggal (U menggantikan T)' : `${atPct}% + ${atPct}%`);
    set('rd-gc', isRNA ? `G + C ≈ ${gcPct * 2}%` : `${gcPct}% + ${gcPct}%`);
    set('rd-comp', isRNA ? `5'-${compStr}-3' (Transkrip RNA)` : `3'-${compStr}-5'`);

    const pts1 = [], pts2 = [];
    const offsetAngle = 2.44;
    const rad = 0.72;
    for (let i = 0; i < n; i++) {
      const y = -1.62 + (i / (n - 1)) * 3.24;
      const a1 = i * 0.56;
      const a2 = a1 + offsetAngle;
      const p1 = new THREE.Vector3(Math.cos(a1) * rad, y, Math.sin(a1) * rad);
      const p2 = new THREE.Vector3(Math.cos(a2) * rad, y, Math.sin(a2) * rad);
      pts1.push([p1.x, p1.y, p1.z]);
      pts2.push([p2.x, p2.y, p2.z]);

      const ph1 = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), phosMat);
      ph1.position.copy(p1);
      const sg1 = new THREE.Mesh(pentGeo, sugMat);
      sg1.position.copy(p1).multiplyScalar(0.86); sg1.position.y = y - 0.03; sg1.rotation.y = a1;
      backGrp.add(ph1, sg1);

      if (isRNA) {
        const oh = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), uraMat);
        oh.position.copy(p1).multiplyScalar(1.12); oh.position.y = y - 0.04;
        rnaOhGrp.add(oh);
      } else {
        const ph2 = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), phosMat);
        ph2.position.copy(p2);
        const sg2 = new THREE.Mesh(pentGeo, sugMat);
        sg2.position.copy(p2).multiplyScalar(0.86); sg2.position.y = y + 0.03; sg2.rotation.y = a2;
        backGrp.add(ph2, sg2);
      }

      const baseL = seq[i];
      const baseR = COMP[baseL];
      const vec = new THREE.Vector3().subVectors(p2, p1);
      const span = vec.length();
      const dir = vec.clone().normalize();

      const makeBaseMesh = (code, isLeft, singleMode) => {
        const isPur = code === 'A' || code === 'G';
        const m = code === 'A' ? adeMat : (code === 'G' ? guaMat : (code === 'C' ? cytMat : (code === 'T' && isRNA ? uraMat : thyMat)));
        const holder = new THREE.Group();
        if (isPur) {
          const m1 = new THREE.Mesh(purG1, m);
          const m2 = new THREE.Mesh(purG2, m);
          holder.add(m1, m2);
          holder.rotation.y = Math.PI / 2;
        } else {
          holder.add(new THREE.Mesh(pyrGeo, m));
        }
        const wrapper = new THREE.Group();
        wrapper.add(holder);
        const mid = singleMode
          ? p1.clone().addScaledVector(p1.clone().setY(0).normalize(), -0.25)
          : (isLeft ? p1.clone().addScaledVector(dir, span * 0.25) : p2.clone().addScaledVector(dir, -span * 0.25));
        wrapper.position.copy(mid);
        if (singleMode) wrapper.lookAt(0, y, 0);
        else wrapper.lookAt(isLeft ? p2 : p1);
        if (isPur) purGrp.add(wrapper); else pyrGrp.add(wrapper);
      };

      if (isRNA) {
        makeBaseMesh(baseL, true, true);
      } else {
        makeBaseMesh(baseL, true, false);
        makeBaseMesh(baseR, false, false);
        const nBond = (baseL === 'G' || baseL === 'C') ? 3 : 2;
        const bondPos = p1.clone().addScaledVector(dir, (baseL === 'A' || baseL === 'G') ? span * 0.56 : span * 0.44);
        for (let b = 0; b < nBond; b++) {
          const dash = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.14, 6), hbMat);
          const lateral = new THREE.Vector3(0, 1, 0).multiplyScalar((b - (nBond - 1) * 0.5) * 0.038);
          dash.position.copy(bondPos).add(lateral);
          dash.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
          hbGrp.add(dash);
        }
      }
    }

    backGrp.add(new THREE.Mesh(makeTube(pts1, 0.044, 64, 10), strandMat1));
    if (!isRNA) backGrp.add(new THREE.Mesh(makeTube(pts2, 0.044, 64, 10), strandMat2));
  }
  buildNucleicAcid('dna', 'atrich');

  vDna.registerPart({
    id: 'backbone', mesh: backGrp, nameId: 'Pita Gula–Fosfat Antiparalel (5\'↔3\')', nameLatin: 'Sceletus phosphato-pentosus',
    layer: 'Tulang Punggung Heliks Ganda', color: '#0ea5e9', explodeVec: [-0.6, 0, 0], detachVec: [-1.8, 0.4, 0.2], pinAnchor: [-0.72, 1.05, 0.15],
    structure: 'Ikatan fosfodiester berselang-seling antara gugus fosfat PO₄³⁻ (oranye) dan cincin pentosa 5C (kuning).',
    func: 'Melindungi rangkaian basa nitrogen di bagian dalam serta menjaga arah polaritas antiparalel 5\'→3\' dan 3\'→5\'.',
    clinical: '-'
  });
  vDna.registerPart({
    id: 'purin', mesh: purGrp, nameId: 'Basa Purin (Adenin & Guanin)', nameLatin: 'Purina (2 Cincin)',
    layer: 'A (Hijau) · G (Biru Muda)', color: '#22c55e', explodeVec: [0.5, 0.2, 0.3], detachVec: [1.6, 0.7, 0.3], pinAnchor: [0.42, 0.35, 0.45],
    structure: 'Basa nitrogen bercincin ganda aromatik (heksagon + pentagon) yang selalu berpasangan dengan pirimidin bercincin tunggal.',
    func: 'Menjaga diameter heliks ganda DNA tetap konstan (~2 nm) di sepanjang molekul.',
    clinical: '-'
  });
  vDna.registerPart({
    id: 'pirimidin', mesh: pyrGrp, nameId: 'Basa Pirimidin (Timin/Urasil & Sitosin)', nameLatin: 'Pyrimidina (1 Cincin)',
    layer: 'T (Kuning) · C (Merah) · U (Ungu)', color: '#f43f5e', explodeVec: [-0.5, -0.2, 0.3], detachVec: [-1.7, -0.7, 0.3], pinAnchor: [-0.42, -0.35, 0.45],
    structure: 'Basa nitrogen bercincin tunggal heksagon: Timin (T) khusus DNA, Urasil (U) khusus RNA, dan Sitosin (C).',
    func: 'Menyusun kode genetik triplet bersama purin sesuai aturan Chargaff.',
    clinical: '-'
  });
  vDna.registerPart({
    id: 'ikatan-h', mesh: hbGrp, nameId: 'Ikatan Hidrogen (A=T 2 ikatan, G≡C 3 ikatan)', nameLatin: 'Vinculum hydrogenii',
    layer: 'Penghubung Tengah Antarpasangan Basa', color: '#e2e8f0', explodeVec: [0, 0, 0.75], detachVec: [1.65, -0.8, 0.4], pinAnchor: [0.15, -0.95, 0.45],
    structure: 'Tautan non-kovalen lemah (2 garis pada A=T dan 3 garis pada G≡C) di pusat sumbu heliks.',
    func: 'Cukup kuat menstabilkan DNA namun mudah diputus oleh helikase saat replikasi atau transkripsi.',
    clinical: 'Daerah kaya G≡C membutuhkan suhu denaturasi (Tm) lebih tinggi pada PCR.'
  });
  vDna.registerPart({
    id: 'gugus-oh', mesh: rnaOhGrp, nameId: 'Gugus Hidroksil 2\'-OH Ribosa (Khusus RNA)', nameLatin: 'Ribosum 2\'-OH',
    layer: 'Pembeda Kimia RNA vs DNA', color: '#a855f7', explodeVec: [0.7, 0, 0.4], detachVec: [1.5, 1.2, 0.4], pinAnchor: [0.78, 0.95, 0.25],
    structure: 'Gugus reaktif -OH pada atom karbon C2\' gula ribosa RNA (absen pada deoksiribosa DNA).',
    func: 'Membuat RNA fleksibel membentuk struktur lipatan untuk mRNA, tRNA, dan rRNA, namun lebih cepat terurai setelah dipakai.',
    clinical: '-'
  });
  vDna.finalize();

  document.querySelectorAll('[data-na]').forEach((b) => {
    b.addEventListener('click', () => {
      naMode = b.getAttribute('data-na');
      document.querySelectorAll('[data-na]').forEach((x) => x.classList.toggle('primary', x === b));
      buildNucleicAcid(naMode, curSeqKey);
    });
  });
  const dnaSeqSel = document.getElementById('dna-seq');
  if (dnaSeqSel) dnaSeqSel.addEventListener('change', () => { curSeqKey = dnaSeqSel.value; buildNucleicAcid(naMode, curSeqKey); });
  vDna.onFrame((t) => { vDna.modelRoot.rotation.y = Math.sin(t * 0.35) * 0.32; });

  /* =======================================================================
     3. SIMULASI GARPU REPLIKASI DNA 3D (HELIKASE, SSB, KLIP β POL III, OKAZAKI, LIGASE)
     ======================================================================= */
  const vRep = createViewer({
    stage: 'stage-replikasi',
    dissectable: false,
    badge: '⚙️ Garpu Replikasi Semikonservatif 3D · Helikase, SSB, Klip β Pol III & Ligase',
    cam: { pos: [0.15, 0.85, 4.95], target: [0, 0, 0] }
  });

  const par1Pts = [], par2Pts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24, x = -2.2 + u * 1.85;
    const a = u * Math.PI * 3.5;
    par1Pts.push([x, Math.cos(a) * 0.32, Math.sin(a) * 0.32]);
    par2Pts.push([x, Math.cos(a + 2.5) * 0.32, Math.sin(a + 2.5) * 0.32]);
  }
  vRep.modelRoot.add(
    new THREE.Mesh(makeTube(par1Pts, 0.042, 36, 8), strandMat1),
    new THREE.Mesh(makeTube(par2Pts, 0.042, 36, 8), strandMat2)
  );
  for (let i = 1; i < 12; i++) {
    const u = i / 12, x = -2.2 + u * 1.85, a = u * Math.PI * 3.5;
    const r1 = new THREE.Vector3(x, Math.cos(a) * 0.3, Math.sin(a) * 0.3);
    const r2 = new THREE.Vector3(x, Math.cos(a + 2.5) * 0.3, Math.sin(a + 2.5) * 0.3);
    vRep.modelRoot.add(new THREE.Mesh(makeTube([[r1.x, r1.y, r1.z], [r2.x, r2.y, r2.z]], 0.018, 4, 6), adeMat));
  }

  const topTempPts = [[-0.35, 0.16, 0], [0.35, 0.65, 0.08], [1.25, 0.82, 0.04], [2.15, 0.88, 0]];
  const botTempPts = [[-0.35, -0.16, 0], [0.35, -0.65, -0.08], [1.25, -0.82, -0.04], [2.15, -0.88, 0]];
  const topCurve = new THREE.CatmullRomCurve3(topTempPts.map(p => new THREE.Vector3(...p)));
  const botCurve = new THREE.CatmullRomCurve3(botTempPts.map(p => new THREE.Vector3(...p)));
  vRep.modelRoot.add(
    new THREE.Mesh(makeTube(topTempPts, 0.042, 32, 8), strandMat1),
    new THREE.Mesh(makeTube(botTempPts, 0.042, 32, 8), strandMat2)
  );

  // Gigi basa N terbuka sepanjang kedua cetakan garpu & protein penstabil SSB
  const dntpCols = [0x22c55e, 0x38bdf8, 0xfacc15, 0xf43f5e];
  const ssbMat = makeOrganicMaterial('pollen', { color: 0xfde047 });
  for (let b = 1; b <= 10; b++) {
    const u = b / 11;
    const ptT = topCurve.getPointAt(u);
    const ptB = botCurve.getPointAt(u);
    const bMat = new THREE.MeshStandardMaterial({ color: dntpCols[b % 4], roughness: 0.35 });
    const toothT = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.036), bMat);
    toothT.position.set(ptT.x, ptT.y - 0.07, ptT.z);
    const toothB = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.036), bMat);
    toothB.position.set(ptB.x, ptB.y + 0.07, ptB.z);
    vRep.modelRoot.add(toothT, toothB);
    if (b <= 3) {
      const ssb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), ssbMat);
      ssb.position.set(ptB.x, ptB.y - 0.09, ptB.z);
      vRep.modelRoot.add(ssb);
    }
  }

  const topoRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 12, 24), makeOrganicMaterial('peptidoglycan', { color: 0xa855f7 }));
  topoRing.rotation.y = Math.PI / 2; topoRing.position.set(-0.72, 0, 0);

  const helicaseGrp = new THREE.Group();
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2;
    const sub = new THREE.Mesh(makeOrganicBlob(0.14, 0.13, 0.18, 12, s + 1), makeOrganicMaterial('vacuole', { color: 0x06b6d4 }));
    sub.position.set(0, Math.cos(a) * 0.24, Math.sin(a) * 0.24);
    helicaseGrp.add(sub);
  }
  helicaseGrp.position.set(-0.22, 0, 0);

  const leadNewMesh = new THREE.Mesh(makeTube([[2.15, 0.72, 0.08], [1.25, 0.66, 0.12], [0.22, 0.46, 0.12]], 0.038, 28, 8), makeOrganicMaterial('chloroplast', { color: 0x22c55e }));
  const polTop = new THREE.Group();
  const polTopCore = new THREE.Mesh(makeOrganicBlob(0.24, 0.18, 0.20, 16, 2), makeOrganicMaterial('golgi', { color: 0x10b981 }));
  const betaClampT = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 18), makeOrganicMaterial('antibody', { color: 0x38bdf8 }));
  betaClampT.rotation.y = Math.PI / 2; betaClampT.position.x = 0.22;
  polTop.add(polTopCore, betaClampT);
  polTop.position.set(0.25, 0.52, 0.10);

  const okazakiGrp = new THREE.Group();
  [[0.15, -0.45, 0.65, -0.62], [0.78, -0.64, 1.32, -0.71], [1.45, -0.71, 2.12, -0.72]].forEach(([x0, y0, x1, y1], idx) => {
    okazakiGrp.add(new THREE.Mesh(makeTube([[x0, y0, 0.1], [x0 + 0.12, y0 - 0.03, 0.1]], 0.044, 6, 8), teloMat));
    okazakiGrp.add(new THREE.Mesh(makeTube([[x0 + 0.12, y0 - 0.03, 0.1], [x1, y1, 0.08]], 0.038, 12, 8), makeOrganicMaterial('chloroplast', { color: 0x4ade80 })));
    if (idx > 0) {
      const nBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6), adeMat);
      nBadge.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5 - 0.08, 0.04);
      okazakiGrp.add(nBadge);
    }
  });
  const polBot = new THREE.Mesh(makeOrganicBlob(0.22, 0.17, 0.19, 14, 5), makeOrganicMaterial('golgi', { color: 0x10b981 }));
  polBot.position.set(0.55, -0.58, 0.10);
  const ligaseMesh = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.055, 10, 20), makeOrganicMaterial('artery', { color: 0xf97316 }));
  ligaseMesh.position.set(1.38, -0.72, 0.08);
  okazakiGrp.add(polBot, ligaseMesh);

  const dntpBalls = [];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: dntpCols[i % 4], emissive: dntpCols[i % 4], emissiveIntensity: 0.45 }));
    vRep.modelRoot.add(b);
    dntpBalls.push({ mesh: b, ph: i / 6, top: i % 2 === 0 });
  }
  vRep.modelRoot.add(topoRing, helicaseGrp, leadNewMesh, polTop, okazakiGrp);

  let repPlay = true, repSpd = 1.0, enzFocus = 'all';
  function updateRepUI() {
    const info = {
      all:        ['Seluruh Kompleks Replisom Aktif', 'Helikase membelah garpu ke kiri; SSB menjaga untai terbuka; Leading & Okazaki'],
      helikase:   ['Helikase Heksamer, SSB & Topoisomerase', 'Memutus ikatan hidrogen & meredakan tegangan pilinan DNA induk di depan garpu'],
      polimerase: ['DNA Polimerase III & Klip β (Untai Leading)', 'Menambahkan dNTP baru secara kontinu arah 5\' → 3\' mengikuti bukaan garpu'],
      okazaki:    ['Fragmen Okazaki, Primase & DNA Ligase', 'Primase menempelkan primer RNA (kuning); Ligase menyegel celah antarfragmen']
    }[enzFocus];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rr-enz', info[0]); set('rr-arah', info[1]);
    helicaseGrp.scale.setScalar(enzFocus === 'helikase' ? 1.24 : 1.0);
    polTop.scale.setScalar(enzFocus === 'polimerase' ? 1.28 : 1.0);
    okazakiGrp.scale.setScalar(enzFocus === 'okazaki' ? 1.12 : 1.0);
  }
  updateRepUI();

  const btnRepPlay = document.getElementById('rep-play'), slRepSpd = document.getElementById('rep-spd');
  if (btnRepPlay) btnRepPlay.addEventListener('click', () => { repPlay = !repPlay; btnRepPlay.textContent = repPlay ? '⏸ Jeda Animasi' : '▶ Putar Animasi'; });
  if (slRepSpd) slRepSpd.addEventListener('input', () => { repSpd = Number(slRepSpd.value); if (document.getElementById('o-repspd')) document.getElementById('o-repspd').textContent = repSpd.toFixed(1).replace('.', ',') + '×'; });
  document.querySelectorAll('[data-enz]').forEach((b) => {
    b.addEventListener('click', () => {
      enzFocus = b.getAttribute('data-enz');
      document.querySelectorAll('[data-enz]').forEach((x) => x.classList.toggle('primary', x === b));
      updateRepUI();
    });
  });

  vRep.onFrame((t) => {
    if (!repPlay) return;
    const s = t * repSpd;
    helicaseGrp.rotation.x = s * 1.8;
    topoRing.rotation.x = -s * 0.9;
    polTop.position.x = 0.25 + Math.sin(s * 2.2) * 0.14;
    polBot.position.x = 0.55 + Math.cos(s * 2.2) * 0.14;
    dntpBalls.forEach((d) => {
      const p = (s * 0.42 + d.ph) % 1;
      d.mesh.position.set(1.6 - p * 1.35, (d.top ? 0.18 : -0.18) + (d.top ? 0.32 : -0.35) * p, 0.55 - p * 0.45);
    });
  });

  /* =======================================================================
     4. TRANSKRIPSI & TRANSLASI 3D (RNA POL II & RIBOSOM 80S + tRNA ANTIKODON)
     ======================================================================= */
  const vSyn = createViewer({
    stage: 'stage-sintesis',
    dissectable: false,
    badge: '🏭 Sintesis Protein 3D · RNA Polimerase II & Ribosom 80S + tRNA Antikodon',
    cam: { pos: [0.20, 0.80, 5.45], target: [-0.08, 0.10, 0] }
  });

  const transGrp = new THREE.Group();
  const translGrp = new THREE.Group();
  translGrp.visible = false;
  vSyn.modelRoot.add(transGrp, translGrp);

  const rnaPolMat = new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.25, transparent: true, opacity: 0.48, depthWrite: false });
  const rnaPolBody = new THREE.Mesh(makeOrganicBlob(0.88, 0.68, 0.64, 22, 4), rnaPolMat);
  const bubbleT = new THREE.Mesh(makeTube([[-2.1, 0.14, 0], [-0.8, 0.18, 0], [0, 0.42, 0.15], [0.85, 0.18, 0], [2.1, 0.14, 0]], 0.036, 36, 8), strandMat1);
  const bubbleB = new THREE.Mesh(makeTube([[-2.1, -0.14, 0], [-0.8, -0.18, 0], [0, -0.42, -0.15], [0.85, -0.18, 0], [2.1, -0.14, 0]], 0.036, 36, 8), strandMat2);
  // Gigi basa terbuka di dalam gelembung transkripsi
  for (let i = -3; i <= 3; i++) {
    const tx = i * 0.20;
    const m = new THREE.MeshStandardMaterial({ color: dntpCols[Math.abs(i) % 4] });
    const tTop = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.10, 0.035), m);
    tTop.position.set(tx, 0.30, 0.06);
    const tBot = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.10, 0.035), m);
    tBot.position.set(tx, -0.30, -0.06);
    transGrp.add(tTop, tBot);
  }
  const mrnaPts = [[0.15, 0.0, 0.12], [-0.25, -0.58, 0.35], [-0.95, -0.82, 0.45], [-1.75, -0.95, 0.25]];
  const mrnaCurve = new THREE.CatmullRomCurve3(mrnaPts.map(p => new THREE.Vector3(...p)));
  const mrnaTail = new THREE.Mesh(new THREE.TubeGeometry(mrnaCurve, 32, 0.042, 8, false), makeOrganicMaterial('artery', { color: 0xf43f5e }));
  const mrnaBeads = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const pt = mrnaCurve.getPointAt(0.18 + (i / 7) * 0.78);
    const bd = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.045), new THREE.MeshStandardMaterial({ color: dntpCols[i % 4] }));
    bd.position.set(pt.x, pt.y + 0.075, pt.z);
    mrnaBeads.add(bd);
  }
  transGrp.add(rnaPolBody, bubbleT, bubbleB, mrnaTail, mrnaBeads);

  const ribo60 = new THREE.Mesh(makeOrganicBlob(1.18, 0.78, 0.85, 22, 2), makeOrganicMaterial('ribosome', { color: 0x0d9488, transparent: true, opacity: 0.76 }));
  ribo60.position.set(0, 0.38, -0.08);
  const ribo40 = new THREE.Mesh(makeOrganicBlob(1.08, 0.42, 0.80, 20, 6), makeOrganicMaterial('capsid', { color: 0x38bdf8, transparent: true, opacity: 0.82 }));
  ribo40.position.set(0, -0.35, -0.06);
  const mrnaTrack = new THREE.Mesh(makeTube([[-2.3, -0.12, 0.38], [0, -0.10, 0.42], [2.3, -0.12, 0.38]], 0.044, 24, 8), makeOrganicMaterial('artery', { color: 0xf43f5e }));
  // Penanda triplet kodon di sepanjang pita mRNA
  for (let k = -6; k <= 6; k++) {
    const tooth = new THREE.Mesh(
      new THREE.BoxGeometry(0.038, 0.09, 0.038),
      new THREE.MeshStandardMaterial({ color: dntpCols[(k + 12) % 4] })
    );
    tooth.position.set(k * 0.30, -0.04, 0.40);
    translGrp.add(tooth);
  }
  translGrp.add(ribo60, ribo40, mrnaTrack);

  function makeTRNA(x, col, aaCol) {
    const g = new THREE.Group();
    const lPts = [[0, -0.12, 0.28], [0, 0.38, 0.18], [0.22, 0.54, 0.08]];
    g.add(new THREE.Mesh(makeTube(lPts, 0.048, 16, 8), makeOrganicMaterial('pollen', { color: col })));
    // 3 gigi antikodon bawah menyambung ke triplet mRNA
    [-0.06, 0, 0.06].forEach((dx, ti) => {
      const ant = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.075, 0.032), new THREE.MeshStandardMaterial({ color: dntpCols[ti] }));
      ant.position.set(dx, -0.17, 0.28);
      g.add(ant);
    });
    const aa = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), makeOrganicMaterial('sclera', { color: aaCol }));
    aa.position.set(0.24, 0.56, 0.06);
    g.add(aa);
    g.position.set(x, 0.02, 0.14);
    return g;
  }
  const trnaP = makeTRNA(-0.26, 0xfacc15, 0x22c55e);
  const trnaA = makeTRNA(0.32, 0x38bdf8, 0xf97316);
  const polyGrp = new THREE.Group();
  const polyPts = [];
  [0x22c55e, 0xf97316, 0xa855f7, 0xfacc15, 0xf43f5e].forEach((c, i) => {
    const pos = [-0.22 - i * 0.22, 0.72 + Math.sin(i * 0.5) * 0.22 + i * 0.08, 0.08 + Math.sin(i) * 0.10];
    polyPts.push(pos);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), makeOrganicMaterial('sclera', { color: c }));
    bead.position.set(...pos);
    polyGrp.add(bead);
  });
  polyGrp.add(new THREE.Mesh(makeTube(polyPts, 0.025, 20, 8), makeOrganicMaterial('valve')));
  translGrp.add(trnaP, trnaA, polyGrp);

  const SYN_DATA = {
    ins: {
      dna:  "3'-TAC GGA TTT CAG ATT-5'",
      mrna: "5'-AUG CCU AAA GUC UAA-3'",
      trna: "UAC | GGA | UUU | CAG | (RF)",
      aa:   "Met (Start) – Pro – Lys – Val – STOP"
    },
    hbb: {
      dna:  "3'-TAC CAC GTG GAC TGA ACT-5'",
      mrna: "5'-AUG GUG CAC CUG ACU UGA-3'",
      trna: "UAC | CAC | GUG | GAC | UGA | (RF)",
      aa:   "Met – Val – His – Leu – Thr – STOP"
    },
    enz: {
      dna:  "3'-TAC TCT AGG GCT ATC-5'",
      mrna: "5'-AUG AGA UCC CGA UAG-3'",
      trna: "UAC | UCU | AGG | GCU | (RF)",
      aa:   "Met – Arg – Ser – Arg – STOP"
    }
  };
  let synStage = 'transkripsi', synTpl = 'ins';
  function updateSynUI() {
    transGrp.visible = (synStage === 'transkripsi');
    translGrp.visible = (synStage === 'translasi');
    const d = SYN_DATA[synTpl];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rs-dna', d.dna); set('rs-mrna', d.mrna); set('rs-trna', d.trna); set('rs-aa', d.aa);
  }
  updateSynUI();

  document.querySelectorAll('[data-syn]').forEach((b) => {
    b.addEventListener('click', () => {
      synStage = b.getAttribute('data-syn');
      document.querySelectorAll('[data-syn]').forEach((x) => x.classList.toggle('primary', x === b));
      updateSynUI();
    });
  });
  const synSel = document.getElementById('syn-tpl');
  if (synSel) synSel.addEventListener('change', () => { synTpl = synSel.value; updateSynUI(); });

  vSyn.onFrame((t) => {
    if (synStage === 'transkripsi') {
      rnaPolBody.position.x = Math.sin(t * 0.8) * 0.25;
      mrnaBeads.position.y = Math.sin(t * 1.4) * 0.04;
    } else {
      trnaA.position.y = 0.02 + Math.sin(t * 2.2) * 0.06;
      polyGrp.position.y = Math.sin(t * 1.6) * 0.04;
    }
  });
});
