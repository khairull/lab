/* =========================================================================
   LAB BIOLOGI 3D — MUTASI, EVOLUSI & BIOTEKNOLOGI (Kelas XII · Fase F)
   1. Mutasi Kromosom Struktural (Delesi, Duplikasi, Inversi, Translokasi) & Mutasi Titik DNA
   2. Homologi Tungkai 4 Vertebrata (4 Bagian Lepas-Pasang) & Seleksi Alam Biston betularia (Fotogrametri)
   3. Rekayasa Plasmid Rekombinan Insulin 3D (5 Bagian Lepas-Pasang & 4 Tahap)
   4. Elektroforesis Gel Agarosa UV & Thermal Cycler PCR 3D (Amplifikasi 2^n)
   ========================================================================= */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  const gltfLoader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  gltfLoader.setDRACOLoader(dracoLoader);
  const gltfCache = new Map();
  function loadGltf(url) {
    if (!gltfCache.has(url)) {
      gltfCache.set(url, new Promise((resolve, reject) => {
        gltfLoader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
      }));
    }
    return gltfCache.get(url);
  }

  function fitModel(root, targetSize, nodeName = null) {
    const grp = new THREE.Group();
    const holder = new THREE.Group();
    const src = nodeName ? (root.getObjectByName(nodeName) || root) : root;
    const model = src.clone(true);
    if (nodeName) model.position.set(0, 0, 0);
    model.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          if (m.transparent || m.alphaTest > 0 || m.alphaMap) {
            m.transparent = false;
            m.alphaTest = 0.35;
            m.depthWrite = true;
          }
          m.needsUpdate = true;
        });
      }
    });
    holder.add(model);
    grp.add(holder);
    grp.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(holder);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 1e-4);
    holder.scale.setScalar(targetSize / maxDim);
    grp.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(holder);
    const ctr2 = new THREE.Vector3();
    box2.getCenter(ctr2);
    holder.position.x -= ctr2.x;
    holder.position.z -= ctr2.z;
    holder.position.y -= box2.min.y;
    return grp;
  }

  /* =======================================================================
     1. MUTASI GEN (TITIK) & MUTASI KROMOSOM STRUKTURAL 3D
     ======================================================================= */
  const vMut = createViewer({
    stage: 'stage-mutasi',
    dissectable: false,
    badge: '🧬 Sitogenetika Mutasi Kromosom G-Band & Mutasi Titik DNA 3D',
    cam: { pos: [0, 0.75, 5.1], target: [0, 0, 0] }
  });

  const mutStageGrp = new THREE.Group();
  vMut.modelRoot.add(mutStageGrp);

  function makeBadgeSprite(text, bgHex = '#0f172a', borderHex = '#38bdf8', textHex = '#f8fafc', w = 240, h = 68) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex; ctx.strokeStyle = borderHex; ctx.lineWidth = 5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(4, 4, w - 8, h - 8, 16);
    else ctx.rect(4, 4, w - 8, h - 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = textHex;
    ctx.font = `bold ${Math.round(h * 0.36)}px Inter, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, w * 0.5, h * 0.52);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(0.38 * (w / h) * 0.42, 0.38 * 0.42, 1);
    return sp;
  }

  function makeBandLetterTex(letter, hexNum) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    const colCss = '#' + hexNum.toString(16).padStart(6, '0');
    ctx.fillStyle = colCss; ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = 'rgba(15,23,42,0.28)';
    ctx.fillRect(0, 0, 256, 18);
    ctx.fillRect(0, 110, 256, 18);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 58px JetBrains Mono, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // Tulis huruf di 4 kuadran UV agar terbaca tepat di tengah depan silinder
    [32, 96, 160, 224].forEach((px) => ctx.fillText(letter, px, 66));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeMuseumSpeciesPlaque(species, funcTxt) {
    const c = document.createElement('canvas'); c.width = 360; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 360, 128);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 7; ctx.strokeRect(5, 5, 350, 118);
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 34px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(species, 180, 48);
    ctx.fillStyle = '#e2e8f0'; ctx.font = '600 24px Inter, sans-serif';
    ctx.fillText(funcTxt, 180, 92);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const SEG_COLORS = {
    A: 0x38bdf8,
    B: 0x22c55e,
    C: 0xfacc15,
    D: 0xf97316,
    E: 0xa855f7,
    F: 0xf43f5e,
    X: 0x94a3b8,
    Y: 0x14b8a6
  };

  function makeBandedChromosome(segs, centAfterIdx, xPos, highlightChar = null, labelUnder = null) {
    const g = new THREE.Group();
    const hStep = 0.36;
    const topY = ((segs.length - 1) * hStep) * 0.5;
    segs.forEach((ch, i) => {
      const y = topY - i * hStep;
      const isHl = highlightChar && ch === highlightChar;
      const tex = makeBandLetterTex(ch, SEG_COLORS[ch] || 0xcbd5e1);
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(isHl ? 0.168 : 0.148, isHl ? 0.168 : 0.148, 0.29, 24),
        new THREE.MeshPhysicalMaterial({
          map: tex,
          emissive: isHl ? (SEG_COLORS[ch] || 0xffffff) : 0x000000,
          emissiveIntensity: isHl ? 0.35 : 0,
          roughness: 0.34,
          clearcoat: 0.22
        })
      );
      band.position.y = y;
      g.add(band);

      if (i === centAfterIdx) {
        const cent = new THREE.Mesh(
          new THREE.SphereGeometry(0.115, 16, 12),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xeab308, emissiveIntensity: 0.35, roughness: 0.25 })
        );
        cent.position.y = y - hStep * 0.5;
        g.add(cent);
      }
    });
    const capMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.3 });
    const capT = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), capMat);
    capT.position.y = topY + 0.145;
    const capB = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), capMat);
    capB.position.y = topY - (segs.length - 1) * hStep - 0.145;
    g.add(capT, capB);
    if (labelUnder) {
      const sp = makeBadgeSprite(labelUnder, '#0f172a', labelUnder === 'NORMAL' ? '#22c55e' : '#f43f5e', '#f8fafc', 220, 60);
      sp.position.set(0, -1.42, 0.1);
      g.add(sp);
    }
    g.position.x = xPos;
    return g;
  }

  let driftFrag = null;
  function makeDnaCodonHelix(modeKey) {
    const g = new THREE.Group();
    const nPairs = modeKey === 'frameshift' ? 10 : 9;
    const yStep = 0.25;
    const startY = ((nPairs - 1) * yStep) * 0.5;
    const ptsL = [], ptsR = [];
    const colMap = { A: 0x22c55e, T: 0xf43f5e, G: 0x38bdf8, C: 0xfacc15 };

    const seqs = {
      normal:     ['C','T','C', 'C','T','C', 'A','A','G'], // DNA template -> mRNA GAG GAG UUC (Codon 2 = GAG -> Glu)
      missense:   ['C','T','C', 'C','A','C', 'A','A','G'], // CAC -> GUG (Val, HbS!)
      nonsense:   ['C','T','C', 'A','T','C', 'A','A','G'], // ATC -> UAG (STOP!)
      frameshift: ['C','T','C', 'G','C','T', 'C','A','A','G'] // Insersi G menggeser seluruh kodon!
    };
    const comp = { A: 'T', T: 'A', G: 'C', C: 'G' };
    const bases = seqs[modeKey];

    for (let i = 0; i < bases.length; i++) {
      const y = startY - i * yStep;
      const ang = i * 0.62;
      const r = 0.52;
      const lx = Math.cos(ang) * r, lz = Math.sin(ang) * r;
      const rx = -lx, rz = -lz;
      ptsL.push([lx, y, lz]);
      ptsR.push([rx, y, rz]);

      const b = bases[i], c = comp[b];
      const isMutZone = i >= 3 && i <= 5;
      const rungL = new THREE.Mesh(
        makeTube([[lx, y, lz], [0, y, 0]], isMutZone ? 0.042 : 0.030, 6, 8),
        new THREE.MeshStandardMaterial({
          color: colMap[b],
          emissive: isMutZone ? colMap[b] : 0x000000,
          emissiveIntensity: isMutZone ? 0.48 : 0,
          roughness: 0.28
        })
      );
      const rungR = new THREE.Mesh(
        makeTube([[0, y, 0], [rx, y, rz]], isMutZone ? 0.042 : 0.030, 6, 8),
        new THREE.MeshStandardMaterial({ color: colMap[c], roughness: 0.35 })
      );
      g.add(rungL, rungR);
    }
    const backMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.45 });
    g.add(
      new THREE.Mesh(makeTube(ptsL, 0.045, 36, 10), backMat),
      new THREE.Mesh(makeTube(ptsR, 0.045, 36, 10), backMat)
    );
    return g;
  }

  const MUT_DATA = {
    kromosom: {
      delesi: {
        jenis: 'Delesi Kromosom Interkalar (Hilang Segmen C)',
        seq: 'Normal: A-B-C-D-E-F  →  Mutasi: A-B-D-E-F (Fragmen C terlepas)',
        efek: 'Hilangnya segmen kromosom beserta lusinan gennya; contoh klinis: Sindrom Cri-du-chat (delesi 5p).',
        build() {
          mutStageGrp.add(makeBandedChromosome(['A','B','C','D','E','F'], 2, -0.95, null, 'NORMAL'));
          mutStageGrp.add(makeBandedChromosome(['A','B','D','E','F'], 1, 0.85, null, 'DELESI'));
          driftFrag = makeBandedChromosome(['C'], -1, 1.65, 'C');
          mutStageGrp.add(driftFrag);
        }
      },
      duplikasi: {
        jenis: 'Duplikasi Kromosom (Penggandaan Segmen B)',
        seq: 'Normal: A-B-C-D-E-F  →  Mutasi: A-B-B-C-D-E-F (+Segmen B)',
        efek: 'Kelebihan dosis gen akibat pindah silang tak setara; contoh klasik: mata Bar pada Drosophila.',
        build() {
          mutStageGrp.add(makeBandedChromosome(['A','B','C','D','E','F'], 2, -0.95, null, 'NORMAL'));
          mutStageGrp.add(makeBandedChromosome(['A','B','B','C','D','E','F'], 3, 0.95, 'B', 'DUPLIKASI'));
        }
      },
      inversi: {
        jenis: 'Inversi Kromosom Parasentrik (Terbalik 180°)',
        seq: 'Normal: A-B-C-D-E-F  →  Mutasi: A-D-C-B-E-F (Urutan B–C–D terbalik)',
        efek: 'Segmen patah ganda berputar 180° lalu menyambung; mengubah urutan gen tanpa kehilangan segmen.',
        build() {
          mutStageGrp.add(makeBandedChromosome(['A','B','C','D','E','F'], 2, -0.95, null, 'NORMAL'));
          mutStageGrp.add(makeBandedChromosome(['A','D','C','B','E','F'], 2, 0.95, 'D', 'INVERSI'));
        }
      },
      translokasi: {
        jenis: 'Translokasi Resiprok (Antar-Kromosom Non-Homolog)',
        seq: 'Kromosom 1: A-B-C-D-[X-Y]  ↔  Kromosom 2: X-Y-[E-F]',
        efek: 'Pertukaran segmen antar kromosom non-homolog; contoh klinis: Kromosom Philadelphia t(9;22) pada leukemia CML.',
        build() {
          mutStageGrp.add(makeBandedChromosome(['A','B','C','D','X','Y'], 2, -0.95, 'X', 'KROMOSOM 1'));
          mutStageGrp.add(makeBandedChromosome(['X','Y','E','F'], 1, 0.95, 'E', 'KROMOSOM 2'));
        }
      }
    },
    gen: {
      missense: {
        jenis: 'Mutasi Salah Arti (Missense Mutation · Anemia Sel Sabit HbS)',
        seq: 'mRNA Normal: GAG (Glu)  →  Mutasi: GUG (Val) pada kodon ke-6 β-globin',
        efek: 'Substitusi satu basa mengubah asam amino polar Glutamat menjadi hidrofobik Valin, membuat eritrosit berbentuk bulan sabit.',
        build() { mutStageGrp.add(makeDnaCodonHelix('missense')); }
      },
      nonsense: {
        jenis: 'Mutasi Tanpa Arti (Nonsense Mutation · Kodon Stop Prematur)',
        seq: 'mRNA Normal: GAG (Glu)  →  Mutasi: UAG (STOP)',
        efek: 'Kodon penyandi asam amino berubah menjadi kodon terminasi (UAA/UAG/UGA) sehingga polipeptida terpotong dan tidak fungsional.',
        build() { mutStageGrp.add(makeDnaCodonHelix('nonsense')); }
      },
      frameshift: {
        jenis: 'Mutasi Pergeseran Kerangka (Frameshift · Insersi +1 Basa G)',
        seq: 'DNA Normal: CTC-CTC-AAG  →  Insersi +G: CTC-GCT-CAA-G...',
        efek: 'Penambahan 1 basa nukleotida menggeser pembacaan triplet kodon seluruh hilir sehingga protein berubah total.',
        build() { mutStageGrp.add(makeDnaCodonHelix('frameshift')); }
      }
    }
  };

  let curMutCat = 'kromosom', curMutSub = 'delesi';
  const subBox = document.getElementById('mut-sub-btns');

  function renderMutSubButtons() {
    if (!subBox) return;
    if (curMutCat === 'kromosom') {
      subBox.innerHTML = `
        <button type="button" class="btn primary" data-mut="delesi">Delesi (Hilang Segmen C)</button>
        <button type="button" class="btn" data-mut="duplikasi">Duplikasi (Ganda Segmen B)</button>
        <button type="button" class="btn" data-mut="inversi">Inversi (Balik B–C–D)</button>
        <button type="button" class="btn" data-mut="translokasi">Translokasi Non-Homolog</button>`;
      curMutSub = 'delesi';
    } else {
      subBox.innerHTML = `
        <button type="button" class="btn primary" data-mut="missense">Missense (HbS · GAG → GUG)</button>
        <button type="button" class="btn" data-mut="nonsense">Nonsense (Kodon STOP UAG)</button>
        <button type="button" class="btn" data-mut="frameshift">Frameshift (Insersi +1 Basa)</button>`;
      curMutSub = 'missense';
    }
    subBox.querySelectorAll('[data-mut]').forEach((b) => {
      b.addEventListener('click', () => {
        subBox.querySelectorAll('[data-mut]').forEach((x) => x.classList.remove('primary'));
        b.classList.add('primary');
        curMutSub = b.dataset.mut;
        rebuildMutScene();
      });
    });
  }

  function rebuildMutScene() {
    while (mutStageGrp.children.length) mutStageGrp.remove(mutStageGrp.children[0]);
    driftFrag = null;
    const item = MUT_DATA[curMutCat][curMutSub];
    item.build();
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rmu-jenis', item.jenis);
    set('rmu-seq', item.seq);
    set('rmu-efek', item.efek);
  }

  renderMutSubButtons();
  rebuildMutScene();

  document.querySelectorAll('[data-mutcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-mutcat]').forEach((b) => b.classList.remove('primary'));
      btn.classList.add('primary');
      curMutCat = btn.dataset.mutcat;
      renderMutSubButtons();
      rebuildMutScene();
    });
  });

  vMut.onFrame((t) => {
    if (curMutCat === 'gen' && mutStageGrp.children[0]) {
      mutStageGrp.children[0].rotation.y = t * 0.42;
    } else if (driftFrag) {
      driftFrag.position.x = 1.55 + Math.sin(t * 1.4) * 0.14;
      driftFrag.position.y = 0.08 + Math.cos(t * 1.2) * 0.08;
      driftFrag.rotation.z = -0.22 + Math.sin(t) * 0.08;
    }
  });

  /* =======================================================================
     2. HOMOLOGI TUNGKAI 4 VERTEBRATA (LEPAS-PASANG) & SELEKSI ALAM BISTON
     ======================================================================= */
  const vEvo = createViewer({
    stage: 'stage-evolusi',
    toolbar: 'tb-evolusi',
    challenge: 'chal-evolusi',
    partList: 'parts-evolusi',
    inspector: 'insp-evolusi',
    badge: '🦴 Homologi Tungkai 4 Vertebrata & Seleksi Alam Biston betularia 3D',
    cam: { pos: [0, 1.35, 5.25], target: [0, 0.05, 0] }
  });

  const homologiGrp = new THREE.Group();
  const seleksiGrp = new THREE.Group();
  seleksiGrp.visible = false;
  vEvo.modelRoot.add(homologiGrp, seleksiGrp);

  const grpHumerus = new THREE.Group();
  const grpRadUlna = new THREE.Group();
  const grpKarpal = new THREE.Group();
  const grpFalanges = new THREE.Group();
  const plinthGrp = new THREE.Group();
  homologiGrp.add(plinthGrp, grpHumerus, grpRadUlna, grpKarpal, grpFalanges);

  const mHum = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.34, metalness: 0.08 });
  const mRad = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.34, metalness: 0.08 });
  const mKar = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.34, metalness: 0.08 });
  const mFal = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.34, metalness: 0.08 });

  function addBoneSeg(targetGrp, p1, p2, rad, mat) {
    const mesh = new THREE.Mesh(makeTube([p1, p2], rad, 10, 10), mat);
    mesh.castShadow = true;
    const j1 = new THREE.Mesh(new THREE.SphereGeometry(rad * 1.22, 10, 8), mat); j1.position.set(...p1);
    const j2 = new THREE.Mesh(new THREE.SphereGeometry(rad * 1.22, 10, 8), mat); j2.position.set(...p2);
    targetGrp.add(mesh, j1, j2);
  }

  // 4 plinth museum + plakat spesies & 4 forelimbs: Manusia (-1.65), Kucing (-0.55), Paus (0.55), Kelelawar (1.65)
  const spPlaqInfo = [
    [-1.65, 'MANUSIA', 'Menggenggam'],
    [-0.55, 'KUCING', 'Berlari'],
    [0.55,  'PAUS', 'Berenang'],
    [1.65,  'KELELAWAR', 'Terbang']
  ];
  spPlaqInfo.forEach(([x, sp, fn]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.12, 24), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.4 }));
    p.position.set(x, -1.06, 0);
    const plq = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.27),
      new THREE.MeshStandardMaterial({ map: makeMuseumSpeciesPlaque(sp, fn), roughness: 0.4 })
    );
    plq.position.set(x, -1.03, 0.49);
    plq.rotation.x = -0.45;
    plinthGrp.add(p, plq);
  });

  // 1) Manusia (-1.65): Meraih/Menggenggam
  addBoneSeg(grpHumerus, [-1.65, 0.95, 0], [-1.65, 0.25, 0], 0.055, mHum);
  addBoneSeg(grpRadUlna, [-1.69, 0.25, 0], [-1.72, -0.35, 0], 0.036, mRad);
  addBoneSeg(grpRadUlna, [-1.61, 0.25, 0], [-1.59, -0.35, 0], 0.034, mRad);
  [-0.10, -0.05, 0, 0.05, 0.10].forEach((dx) => {
    addBoneSeg(grpKarpal, [-1.65 + dx * 0.6, -0.35, 0], [-1.65 + dx, -0.58, 0], 0.022, mKar);
    addBoneSeg(grpFalanges, [-1.65 + dx, -0.58, 0], [-1.65 + dx * 1.25, -0.92, 0], 0.017, mFal);
  });

  // 2) Kucing (-0.55): Berjalan/Berlari (digitigrade)
  addBoneSeg(grpHumerus, [-0.55, 0.88, -0.05], [-0.46, 0.24, 0.05], 0.054, mHum);
  addBoneSeg(grpRadUlna, [-0.50, 0.24, 0.05], [-0.58, -0.36, 0], 0.035, mRad);
  addBoneSeg(grpRadUlna, [-0.43, 0.24, 0.05], [-0.51, -0.36, 0], 0.032, mRad);
  [-0.08, -0.03, 0.03, 0.08].forEach((dx) => {
    addBoneSeg(grpKarpal, [-0.55 + dx * 0.5, -0.36, 0], [-0.55 + dx, -0.68, 0.05], 0.024, mKar);
    addBoneSeg(grpFalanges, [-0.55 + dx, -0.68, 0.05], [-0.55 + dx * 1.1, -0.95, 0.14], 0.019, mFal);
  });

  // 3) Paus (0.55): Berenang (Sirip Hidrodinamik lebar + hiper-falangi)
  addBoneSeg(grpHumerus, [0.55, 0.85, 0], [0.55, 0.42, 0], 0.095, mHum);
  addBoneSeg(grpRadUlna, [0.47, 0.42, 0], [0.45, 0.02, 0], 0.068, mRad);
  addBoneSeg(grpRadUlna, [0.63, 0.42, 0], [0.64, 0.02, 0], 0.064, mRad);
  [-0.14, -0.05, 0.04, 0.13].forEach((dx, idx) => {
    addBoneSeg(grpKarpal, [0.55 + dx * 0.7, 0.02, 0], [0.55 + dx, -0.24, 0], 0.028, mKar);
    const tipY = idx === 1 || idx === 2 ? -0.92 : -0.74;
    addBoneSeg(grpFalanges, [0.55 + dx, -0.24, 0], [0.55 + dx * 1.15, tipY, 0], 0.022, mFal);
  });
  const flipperSkin = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 20, 16),
    new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.2, transparent: true, opacity: 0.18, depthWrite: false })
  );
  flipperSkin.scale.set(0.75, 2.05, 0.22);
  flipperSkin.position.set(0.55, -0.08, 0);
  plinthGrp.add(flipperSkin);

  // 4) Kelelawar (1.65): Terbang (Falanges memanjang menopang patagium)
  addBoneSeg(grpHumerus, [1.52, 0.85, 0], [1.65, 0.36, 0], 0.036, mHum);
  addBoneSeg(grpRadUlna, [1.65, 0.36, 0], [1.55, -0.15, 0], 0.026, mRad);
  addBoneSeg(grpKarpal, [1.55, -0.15, 0], [1.44, -0.22, 0], 0.018, mKar);
  const batTips = [[1.35, -0.15, 0], [1.28, -0.78, 0.02], [1.54, -0.95, 0], [1.85, -0.88, -0.02], [2.12, -0.68, -0.04]];
  batTips.forEach((tip, idx) => {
    addBoneSeg(grpKarpal, [1.55, -0.15, 0], [1.55 + (tip[0] - 1.55) * 0.25, -0.26, 0], 0.014, mKar);
    addBoneSeg(grpFalanges, [1.55 + (tip[0] - 1.55) * 0.25, -0.26, 0], tip, 0.012, mFal);
    if (idx > 0) {
      const prev = batTips[idx - 1];
      const wingSh = new THREE.Shape();
      wingSh.moveTo(1.55, -0.22); wingSh.lineTo(prev[0], prev[1]); wingSh.lineTo(tip[0], tip[1]); wingSh.closePath();
      const wingM = new THREE.Mesh(
        new THREE.ShapeGeometry(wingSh),
        new THREE.MeshPhysicalMaterial({ color: 0x7c3aed, roughness: 0.4, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
      );
      plinthGrp.add(wingM);
    }
  });

  vEvo.registerPart({
    id: 'humerus', name: 'Humerus (Tulang Lengan Atas · Oranye)', color: '#f59e0b', group: grpHumerus,
    explodeVec: [0, 0.75, 0], pinAnchor: [-1.85, 0.72, 0.15],
    desc: 'Tulang tunggal proksimal yang berartikulasi dengan bahu. Pada paus memendek tebal untuk stabilitas sirip, sedangkan pada kelelawar memanjang ramping.'
  });
  vEvo.registerPart({
    id: 'radius_ulna', name: 'Radius & Ulna (Lengan Bawah · Biru)', color: '#0ea5e9', group: grpRadUlna,
    explodeVec: [0, 0.28, 0.45], pinAnchor: [-0.62, 0.05, 0.20],
    desc: 'Sepasang tulang lengan bawah. Tetap terpisah rotatif pada manusia untuk pronasi/supinasi, sedangkan pada paus memipih kaku sebagai dayung.'
  });
  vEvo.registerPart({
    id: 'karpal', name: 'Karpal & Metakarpal (Pergelangan · Hijau)', color: '#10b981', group: grpKarpal,
    explodeVec: [0, -0.25, 0.45], pinAnchor: [0.55, -0.18, 0.20],
    desc: 'Susunan tulang pergelangan dan telapak. Berfungsi sebagai tumpuan lari pada kucing maupun pangkal jaring sayap pada kelelawar.'
  });
  vEvo.registerPart({
    id: 'falanges', name: 'Falanges (Jari-jari · Ungu)', color: '#a855f7', group: grpFalanges,
    explodeVec: [0, -0.68, 0], pinAnchor: [1.92, -0.78, 0.12],
    desc: 'Ruas jari terminal: mengalami hiperfalangi di dalam sirip paus dan pemanjangan ekstrem sebagai rangka sayap kelelawar.'
  });
  vEvo.finalize();

  // Mode 2 Tab 2: Seleksi Alam Biston betularia pada batang pohon fotogrametri nyata
  const barkGroup = new THREE.Group();
  const mothGrp = new THREE.Group();
  seleksiGrp.add(barkGroup, mothGrp);
  let trunkMats = [];

  loadGltf('../../assets/models3d/biodiv/tree_stump_01/tree_stump_01_1k.gltf').then((raw) => {
    const trunk = fitModel(raw, 2.35, 'tree_stump_01');
    trunk.scale.set(1.1, 1.45, 1.1);
    trunk.position.set(0, -1.05, -0.2);
    trunk.traverse((o) => {
      if (o.isMesh && o.material) {
        o.material = o.material.clone();
        trunkMats.push(o.material);
      }
    });
    barkGroup.add(trunk);
    updateSeleksiPopulation(15);
  }).catch(() => {
    const fbMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.9 });
    const fb = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 2.5, 24), fbMat);
    fb.position.set(0, 0.1, -0.2);
    trunkMats.push(fbMat);
    barkGroup.add(fb);
    updateSeleksiPopulation(15);
  });

  function buildMothWingTex(isDark) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = isDark ? '#1e2430' : '#e8e4da';
    ctx.fillRect(0, 0, 256, 256);
    // Pita bergelombang khas ngengat Biston betularia
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(51,65,85,0.42)';
    ctx.lineWidth = 4;
    for (let y = 36; y <= 210; y += 52) {
      ctx.beginPath();
      for (let x = 0; x <= 256; x += 16) {
        const yy = y + Math.sin(x * 0.08 + y) * 10;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 480; i++) {
      ctx.fillStyle = isDark
        ? (i % 4 === 0 ? 'rgba(203,213,225,0.22)' : 'rgba(15,23,42,0.55)')
        : (i % 3 === 0 ? 'rgba(30,41,59,0.62)' : 'rgba(100,116,139,0.38)');
      ctx.beginPath();
      ctx.arc((i * 53) % 256, (i * 89) % 256, 1.2 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const texTypica = buildMothWingTex(false);
  const texCarbonaria = buildMothWingTex(true);

  function makePepperedMoth(isDark) {
    const g = new THREE.Group();
    const wMat = new THREE.MeshStandardMaterial({ map: isDark ? texCarbonaria : texTypica, roughness: 0.76, metalness: 0.02, side: THREE.DoubleSide });
    // Sayap depan meruncing & bergerigi halus
    const fwSh = new THREE.Shape();
    fwSh.moveTo(0, 0.06);
    fwSh.quadraticCurveTo(0.14, 0.14, 0.25, 0.11);
    fwSh.bezierCurveTo(0.24, 0.03, 0.20, -0.02, 0.16, -0.05);
    fwSh.lineTo(0, -0.02);
    fwSh.closePath();
    const fwGeo = new THREE.ShapeGeometry(fwSh, 8);
    // Sayap belakang membulat tertumpuk di bawah sayap depan
    const hwSh = new THREE.Shape();
    hwSh.moveTo(0, 0.01);
    hwSh.quadraticCurveTo(0.14, 0.0, 0.155, -0.08);
    hwSh.quadraticCurveTo(0.09, -0.15, 0, -0.08);
    hwSh.closePath();
    const hwGeo = new THREE.ShapeGeometry(hwSh, 8);

    [-1, 1].forEach((side) => {
      const wGrp = new THREE.Group();
      const fw = new THREE.Mesh(fwGeo, wMat);
      fw.position.z = 0.008;
      const hw = new THREE.Mesh(hwGeo, wMat);
      wGrp.add(fw, hw);
      wGrp.scale.x = side;
      wGrp.rotation.y = -side * 0.14;
      g.add(wGrp);

      // Antena halus
      const ant = new THREE.Mesh(
        makeTube([[side * 0.01, 0.075, 0.01], [side * 0.045, 0.135, 0.025]], 0.0035, 6, 6),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
      );
      g.add(ant);
    });
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.024, 0.13, 6, 10),
      new THREE.MeshStandardMaterial({ color: isDark ? 0x111827 : 0xcbd5e1, roughness: 0.85 })
    );
    body.position.z = 0.015;
    g.add(body);
    return g;
  }

  let curEvMode = 'homologi';
  function updateSeleksiPopulation(polusiPct) {
    const out = document.getElementById('o-polusi');
    if (out) out.textContent = `${polusiPct}%`;
    // Gelapkan kulit pohon fotogrametri sesuai tingkat polusi jelaga industri
    const lum = 1.25 - (polusiPct / 100) * 1.02;
    trunkMats.forEach((m) => {
      m.color.setRGB(lum, lum * 0.96, lum * 0.90);
      m.needsUpdate = true;
    });

    while (mothGrp.children.length) mothGrp.remove(mothGrp.children[0]);
    const totalMoths = 12;
    const darkFrac = 0.16 + (polusiPct / 100) * 0.76; // bergeser dari 16% (q^2 awal) -> 92% di area industri jelaga
    const darkCount = Math.round(totalMoths * darkFrac);
    const q = Math.sqrt(darkFrac);
    const p = 1 - q;

    const slots = [
      [-0.48, 0.16], [0.38, 0.12], [-0.14, -0.04], [0.54, -0.14],
      [-0.56, -0.22], [0.14, -0.34], [-0.36, -0.48], [0.46, -0.56],
      [0.02, -0.72], [-0.52, -0.80], [0.32, -0.86], [-0.22, -0.28]
    ];
    for (let i = 0; i < totalMoths; i++) {
      const m = makePepperedMoth(i < darkCount);
      const [sx, sy] = slots[i];
      const ang = sx * 0.72;
      const rad = 0.78 + ((-sy) * 0.22);
      m.position.set(Math.sin(ang) * rad, sy, Math.cos(ang) * rad * 0.85);
      m.rotation.y = ang;
      m.rotation.x = -0.18;
      m.rotation.z = ((i % 3) - 1) * 0.25;
      mothGrp.add(m);
    }

    if (curEvMode === 'seleksi') {
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('rev-judul', `Seleksi Alam Biston betularia (Polusi ${polusiPct}%)`);
      set('rev-p', `p (Cerah D) = ${p.toFixed(2)}  |  q (Gelap d) = ${q.toFixed(2)}`);
      set('rev-hw', `DD ${(p*p*100).toFixed(0)}% : Dd ${(2*p*q*100).toFixed(0)}% : dd ${(q*q*100).toFixed(0)}%`);
      set('rev-desc', polusiPct < 45
        ? 'Batang pohon bersih tertutup lumut kerak cerah: ngengat typica (cerah) lebih tersamarkan dan lolos seleksi predator burung.'
        : 'Jelaga polusi menghitamkan kulit pohon: ngengat gelap (carbonaria) unggul berkamuflase sehingga frekuensi alel d meningkat pesat!');
    }
  }

  function refreshHomologiReadout() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rev-judul', 'Homologi Tungkai Depan 4 Kelas Vertebrata');
    set('rev-p', 'Asal Embriologis Sama · Evolusi Divergen');
    set('rev-hw', 'Humerus → Radius-Ulna → Karpal → Falanges');
    set('rev-desc', 'Meski beradaptasi untuk menggenggam (manusia), berlari (kucing), berenang (paus), dan terbang (kelelawar), pola tulang pentadaktilnya homolog dari nenek moyang bersama.');
  }
  refreshHomologiReadout();

  document.querySelectorAll('[data-evmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-evmode]').forEach((b) => b.classList.remove('primary'));
      btn.classList.add('primary');
      curEvMode = btn.dataset.evmode;
      homologiGrp.visible = curEvMode === 'homologi';
      seleksiGrp.visible = curEvMode === 'seleksi';
      const box = document.getElementById('ctrl-seleksi-box');
      if (box) box.style.display = curEvMode === 'seleksi' ? '' : 'none';
      if (curEvMode === 'homologi') refreshHomologiReadout();
      else updateSeleksiPopulation(Number(document.getElementById('sl-polusi')?.value || 15));
    });
  });
  document.getElementById('sl-polusi')?.addEventListener('input', (e) => updateSeleksiPopulation(Number(e.target.value)));

  /* =======================================================================
     3. REKAYASA PLASMID REKOMBINAN INSULIN 3D (5 BAGIAN LEPAS-PASANG)
     ======================================================================= */
  const vPlasmid = createViewer({
    stage: 'stage-plasmid',
    toolbar: 'tb-plasmid',
    challenge: 'chal-plasmid',
    partList: 'parts-plasmid',
    inspector: 'insp-plasmid',
    badge: '🧪 Rekayasa Genetika Plasmid pBR322 & Gen Insulin Manusia 3D',
    cam: { pos: [0, 1.35, 4.95], target: [0, 0, 0] }
  });

  function makeHelixArc(R, angStart, angEnd, colHex, radiusTube = 0.046) {
    const g = new THREE.Group();
    const n = 28;
    const ptsA = [], ptsB = [];
    for (let i = 0; i <= n; i++) {
      const a = angStart + (angEnd - angStart) * (i / n);
      const tw = (i / n) * Math.PI * 4;
      const r1 = R + Math.cos(tw) * 0.075, y1 = Math.sin(tw) * 0.075;
      const r2 = R - Math.cos(tw) * 0.075, y2 = -Math.sin(tw) * 0.075;
      ptsA.push([Math.cos(a) * r1, y1, Math.sin(a) * r1]);
      ptsB.push([Math.cos(a) * r2, y2, Math.sin(a) * r2]);
      if (i % 3 === 0) {
        g.add(new THREE.Mesh(
          makeTube([ptsA[ptsA.length - 1], ptsB[ptsB.length - 1]], 0.018, 4, 6),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 })
        ));
      }
    }
    const mat = new THREE.MeshStandardMaterial({ color: colHex, emissive: colHex, emissiveIntensity: 0.25, roughness: 0.28, metalness: 0.15 });
    g.add(
      new THREE.Mesh(makeTube(ptsA, radiusTube, 26, 8), mat),
      new THREE.Mesh(makeTube(ptsB, radiusTube, 26, 8), mat)
    );
    return g;
  }

  const plasmidTurn = new THREE.Group();
  vPlasmid.modelRoot.add(plasmidTurn);

  const grpOri = new THREE.Group();
  grpOri.add(makeHelixArc(1.25, 0.28, 1.55, 0x38bdf8));

  const grpAmpR = new THREE.Group();
  grpAmpR.add(makeHelixArc(1.25, 1.65, 3.15, 0x22c55e));

  const grpEcoR1 = new THREE.Group();
  grpEcoR1.add(makeHelixArc(1.25, 3.25, 4.75, 0x94a3b8));
  // Gunting molekuler enzim restriksi EcoRI
  const ecoLobeA = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), makeOrganicMaterial('antibody', { color: 0xf59e0b, roughness: 0.3 }));
  ecoLobeA.scale.set(1.2, 0.75, 0.9); ecoLobeA.position.set(1.25, 0.18, 0.12);
  const ecoLobeB = ecoLobeA.clone(); ecoLobeB.position.set(1.25, -0.18, -0.12);
  grpEcoR1.add(ecoLobeA, ecoLobeB);

  const grpInsulin = new THREE.Group();
  grpInsulin.add(makeHelixArc(1.25, 4.88, 6.45, 0xf43f5e, 0.056));

  const grpLigase = new THREE.Group();
  const ligBlob = new THREE.Mesh(
    makeOrganicBlob(0.22, 0.18, 0.20, 20, 7, 0.10),
    makeOrganicMaterial('antibody', { color: 0xa855f7, roughness: 0.28 })
  );
  ligBlob.position.set(1.25 * Math.cos(4.82), 0.25, 1.25 * Math.sin(4.82));
  const eColiCell = new THREE.Mesh(
    new THREE.CapsuleGeometry(1.48, 1.45, 12, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x34d399, roughness: 0.18, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
  );
  eColiCell.rotation.z = Math.PI / 2;
  eColiCell.visible = false;
  // Mutiara hormon insulin bercahaya disekresi saat Transformasi (Tahap 4)
  const insulinPearls = new THREE.Group();
  for (let p = 0; p < 10; p++) {
    const a = (p / 10) * Math.PI * 2;
    const prl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfb7185, emissive: 0xf43f5e, emissiveIntensity: 0.65 }));
    prl.position.set(Math.cos(a) * (1.75 + (p % 2) * 0.28), Math.sin(a * 2) * 0.48, Math.sin(a) * 0.95);
    insulinPearls.add(prl);
  }
  insulinPearls.visible = false;
  grpLigase.add(ligBlob, eColiCell, insulinPearls);

  plasmidTurn.add(grpOri, grpAmpR, grpEcoR1, grpInsulin, grpLigase);

  vPlasmid.registerPart({
    id: 'ori', name: 'Origin of Replication (Ori)', color: '#38bdf8', group: grpOri,
    explodeVec: [0.35, 0.55, 0.65], pinAnchor: [0.65, 0.22, 1.25],
    desc: 'Sekuens pangkal replikasi DNA di mana enzim helikase dan DNA polimerase bakteri mulai menggandakan plasmid.'
  });
  vPlasmid.registerPart({
    id: 'ampr', name: 'Gen Penanda Seleksi (ampR)', color: '#22c55e', group: grpAmpR,
    explodeVec: [-0.85, 0.35, 0.35], pinAnchor: [-1.15, 0.18, 0.72],
    desc: 'Menyandi enzim beta-laktamase sehingga bakteri pembawa plasmid bertahan hidup saat diskrining di media antibiotik ampisilin.'
  });
  vPlasmid.registerPart({
    id: 'ecor1', name: 'Situs Restriksi & Enzim EcoRI', color: '#f59e0b', group: grpEcoR1,
    explodeVec: [-0.65, -0.35, -0.75], pinAnchor: [-0.75, -0.15, -1.15],
    desc: 'Endonuklease restriksi yang memotong sekuens palindrom 5′-GAATTC-3′ membentuk ujung lengket (sticky ends) berjuntai AATT.'
  });
  vPlasmid.registerPart({
    id: 'insulin', name: 'Sisipan Gen Insulin Manusia', color: '#f43f5e', group: grpInsulin,
    explodeVec: [0.95, 0.55, -0.35], pinAnchor: [1.35, 0.24, -0.55],
    desc: 'Fragmen cDNA penyandi proinsulin manusia dengan sticky ends komplementer siap berhibridisasi ke celah plasmid.'
  });
  vPlasmid.registerPart({
    id: 'ligase', name: 'DNA Ligase & Sel Inang E. coli', color: '#a855f7', group: grpLigase,
    explodeVec: [0.25, -0.65, 0.45], pinAnchor: [1.05, -0.32, 0.25],
    desc: 'DNA ligase menyegel ikatan fosfodiester antar nukleotida membentuk plasmid rekombinan utuh, lalu ditransformasikan ke E. coli.'
  });
  vPlasmid.finalize();

  const PLASMID_STEPS = {
    1: { tahap: '1. Pemotongan Spesifik EcoRI', enzim: 'Endonuklease Restriksi EcoRI', stat: 'Terbuka (Sticky Ends)', insOut: 1.15, ligShow: false, cellShow: false },
    2: { tahap: '2. Hibridisasi & Insersi Gen Insulin', enzim: 'Ikatan Hidrogen Ujung Lengket', stat: 'Menyatu Sementara', insOut: 0.22, ligShow: false, cellShow: false },
    3: { tahap: '3. Penyegelan Ikatan oleh DNA Ligase', enzim: 'DNA Ligase (Ikatan Fosfodiester)', stat: 'Plasmid Rekombinan Utuh', insOut: 0, ligShow: true, cellShow: false },
    4: { tahap: '4. Transformasi & Ekspresi di E. coli', enzim: 'RNA Polimerase & Ribosom Inang', stat: 'Memproduksi Insulin!', insOut: 0, ligShow: true, cellShow: true }
  };

  let curPlStep = 1;
  function applyPlasmidStep(step) {
    curPlStep = step;
    const s = PLASMID_STEPS[step];
    grpInsulin.position.set(s.insOut * 0.9, s.insOut * 0.55, -s.insOut * 0.45);
    ligBlob.visible = s.ligShow;
    eColiCell.visible = s.cellShow;
    insulinPearls.visible = s.cellShow;
    ecoLobeA.visible = step === 1;
    ecoLobeB.visible = step === 1;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rpl-tahap', s.tahap);
    set('rpl-enzim', s.enzim);
    set('rpl-stat', s.stat);
  }
  applyPlasmidStep(1);

  document.querySelectorAll('[data-pl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-pl]').forEach((b) => b.classList.remove('primary'));
      btn.classList.add('primary');
      applyPlasmidStep(Number(btn.dataset.pl));
    });
  });

  vPlasmid.onFrame((t) => {
    plasmidTurn.rotation.y = Math.sin(t * 0.35) * 0.28;
  });

  /* =======================================================================
     4. ELEKTROFORESIS GEL AGAROSA UV & THERMAL CYCLER PCR 3D
     ======================================================================= */
  const vPcr = createViewer({
    stage: 'stage-pcr',
    dissectable: false,
    badge: '⚡ Elektroforesis Gel Agarosa UV & Thermal Cycler PCR 2ⁿ 3D',
    cam: { pos: [0, 2.35, 5.15], target: [0.1, 0, 0] }
  });

  // --- KIRI: TANGKI ELEKTROFORESIS GEL AGAROSA ---
  const gelGrp = new THREE.Group();
  gelGrp.position.set(-1.12, -0.15, 0);
  vPcr.modelRoot.add(gelGrp);

  const tankMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.12, transparent: true, opacity: 0.22, depthWrite: false });
  const tankBox = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.48, 3.05), tankMat);
  const tankFloor = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.06, 3.05), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }));
  tankFloor.position.y = -0.22;
  const gelSlab = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.14, 2.45),
    new THREE.MeshPhysicalMaterial({ color: 0x1e3a5f, roughness: 0.25, transparent: true, opacity: 0.72 })
  );
  gelSlab.position.y = -0.09;

  // Elektrode Katoda (- Hitam di belakang/atas) & Anoda (+ Merah di depan/bawah)
  const cathBar = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 0.08), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4, metalness: 0.6 }));
  cathBar.position.set(0, 0.04, -1.36);
  const anodBar = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 0.08), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.4 }));
  anodBar.position.set(0, 0.04, 1.36);
  const cathLbl = makeBadgeSprite('Katoda (–)', '#0f172a', '#64748b', '#cbd5e1', 190, 56);
  cathLbl.position.set(0, 0.25, -1.36);
  const anodLbl = makeBadgeSprite('Anoda (+)', '#450a0a', '#ef4444', '#fecaca', 190, 56);
  anodLbl.position.set(0, 0.25, 1.42);
  gelGrp.add(tankBox, tankFloor, gelSlab, cathBar, anodBar, cathLbl, anodLbl);

  // Header lajur DNA Fingerprinting (Ladder, TKP, Tsk A, Tsk B, Tsk C)
  const laneTitles = ['Ladder', 'TKP', 'Tsk A', 'Tsk B', 'Tsk C'];
  const LANES = [
    [-0.78, [1000, 750, 500, 250, 100]], // Lane 1: Ladder
    [-0.39, [750, 250]],                 // Lane 2: Sampel TKP
    [0.0,   [1000, 500]],                // Lane 3: Tersangka A
    [0.39,  [750, 250]],                 // Lane 4: Tersangka B (COCOK!)
    [0.78,  [500, 100]]                  // Lane 5: Tersangka C
  ];
  const bandItems = [];
  const wellGeo = new THREE.BoxGeometry(0.24, 0.09, 0.09);
  const wellMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.8 });

  LANES.forEach(([lx, frags], laneIdx) => {
    const w = new THREE.Mesh(wellGeo, wellMat);
    w.position.set(lx, -0.02, -0.96);
    gelGrp.add(w);
    const lSp = makeBadgeSprite(laneTitles[laneIdx], '#020617', (laneIdx === 1 || laneIdx === 3) ? '#22c55e' : '#38bdf8', '#f8fafc', 120, 48);
    lSp.position.set(lx, 0.16, -0.96);
    lSp.scale.multiplyScalar(0.72);
    gelGrp.add(lSp);
    frags.forEach((bp) => {
      const col = laneIdx === 0 ? 0x38bdf8 : (laneIdx === 1 || laneIdx === 3 ? 0x4ade80 : 0xfacc15);
      const bMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.55,
        roughness: 0.22
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.055), bMat);
      mesh.position.set(lx, -0.01, -0.92);
      gelGrp.add(mesh);
      // Kecepatan migrasi berbanding terbalik dengan log10(ukuran bp)
      const speed = 1.15 - 0.55 * Math.log10(bp / 85);
      bandItems.push({ mesh, bMat, baseCol: col, speed });
    });
  });

  // --- KANAN: REAKSI THERMAL CYCLER PCR 3D ---
  const pcrGrp = new THREE.Group();
  pcrGrp.position.set(1.48, -0.15, 0);
  vPcr.modelRoot.add(pcrGrp);

  const cyclerBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.34, 1.85),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.65 })
  );
  cyclerBase.position.y = -0.22;
  const heatBlock = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.48, 0.24, 24),
    new THREE.MeshStandardMaterial({ color: 0x64748b, emissive: 0xef4444, emissiveIntensity: 0.45, roughness: 0.28, metalness: 0.78 })
  );
  heatBlock.position.y = 0.02;
  function makePcrScreenTex(tempTxt, subTxt, colCss) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = colCss; ctx.lineWidth = 6; ctx.strokeRect(4, 4, 248, 120);
    ctx.fillStyle = colCss; ctx.font = 'bold 52px JetBrains Mono, monospace'; ctx.textAlign = 'center';
    ctx.fillText(tempTxt, 128, 66);
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 24px Inter, sans-serif';
    ctx.fillText(subTxt, 128, 104);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const pcrScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.46),
    new THREE.MeshBasicMaterial({ map: makePcrScreenTex('95°C', 'DENATURASI', '#ef4444') })
  );
  pcrScreen.position.set(0, -0.21, 0.94);
  pcrGrp.add(cyclerBase, heatBlock, pcrScreen);

  // Untai templat atas & bawah serta primer / polipeptida baru di atas heat block
  const strandTop = new THREE.Mesh(makeTube([[-0.58, 0.72, 0], [0.58, 0.72, 0]], 0.042, 16, 10), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 }));
  const strandBot = new THREE.Mesh(makeTube([[-0.58, 0.56, 0], [0.58, 0.56, 0]], 0.042, 16, 10), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 }));
  const primerA = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.06), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.4 }));
  const primerB = primerA.clone();
  const taqPoly = new THREE.Mesh(
    makeOrganicBlob(0.16, 0.13, 0.15, 18, 5, 0.10),
    makeOrganicMaterial('chloroplast', { color: 0x22c55e, roughness: 0.3 })
  );
  const ampliconCloud = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 8), new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 0.35 }));
    a.rotation.z = Math.PI / 2;
    a.position.set(((i % 4) - 1.5) * 0.32, 1.15 + Math.floor(i / 4) * 0.14, ((i % 3) - 1) * 0.18);
    ampliconCloud.add(a);
  }
  pcrGrp.add(strandTop, strandBot, primerA, primerB, taqPoly, ampliconCloud);

  const PCR_INFO = {
    denaturasi: { label: 'Denaturasi (95°C) — Pemisahan Untai', heatCol: 0xef4444, gap: 0.34, primVis: false, taqVis: false },
    annealing:  { label: 'Annealing (55°C) — Penempelan Primer', heatCol: 0x38bdf8, gap: 0.24, primVis: true,  taqVis: false },
    ekstensi:   { label: 'Ekstensi (72°C) — Sintesis Taq Polimerase', heatCol: 0x22c55e, gap: 0.18, primVis: true,  taqVis: true }
  };

  let curPcrStep = 'denaturasi', gelProgress = 85, gelRunning = false, uvOn = true, cycCount = 10;

  function refreshPcrUI() {
    const st = PCR_INFO[curPcrStep];
    heatBlock.material.emissive.setHex(st.heatCol);
    const scrMap = {
      denaturasi: ['95°C', 'DENATURASI', '#ef4444'],
      annealing:  ['55°C', 'ANNEALING', '#38bdf8'],
      ekstensi:   ['72°C', 'EKSTENSI Taq', '#22c55e']
    }[curPcrStep];
    pcrScreen.material.map = makePcrScreenTex(...scrMap);
    pcrScreen.material.needsUpdate = true;
    strandTop.position.y = st.gap;
    strandBot.position.y = -st.gap;
    primerA.visible = st.primVis; primerB.visible = st.primVis;
    primerA.position.set(-0.36, 0.72 + st.gap - 0.08, 0);
    primerB.position.set(0.36, 0.56 - st.gap + 0.08, 0);
    taqPoly.visible = st.taqVis;
    taqPoly.position.set(0.08, 0.64, 0.10);

    const visibleCopies = Math.min(16, Math.max(2, Math.round((cycCount / 30) * 16)));
    ampliconCloud.children.forEach((m, idx) => { m.visible = idx < visibleCopies; });

    bandItems.forEach((b) => {
      const travel = (gelProgress / 100) * b.speed * 1.65;
      b.mesh.position.z = -0.92 + travel;
      b.bMat.emissiveIntensity = uvOn ? 0.92 : 0.18;
    });
    gelSlab.material.color.setHex(uvOn ? 0x082f49 : 0x334155);

    const copies = Math.pow(2, cycCount).toLocaleString('id-ID');
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rpc-step', st.label);
    set('rpc-copy', `2^${cycCount} = ${copies} salinan`);
    set('rpc-gel', gelProgress < 20
      ? 'Pita DNA masih di dekat sumuran Katoda (–).'
      : 'Pita sampel TKP (750 bp & 250 bp) sejajar identik dengan Tersangka B!');
    const og = document.getElementById('o-gel'); if (og) og.textContent = `${Math.round(gelProgress)}%`;
    const oc = document.getElementById('o-cyc'); if (oc) oc.textContent = `${cycCount} siklus`;
  }

  refreshPcrUI();
  document.querySelectorAll('[data-pcrstep]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-pcrstep]').forEach((b) => b.classList.remove('primary'));
      btn.classList.add('primary');
      curPcrStep = btn.dataset.pcrstep;
      refreshPcrUI();
    });
  });

  const btnRunGel = document.getElementById('btn-run-gel');
  if (btnRunGel) {
    btnRunGel.addEventListener('click', () => {
      gelRunning = !gelRunning;
      if (gelRunning && gelProgress >= 98) gelProgress = 0;
      btnRunGel.textContent = gelRunning ? '⏸ Jeda Elektroforesis' : '⚡ Jalankan Elektroforesis (100 V)';
    });
  }
  const btnUvGel = document.getElementById('btn-uv-gel');
  if (btnUvGel) {
    btnUvGel.addEventListener('click', () => {
      uvOn = !uvOn;
      btnUvGel.classList.toggle('primary', uvOn);
      refreshPcrUI();
    });
  }
  document.getElementById('sl-gel')?.addEventListener('input', (e) => {
    gelRunning = false;
    if (btnRunGel) btnRunGel.textContent = '⚡ Jalankan Elektroforesis (100 V)';
    gelProgress = Number(e.target.value);
    refreshPcrUI();
  });
  document.getElementById('sl-cyc')?.addEventListener('input', (e) => {
    cycCount = Number(e.target.value);
    refreshPcrUI();
  });

  let lastPcrT = null;
  vPcr.onFrame((t) => {
    const dt = lastPcrT === null ? 0 : Math.min(0.05, Math.max(0, t - lastPcrT));
    lastPcrT = t;
    if (gelRunning && dt > 0) {
      gelProgress = Math.min(100, gelProgress + dt * 18);
      const sl = document.getElementById('sl-gel');
      if (sl) sl.value = Math.round(gelProgress);
      if (gelProgress >= 100) {
        gelRunning = false;
        if (btnRunGel) btnRunGel.textContent = '⚡ Jalankan Elektroforesis (100 V)';
      }
      refreshPcrUI();
    }
    if (taqPoly.visible) {
      taqPoly.position.x = -0.25 + ((t * 0.45) % 1) * 0.65;
    }
  });
});
