/* =========================================================================
   LAB IPA 3D — CAMPURAN & PEMISAHAN (Kelas VIII · Kimia)
   1. 4 Metode Pemisahan 3D (Filtrasi, Evaporasi + Api Bunsen Realistik, Magnet, Kromatografi)
   2. Atlas Bedah Alat Distilasi Liebig 3D (Kaca tersambung rapat + Api + Tetesan Destilat)
   3. Uji Efek Tyndall 3D (Gelas Berskala + Laser + Larutan/Koloid/Suspensi)
   ========================================================================= */
import { IPA3D } from '../ipa3d-engine.js?v=5';

IPA3D.ready(function ({ THREE, createViewer, makeMaterial, makeTube, loadLabGLB, makeRealisticFlame, makeRealisticSteam, makeGraduatedBeaker }) {
  const MOD = '../../assets/models/lab/';

  /* =======================================================================
     1. EMPAT METODE PEMISAHAN 3D
     ======================================================================= */
  const vSep = createViewer({
    stage: 'stage-pemisahan',
    dissectable: false,
    badge: '🧪 Lab Pemisahan Campuran 3D · Filtrasi · Evaporasi · Magnet · Kromatografi',
    cam: { pos: [0.3, 1.8, 4.7], target: [0, 0.25, 0] }
  });

  const bench = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.16, 2.5), makeMaterial('woodBench'));
  bench.position.y = -0.85;
  bench.receiveShadow = true;
  vSep.modelRoot.add(bench);

  const glassM = makeMaterial('glassLab', { transparent: true, opacity: 0.30 });
  const paperM = makeMaterial('filterPaper');

  // --- Grup A: Penyaringan (Erlenmeyer GLB + Corong Kaca GLB + Kertas Saring) ---
  const grpSaring = new THREE.Group();
  const flaskFb = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.56, 1.05, 24, 1, true), glassM);
  flaskFb.position.y = -0.24;
  // Filtrat berada 100% di dalam kontur bawah Erlenmeyer (tidak menembus kaca)
  const filtGeo = new THREE.CylinderGeometry(0.24, 0.39, 0.36, 24);
  filtGeo.translate(0, 0.18, 0);
  const filtrate = new THREE.Mesh(
    filtGeo,
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.56, roughness: 0.08, depthWrite: false })
  );
  filtrate.position.y = -0.73;

  const funnelGrp = new THREE.Group();
  funnelGrp.position.y = 0.20;
  const funnelFb = new THREE.Mesh(new THREE.ConeGeometry(0.50, 0.68, 24, 1, true), glassM);
  funnelFb.rotation.x = Math.PI; funnelFb.position.y = 0.46;
  const filterCone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.54, 20, 1, true), paperM);
  filterCone.rotation.x = Math.PI; filterCone.position.y = 0.48;
  const sandRes = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.07, 0.18, 16), makeMaterial('sandQuartz'));
  sandRes.position.y = 0.42;
  sandRes.visible = false;
  funnelGrp.add(funnelFb, filterCone, sandRes);

  const saringDrops = [];
  const dropMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, roughness: 0.08 });
  for (let i = 0; i < 3; i++) {
    const dp = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), dropMat);
    dp.visible = false;
    grpSaring.add(dp);
    saringDrops.push({ mesh: dp, ph: i / 3 });
  }

  grpSaring.add(flaskFb, filtrate, funnelGrp);
  loadLabGLB(MOD + 'erlenmeyer_flask.glb', { size: 1.18, anchorBottom: true, glassOverride: true }).then((fl) => {
    fl.position.y = -0.77;
    const flH = new THREE.Box3().setFromObject(fl).getSize(new THREE.Vector3()).y;
    funnelGrp.position.y = -0.77 + flH - 0.16;
    grpSaring.remove(flaskFb); grpSaring.add(fl);
  });
  loadLabGLB(MOD + 'lab_funnel.glb', { size: 0.78, anchorBottom: true, glassOverride: true }).then((fn) => {
    funnelGrp.remove(funnelFb); funnelGrp.add(fn);
  });

  // --- Grup B: Penguapan (Tripod + Bunsen + Api Realistik + Cawan Porselen + Uap + Kristal Garam) ---
  const grpUap = new THREE.Group();
  const evapBurner = new THREE.Group();
  evapBurner.position.y = -0.77;
  const evapBurnerFb = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.38, 18), makeMaterial('brushedBrass'));
  evapBurnerFb.position.y = 0.19;
  evapBurner.add(evapBurnerFb);

  const evapFlameObj = makeRealisticFlame({ style: 'bunsen', scale: 0.78, lightIntensity: 2.2 });
  evapFlameObj.group.position.set(0, -0.39, 0);

  const dishGrp = new THREE.Group();
  dishGrp.position.y = 0.08;
  const dishFb = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 14, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), makeMaterial('porcelain'));
  dishFb.position.y = 0.28;
  const brineGeo = new THREE.CylinderGeometry(0.42, 0.30, 0.12, 20);
  brineGeo.translate(0, 0.06, 0);
  const brine = new THREE.Mesh(brineGeo, new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.65, roughness: 0.08, depthWrite: false }));
  brine.position.y = 0.07;

  const saltCrystals = new THREE.Group();
  for (let i = 0; i < 18; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 0.065), makeMaterial('porcelain'));
    c.position.set((Math.random() - 0.5) * 0.44, 0.09, (Math.random() - 0.5) * 0.44);
    c.rotation.set(Math.random(), Math.random(), 0);
    saltCrystals.add(c);
  }
  saltCrystals.visible = false;

  const evapSteamObj = makeRealisticSteam({ count: 14, radius: 0.34, height: 0.95, opacity: 0.44, puffSize: 0.34, speed: 0.52 });
  evapSteamObj.group.position.set(0, 0.24, 0);
  evapSteamObj.group.visible = false;

  dishGrp.add(dishFb, brine, saltCrystals, evapSteamObj.group);
  grpUap.add(evapBurner, evapFlameObj.group, dishGrp);

  loadLabGLB(MOD + 'tripod_stand.glb', { size: 1.25, anchorBottom: true }).then((tr) => {
    tr.position.y = -0.77;
    const th = new THREE.Box3().setFromObject(tr).getSize(new THREE.Vector3()).y;
    dishGrp.position.y = -0.77 + th - 0.01;
    grpUap.add(tr);
  });
  loadLabGLB(MOD + 'bunsen_burner.glb', { size: 0.52, anchorBottom: true }).then((bn) => {
    const bh = new THREE.Box3().setFromObject(bn).getSize(new THREE.Vector3()).y;
    evapFlameObj.group.position.set(0, -0.77 + bh - 0.02, 0);
    evapBurner.remove(evapBurnerFb); evapBurner.add(bn);
  });
  loadLabGLB(MOD + 'evaporating_dish.glb', { size: 1.05, anchorBottom: true }).then((ds) => {
    dishGrp.remove(dishFb); dishGrp.add(ds);
  });
  grpUap.visible = false;

  // --- Grup C: Magnet (Wadah Porselen + Pasir + Serbuk Besi + Magnet Tapal Kuda Tegak Benar U menghadap ke bawah!) ---
  const grpMag = new THREE.Group();
  const trayMFb = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.85, 0.22, 24), makeMaterial('porcelain'));
  trayMFb.position.y = -0.65;
  const sandBed = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.12, 24), makeMaterial('sandQuartz'));
  sandBed.position.y = -0.54;
  const uMagnet = new THREE.Group();
  const uMagnetFb = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.10, 12, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.3 }));
  uMagnetFb.rotation.z = 0; // lengkung U di atas, kedua kutub ke bawah
  uMagnet.add(uMagnetFb);
  uMagnet.position.y = 0.52;

  let poleOffsetY = -0.44, poleOffsetX = 0.26;
  loadLabGLB(MOD + 'evaporating_dish.glb', { size: 1.72, anchorBottom: true }).then((ds) => {
    ds.position.y = -0.77;
    grpMag.remove(trayMFb); grpMag.add(ds);
  });
  loadLabGLB(MOD + 'horseshoe_magnet.glb', { size: 0.95, center: true }).then((mg) => {
    // Kutub S & N perak harus menghadap ke BAWAH menyedot serbuk besi dari pasir (tanpa rotation.z = PI!)
    const mgSz = new THREE.Box3().setFromObject(mg).getSize(new THREE.Vector3());
    poleOffsetY = -mgSz.y * 0.48;
    poleOffsetX = Math.max(0.18, mgSz.x * 0.34);
    uMagnet.remove(uMagnetFb); uMagnet.add(mg);
  });
  const ironBits = new THREE.Group();
  const ironMat = makeMaterial('castIron');
  for (let i = 0; i < 24; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.048, 0.065), ironMat);
    const rx = (Math.random() - 0.5) * 1.05;
    const rz = (Math.random() - 0.5) * 1.05;
    b.position.set(rx, -0.44, rz);
    b.userData.homeX = rx;
    b.userData.homeZ = rz;
    ironBits.add(b);
  }
  grpMag.add(trayMFb, sandBed, uMagnet, ironBits);
  grpMag.visible = false;

  // --- Grup D: Kromatografi (Gelas Kimia Berskala + Batang Penopang + Kertas Kroma + Pita Warna) ---
  const grpKroma = new THREE.Group();
  const kGlass = makeGraduatedBeaker({ radius: 0.68, height: 1.55, opacity: 0.28 });
  kGlass.position.y = -0.77;
  const kWater = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.63, 0.26, 22), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, roughness: 0.08, depthWrite: false }));
  kWater.position.y = -0.60;
  const kRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.55, 12), glassM);
  kRod.rotation.z = Math.PI / 2;
  kRod.position.y = 0.80;
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.44, 0.02), paperM);
  strip.position.y = 0.08;
  const bandColors = [0xef4444, 0xfacc15, 0x3b82f6];
  const bands = bandColors.map((col, idx) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.03), new THREE.MeshStandardMaterial({ color: col }));
    m.position.set(0, -0.38, 0);
    m.userData.targetY = 0.02 + idx * 0.30;
    return m;
  });
  grpKroma.add(kGlass, kWater, kRod, strip, ...bands);
  grpKroma.visible = false;

  vSep.modelRoot.add(grpSaring, grpUap, grpMag, grpKroma);

  let curMix = 'pasir-air', curMet = 'saring', sepAnim = false, sepProg = 0;

  const MIX_NAMES = { 'pasir-air': 'Pasir + Air', 'garam-air': 'Garam + Air', 'besi-pasir': 'Serbuk Besi + Pasir', tinta: 'Tinta Spidol' };
  const MET_NAMES = { saring: 'Penyaringan', uap: 'Penguapan', magnet: 'Magnet', kroma: 'Kromatografi' };
  const RIGHT_METHOD = { 'pasir-air': 'saring', 'garam-air': 'uap', 'besi-pasir': 'magnet', tinta: 'kroma' };

  function syncMethodScene() {
    grpSaring.visible = curMet === 'saring';
    grpUap.visible = curMet === 'uap';
    grpMag.visible = curMet === 'magnet';
    grpKroma.visible = curMet === 'kroma';

    sepAnim = false; sepProg = 0;
    sandRes.visible = false;
    saringDrops.forEach((d) => { d.mesh.visible = false; });
    filtrate.scale.y = 0.25;
    filtrate.material.color.setHex(0x38bdf8);
    brine.visible = true; brine.scale.y = 1.0; saltCrystals.visible = false;
    evapSteamObj.group.visible = false;
    evapFlameObj.setActive(curMet === 'uap');
    uMagnet.position.y = 0.52;
    ironBits.children.forEach((b) => { b.position.set(b.userData.homeX, -0.44, b.userData.homeZ); });
    bands.forEach((b) => { b.position.y = -0.38; });

    document.getElementById('rcp-mix').textContent = MIX_NAMES[curMix];
    document.getElementById('rcp-met').textContent = MET_NAMES[curMet];
    document.getElementById('rcp-res').textContent = 'Belum dijalankan';
  }

  document.querySelectorAll('#cp-mix button').forEach((b) => b.addEventListener('click', () => {
    curMix = b.getAttribute('data-c');
    document.querySelectorAll('#cp-mix button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    syncMethodScene();
  }));
  document.querySelectorAll('#cp-met button').forEach((b) => b.addEventListener('click', () => {
    curMet = b.getAttribute('data-m');
    document.querySelectorAll('#cp-met button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    syncMethodScene();
  }));

  document.getElementById('cp-run')?.addEventListener('click', () => {
    sepProg = 0; sepAnim = true;
    const ok = RIGHT_METHOD[curMix] === curMet;
    const st = document.getElementById('cp-status');
    const resEl = document.getElementById('rcp-res');
    if (ok) {
      st?.classList.remove('warn');
      if (curMix === 'pasir-air') {
        st.textContent = 'Berhasil! Butiran pasir tertahan sebagai residu di kertas saring, air jernih lolos sebagai filtrat.';
        resEl.textContent = 'Terpisah (Residu pasir + Filtrat air)';
      } else if (curMix === 'garam-air') {
        st.textContent = 'Berhasil! Air menguap menjadi uap, meninggalkan kristal garam putih di cawan.';
        resEl.textContent = 'Terpisah (Kristal garam murni)';
      } else if (curMix === 'besi-pasir') {
        st.textContent = 'Berhasil! Magnet menarik serbuk besi yang bersifat feromagnetik, menyisakan pasir.';
        resEl.textContent = 'Terpisah (Serbuk besi menempel di magnet)';
      } else {
        st.textContent = 'Berhasil! Tinta spidol terurai menjadi pita merah, kuning, dan biru sesuai kelarutan masing-masing.';
        resEl.textContent = 'Terpisah (3 pita zat warna)';
      }
    } else {
      st?.classList.add('warn');
      st.textContent = `Kurang tepat! ${MIX_NAMES[curMix]} tidak efektif dipisahkan dengan ${MET_NAMES[curMet].toLowerCase()}. Coba metode lain!`;
      resEl.textContent = 'Gagal terpisah sempurna';
    }
  });
  document.getElementById('cp-reset')?.addEventListener('click', syncMethodScene);

  let lastSt = null;
  vSep.onFrame((tNow) => {
    if (lastSt === null) lastSt = tNow;
    const dt = Math.min(0.05, Math.max(0.001, tNow - lastSt));
    lastSt = tNow;

    if (curMet === 'uap') {
      evapFlameObj.update(tNow);
      evapSteamObj.update(tNow);
    }

    if (!sepAnim) return;
    sepProg = Math.min(1, sepProg + dt * 0.55);
    const ok = RIGHT_METHOD[curMix] === curMet;

    if (curMet === 'saring') {
      sandRes.visible = ok && sepProg > 0.25;
      filtrate.scale.y = 0.25 + sepProg * 0.75;
      saringDrops.forEach((d) => {
        d.mesh.visible = ok && sepProg < 0.96;
        if (d.mesh.visible) {
          const p = (tNow * 1.4 + d.ph) % 1;
          d.mesh.position.set(0, 0.22 - p * 0.72, 0);
        }
      });
    } else if (curMet === 'uap') {
      evapSteamObj.group.visible = ok && sepProg > 0.12;
      if (ok) {
        brine.scale.y = Math.max(0.05, 1 - sepProg);
        if (sepProg > 0.7) { brine.visible = false; saltCrystals.visible = true; }
      }
    } else if (curMet === 'magnet') {
      uMagnet.position.y = 0.52 - Math.sin(sepProg * Math.PI) * 0.58;
      if (ok && sepProg > 0.42) {
        ironBits.children.forEach((b, idx) => {
          const poleX = idx % 2 === 0 ? -poleOffsetX : poleOffsetX;
          b.position.y = uMagnet.position.y + poleOffsetY - 0.04 + ((idx % 4) * 0.025);
          b.position.x = poleX + ((idx % 5) - 2) * 0.026;
          b.position.z = ((idx % 3) - 1) * 0.048 + 0.015;
        });
      }
    } else if (curMet === 'kroma') {
      if (ok) {
        bands.forEach((b) => { b.position.y = -0.38 + sepProg * (b.userData.targetY + 0.38); });
      }
    }
    if (sepProg >= 1) {
      sepAnim = false;
      saringDrops.forEach((d) => { d.mesh.visible = false; });
    }
  });
  syncMethodScene();

  /* =======================================================================
     2. ATLAS BEDAH ALAT DISTILASI LIEBIG 3D
     ======================================================================= */
  const vDist = createViewer({
    stage: 'stage-distilasi',
    toolbar: 'tb-distilasi',
    challenge: 'chal-distilasi',
    partList: 'parts-distilasi',
    inspector: 'insp-distilasi',
    badge: '🫧 Atlas Bedah Perangkat Distilasi Liebig 3D · Lepas-Pasang',
    cam: { pos: [0.2, 1.35, 6.2], target: [0, 0.15, 0] }
  });

  const dStand = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 1.8), makeMaterial('woodBench'));
  dStand.position.set(0, -1.08, 0);
  vDist.modelRoot.add(dStand);

  const dBurner = new THREE.Group();
  const dbBaseFb = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.38, 20), makeMaterial('brushedBrass'));
  dbBaseFb.position.set(-1.55, -0.82, 0);
  const dFlameObj = makeRealisticFlame({ style: 'bunsen', scale: 0.72, lightIntensity: 2.0 });
  dFlameObj.group.position.set(-1.55, -0.52, 0);
  dBurner.add(dbBaseFb, dFlameObj.group);

  const dFlask = new THREE.Group();
  const dfBulbFb = new THREE.Mesh(new THREE.SphereGeometry(0.54, 24, 18), glassM);
  dfBulbFb.position.set(-1.55, 0.22, 0);
  const dfLiq = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.08, depthWrite: false }));
  dfLiq.position.set(-1.55, 0.18, 0);
  // Sumbat karet & pipa kaca penghubung dari leher labu ke inlet kondensor Liebig
  const dfBung = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.14, 16), makeMaterial('bakelite'));
  dfBung.position.set(-1.55, 1.05, 0);
  const dfVaporNeck = new THREE.Mesh(
    makeTube([[-1.55, 0.94, 0], [-1.36, 0.96, 0], [-1.14, 0.80, 0]], 0.052, 20, 10),
    glassM
  );
  dFlask.add(dfBulbFb, dfLiq, dfBung, dfVaporNeck);

  const dTherm = new THREE.Group();
  const dThermFb = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 10), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
  dThermFb.position.set(-1.55, 1.38, 0);
  dTherm.add(dThermFb);

  const dCond = new THREE.Group();
  const dcOuterFb = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.0, 20), glassM);
  dcOuterFb.rotation.z = Math.PI * 0.42; dcOuterFb.position.set(-0.22, 0.46, 0);
  // Pipa sambungan kaca masuk & keluar kondensor agar tersambung rapat ke labu dan erlenmeyer
  const condInElbow = new THREE.Mesh(makeTube([[-1.18, 0.82, 0], [-0.95, 0.72, 0]], 0.048, 12, 10), glassM);
  const condOutElbow = new THREE.Mesh(makeTube([[0.64, 0.14, 0], [1.14, 0.06, 0], [1.28, -0.18, 0]], 0.046, 20, 10), glassM);
  dCond.add(dcOuterFb, condInElbow, condOutElbow);

  const dDest = new THREE.Group();
  const ddFlaskFb = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.50, 0.95, 22), glassM);
  ddFlaskFb.position.set(1.28, -0.48, 0);
  // Destilat diperkecil pas di dalam dasar Erlenmeyer
  const ddDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.33, 0.26, 20), new THREE.MeshPhysicalMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.65, roughness: 0.08, depthWrite: false }));
  ddDrop.position.set(1.28, -0.85, 0);
  const ddDrip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), new THREE.MeshPhysicalMaterial({ color: 0x2dd4bf, emissive: 0x14b8a6, emissiveIntensity: 0.45 }));
  ddDrip.position.set(1.28, -0.35, 0);
  dDest.add(ddFlaskFb, ddDrop, ddDrip);

  function registerDistParts() {
    vDist.registerPart({
      id: 'pembakar', mesh: dBurner, nameId: 'Pembakar Spiritus / Bunsen', nameLatin: 'Calefactor',
      layer: 'Sumber Kalor', color: '#f97316', explodeVec: [0, -0.7, 0], detachVec: [-1.2, -1.1, 0],
      pinAnchor: [-1.55, -0.72, 0.3],
      structure: 'Sumber panas di bawah labu didih beralas kasa asbes.',
      func: 'Memanaskan campuran cair hingga komponen bertitik didih lebih rendah menguap lebih dulu.',
      clinical: '-'
    });
    vDist.registerPart({
      id: 'labu-didih', mesh: dFlask, nameId: 'Labu Didih (Labu Distilasi)', nameLatin: 'Vas distillationis',
      layer: 'Wadah Campuran', color: '#38bdf8', explodeVec: [-0.7, 0.2, 0], detachVec: [-1.7, 0.4, 0],
      pinAnchor: [-1.72, 0.14, 0.45],
      structure: 'Labu kaca borosilikat tahan panas berisi campuran cair (misalnya alkohol + air atau air laut).',
      func: 'Menampung campuran selama pendidihan dan mengarahkan uap ke leher samping menuju kondensor.',
      clinical: '-'
    });
    vDist.registerPart({
      id: 'termometer', mesh: dTherm, nameId: 'Termometer Puncak Labu', nameLatin: 'Thermometrum',
      layer: 'Pemantau Suhu Uap', color: '#ef4444', explodeVec: [0, 0.9, 0], detachVec: [-0.6, 1.5, 0],
      pinAnchor: [-1.45, 1.48, 0.25],
      structure: 'Termometer yang ditempatkan sejajar cabang leher labu didih.',
      func: 'Mengukur titik didih uap murni yang sedang mengalir agar suhu tetap terjaga.',
      clinical: '-'
    });
    vDist.registerPart({
      id: 'kondensor', mesh: dCond, nameId: 'Kondensor Liebig (Pendingin)', nameLatin: 'Condensorium',
      layer: 'Pengembun Uap', color: '#0ea5e9', explodeVec: [0, 0.6, 0.5], detachVec: [0, 1.4, 0.6],
      pinAnchor: [0.08, 0.65, 0.30],
      structure: 'Tabung ganda kaca dengan pipa dalam untuk uap dan selubung luar dialiri air dingin dari bawah ke atas.',
      func: 'Mendinginkan uap panas sehingga mengembun kembali menjadi tetesan cairan murni.',
      clinical: '-'
    });
    vDist.registerPart({
      id: 'erlenmeyer', mesh: dDest, nameId: 'Erlenmeyer Penampung Destilat', nameLatin: 'Receptaculum',
      layer: 'Penampung Hasil', color: '#2dd4bf', explodeVec: [0.8, -0.4, 0], detachVec: [1.7, -0.7, 0],
      pinAnchor: [1.28, -0.45, 0.35],
      structure: 'Labu penampung di ujung bawah kondensor.',
      func: 'Mengumpulkan cairan hasil penyulingan murni yang disebut destilat.',
      clinical: '-'
    });
    vDist.finalize();
  }

  Promise.allSettled([
    loadLabGLB(MOD + 'tripod_stand.glb', { size: 0.96, anchorBottom: true }).then((tr) => { tr.position.set(-1.55, -1.02, 0); dBurner.add(tr); }),
    loadLabGLB(MOD + 'bunsen_burner.glb', { size: 0.50, anchorBottom: true }).then((m) => {
      const bh = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()).y;
      m.position.set(-1.55, -1.02, 0);
      dFlameObj.group.position.set(-1.55, -1.02 + bh - 0.02, 0);
      dBurner.remove(dbBaseFb); dBurner.add(m);
    }),
    loadLabGLB(MOD + 'round_bottom_flask.glb', { size: 1.38, center: true, glassOverride: true }).then((m) => { m.position.set(-1.55, 0.42, 0); dFlask.remove(dfBulbFb); dFlask.add(m); }),
    loadLabGLB(MOD + 'lab_thermometer.glb', { size: 1.15, center: true }).then((m) => { m.position.set(-1.55, 1.38, 0); dTherm.remove(dThermFb); dTherm.add(m); }),
    loadLabGLB(MOD + 'liebig_condenser.glb', { size: 2.35, center: true, glassOverride: true }).then((m) => {
      const sz = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3());
      if (sz.y >= sz.x && sz.y >= sz.z) m.rotation.z = Math.PI * 0.38;
      else m.rotation.z = -0.35;
      m.position.set(-0.22, 0.46, 0);
      dCond.remove(dcOuterFb); dCond.add(m);
    }),
    loadLabGLB(MOD + 'erlenmeyer_flask.glb', { size: 1.05, anchorBottom: true, glassOverride: true }).then((m) => { m.position.set(1.28, -1.02, 0); dDest.remove(ddFlaskFb); dDest.add(m); })
  ]).then(registerDistParts);

  vDist.onFrame((tNow) => {
    dFlameObj.update(tNow);
    const p = (tNow * 0.9) % 1;
    ddDrip.position.y = -0.22 - p * 0.56;
  });

  /* =======================================================================
     3. EFEK TYNDALL 3D (LARUTAN, KOLOID, SUSPENSI)
     ======================================================================= */
  const vTy = createViewer({
    stage: 'stage-campuran-mikro',
    dissectable: false,
    badge: '🔦 Uji Sinar Laser 3D · Larutan Garam · Koloid Susu · Suspensi Pasir',
    cam: { pos: [0, 1.2, 5.6], target: [-0.15, 0.0, 0] }
  });

  const tyFloor = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 2.0), makeMaterial('woodBench'));
  tyFloor.position.y = -0.85;
  vTy.modelRoot.add(tyFloor);

  // Laser pointer kuningan-besi di kiri (terlihat utuh di bingkai kamera)
  const laserBody = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.62, 18), makeMaterial('brushedBrass'));
  laserBody.rotation.z = Math.PI / 2; laserBody.position.set(-2.35, 0.0, 0);
  const laserStand = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.78, 0.36), makeMaterial('castIron'));
  laserStand.position.set(-2.35, -0.38, 0);
  const laserBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 4.5, 12),
    new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85 })
  );
  laserBeam.rotation.z = Math.PI / 2; laserBeam.position.set(0.15, 0.0, 0);
  laserBeam.visible = false;
  vTy.modelRoot.add(laserStand, laserBody, laserBeam);

  // 3 Gelas kimia berskala: x = -1.2 (Larutan), 0 (Koloid), +1.2 (Suspensi)
  const tyCols = [0xbae6fd, 0xf8fafc, 0xd9b982];
  const tyOp = [0.22, 0.58, 0.45];
  const tyScat = [];
  const sandParticles = new THREE.Group();

  [-1.2, 0, 1.2].forEach((x, i) => {
    const bk = makeGraduatedBeaker({ radius: 0.48, height: 1.35, opacity: 0.28 });
    bk.position.set(x, -0.77, 0);
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.43, 1.05, 20), new THREE.MeshPhysicalMaterial({ color: tyCols[i], transparent: true, opacity: tyOp[i], roughness: 0.2, depthWrite: false }));
    liq.position.set(x, -0.22, 0);
    vTy.modelRoot.add(bk, liq);

    if (i > 0) {
      const scat = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.88, 12),
        new THREE.MeshBasicMaterial({ color: 0xf87171, transparent: true, opacity: i === 1 ? 0.65 : 0.45 })
      );
      scat.rotation.z = Math.PI / 2; scat.position.set(x, 0, 0);
      scat.visible = false;
      vTy.modelRoot.add(scat);
      tyScat.push(scat);
    }
  });

  for (let i = 0; i < 24; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), makeMaterial('sandQuartz'));
    p.position.set(1.2 + (Math.random() - 0.5) * 0.58, -0.55 + Math.random() * 0.8, (Math.random() - 0.5) * 0.48);
    p.userData.baseY = p.position.y;
    sandParticles.add(p);
  }
  vTy.modelRoot.add(sandParticles);

  let laserOn = false, settled = false;
  document.getElementById('ty-laser')?.addEventListener('click', (e) => {
    laserOn = !laserOn;
    laserBeam.visible = laserOn;
    tyScat.forEach((s) => { s.visible = laserOn; });
    e.currentTarget.textContent = laserOn ? '🔦 Matikan Laser' : '🔦 Nyalakan Laser';
    const st = document.getElementById('ty-status');
    if (st) st.textContent = laserOn
      ? 'Efek Tyndall terlihat! Sinar laser menembus bening di Larutan Garam, namun dihamburkan terang di Koloid Susu & Suspensi.'
      : 'Laser dimatikan.';
  });
  document.getElementById('ty-diam')?.addEventListener('click', (e) => {
    settled = !settled;
    e.currentTarget.textContent = settled ? '🔄 Aduk Suspensi' : '⏳ Endapkan Suspensi';
    sandParticles.children.forEach((p, idx) => {
      p.position.y = settled ? -0.68 + (idx % 3) * 0.03 : p.userData.baseY;
    });
  });
});
