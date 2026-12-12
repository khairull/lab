/* =========================================================================
   LAB IPA 3D — SUHU & KALOR (Kelas VII · Fisika)
   1. Konduksi 3D: Alat Ingenhousz PBR (Tembaga, Aluminium, Besi, Kayu) + 20 Lilin
   2. Konveksi Air 3D: Gelas Borosilikat Berskala, Pembakar Bunsen & Arus Konveksi
   3. Radiasi 3D: Lampu Inframerah + Kaleng Hitam Kusam vs Perak Mengkilap + Termometer
   ========================================================================= */
import { IPA3D } from '../ipa3d-engine.js?v=5';

IPA3D.ready(function ({ THREE, createViewer, makeMaterial, loadLabGLB, makeRealisticFlame, makeGraduatedBeaker }) {
  const MOD = '../../assets/models/lab/';

  /* =======================================================================
     1. KONDUKSI 3D (ALAT INGENHOUSZ)
     ======================================================================= */
  const vKond = createViewer({
    stage: 'stage-konduksi',
    dissectable: false,
    badge: '🔥 Alat Konduksi Ingenhousz 3D · Tembaga, Aluminium, Besi, Kayu',
    cam: { pos: [1.1, 1.15, 6.2], target: [0.1, 0.12, 0] }
  });

  // Bak pemanas kuningan ramping & tinggi agar ruang pembakar di bawahnya terbuka lebar dan jelas
  const troughGrp = new THREE.Group();
  const troughBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 2.25), makeMaterial('brushedBrass'));
  troughBody.position.set(-1.65, 0.56, 0);
  const capMat = makeMaterial('castIron');
  [-1.14, 1.14].forEach((zp) => {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.36, 0.06), capMat);
    cap.position.set(-1.65, 0.56, zp);
    troughGrp.add(cap);
  });
  // 4 kaki besi ramping dari y = -0.70 hingga bawah bak (y = +0.39)
  [-2.05, -1.25].forEach((xp) => {
    [-1.08, 1.08].forEach((zp) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.09, 0.06), capMat);
      leg.position.set(xp, -0.155, zp);
      troughGrp.add(leg);
    });
  });
  troughGrp.add(troughBody);

  // Pembakar Bunsen/Spiritus nyata di bawah bak pemanas (terlihat utuh dengan nyala api jingga-biru!)
  const burnerHolder = new THREE.Group();
  burnerHolder.position.set(-1.65, -0.70, 0);
  const burnerFallback = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.42, 20), makeMaterial('brushedBrass'));
  burnerFallback.position.y = 0.21;
  burnerHolder.add(burnerFallback);

  const kFlame = makeRealisticFlame({ style: 'spirit', scale: 1.25, lightIntensity: 2.8 });
  kFlame.group.position.set(-1.65, -0.26, 0);
  kFlame.setActive(false);

  loadLabGLB(MOD + 'bunsen_burner.glb', { size: 0.46, anchorBottom: true }).then((b) => {
    const h = new THREE.Box3().setFromObject(b).getSize(new THREE.Vector3()).y;
    kFlame.group.position.set(-1.65, -0.70 + h - 0.02, 0);
    burnerHolder.remove(burnerFallback);
    burnerHolder.add(b);
  });

  const tray = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 2.7), makeMaterial('steelPolished'));
  tray.position.set(0.35, -0.74, 0);
  vKond.modelRoot.add(troughGrp, burnerHolder, kFlame.group, tray);

  const rods = [
    { id: 'rk-cu', label: 'Tembaga', mat: 'brushedCopper', z: -0.96, rate: 0.24, tipX: 1.85, lblOff: 0.62 },
    { id: 'rk-al', label: 'Aluminium', mat: 'brushedAluminum', z: -0.32, rate: 0.15, tipX: 2.05, lblOff: 0.34 },
    { id: 'rk-fe', label: 'Besi', mat: 'castIron', z: 0.32, rate: 0.085, tipX: 1.85, lblOff: 0.14 },
    { id: 'rk-ky', label: 'Kayu', mat: 'woodOak', z: 0.96, rate: 0.008, tipX: 2.05, lblOff: -0.14 }
  ];

  const rodObjs = [];
  const waxMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 });

  rods.forEach((r) => {
    const mat = makeMaterial(r.mat);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 3.2, 18), mat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0.45, 0.52, r.z);
    vKond.modelRoot.add(rod);
    const tipAnchor = new THREE.Object3D();
    tipAnchor.position.set(r.tipX, 0.52, r.z);
    vKond.modelRoot.add(tipAnchor);
    vKond.addFloatingLabel(r.label, tipAnchor, r.lblOff);

    const waxes = [];
    for (let i = 0; i < 5; i++) {
      const wx = -0.75 + i * 0.62;
      const wMesh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), waxMat);
      wMesh.position.set(wx, 0.43, r.z);
      vKond.modelRoot.add(wMesh);
      waxes.push({ mesh: wMesh, x: wx, threshold: (i + 1) * 0.18, dropped: false, y: 0.43 });
    }
    rodObjs.push({ ...r, mat, heat: 0, droppedCount: 0, waxes });
  });

  let kOn = false, kSpeed = 1;
  const kStatus = document.getElementById('k-status');

  function resetKonduksi() {
    kOn = false;
    kFlame.setActive(false);
    rodObjs.forEach((ro) => {
      ro.heat = 0;
      ro.droppedCount = 0;
      ro.mat.emissive.setHex(0x000000);
      ro.waxes.forEach((w) => { w.dropped = false; w.y = 0.43; w.mesh.position.set(w.x, 0.43, ro.z); });
      const el = document.getElementById(ro.id);
      if (el) el.textContent = '0 / 5 lilin';
    });
    if (kStatus) kStatus.textContent = 'Tekan Nyalakan Pemanas untuk memanaskan ujung keempat batang.';
  }

  document.getElementById('k-nyala')?.addEventListener('click', (e) => {
    kOn = !kOn;
    kFlame.setActive(kOn);
    e.currentTarget.textContent = kOn ? '⏸ Matikan Pemanas' : '🔥 Nyalakan Pemanas';
    if (kStatus) kStatus.textContent = kOn ? 'Pemanas menyala! Amati urutan batang yang menjatuhkan lilin.' : 'Pemanas dimatikan.';
  });
  document.getElementById('k-cepat')?.addEventListener('click', (e) => {
    kSpeed = kSpeed === 1 ? 4 : 1;
    e.currentTarget.classList.toggle('active', kSpeed === 4);
    e.currentTarget.textContent = kSpeed === 4 ? '⏩ Kecepatan ×4 (Aktif)' : '⏩ Percepat ×4';
  });
  document.getElementById('k-ulang')?.addEventListener('click', () => {
    const b = document.getElementById('k-nyala');
    if (b) b.textContent = '🔥 Nyalakan Pemanas';
    resetKonduksi();
  });

  let lastKt = null;
  vKond.onFrame((tNow) => {
    if (lastKt === null) lastKt = tNow;
    const dt = Math.min(0.05, Math.max(0.001, tNow - lastKt));
    lastKt = tNow;

    if (kOn) {
      kFlame.update(tNow);
      rodObjs.forEach((ro) => {
        ro.heat = Math.min(1.1, ro.heat + ro.rate * dt * kSpeed * 0.35);
        if (ro.id !== 'rk-ky') {
          ro.mat.emissive.setRGB(Math.min(0.45, ro.heat * 0.4), Math.min(0.12, ro.heat * 0.1), 0);
        }
        let cnt = 0;
        ro.waxes.forEach((w) => {
          if (!w.dropped && ro.heat >= w.threshold) w.dropped = true;
          if (w.dropped) {
            cnt++;
            w.y = Math.max(-0.63, w.y - dt * 3.8);
            w.mesh.position.y = w.y;
          }
        });
        if (cnt !== ro.droppedCount) {
          ro.droppedCount = cnt;
          const el = document.getElementById(ro.id);
          if (el) el.textContent = `${cnt} / 5 lilin`;
        }
      });
    }
  });

  /* =======================================================================
     2. KONVEKSI AIR 3D
     ======================================================================= */
  const vKonv = createViewer({
    stage: 'stage-konveksi',
    dissectable: false,
    badge: '🌀 Gelas Kimia & Arus Konveksi 3D · Kristal KMnO₄ Ungu',
    cam: { pos: [0.4, 1.5, 5.7], target: [0, 0.35, 0] }
  });

  const kvBench = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 2.6), makeMaterial('woodBench'));
  kvBench.position.set(0, -1.56, 0);
  const tripodGrp = new THREE.Group();
  tripodGrp.position.set(0, -1.48, 0);
  const ironMat = makeMaterial('castIron');
  const ringFallback = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.045, 12, 28), ironMat);
  ringFallback.rotation.x = Math.PI / 2; ringFallback.position.y = 1.18;
  tripodGrp.add(ringFallback);

  const kvBurnerGrp = new THREE.Group();
  kvBurnerGrp.position.set(0, -1.48, 0);
  const kvFlame = makeRealisticFlame({ style: 'bunsen', scale: 0.82, lightIntensity: 2.2 });
  kvFlame.group.position.set(0, -0.96, 0);
  kvFlame.setActive(false);

  const gauzeGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.45, 24),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
  );
  gauzeGlow.rotation.x = -Math.PI / 2;
  gauzeGlow.position.set(0, -0.28, 0);

  const beakerGrp = new THREE.Group();
  beakerGrp.position.set(0, -0.28, 0);
  const beaker = makeGraduatedBeaker({ radius: 0.64, height: 1.52, opacity: 0.28 });
  const waterCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.60, 0.58, 1.24, 28),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24, roughness: 0.1, depthWrite: false })
  );
  waterCol.position.y = 0.64;

  // Klaster kristal padat KMnO4 ungu di dasar tengah gelas
  const kmno4Mat = new THREE.MeshStandardMaterial({ color: 0x7e22ce, emissive: 0x581c87, emissiveIntensity: 0.55, roughness: 0.4 });
  const kmno4Pile = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), kmno4Mat);
    const a = (i / 6) * Math.PI * 2;
    cr.position.set(Math.cos(a) * 0.05, 0.06 + (i % 2) * 0.02, Math.sin(a) * 0.05);
    kmno4Pile.add(cr);
  }
  beakerGrp.add(beaker, waterCol, kmno4Pile);

  loadLabGLB(MOD + 'tripod_stand.glb', { size: 1.78, anchorBottom: true }).then((tr) => {
    const h = new THREE.Box3().setFromObject(tr).getSize(new THREE.Vector3()).y;
    beakerGrp.position.y = -1.48 + h;
    gauzeGlow.position.y = -1.48 + h - 0.02;
    tripodGrp.remove(ringFallback);
    tripodGrp.add(tr);
  });
  loadLabGLB(MOD + 'bunsen_burner.glb', { size: 0.56, anchorBottom: true }).then((bn) => {
    const h = new THREE.Box3().setFromObject(bn).getSize(new THREE.Vector3()).y;
    kvFlame.group.position.set(0, -1.48 + h - 0.02, 0);
    kvBurnerGrp.add(bn);
  });
  vKonv.modelRoot.add(kvBench, tripodGrp, kvBurnerGrp, kvFlame.group, gauzeGlow, beakerGrp);

  // Partikel/gumpalan KMnO4 ungu naik di tengah & turun di tepi (radius terkunci <= 0.50 agar tidak tembus kaca)
  const dyeParts = [];
  const dyeMat = new THREE.MeshStandardMaterial({ color: 0xc026d3, emissive: 0xa21caf, emissiveIntensity: 0.85, transparent: true, opacity: 0.82 });
  for (let i = 0; i < 42; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), dyeMat);
    const angle = (i / 42) * Math.PI * 2 * 3;
    const ph = (i % 14) / 14;
    beakerGrp.add(sp);
    dyeParts.push({ mesh: sp, angle, ph });
  }

  let kvOn = false, kvTemp = 25;
  function updateKonvUI() {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('rkv-t', Math.round(kvTemp) + ' °C');
    set('rkv-rho', kvTemp > 45 ? 'Lebih Kecil (Memuai)' : 'Normal (1,00 g/cm³)');
    set('rkv-flow', kvOn && kvTemp > 32 ? 'Naik di tengah ↑, turun di tepi ↓' : 'Diam di dasar gelas');
  }
  document.getElementById('kv-nyala')?.addEventListener('click', (e) => {
    kvOn = !kvOn;
    kvFlame.setActive(kvOn);
    e.currentTarget.textContent = kvOn ? '⏸ Matikan Pembakar' : '🔥 Nyalakan Pembakar';
    const st = document.getElementById('kv-status');
    if (st) st.textContent = kvOn ? 'Pembakar menyala! Kristal ungu naik di tengah gelas lalu turun di tepi.' : 'Pembakar dimatikan.';
  });
  document.getElementById('kv-ulang')?.addEventListener('click', () => {
    kvOn = false; kvTemp = 25; kvFlame.setActive(false); gauzeGlow.material.opacity = 0;
    const b = document.getElementById('kv-nyala'); if (b) b.textContent = '🔥 Nyalakan Pembakar';
    updateKonvUI();
  });

  let lastKvt = null;
  vKonv.onFrame((tNow) => {
    if (lastKvt === null) lastKvt = tNow;
    const dt = Math.min(0.05, Math.max(0.001, tNow - lastKvt));
    lastKvt = tNow;

    if (kvOn) {
      kvTemp = Math.min(98, kvTemp + dt * 11);
      kvFlame.update(tNow);
      gauzeGlow.material.opacity = 0.35 + Math.sin(tNow * 14) * 0.08;
    } else {
      kvTemp = Math.max(25, kvTemp - dt * 5);
      gauzeGlow.material.opacity = Math.max(0, gauzeGlow.material.opacity - dt * 0.6);
    }
    const speed = Math.max(0, (kvTemp - 25) / 73) * 0.55;
    dyeParts.forEach((d, idx) => {
      if (speed > 0.02) d.ph = (d.ph + dt * speed) % 1;
      const u = d.ph;
      // Loop konveksi lokal beakerGrp (dasar air y=0.10 .. atas air y=1.18, r<=0.48)
      let r, y;
      if (u < 0.42) {
        const s = u / 0.42; r = 0.08 + s * 0.10; y = 0.10 + s * 1.08;
      } else if (u < 0.56) {
        const s = (u - 0.42) / 0.14; r = 0.18 + s * 0.30; y = 1.18;
      } else if (u < 0.90) {
        const s = (u - 0.56) / 0.34; r = 0.48; y = 1.18 - s * 1.08;
      } else {
        const s = (u - 0.90) / 0.10; r = 0.48 - s * 0.40; y = 0.10;
      }
      if (speed <= 0.02 && kvTemp <= 26) { r = 0.12 + (d.ph * 0.14); y = 0.10; }
      d.mesh.position.set(Math.cos(d.angle) * r, y, Math.sin(d.angle) * r);
      const pulse = 0.85 + Math.sin(tNow * 5 + idx) * 0.25;
      d.mesh.scale.setScalar(pulse);
    });
    updateKonvUI();
  });

  /* =======================================================================
     3. RADIASI 3D (LAMPU + KALENG HITAM VS PERAK)
     ======================================================================= */
  const vRad = createViewer({
    stage: 'stage-radiasi',
    dissectable: false,
    badge: '☀️ Uji Radiasi Kalor 3D · Hitam Kusam vs Perak Mengkilap',
    cam: { pos: [0, 1.55, 5.1], target: [0, 0.22, 0] }
  });

  const radFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.18, 2.4), makeMaterial('woodBench'));
  radFloor.position.y = -0.75;
  radFloor.receiveShadow = true;

  // Lampu pemanas tengah (soket kuningan + light_bulb.glb nyata)
  const lampStand = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.22, 0.85, 16), makeMaterial('brushedBrass'));
  lampStand.position.set(0, -0.24, 0);
  const lampSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 16), makeMaterial('brushedBrass'));
  lampSocket.position.set(0, 0.22, 0);
  const lampBulbFallback = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf97316, emissiveIntensity: 0.2, roughness: 0.2 })
  );
  lampBulbFallback.position.set(0, 0.56, 0);
  const radLight = new THREE.PointLight(0xf97316, 0, 8);
  radLight.position.set(0, 0.62, 0);

  const lampMats = [lampBulbFallback.material];
  loadLabGLB(MOD + 'light_bulb.glb', { size: 0.82, anchorBottom: true }).then((bulb) => {
    bulb.position.set(0, 0.26, 0);
    bulb.traverse((o) => {
      if (o.isMesh && o.material) {
        o.material.emissive = new THREE.Color(0xf97316);
        o.material.emissiveIntensity = rdOn ? 1.8 : 0.15;
        lampMats.push(o.material);
      }
    });
    vRad.modelRoot.remove(lampBulbFallback);
    vRad.modelRoot.add(bulb);
  });

  // Kaleng Hitam Kusam (kiri) vs Kaleng Perak Mengkilap (kanan)
  const canBlack = new THREE.Group();
  canBlack.position.set(-1.55, -0.66, 0);
  const canBlackMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.96, metalness: 0.04 });
  const canBlackFb = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.12, 24), canBlackMat);
  canBlackFb.position.y = 0.56;
  canBlack.add(canBlackFb);

  const canChrome = new THREE.Group();
  canChrome.position.set(1.55, -0.66, 0);
  const canSilverMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    metalness: 0.90,
    roughness: 0.10,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    emissive: 0x334155,
    emissiveIntensity: 0.20
  });
  const canChromeFb = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.12, 24), canSilverMat);
  canChromeFb.position.y = 0.56;
  canChrome.add(canChromeFb);

  // Sumbat karet kecil di puncak tiap kaleng untuk menyangga termometer tegak lurus
  const stopperGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.08, 16);
  const stopperMat = makeMaterial('bakelite');
  const stopL = new THREE.Mesh(stopperGeo, stopperMat); stopL.position.set(-1.55, 0.48, 0);
  const stopR = new THREE.Mesh(stopperGeo, stopperMat); stopR.position.set(1.55, 0.48, 0);

  loadLabGLB(MOD + 'aluminum_can.glb', { size: 1.15, anchorBottom: true }).then((c) => {
    c.traverse((o) => { if (o.isMesh) o.material = canBlackMat; });
    canBlack.remove(canBlackFb); canBlack.add(c);
  });
  loadLabGLB(MOD + 'aluminum_can.glb', { size: 1.15, anchorBottom: true }).then((c) => {
    c.traverse((o) => { if (o.isMesh) o.material = canSilverMat; });
    canChrome.remove(canChromeFb); canChrome.add(c);
  });

  // Termometer laboratorium 3D tegak lurus tepat di sumbu tiap kaleng
  const mercMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.72 });
  const thermB = new THREE.Group(); thermB.position.set(-1.55, 0.42, 0);
  const thermC = new THREE.Group(); thermC.position.set(1.55, 0.42, 0);
  loadLabGLB(MOD + 'lab_thermometer.glb', { size: 0.92, anchorBottom: true }).then((tL) => {
    tL.rotation.set(0, 0, 0);
    tL.position.set(0, 0, 0);
    thermB.add(tL);
    const tR = tL.clone();
    thermC.add(tR);
  });
  const mercB = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.72, 10), mercMat);
  mercB.position.set(-1.55, 0.64, 0.032);
  const mercC = mercB.clone(); mercC.position.set(1.55, 0.64, 0.032);

  // Busur gelombang radiasi inframerah berdenyut + pantulan di sisi kaleng perak
  const radWaves = [];
  const arcGeo = new THREE.TorusGeometry(0.18, 0.018, 8, 20, Math.PI * 0.72);
  for (let i = 0; i < 6; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 });
    const arc = new THREE.Mesh(arcGeo, mat);
    const dir = i % 2 === 0 ? -1 : 1;
    arc.rotation.z = dir === -1 ? Math.PI * 0.64 : -Math.PI * 0.36;
    arc.visible = false;
    vRad.modelRoot.add(arc);
    radWaves.push({ mesh: arc, mat, dir, ph: Math.floor(i / 2) / 3 });
  }
  // Busur pantulan balik dari permukaan perak mengkilap
  const reflArcs = [];
  for (let i = 0; i < 2; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.6 });
    const arc = new THREE.Mesh(arcGeo, mat);
    arc.rotation.z = Math.PI * 0.64; // menghadap kiri (pantul menjauhi kaleng perak)
    arc.visible = false;
    vRad.modelRoot.add(arc);
    reflArcs.push({ mesh: arc, mat, ph: i * 0.5 });
  }

  vRad.modelRoot.add(radFloor, lampStand, lampSocket, lampBulbFallback, radLight, canBlack, canChrome, stopL, stopR, thermB, mercB, thermC, mercC);

  let rdOn = false, tBlack = 25, tSilver = 25;
  document.getElementById('rd-nyala')?.addEventListener('click', (e) => {
    rdOn = !rdOn;
    lampMats.forEach((m) => { if (m) m.emissiveIntensity = rdOn ? 2.0 : 0.15; });
    radLight.intensity = rdOn ? 3.5 : 0;
    e.currentTarget.textContent = rdOn ? '⏸ Matikan Lampu' : '☀️ Nyalakan Lampu';
  });
  document.getElementById('rd-ulang')?.addEventListener('click', () => {
    rdOn = false; tBlack = 25; tSilver = 25;
    lampMats.forEach((m) => { if (m) m.emissiveIntensity = 0.15; });
    radLight.intensity = 0;
    const b = document.getElementById('rd-nyala'); if (b) b.textContent = '☀️ Nyalakan Lampu';
  });

  // Konverter skala suhu
  const skC = document.getElementById('sk-c');
  function updateSkala() {
    const c = skC ? Number(skC.value) : 50;
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('o-skc', c + ' °C');
    set('rsk-r', (c * 0.8).toFixed(1).replace('.', ',') + ' °R');
    set('rsk-f', (c * 1.8 + 32).toFixed(1).replace('.', ',') + ' °F');
    set('rsk-k', Math.round(c + 273) + ' K');
    set('rsk-q', (2 * 4200 * 10).toLocaleString('id-ID') + ' J');
  }
  if (skC) skC.addEventListener('input', updateSkala);
  updateSkala();

  let lastRdt = null;
  vRad.onFrame((tNow) => {
    if (lastRdt === null) lastRdt = tNow;
    const dt = Math.min(0.05, Math.max(0.001, tNow - lastRdt));
    lastRdt = tNow;

    if (rdOn) {
      tBlack = Math.min(58, tBlack + dt * 4.2);
      tSilver = Math.min(34, tSilver + dt * 1.1);
    } else {
      tBlack = Math.max(25, tBlack - dt * 1.5);
      tSilver = Math.max(25, tSilver - dt * 1.5);
    }
    const sb = 0.3 + ((tBlack - 25) / 33) * 0.7;
    const ss = 0.3 + ((tSilver - 25) / 33) * 0.7;
    mercB.scale.y = sb; mercB.position.y = 0.44 + sb * 0.34;
    mercC.scale.y = ss; mercC.position.y = 0.44 + ss * 0.34;

    radWaves.forEach((rw) => {
      rw.mesh.visible = rdOn;
      if (rdOn) {
        const p = (tNow * 0.85 + rw.ph) % 1;
        rw.mesh.position.set(rw.dir * (0.28 + p * 0.88), 0.56 - p * 0.42, 0);
        rw.mesh.scale.setScalar(0.65 + p * 0.75);
        rw.mat.opacity = (1 - p) * 0.92;
      }
    });
    reflArcs.forEach((ra) => {
      ra.mesh.visible = rdOn;
      if (rdOn) {
        const p = (tNow * 0.85 + ra.ph) % 1;
        ra.mesh.position.set(1.12 - p * 0.52, 0.18 + p * 0.12, 0.08);
        ra.mesh.scale.setScalar(0.55 + p * 0.5);
        ra.mat.opacity = (1 - p) * 0.55;
      }
    });

    const elH = document.getElementById('rrd-h'), elP = document.getElementById('rrd-p');
    if (elH) elH.textContent = tBlack.toFixed(1).replace('.', ',') + ' °C';
    if (elP) elP.textContent = tSilver.toFixed(1).replace('.', ',') + ' °C';
  });
});
