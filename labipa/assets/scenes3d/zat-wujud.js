/* =========================================================================
   LAB IPA 3D — ZAT & WUJUDNYA (Kelas VII · Kimia)
   1. Bejana Kaca Partikel 3D (Air H2O & Etanol: Kisi Padat, Cair, Gas)
   2. Kalorimeter 3D + Uap Air Realistik + Kurva Pemanasan Interaktif
   3. Meja Perbandingan 3D Perubahan Fisika (Es Mencair) vs Kimia (Api Unggun)
   ========================================================================= */
import { IPA3D } from '../ipa3d-engine.js?v=5';

IPA3D.ready(function ({ THREE, createViewer, makeMaterial, loadLabGLB, makeRealisticFlame, makeRealisticSteam, makeGraduatedBeaker }) {
  const MOD = '../../assets/models/lab/';

  /* =======================================================================
     1. BEJANA PARTIKEL 3D (AIR & ETANOL)
     ======================================================================= */
  const vPart = createViewer({
    stage: 'stage-partikel',
    dissectable: false,
    badge: '🧊 Bejana Molekul 3D · Padat (Kisi) ↔ Cair ↔ Gas',
    cam: { pos: [0.2, 1.55, 7.6], target: [0, -0.45, 0] }
  });

  const basePlateFb = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.28, 32), makeMaterial('castIron'));
  basePlateFb.position.y = -1.17;
  const hotplateGrp = new THREE.Group();
  hotplateGrp.add(basePlateFb);
  loadLabGLB(MOD + 'hotplate_stirrer.glb', { size: 2.75, anchorBottom: true }).then((hp) => {
    const h = new THREE.Box3().setFromObject(hp).getSize(new THREE.Vector3()).y;
    hp.position.set(0, -1.03 - h, 0.12);
    hotplateGrp.remove(basePlateFb);
    hotplateGrp.add(hp);
  });

  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.045, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65 })
  );
  glowRing.rotation.x = Math.PI / 2; glowRing.position.y = -1.02;

  const chamberGlass = makeGraduatedBeaker({ radius: 1.15, height: 2.30, opacity: 0.26 });
  chamberGlass.position.y = -1.03;

  const lid = new THREE.Mesh(new THREE.CylinderGeometry(1.20, 1.20, 0.10, 32), makeMaterial('brushedBrass'));
  lid.position.y = 1.32;

  const liquidVol = new THREE.Mesh(
    new THREE.CylinderGeometry(1.10, 1.07, 1.05, 28),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false })
  );
  liquidVol.position.y = -0.46;
  vPart.modelRoot.add(hotplateGrp, glowRing, chamberGlass, lid, liquidVol);

  // 45 Partikel molekul H2O / Etanol 3D
  const particles = [];
  const pMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.22, clearcoat: 0.8 });
  const oAtomGeo = new THREE.SphereGeometry(0.11, 14, 12);
  const hAtomGeo = new THREE.SphereGeometry(0.065, 10, 8);
  const hMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });

  for (let i = 0; i < 45; i++) {
    const grp = new THREE.Group();
    const core = new THREE.Mesh(oAtomGeo, pMat);
    const h1 = new THREE.Mesh(hAtomGeo, hMat); h1.position.set(0.095, 0.075, 0);
    const h2 = new THREE.Mesh(hAtomGeo, hMat); h2.position.set(-0.095, 0.075, 0);
    grp.add(core, h1, h2);
    const ix = i % 5, iz = Math.floor(i / 5) % 3, iy = Math.floor(i / 15);
    const home = new THREE.Vector3((ix - 2) * 0.34, -0.78 + iy * 0.32, (iz - 1) * 0.34);
    const pos = home.clone();
    const vel = new THREE.Vector3((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2);
    grp.position.copy(pos);
    vPart.modelRoot.add(grp);
    particles.push({ grp, home, pos, vel, phase: i * 0.7 });
  }

  const ZAT = {
    air:    { nama: 'Air', melt: 0, boil: 100, col: 0x38bdf8 },
    etanol: { nama: 'Etanol', melt: -114, boil: 78, col: 0xa855f7 }
  };
  let curZat = 'air', suhu = 25, autoDir = 0;

  const slSuhu = document.getElementById('zw-suhu');

  function updateZatUI() {
    const z = ZAT[curZat];
    const wujud = suhu < z.melt ? 'Padat' : (suhu < z.boil ? 'Cair' : 'Gas');
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('o-zwsuhu', Math.round(suhu) + ' °C');
    set('rzw-wujud', wujud);
    set('rzw-suhu', Math.round(suhu) + ' °C');
    set('rzw-bentuk', wujud === 'Padat' ? 'Tetap' : 'Mengikuti wadah');
    set('rzw-vol', wujud === 'Gas' ? 'Mengisi wadah' : 'Tetap');
    set('zw-status', `Pada ${Math.round(suhu)} °C, ${z.nama.toLowerCase()} berwujud ${wujud.toLowerCase()}.`);

    const titikEl = document.getElementById('zw-titik');
    if (titikEl) {
      titikEl.innerHTML = `<small>Titik Lebur &amp; Titik Didih (1 atm)</small>${z.nama}: Titik lebur ${z.melt} °C · Titik didih ${z.boil} °C`;
    }

    pMat.color.setHex(z.col);
    liquidVol.material.color.setHex(z.col);
    liquidVol.visible = wujud === 'Cair';

    if (suhu > 40) { glowRing.material.color.setHex(0xf97316); glowRing.material.emissive.setHex(0xea580c); }
    else if (suhu < 0) { glowRing.material.color.setHex(0xbae6fd); glowRing.material.emissive.setHex(0x38bdf8); }
    else { glowRing.material.color.setHex(0x2dd4bf); glowRing.material.emissive.setHex(0x0d9488); }
  }

  document.querySelectorAll('#zw-zat button').forEach((b) => b.addEventListener('click', () => {
    curZat = b.getAttribute('data-zat');
    document.querySelectorAll('#zw-zat button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    updateZatUI();
  }));
  slSuhu?.addEventListener('input', () => { autoDir = 0; suhu = Number(slSuhu.value); updateZatUI(); });
  document.getElementById('zw-panas')?.addEventListener('click', () => { autoDir = 1; });
  document.getElementById('zw-dingin')?.addEventListener('click', () => { autoDir = -1; });
  document.getElementById('zw-henti')?.addEventListener('click', () => { autoDir = 0; });

  let lastZt = null;
  vPart.onFrame((tNow) => {
    if (lastZt === null) lastZt = tNow;
    const dt = Math.min(0.04, Math.max(0.001, tNow - lastZt));
    lastZt = tNow;

    if (autoDir !== 0) {
      suhu = Math.max(-150, Math.min(150, suhu + autoDir * dt * 26));
      if (slSuhu) slSuhu.value = Math.round(suhu);
      if (suhu === 150 || suhu === -150) autoDir = 0;
      updateZatUI();
    }

    const z = ZAT[curZat];
    const wujud = suhu < z.melt ? 'Padat' : (suhu < z.boil ? 'Cair' : 'Gas');
    const speedFactor = 0.5 + (suhu + 150) / 140;

    particles.forEach((p) => {
      if (wujud === 'Padat') {
        const amp = 0.025 * speedFactor;
        p.pos.set(
          p.home.x + Math.sin(tNow * 22 + p.phase) * amp,
          p.home.y + Math.cos(tNow * 25 + p.phase) * amp,
          p.home.z + Math.sin(tNow * 19 + p.phase) * amp
        );
      } else {
        const maxY = wujud === 'Cair' ? 0.02 : 1.12;
        const spd = wujud === 'Cair' ? 0.85 * speedFactor : 2.35 * speedFactor;
        p.pos.addScaledVector(p.vel, dt * spd);
        if (p.pos.y < -0.90) { p.pos.y = -0.90; p.vel.y = Math.abs(p.vel.y); }
        if (p.pos.y > maxY) { p.pos.y = maxY; p.vel.y = -Math.abs(p.vel.y); }
        const r = Math.hypot(p.pos.x, p.pos.z);
        if (r > 0.96) {
          const nx = p.pos.x / r, nz = p.pos.z / r;
          p.pos.x = nx * 0.96; p.pos.z = nz * 0.96;
          const dot = p.vel.x * nx + p.vel.z * nz;
          p.vel.x -= 2 * dot * nx;
          p.vel.z -= 2 * dot * nz;
        }
        p.grp.rotation.y += dt * spd;
      }
      p.grp.position.copy(p.pos);
    });
  });
  updateZatUI();

  /* =======================================================================
     2. KURVA PEMANASAN & KALORIMETER 3D
     ======================================================================= */
  const vKur = createViewer({
    stage: 'stage-kurva',
    dissectable: false,
    badge: '📈 Kalorimeter Perubahan Fase 3D · Es (−30 °C) → Air → Uap (130 °C)',
    cam: { pos: [0.35, 1.45, 6.7], target: [0, -0.35, 0] }
  });

  const kHotplate = new THREE.Group();
  loadLabGLB(MOD + 'hotplate_stirrer.glb', { size: 2.45, anchorBottom: true }).then((hp) => {
    const h = new THREE.Box3().setFromObject(hp).getSize(new THREE.Vector3()).y;
    hp.position.set(0, -0.68 - h, 0.1);
    kHotplate.add(hp);
  });

  const kBeaker = makeGraduatedBeaker({ radius: 0.78, height: 1.72, opacity: 0.28 });
  kBeaker.position.y = -0.68;

  const kIce = new THREE.Group();
  kIce.position.y = -0.64;
  const kIceFb = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.68), makeMaterial('iceFrozen'));
  kIceFb.position.y = 0.34;
  kIce.add(kIceFb);
  loadLabGLB(MOD + 'ice_cube.glb', { size: 0.70, anchorBottom: true }).then((ice) => {
    kIce.remove(kIceFb);
    kIce.add(ice);
  });

  const kWaterGeo = new THREE.CylinderGeometry(0.73, 0.71, 0.92, 28);
  kWaterGeo.translate(0, 0.46, 0);
  const kWater = new THREE.Mesh(kWaterGeo, new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, roughness: 0.08, depthWrite: false }));
  kWater.position.y = -0.64;

  const kSteamObj = makeRealisticSteam({ count: 18, radius: 0.48, height: 1.30, opacity: 0.44, puffSize: 0.42, speed: 0.48 });
  kSteamObj.group.position.set(0, 0.25, 0);
  vKur.modelRoot.add(kHotplate, kBeaker, kIce, kWater, kSteamObj.group);

  const slQ = document.getElementById('kv-q');
  const cKur = document.getElementById('g-kurva');
  const ctxKur = cKur ? cKur.getContext('2d') : null;

  function evalCurve(q) {
    if (q < 15) return { t: -30 + (q / 15) * 30, fase: 'Es Dipanaskan (Padat)' };
    if (q < 32) return { t: 0, fase: 'Es Mencair (Suhu Tetap 0 °C · Kalor Laten)' };
    if (q < 65) return { t: ((q - 32) / 33) * 100, fase: 'Air Dipanaskan (Cair)' };
    if (q < 88) return { t: 100, fase: 'Air Mendidih (Suhu Tetap 100 °C · Kalor Laten)' };
    return { t: 100 + ((q - 88) / 12) * 30, fase: 'Uap Air Dipanaskan (Gas)' };
  }

  function updateKurva() {
    const q = slQ ? Number(slQ.value) : 45;
    const res = evalCurve(q);
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('o-kvq', q + '%');
    set('rkv-temp', Math.round(res.t) + ' °C');
    set('rkv-fase', res.fase);

    const iceScale = q < 15 ? 1 : (q < 32 ? Math.max(0.05, 1 - (q - 15) / 17) : 0.001);
    kIce.visible = q < 32;
    kIce.scale.setScalar(iceScale);
    kWater.visible = q >= 15 && q < 98;
    kWater.scale.y = q < 32 ? Math.max(0.08, (q - 15) / 17) : (q < 65 ? 1 : Math.max(0.12, 1 - (q - 65) / 35));
    kSteamObj.group.visible = q >= 65;

    if (ctxKur) {
      const w = cKur.width, h = cKur.height;
      ctxKur.fillStyle = '#07101f'; ctxKur.fillRect(0, 0, w, h);
      ctxKur.strokeStyle = 'rgba(148,163,184,0.22)';
      ctxKur.beginPath(); ctxKur.moveTo(52, 16); ctxKur.lineTo(52, h - 26); ctxKur.lineTo(w - 18, h - 26); ctxKur.stroke();
      ctxKur.fillStyle = '#94a3b8'; ctxKur.font = '12px JetBrains Mono, monospace';
      ctxKur.fillText('T (°C)', 8, 22); ctxKur.fillText('Kalor (Q)', w - 78, h - 8);

      const toX = (qq) => 52 + (qq / 100) * (w - 76);
      const toY = (tt) => (h - 26) - ((tt + 30) / 160) * (h - 46);
      ctxKur.strokeStyle = '#38bdf8'; ctxKur.lineWidth = 3;
      ctxKur.beginPath();
      [0, 15, 32, 65, 88, 100].forEach((qq, idx) => {
        const pt = evalCurve(qq);
        if (idx === 0) ctxKur.moveTo(toX(qq), toY(pt.t)); else ctxKur.lineTo(toX(qq), toY(pt.t));
      });
      ctxKur.stroke();

      ctxKur.fillStyle = '#f59e0b';
      ctxKur.beginPath(); ctxKur.arc(toX(q), toY(res.t), 6.5, 0, Math.PI * 2); ctxKur.fill();
    }
  }
  slQ?.addEventListener('input', updateKurva);
  updateKurva();

  const PROSES_INFO = {
    mencair: 'Mencair: Padat → Cair (menyerap kalor laten lebur, suhu tetap di titik lebur). Contoh: es batu di udara terbuka.',
    membeku: 'Membeku: Cair → Padat (melepaskan kalor ke lingkungan). Contoh: air membeku menjadi es di freezer.',
    menguap: 'Menguap: Cair → Gas (menyerap kalor dari lingkungan). Contoh: air mendidih atau alkohol di kulit terasa dingin.',
    mengembun: 'Mengembun: Gas → Cair (melepaskan kalor). Contoh: titik-titik embun di pagi hari atau bagian luar gelas berisi es.',
    menyublim: 'Menyublim: Padat → Gas langsung tanpa mencair (menyerap kalor). Contoh: kapur barus atau dry ice.',
    mengkristal: 'Mengkristal (Deposisi): Gas → Padat langsung (melepaskan kalor). Contoh: terbentuknya salju atau jelaga dari uap.'
  };
  document.querySelectorAll('#kv-proses button').forEach((b) => b.addEventListener('click', () => {
    const p = b.getAttribute('data-p');
    document.querySelectorAll('#kv-proses button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    const inf = document.getElementById('kv-info');
    if (inf) inf.textContent = PROSES_INFO[p] || '';
  }));

  vKur.onFrame((tNow) => {
    kSteamObj.update(tNow);
  });

  /* =======================================================================
     3. PERUBAHAN FISIKA VS KIMIA 3D (API UNGGUN REALISTIK + ASAP)
     ======================================================================= */
  const vPb = createViewer({
    stage: 'stage-perubahan',
    dissectable: false,
    badge: '⚗️ Perbandingan Perubahan Fisika vs Kimia 3D',
    cam: { pos: [0, 1.65, 4.5], target: [0, 0.25, 0] }
  });

  const pbTray = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 0.14, 28), makeMaterial('porcelain'));
  pbTray.position.y = -0.65;
  const pbIce = new THREE.Group();
  pbIce.position.y = -0.58;
  const pbIceFb = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), makeMaterial('iceFrozen'));
  pbIceFb.position.y = 0.45;
  pbIce.add(pbIceFb);
  loadLabGLB(MOD + 'ice_cube.glb', { size: 0.98, anchorBottom: true }).then((ice) => {
    pbIce.remove(pbIceFb); pbIce.add(ice);
  });
  const pbPuddle = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.08, 28), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, roughness: 0.08 }));
  pbPuddle.position.y = -0.54;
  pbPuddle.scale.setScalar(0.1);

  const pbWood = new THREE.Group();
  pbWood.position.y = -0.58;
  const pbWoodFb = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.36, 0.55), makeMaterial('woodOak'));
  pbWoodFb.position.y = 0.18;
  pbWood.add(pbWoodFb);
  const pbWoodMats = [pbWoodFb.material];
  loadLabGLB(MOD + 'campfire_logs.glb', { size: 1.45, anchorBottom: true }).then((logs) => {
    logs.traverse((o) => { if (o.isMesh && o.material) pbWoodMats.push(o.material); });
    pbWood.remove(pbWoodFb); pbWood.add(logs);
  });
  pbWood.visible = false;

  // Bara api & nyala api unggun volumetrik realistik + kepulan asap
  const emberBedMat = new THREE.MeshBasicMaterial({
    color: 0xea580c,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const emberBed = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), emberBedMat);
  emberBed.rotation.x = -Math.PI / 2;
  emberBed.position.set(0, -0.54, 0);
  emberBed.visible = false;

  const pbFlameObj = makeRealisticFlame({ style: 'campfire', scale: 1.85, lightIntensity: 3.6 });
  pbFlameObj.group.position.set(0, -0.32, 0);
  pbFlameObj.setActive(false);

  const pbSmokeObj = makeRealisticSteam({ count: 14, radius: 0.36, height: 1.50, tint: 0x64748b, opacity: 0.36, puffSize: 0.44, speed: 0.55 });
  pbSmokeObj.group.position.set(0, 0.14, 0);
  pbSmokeObj.group.visible = false;

  vPb.modelRoot.add(pbTray, pbIce, pbPuddle, pbWood, emberBed, pbFlameObj.group, pbSmokeObj.group);

  let pbMode = 'fisika', pbProg = 0, pbRun = false;
  document.querySelectorAll('#pb-mode button').forEach((b) => b.addEventListener('click', () => {
    pbMode = b.getAttribute('data-m');
    pbRun = false; pbProg = 0;
    document.querySelectorAll('#pb-mode button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    pbIce.visible = pbPuddle.visible = pbMode === 'fisika';
    pbWood.visible = pbMode === 'kimia';
    emberBed.visible = false; emberBedMat.opacity = 0;
    pbFlameObj.setActive(false);
    pbSmokeObj.group.visible = false;
    pbIce.scale.setScalar(1); pbPuddle.scale.setScalar(0.1);
    pbWoodMats.forEach((m) => { if (m && m.color) m.color.setHex(0xffffff); });
    const st = document.getElementById('pb-status');
    if (st) st.textContent = pbMode === 'fisika'
      ? 'Perubahan Fisika: Es batu (H₂O padat) mencair menjadi air (H₂O cair). Tidak terbentuk zat baru!'
      : 'Perubahan Kimia: Kayu (selulosa) dibakar menghasilkan arang karbon, abu, asap, dan gas CO₂ — terbentuk zat baru!';
  }));
  document.getElementById('pb-run')?.addEventListener('click', () => {
    pbProg = 0; pbRun = true;
    if (pbMode === 'kimia') {
      pbFlameObj.setActive(true);
      emberBed.visible = true;
    }
  });

  let lastPbt = null;
  vPb.onFrame((tNow) => {
    if (lastPbt === null) lastPbt = tNow;
    const dt = Math.min(0.05, Math.max(0.001, tNow - lastPbt));
    lastPbt = tNow;

    if (pbMode === 'kimia') {
      const burning = pbRun && pbProg < 0.92;
      pbFlameObj.setActive(burning);
      pbFlameObj.update(tNow);
      pbSmokeObj.group.visible = (pbRun || pbProg > 0.15) && pbProg > 0.08;
      pbSmokeObj.update(tNow);
    }

    if (!pbRun) return;
    pbProg = Math.min(1, pbProg + dt * 0.28);
    if (pbMode === 'fisika') {
      pbIce.scale.setScalar(Math.max(0.05, 1 - pbProg));
      pbPuddle.scale.setScalar(0.1 + pbProg * 0.9);
      if (pbProg >= 1) pbRun = false;
    } else {
      emberBed.visible = true;
      emberBedMat.opacity = pbProg < 0.92 ? 0.65 + Math.sin(tNow * 12) * 0.15 : 0.35;
      const dark = Math.max(0.16, 1 - pbProg * 0.84);
      pbWoodMats.forEach((m) => { if (m && m.color) m.color.setRGB(dark, dark * 0.85, dark * 0.8); });
      if (pbProg >= 1) pbRun = false;
    }
  });
});
