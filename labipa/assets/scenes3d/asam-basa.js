/* =========================================================================
   LAB IPA 3D — ASAM, BASA, DAN INDIKATOR (Kelas IX · Kimia)
   1. Rak 6 Tabung Reaksi 3D (Lakmus Biru, Lakmus Merah, Kubis Ungu, Universal)
   2. Bejana Ion H+ vs OH- & Skala pH 3D (0..14)
   3. Buret Titrasi 3D (NaOH + HCl + Fenolftalein + Kurva pH)
   ========================================================================= */
import { IPA3D } from '../ipa3d-engine.js?v=5';

IPA3D.ready(function ({ THREE, createViewer, makeMaterial, loadLabGLB, makeGraduatedBeaker }) {
  const MOD = '../../assets/models/lab/';
  const glassM = makeMaterial('glassLab', { transparent: true, opacity: 0.28 });

  /* =======================================================================
     1. RAK 6 TABUNG REAKSI 3D
     ======================================================================= */
  const vInd = createViewer({
    stage: 'stage-indikator',
    dissectable: false,
    badge: '🌈 Rak 6 Tabung Reaksi 3D · Klik tabung untuk menguji indikator',
    cam: { pos: [0, 1.55, 6.4], target: [0, 0.15, 0] }
  });

  const woodMat = makeMaterial('woodOak');
  const rackBench = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 2.2), makeMaterial('woodBench')); rackBench.position.y = -0.96;
  const rackBot = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.2), woodMat); rackBot.position.y = -0.82;
  const rackTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.10, 1.05), woodMat); rackTop.position.y = 0.25;
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.15, 12), woodMat); postL.position.set(-2.6, -0.28, 0);
  const postR = postL.clone(); postR.position.set(2.6, -0.28, 0);
  vInd.modelRoot.add(rackBench, rackBot, rackTop, postL, postR);

  const SOLUTIONS = [
    { name: 'Air Jeruk Nipis', ph: 2.2, sifat: 'Asam Kuat', baseCol: 0xfef9c3 },
    { name: 'Cuka (Asam Asetat)', ph: 3.0, sifat: 'Asam Lemah', baseCol: 0xf8fafc },
    { name: 'Air Murni', ph: 7.0, sifat: 'Netral', baseCol: 0xe0f2fe },
    { name: 'Soda Kue', ph: 8.5, sifat: 'Basa Lemah', baseCol: 0xf1f5f9 },
    { name: 'Air Sabun', ph: 10.2, sifat: 'Basa', baseCol: 0xe2e8f0 },
    { name: 'Pembersih Lantai', ph: 12.5, sifat: 'Basa Kuat', baseCol: 0xdbeafe }
  ];

  const tubes = [];
  const tubeGeo = new THREE.CylinderGeometry(0.24, 0.24, 1.65, 22, 1, true);
  const liqGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.88, 20);

  const TUBE_LABELS = ['Jeruk', 'Cuka', 'Air', 'Soda', 'Sabun', 'NaOH'];
  SOLUTIONS.forEach((sol, idx) => {
    const x = (idx - 2.5) * 0.88;
    const grp = new THREE.Group();
    const glassFb = new THREE.Mesh(tubeGeo, glassM);
    glassFb.position.y = 0.08;
    const liqMat = new THREE.MeshPhysicalMaterial({ color: sol.baseCol, transparent: true, opacity: 0.86, roughness: 0.14, clearcoat: 0.7 });
    const liq = new THREE.Mesh(liqGeo, liqMat);
    liq.position.y = -0.26;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.02), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
    strip.position.set(0, 0.42, 0.05);
    strip.visible = false;
    grp.add(glassFb, liq, strip);
    loadLabGLB(MOD + 'glass_test_tube.glb', { size: 1.68, center: true, glassOverride: true }).then((tb) => {
      tb.position.y = 0.08;
      grp.remove(glassFb);
      grp.add(tb);
    });
    grp.position.set(x, 0, 0);
    grp.userData.solIdx = idx;
    vInd.modelRoot.add(grp);
    vInd.addFloatingLabel(TUBE_LABELS[idx], grp, 1.12);
    tubes.push({ grp, liqMat, strip, tested: false });
  });

  let curInd = 'lakmus-biru';

  function indicatorResult(ind, ph) {
    if (ind === 'lakmus-biru') {
      return ph < 7 ? { text: 'Berubah Merah', hex: 0xef4444, strip: true } : { text: 'Tetap Biru', hex: 0x2563eb, strip: true };
    }
    if (ind === 'lakmus-merah') {
      return ph > 7 ? { text: 'Berubah Biru', hex: 0x2563eb, strip: true } : { text: 'Tetap Merah', hex: 0xef4444, strip: true };
    }
    if (ind === 'kubis') {
      if (ph < 3) return { text: 'Merah Terang', hex: 0xdc2626, strip: false };
      if (ph < 6) return { text: 'Merah Muda', hex: 0xf472b6, strip: false };
      if (ph === 7) return { text: 'Ungu', hex: 0x7e22ce, strip: false };
      if (ph < 10) return { text: 'Biru Kehijauan', hex: 0x0d9488, strip: false };
      if (ph < 12) return { text: 'Hijau', hex: 0x16a34a, strip: false };
      return { text: 'Kuning', hex: 0xeab308, strip: false };
    }
    // universal
    if (ph < 3) return { text: 'Merah (pH ~2)', hex: 0xdc2626, strip: false };
    if (ph < 5) return { text: 'Jingga (pH ~3)', hex: 0xf97316, strip: false };
    if (ph === 7) return { text: 'Hijau (pH 7)', hex: 0x16a34a, strip: false };
    if (ph < 10) return { text: 'Biru Muda (pH ~8,5)', hex: 0x0ea5e9, strip: false };
    if (ph < 12) return { text: 'Biru Tua (pH ~10)', hex: 0x1d4ed8, strip: false };
    return { text: 'Ungu Pekat (pH ~12,5)', hex: 0x6d28d9, strip: false };
  }

  function testTube(idx) {
    const sol = SOLUTIONS[idx];
    const tb = tubes[idx];
    const res = indicatorResult(curInd, sol.ph);
    tb.tested = true;
    if (res.strip) {
      tb.strip.visible = true;
      tb.strip.material.color.setHex(res.hex);
      tb.liqMat.color.setHex(sol.baseCol);
    } else {
      tb.strip.visible = false;
      tb.liqMat.color.setHex(res.hex);
    }
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('rab-lar', sol.name);
    set('rab-warna', res.text);
    set('rab-sifat', `${sol.sifat} (pH ≈ ${sol.ph.toString().replace('.', ',')})`);
    set('ab-status', `Diuji: ${sol.name} → ${res.text} (${sol.sifat}).`);
  }

  function resetTubes() {
    tubes.forEach((tb, i) => {
      tb.tested = false;
      tb.strip.visible = false;
      tb.liqMat.color.setHex(SOLUTIONS[i].baseCol);
    });
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('rab-lar', '–'); set('rab-warna', '–'); set('rab-sifat', '–');
    set('ab-status', 'Pilih indikator lalu ketuk salah satu tabung.');
  }

  document.querySelectorAll('#ab-ind button').forEach((b) => b.addEventListener('click', () => {
    curInd = b.getAttribute('data-i');
    document.querySelectorAll('#ab-ind button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    resetTubes();
  }));
  document.querySelectorAll('#ab-lar button').forEach((b) => b.addEventListener('click', () => testTube(Number(b.getAttribute('data-l')))));
  document.getElementById('ab-all')?.addEventListener('click', () => SOLUTIONS.forEach((_, i) => testTube(i)));
  document.getElementById('ab-reset')?.addEventListener('click', resetTubes);

  vInd.onClick((ray) => {
    for (let i = 0; i < tubes.length; i++) {
      if (ray.intersectObject(tubes[i].grp, true).length) { testTube(i); break; }
    }
  });

  /* =======================================================================
     2. SKALA pH & ION H+ vs OH- 3D
     ======================================================================= */
  const vPh = createViewer({
    stage: 'stage-skala-ph',
    dissectable: false,
    badge: '📊 Bejana Ion H⁺ (Merah) vs OH⁻ (Biru) & pH Meter 3D',
    cam: { pos: [0.3, 1.65, 6.2], target: [0, -0.25, 0] }
  });

  const phHotplate = new THREE.Group();
  loadLabGLB(MOD + 'hotplate_stirrer.glb', { size: 2.55, anchorBottom: true }).then((hp) => {
    const h = new THREE.Box3().setFromObject(hp).getSize(new THREE.Vector3()).y;
    hp.position.set(0, -0.90 - h, 0.1);
    phHotplate.add(hp);
  });
  const phBeaker = makeGraduatedBeaker({ radius: 0.96, height: 1.80, opacity: 0.28 });
  phBeaker.position.y = -0.90;
  const phLiqMat = new THREE.MeshPhysicalMaterial({ color: 0x16a34a, transparent: true, opacity: 0.25, roughness: 0.1, depthWrite: false });
  const phLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.90, 1.48, 26), phLiqMat);
  phLiq.position.y = -0.14;
  const phProbe = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 1.88, 12), makeMaterial('bakelite'));
  phProbe.position.set(0.58, 0.36, 0);
  const phArm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.06), makeMaterial('steelPolished'));
  phArm.position.set(0.95, 1.24, 0);
  vPh.modelRoot.add(phHotplate, phBeaker, phLiq, phProbe, phArm);

  const ions = [];
  const hMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.7 });
  const ohMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.7 });
  for (let i = 0; i < 32; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), i < 16 ? hMat : ohMat);
    const pos = new THREE.Vector3((Math.random() - 0.5) * 1.3, -0.7 + Math.random() * 1.15, (Math.random() - 0.5) * 1.3);
    const vel = new THREE.Vector3((Math.random() - 0.5) * 1.3, (Math.random() - 0.5) * 1.3, (Math.random() - 0.5) * 1.3);
    m.position.copy(pos);
    vPh.modelRoot.add(m);
    ions.push({ mesh: m, pos, vel });
  }

  const slPh = document.getElementById('ph-sl');
  function updatePhUI() {
    const ph = slPh ? Number(slPh.value) : 7;
    const hCount = Math.max(1, Math.min(31, Math.round(31 - (ph / 14) * 30)));
    ions.forEach((ion, idx) => { ion.mesh.material = idx < hCount ? hMat : ohMat; });

    const hueCol = ph < 3 ? 0xdc2626 : (ph < 6 ? 0xf97316 : (ph <= 7.5 ? 0x16a34a : (ph < 10.5 ? 0x0ea5e9 : 0x6d28d9)));
    phLiqMat.color.setHex(hueCol);

    const hPct = Math.round((hCount / 32) * 100);
    const cls = ph < 3 ? 'Asam Kuat' : (ph < 7 ? 'Asam Lemah' : (ph === 7 ? 'Netral' : (ph < 11 ? 'Basa Lemah' : 'Basa Kuat')));
    const ex = ph <= 1.5 ? 'Asam Lambung (HCl)' : (ph <= 3 ? 'Air Jeruk / Cuka' : (ph < 7 ? 'Hujan Asam / Susu' : (ph === 7 ? 'Air Murni' : (ph <= 9 ? 'Soda Kue' : (ph <= 11.5 ? 'Air Sabun' : 'Pembersih Lantai (NaOH)')))));

    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('o-phsl', 'pH ' + ph.toFixed(1).replace('.', ','));
    set('rph-cls', cls); set('rph-ex', ex);
    set('rph-h', hPct + '%'); set('rph-oh', (100 - hPct) + '%');
  }
  slPh?.addEventListener('input', updatePhUI);
  updatePhUI();

  let lastPht = null;
  vPh.onFrame((tNow) => {
    if (lastPht === null) lastPht = tNow;
    const dt = Math.min(0.04, Math.max(0.001, tNow - lastPht));
    lastPht = tNow;
    ions.forEach((ion) => {
      ion.pos.addScaledVector(ion.vel, dt);
      if (ion.pos.y < -0.78) { ion.pos.y = -0.78; ion.vel.y = Math.abs(ion.vel.y); }
      if (ion.pos.y > 0.52) { ion.pos.y = 0.52; ion.vel.y = -Math.abs(ion.vel.y); }
      const r = Math.hypot(ion.pos.x, ion.pos.z);
      if (r > 0.78) {
        const nx = ion.pos.x / r, nz = ion.pos.z / r;
        ion.pos.x = nx * 0.78; ion.pos.z = nz * 0.78;
        const dot = ion.vel.x * nx + ion.vel.z * nz;
        ion.vel.x -= 2 * dot * nx; ion.vel.z -= 2 * dot * nz;
      }
      ion.mesh.position.copy(ion.pos);
    });
  });

  /* =======================================================================
     3. TITRASI NETRALISASI 3D
     ======================================================================= */
  const vTit = createViewer({
    stage: 'stage-titrasi',
    dissectable: false,
    badge: '💧 Titrasi Netralisasi 3D · Buret NaOH → HCl + Fenolftalein',
    cam: { pos: [0.35, 0.92, 5.45], target: [-0.08, 0.28, 0] }
  });

  let dropStartY = 0.02;
  const titBench = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 2.2), makeMaterial('woodBench')); titBench.position.y = -1.16;
  const standBaseFb = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 1.3), makeMaterial('castIron')); standBaseFb.position.y = -1.02;
  const standRodFb = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 12), makeMaterial('steelPolished')); standRodFb.position.set(-0.65, 0.4, 0);
  const buretteFb = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.025, 1.85, 16), glassM); buretteFb.position.set(0, 0.98, 0);
  const standGrp = new THREE.Group();
  standGrp.add(standBaseFb, standRodFb, buretteFb);
  loadLabGLB(MOD + 'burette_stand.glb', { size: 3.25, anchorBottom: true }).then((bs) => {
    bs.rotation.y = Math.PI / 2;
    bs.position.set(0.0, -1.09, 0);
    standGrp.add(bs);
    bs.updateMatrixWorld(true);

    // Pindai vertex bagian atas buret (15% teratas) untuk sumbu kaca buret,
    // lalu cari vertex terendah tepat di sekitar sumbu itu (ujung runcing buret).
    const box = new THREE.Box3().setFromObject(bs);
    const spanY = box.max.y - box.min.y;
    const topCut = box.max.y - 0.15 * spanY;
    const baseCut = box.min.y + 0.35;
    const vTmp = new THREE.Vector3();
    let sumX = 0, sumZ = 0, cnt = 0;

    bs.traverse((o) => {
      if (!o.isMesh || !o.geometry?.attributes?.position) return;
      const pos = o.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        vTmp.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        if (vTmp.y > topCut) {
          sumX += vTmp.x;
          sumZ += vTmp.z;
          cnt++;
        }
      }
    });

    if (cnt > 0) {
      const burX = sumX / cnt;
      const burZ = sumZ / cnt;
      let tipY = Infinity;
      bs.traverse((o) => {
        if (!o.isMesh || !o.geometry?.attributes?.position) return;
        const pos = o.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          vTmp.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
          if (vTmp.y > baseCut && Math.hypot(vTmp.x - burX, vTmp.z - burZ) < 0.08) {
            if (vTmp.y < tipY) tipY = vTmp.y;
          }
        }
      });
      bs.position.x -= burX;
      bs.position.z -= burZ;
      if (Number.isFinite(tipY)) dropStartY = tipY - 0.012;
    }

    standGrp.remove(standBaseFb, standRodFb, buretteFb);
  });

  const titFlaskFb = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 0.74, 24, 1, true), glassM); titFlaskFb.position.set(0.0, -0.59, 0);
  const titFlaskGrp = new THREE.Group();
  titFlaskGrp.add(titFlaskFb);
  loadLabGLB(MOD + 'erlenmeyer_flask.glb', { size: 0.78, anchorBottom: true, glassOverride: true }).then((fl) => {
    fl.position.set(0.0, -0.96, 0);
    titFlaskGrp.remove(titFlaskFb);
    titFlaskGrp.add(fl);
  });

  const titLiqMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.74, roughness: 0.08, clearcoat: 0.65 });
  const titLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 0.20, 22), titLiqMat);
  titLiq.position.set(0.0, -0.83, 0);

  const dropMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.88,
    roughness: 0.05,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04
  });
  const tipMeniscus = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), dropMat);
  tipMeniscus.scale.set(0.85, 1.3, 0.85);
  tipMeniscus.position.set(0, dropStartY, 0);
  tipMeniscus.visible = false;

  const titDrops = [0, 1].map(() => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), dropMat);
    d.scale.set(0.76, 1.42, 0.76);
    d.position.set(0, dropStartY, 0);
    d.visible = false;
    return d;
  });

  const titRippleMat = new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
  const titRipple = new THREE.Mesh(new THREE.RingGeometry(0.035, 0.068, 24), titRippleMat);
  titRipple.rotation.x = -Math.PI / 2; titRipple.position.set(0, -0.72, 0); titRipple.visible = false;
  vTit.modelRoot.add(titBench, standGrp, titFlaskGrp, titLiq, tipMeniscus, ...titDrops, titRipple);

  const slTit = document.getElementById('tit-v');
  const cTit = document.getElementById('g-titrasi');
  const ctxTit = cTit ? cTit.getContext('2d') : null;
  let titAuto = false, titVol = 0;
  let liqTopY = -0.73;

  function calcTitrationPH(v) {
    // 25 mL HCl 0.1 M dititrasi NaOH 0.1 M
    if (v < 24.9) {
      const h = ((25 - v) * 0.1) / (25 + v);
      return Math.max(1, -Math.log10(h));
    }
    if (v <= 25.1) return 7.0;
    const oh = ((v - 25) * 0.1) / (25 + v);
    return Math.min(13, 14 + Math.log10(oh));
  }

  function updateTitration() {
    const ph = calcTitrationPH(titVol);
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('o-titv', Math.round(titVol) + ' mL');
    set('rtit-ph', 'pH ' + ph.toFixed(1).replace('.', ','));

    const hFrac = 1 + (titVol / 50) * 0.45;
    const rFrac = 1 + (titVol / 50) * 0.08;
    titLiq.scale.set(rFrac, hFrac, rFrac);
    titLiq.position.y = -0.93 + 0.10 * hFrac;
    liqTopY = -0.93 + 0.20 * hFrac;

    if (ph < 6.8) {
      titLiqMat.color.setHex(0xf8fafc);
      set('rtit-col', 'Bening (Tak Berwarna)');
    } else if (ph < 8.2) {
      titLiqMat.color.setHex(0xfbcfe8);
      set('rtit-col', 'Mulai Merah Muda Samar');
    } else {
      titLiqMat.color.setHex(0xec4899);
      set('rtit-col', 'Magenta Cerah (Basa)');
    }

    if (ctxTit) {
      const w = cTit.width, h = cTit.height;
      ctxTit.fillStyle = '#07101f'; ctxTit.fillRect(0, 0, w, h);
      ctxTit.strokeStyle = 'rgba(148,163,184,0.22)';
      ctxTit.beginPath(); ctxTit.moveTo(48, 16); ctxTit.lineTo(48, h - 26); ctxTit.lineTo(w - 18, h - 26); ctxTit.stroke();
      ctxTit.fillStyle = '#94a3b8'; ctxTit.font = '12px JetBrains Mono, monospace';
      ctxTit.fillText('pH', 14, 22); ctxTit.fillText('NaOH (mL)', w - 76, h - 8);

      const toX = (vv) => 48 + (vv / 50) * (w - 72);
      const toY = (pp) => (h - 26) - (pp / 14) * (h - 46);
      ctxTit.strokeStyle = '#f472b6'; ctxTit.lineWidth = 3;
      ctxTit.beginPath();
      for (let vv = 0; vv <= 50; vv += 0.5) {
        const pp = calcTitrationPH(vv);
        if (vv === 0) ctxTit.moveTo(toX(vv), toY(pp)); else ctxTit.lineTo(toX(vv), toY(pp));
      }
      ctxTit.stroke();
      ctxTit.fillStyle = '#2dd4bf';
      ctxTit.beginPath(); ctxTit.arc(toX(titVol), toY(ph), 6, 0, Math.PI * 2); ctxTit.fill();
    }
  }

  slTit?.addEventListener('input', () => { titAuto = false; titVol = Number(slTit.value); updateTitration(); });
  document.getElementById('tit-auto')?.addEventListener('click', () => { titAuto = !titAuto; });
  document.getElementById('tit-reset')?.addEventListener('click', () => { titAuto = false; titVol = 0; if (slTit) slTit.value = '0'; updateTitration(); });

  let lastTt = null;
  vTit.onFrame((tNow) => {
    if (lastTt === null) lastTt = tNow;
    const dt = Math.min(0.05, Math.max(0.001, tNow - lastTt));
    lastTt = tNow;
    const active = titAuto && titVol < 50;
    tipMeniscus.visible = active;
    titRipple.visible = active;
    if (active) {
      const rate = 2.0;
      const baseCyc = (tNow * rate) % 1;
      tipMeniscus.position.set(0, dropStartY, 0);
      tipMeniscus.scale.setScalar(0.45 + 0.55 * ((tNow * rate * 2) % 1));

      const travel = Math.max(0.18, dropStartY - liqTopY);
      titDrops.forEach((d, idx) => {
        const f = (tNow * rate + idx * 0.5) % 1;
        d.visible = true;
        d.position.set(0, dropStartY - f * f * travel, 0);
      });

      const impactPhase = (baseCyc * 2) % 1;
      titRipple.position.set(0, liqTopY + 0.006, 0);
      titRipple.scale.setScalar(0.5 + impactPhase * 2.2);
      titRippleMat.opacity = (1 - impactPhase) * 0.68;

      titVol = Math.min(50, titVol + dt * 5.5);
      if (slTit) slTit.value = Math.round(titVol);
      if (titVol >= 50) titAuto = false;
      updateTitration();
    } else {
      titDrops.forEach((d) => { d.visible = false; });
    }
  });
  updateTitration();
});
