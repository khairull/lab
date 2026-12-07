/* =========================================================================
   LAB KIMIA XII — Adegan 3D Benzena & Turunannya (Real PBR Lab)
   1. Struktur Kekule I/II vs Hibrida Resonansi Awan Elektron Pi 3D
   2. Cincin Disubstitusi Orto (1,2), Meta (1,3), Para (1,4) 3D
   3. Animasi Substitusi Elektrofilik Aromatik 3D (Halogenasi/Nitrasi/Alkilasi/Sulfonasi)
   4. Atlas 3D 6 Turunan Benzena Penting
   ========================================================================= */
Chem3D.ready(function ({
  THREE, createViewer, makeChemMaterial, makeAtom, makeBond, makeShowcasePedestal
}) {

  function makeBenzeneCore(parent, bondMode = 'hibrida', rRing = 1.35) {
    const cPos = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const p = new THREE.Vector3(Math.cos(a) * rRing, 0, Math.sin(a) * rRing);
      cPos.push(p);
      const c = makeAtom('C', 0.92); c.position.copy(p);
      parent.add(c);
    }
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      let ord = 1;
      if (bondMode === 'kek1' && i % 2 === 0) ord = 2;
      if (bondMode === 'kek2' && i % 2 === 1) ord = 2;
      parent.add(makeBond(cPos[i], cPos[j], ord, { radius: 0.062 }));
    }
    if (bondMode === 'hibrida') {
      const torusMat = makeChemMaterial('electronCloud', { color: 0xa78bfa, opacity: 0.42 });
      [-0.36, 0.36].forEach((yOff) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(rRing * 0.92, 0.14, 16, 48), torusMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = yOff;
        parent.add(ring);
      });
    }
    return cPos;
  }

  /* =======================================================================
     TAB 1: RESONANSI ELEKTRON PI 3D (KEKULE VS HIBRIDA)
     ======================================================================= */
  const vRs = createViewer({
    stage: 'stage-resonansi',
    dissectable: false,
    cam: { pos: [0, 2.2, 5.8], target: [0, -0.1, 0] },
    badge: '⬡ Benzena C₆H₆ 3D · Hibrida resonansi 6 elektron π di atas & bawah cincin'
  });

  if (vRs) {
    vRs.modelRoot.add(makeShowcasePedestal(2.8));
    const rsGrp = new THREE.Group();
    rsGrp.position.y = 0.05;
    vRs.modelRoot.add(rsGrp);

    let rsMode = 'hibrida';
    function renderRs() {
      while (rsGrp.children.length) rsGrp.remove(rsGrp.children[0]);
      const cPos = makeBenzeneCore(rsGrp, rsMode, 1.38);
      cPos.forEach((p) => {
        const hp = p.clone().multiplyScalar(1.66);
        const h = makeAtom('H', 0.78); h.position.copy(hp);
        rsGrp.add(h, makeBond(p, hp, 1, { radius: 0.05 }));
      });

      if (rsMode === 'hibrida') {
        document.getElementById('rrs-len').textContent = 'Semua 6 ikatan identik 1,39 Å (Orde 1,5)';
        document.getElementById('rrs-pi').textContent = '6 elektron π terdelokalisasi merata di atas & bawah cincin';
      } else {
        document.getElementById('rrs-len').textContent = 'Model Kekulé (selang-seling tunggal 1,54 Å & rangkap 1,34 Å)';
        document.getElementById('rrs-pi').textContent = '3 ikatan π terlokalisasi beresonansi cepat';
      }
    }

    document.querySelectorAll('#rs-seg button').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#rs-seg button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        rsMode = btn.dataset.rs;
        renderRs();
      });
    });

    renderRs();
    vRs.onFrame((t) => { rsGrp.rotation.y = t * 0.32; });
    vRs.finalize();
  }

  /* =======================================================================
     TAB 2: TATA NAMA ORTO - META - PARA 3D
     ======================================================================= */
  const vOm = createViewer({
    stage: 'stage-omp',
    dissectable: false,
    cam: { pos: [0, 2.4, 6.2], target: [0, -0.05, 0] },
    badge: '📍 Posisi Orto (1,2) · Meta (1,3) · Para (1,4) pada Cincin Benzena'
  });

  if (vOm) {
    vOm.modelRoot.add(makeShowcasePedestal(2.9));
    const omGrp = new THREE.Group();
    vOm.modelRoot.add(omGrp);

    const SUB_META = {
      ch3: { col: '#22c55e', sym: 'C', iupac: 'dimetilbenzena', triv: 'xilena (dimetilbenzena)' },
      cl:  { col: '#10b981', sym: 'Cl', iupac: 'diklorobenzena', triv: 'diklorobenzena' },
      no2: { col: '#f97316', sym: 'N', iupac: 'dinitrobenzena', triv: 'dinitrobenzena' },
      oh:  { col: '#ef4444', sym: 'O', iupac: 'benzenadiol', triv: 'dihidroksibenzena' }
    };

    let subKey = 'ch3', posKey = 'orto';

    function renderOm() {
      while (omGrp.children.length) omGrp.remove(omGrp.children[0]);
      const cPos = makeBenzeneCore(omGrp, 'hibrida', 1.32);
      const secondIdx = posKey === 'orto' ? 1 : posKey === 'meta' ? 2 : 3;
      const m = SUB_META[subKey];

      cPos.forEach((p, idx) => {
        const isSub = idx === 0 || idx === secondIdx;
        const hp = p.clone().multiplyScalar(isSub ? 1.72 : 1.56);
        const atom = makeAtom(isSub ? m.sym : 'H', isSub ? 1.05 : 0.72, isSub ? m.col : null);
        atom.position.copy(hp);
        omGrp.add(atom, makeBond(p, hp, 1, { radius: isSub ? 0.068 : 0.045 }));
      });

      const num = posKey === 'orto' ? '1,2' : posKey === 'meta' ? '1,3' : '1,4';
      const pref = posKey === 'orto' ? 'o' : posKey === 'meta' ? 'm' : 'p';
      const angTxt = posKey === 'orto' ? '60° (bersebelahan pada C1 & C2)' : posKey === 'meta' ? '120° (berselang 1 atom, C1 & C3)' : '180° (berseberangan simetris, C1 & C4)';

      document.getElementById('rom-iupac').textContent = `${num}-${m.iupac}`;
      document.getElementById('rom-triv').textContent = `${pref}-${m.triv}`;
      document.getElementById('rom-sudut').textContent = angTxt;
    }

    document.getElementById('om-sub').addEventListener('change', (e) => { subKey = e.target.value; renderOm(); });
    document.querySelectorAll('#om-pos button').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#om-pos button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        posKey = btn.dataset.pos;
        renderOm();
      });
    });

    renderOm();
    vOm.onFrame((t) => { omGrp.rotation.y = Math.sin(t * 0.4) * 0.35; });
    vOm.finalize();
  }

  /* =======================================================================
     TAB 3: SUBSTITUSI ELEKTROFILIK AROMATIK 3D
     ======================================================================= */
  const vSb = createViewer({
    stage: 'stage-sub',
    dissectable: false,
    cam: { pos: [0, 2.2, 6.5], target: [0, -0.05, 0] },
    badge: '⚗️ Substitusi Elektrofilik 3D · Geser progres 0% → 50% (Ion Arenium) → 100%'
  });

  if (vSb) {
    vSb.modelRoot.add(makeShowcasePedestal(3.0));
    const sbGrp = new THREE.Group();
    vSb.modelRoot.add(sbGrp);

    const SUB_RX = {
      halogen:   { col: '#22c55e', sym: 'Cl', eq: 'C₆H₆ + Cl₂ —(FeCl₃)→ C₆H₅Cl + HCl', el: 'Ion Kloronium (Cl⁺)', prod: 'Klorobenzena + HCl' },
      nitrasi:   { col: '#f97316', sym: 'N',  eq: 'C₆H₆ + HNO₃ —(H₂SO₄)→ C₆H₅NO₂ + H₂O', el: 'Ion Nitronium (NO₂⁺)', prod: 'Nitrobenzena + H₂O' },
      alkilasi:  { col: '#38bdf8', sym: 'C',  eq: 'C₆H₆ + CH₃Cl —(AlCl₃)→ C₆H₅CH₃ + HCl', el: 'Karbokation Metil (CH₃⁺)', prod: 'Toluena + HCl' },
      sulfonasi: { col: '#eab308', sym: 'S',  eq: 'C₆H₆ + SO₃ —(H₂SO₄)→ C₆H₅SO₃H', el: 'Sulfur Trioksida (SO₃)', prod: 'Asam Benzenasulfonat' }
    };
    let sbKey = 'halogen', sbProg = 1.0;

    function renderSb() {
      while (sbGrp.children.length) sbGrp.remove(sbGrp.children[0]);
      const cPos = makeBenzeneCore(sbGrp, sbProg > 0.25 && sbProg < 0.78 ? 'kek1' : 'hibrida', 1.32);

      // 5 hidrogen C2..C6 tetap
      for (let i = 1; i < 6; i++) {
        const hp = cPos[i].clone().multiplyScalar(1.56);
        const h = makeAtom('H', 0.72); h.position.copy(hp);
        sbGrp.add(h, makeBond(cPos[i], hp, 1, { radius: 0.045 }));
      }

      // Di C0: hidrogen keluar menjauh saat sbProg > 0.5, elektrofil masuk mendekat
      const m = SUB_RX[sbKey];
      const hExit = cPos[0].clone().multiplyScalar(1.56 + sbProg * 1.45);
      hExit.y += Math.sin(sbProg * Math.PI) * 0.65;
      const h0 = makeAtom('H', 0.74); h0.position.copy(hExit);
      sbGrp.add(h0);
      if (sbProg < 0.72) sbGrp.add(makeBond(cPos[0], hExit, 1, { radius: 0.045 }));

      const eEnter = cPos[0].clone().multiplyScalar(THREE.MathUtils.lerp(2.7, 1.72, sbProg));
      eEnter.y -= Math.sin((1 - sbProg) * Math.PI * 0.5) * 0.55;
      const elAtom = makeAtom(m.sym, 1.08, m.col); elAtom.position.copy(eEnter);
      sbGrp.add(elAtom);
      if (sbProg > 0.35) sbGrp.add(makeBond(cPos[0], eEnter, 1, { radius: 0.068 }));

      document.getElementById('o-sbprog').textContent = Math.round(sbProg * 100) + '%';
      document.getElementById('rsb-eq').textContent = m.eq;
      document.getElementById('rsb-elek').textContent = m.el;
      document.getElementById('rsb-prod').textContent = m.prod;
    }

    document.getElementById('sb-sel').addEventListener('change', (e) => { sbKey = e.target.value; renderSb(); });
    document.getElementById('sb-prog').addEventListener('input', (e) => { sbProg = Number(e.target.value) / 100; renderSb(); });
    renderSb();
    vSb.onFrame((t) => { sbGrp.rotation.y = Math.sin(t * 0.35) * 0.35; });
    vSb.finalize();
  }

  /* =======================================================================
     TAB 4: ATLAS 3D 6 TURUNAN BENZENA PENTING
     ======================================================================= */
  const vTb = createViewer({
    stage: 'stage-turunan',
    dissectable: false,
    cam: { pos: [0, 2.2, 6.4], target: [0, -0.05, 0] },
    badge: '💊 Turunan Benzena 3D · Struktur molekul & aspek K3 penggunaan'
  });

  if (vTb) {
    vTb.modelRoot.add(makeShowcasePedestal(2.9));
    const tbGrp = new THREE.Group();
    vTb.modelRoot.add(tbGrp);

    const TURUNAN = {
      fenol:   { nama: 'Fenol (Hidroksibenzena · –OH)', sifat: 'Asam lemah (Ka ≈ 10⁻¹⁰); larut dalam NaOH', guna: 'Antiseptik karbol & resin bakelit; korosif kuat pada kulit', extra: [['O', 1.72, '#ef4444'], ['H', 2.35, '#f8fafc']] },
      toluena: { nama: 'Toluena (Metilbenzena · –CH₃)', sifat: 'Cairan non-polar mudah menguap (t.d. 111 °C)', guna: 'Pelarut cat/lem, pembuat bahan peledak TNT; uap neurotoksik', extra: [['C', 1.72, '#475569'], ['H', 2.35, '#f8fafc']] },
      anilina: { nama: 'Anilina (Aminobenzena · –NH₂)', sifat: 'Basa lemah; larut dalam HCl membentuk garam', guna: 'Bahan baku zat warna tekstil azo & poliuretan; beracun lewat kulit', extra: [['N', 1.72, '#3b82f6'], ['H', 2.35, '#f8fafc']] },
      benzoat: { nama: 'Asam Benzoat (–COOH)', sifat: 'Kristal putih asam lemah; garam Na-nya mudah larut air', guna: 'Natrium benzoat dipakai sebagai pengawet minuman & saus', extra: [['C', 1.65, '#475569'], ['O', 2.35, '#ef4444']] },
      nitro:   { nama: 'Nitrobenzena (–NO₂)', sifat: 'Cairan kuning berminyak berbau almond khas', guna: 'Bahan baku anilina & parasetamol; toksik terhadap darah (methemoglobinemia)', extra: [['N', 1.68, '#3b82f6'], ['O', 2.38, '#f97316']] },
      aspirin: { nama: 'Aspirin (Asam Asetilsalisilat · –COOH & –OCOCH₃)', sifat: 'Ester dari asam salisilat & anhidrida asetat', guna: 'Obat analgesik-antipiretik pereda nyeri, demam & anti-pembekuan darah', extra: [['C', 1.72, '#475569'], ['O', 2.38, '#ef4444']] }
    };

    function renderTb(k) {
      while (tbGrp.children.length) tbGrp.remove(tbGrp.children[0]);
      const cPos = makeBenzeneCore(tbGrp, 'hibrida', 1.28);
      const m = TURUNAN[k];

      for (let i = 1; i < 6; i++) {
        if (k === 'aspirin' && i === 1) continue;
        const hp = cPos[i].clone().multiplyScalar(1.56);
        const h = makeAtom('H', 0.72); h.position.copy(hp);
        tbGrp.add(h, makeBond(cPos[i], hp, 1, { radius: 0.045 }));
      }
      // Gugus utama di C0
      const dir0 = cPos[0].clone().normalize();
      let prev = cPos[0];
      m.extra.forEach(([sym, dist, col]) => {
        const pt = dir0.clone().multiplyScalar(dist);
        const at = makeAtom(sym, 0.95, col); at.position.copy(pt);
        tbGrp.add(at, makeBond(prev, pt, 1, { radius: 0.062 }));
        prev = pt;
      });
      if (k === 'aspirin') {
        const dir1 = cPos[1].clone().normalize();
        const o1 = dir1.clone().multiplyScalar(1.75);
        const c2 = dir1.clone().multiplyScalar(2.45);
        const aO = makeAtom('O', 0.92, '#ef4444'); aO.position.copy(o1);
        const aC = makeAtom('C', 0.92, '#22c55e'); aC.position.copy(c2);
        tbGrp.add(aO, aC, makeBond(cPos[1], o1, 1), makeBond(o1, c2, 1));
      }

      document.getElementById('rtb-nama').textContent = m.nama;
      document.getElementById('rtb-sifat').textContent = m.sifat;
      document.getElementById('rtb-guna').textContent = m.guna;
    }

    document.getElementById('tb-sel').addEventListener('change', (e) => renderTb(e.target.value));
    renderTb('fenol');
    vTb.onFrame((t) => { tbGrp.rotation.y = t * 0.3; });
    vTb.finalize();
  }
});
