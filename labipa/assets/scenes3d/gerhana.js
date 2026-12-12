/* =========================================================================
   LAB IPA 3D — GERHANA & FASE BULAN (Kelas VII · Bumi & Antariksa)
   1. Simulasi Gerhana 3D (Matahari, Bumi NASA 2K, Bulan 2K, Umbra/Penumbra, Tampak dari Bumi)
   2. Atlas Bedah Geometri Umbra & Penumbra 3D (Lepas-Pasang)
   3. 8 Fase Bulan & Pasang Surut Air Laut 3D
   ========================================================================= */
import { IPA3D } from '../ipa3d-engine.js?v=5';

IPA3D.ready(function ({ THREE, createViewer, loadPhotoTexture, addSpaceSkybox, makePlanetMaterial, makeStarfield }) {
  const texP = '../../assets/textures/planets/';
  const texE = '../../assets/textures/earth/';

  function makeRealEarthMat() {
    return new THREE.MeshStandardMaterial({
      map: loadPhotoTexture(texE + 'earth_atmos_2048.jpg', true, [1, 1], false),
      normalMap: loadPhotoTexture(texE + 'earth_normal_2048.jpg', false, [1, 1], false),
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: loadPhotoTexture(texE + 'earth_specular_2048.jpg', false, [1, 1], false),
      roughness: 0.72,
      metalness: 0.05
    });
  }
  function makeRealMoonMat() {
    return new THREE.MeshStandardMaterial({
      map: loadPhotoTexture(texP + '2k_moon.jpg', true, [1, 1], false),
      roughness: 0.90,
      metalness: 0.02
    });
  }
  function makeRealSunMat() {
    return new THREE.MeshBasicMaterial({
      map: loadPhotoTexture(texP + '2k_sun.jpg', true, [1, 1], false),
      color: 0xffffff
    });
  }
  function addEarthClouds(parent, radius) {
    const c = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.02, 32, 24),
      new THREE.MeshStandardMaterial({
        map: loadPhotoTexture(texE + 'earth_clouds_1024.png', true, [1, 1], false),
        transparent: true,
        opacity: 0.55,
        depthWrite: false
      })
    );
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.07, 28, 20),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, side: THREE.BackSide, depthWrite: false })
    );
    parent.add(c, halo);
    return c;
  }

  /* =======================================================================
     1. SIMULASI GERHANA 3D
     ======================================================================= */
  const vGer = createViewer({
    stage: 'stage-gerhana',
    dissectable: false,
    bg: 0x030712,
    defaultLights: false,
    useEnv: false,
    badge: '🌒 Matahari–Bumi (NASA 2K)–Bulan 3D · Umbra & Penumbra',
    cam: { pos: [-0.8, 4.4, 8.6], target: [-0.8, 0, 0] }
  });
  vGer.scene.add(makeStarfield(1400, 90));
  addSpaceSkybox(vGer.scene, texP + '2k_stars_milky_way.jpg');
  vGer.scene.add(new THREE.AmbientLight(0x334155, 1.15));
  const sunLt = new THREE.DirectionalLight(0xfffbeb, 2.8);
  sunLt.position.set(-8, 0, 0);
  vGer.scene.add(sunLt);

  // Matahari di kiri (-5.6) dengan korona bercahaya terlihat jelas di layar
  const gSun = new THREE.Mesh(new THREE.SphereGeometry(1.25, 36, 28), makeRealSunMat());
  gSun.position.set(-5.6, 0, 0);
  const gSunCorona = new THREE.Mesh(
    new THREE.SphereGeometry(1.52, 28, 22),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.28, side: THREE.BackSide, depthWrite: false })
  );
  gSun.add(gSunCorona);

  // Bumi NASA 2K di tengah (0,0,0) + awan & atmosfer + bercak umbra saat gerhana matahari
  const gEarth = new THREE.Mesh(new THREE.SphereGeometry(0.85, 42, 32), makeRealEarthMat());
  const gClouds = addEarthClouds(gEarth, 0.85);
  const solarSpot = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.85 })
  );
  solarSpot.position.set(-0.78, 0, 0);
  solarSpot.scale.set(0.35, 1, 1);
  solarSpot.visible = false;
  vGer.modelRoot.add(solarSpot);
  const gOrbitRing = new THREE.Mesh(new THREE.RingGeometry(2.68, 2.74, 72), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
  gOrbitRing.rotation.x = Math.PI / 2;

  const gMoon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 32, 24), makeRealMoonMat());

  // Kerucut Umbra Bumi (mengarah ke +X) & Umbra Bulan (mengarah ke +X dari Bulan)
  const earthUmbra = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 5.2, 28, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
  );
  earthUmbra.rotation.z = Math.PI / 2;
  earthUmbra.position.set(2.6, 0, 0);

  const moonUmbra = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 3.2, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
  );
  moonUmbra.rotation.z = Math.PI / 2;

  vGer.modelRoot.add(gSun, gEarth, gOrbitRing, gMoon, earthUmbra, moonUmbra);

  const slPos = document.getElementById('gr-pos');
  const cTmp = document.getElementById('c-tampak');
  const ctxTmp = cTmp ? cTmp.getContext('2d') : null;

  let deg = 40, orbitTilted = true, inSeason = true, autoMoon = false;

  function phaseName(d) {
    if (d < 15 || d >= 345) return 'Bulan Baru';
    if (d < 75) return 'Sabit Awal';
    if (d < 105) return 'Kuartal Pertama';
    if (d < 165) return 'Cembung Awal';
    if (d < 195) return 'Bulan Purnama';
    if (d < 255) return 'Cembung Akhir';
    if (d < 285) return 'Kuartal Ketiga';
    return 'Sabit Akhir';
  }

  function drawTampak(d, evtType) {
    if (!ctxTmp) return;
    const w = cTmp.width, h = cTmp.height, cx = w / 2, cy = h / 2, r = 38;
    ctxTmp.fillStyle = '#030712'; ctxTmp.fillRect(0, 0, w, h);

    if (evtType === 'solar') {
      // Piringan Matahari tertutup Bulan
      ctxTmp.fillStyle = '#facc15';
      ctxTmp.beginPath(); ctxTmp.arc(cx, cy, r, 0, Math.PI * 2); ctxTmp.fill();
      ctxTmp.fillStyle = '#090d16';
      ctxTmp.beginPath(); ctxTmp.arc(cx + Math.sin(d * Math.PI / 180) * 18, cy, r * 0.96, 0, Math.PI * 2); ctxTmp.fill();
      return;
    }

    // Bulan dasar gelap
    ctxTmp.fillStyle = '#1e293b';
    ctxTmp.beginPath(); ctxTmp.arc(cx, cy, r, 0, Math.PI * 2); ctxTmp.fill();

    // Sisi terang (warna tembaga saat gerhana bulan total!)
    const litCol = evtType === 'lunar' ? '#b91c1c' : '#f1f5f9';
    const rad = (d * Math.PI) / 180;
    const k = -Math.cos(rad); // -1 baru, 0 kuartal, +1 purnama
    ctxTmp.save();
    ctxTmp.beginPath(); ctxTmp.arc(cx, cy, r, 0, Math.PI * 2); ctxTmp.clip();
    ctxTmp.fillStyle = litCol;
    if (d <= 180) {
      ctxTmp.beginPath();
      ctxTmp.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
      ctxTmp.ellipse(cx, cy, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0);
      ctxTmp.fill();
    } else {
      ctxTmp.beginPath();
      ctxTmp.arc(cx, cy, r, Math.PI / 2, -Math.PI / 2);
      ctxTmp.ellipse(cx, cy, Math.abs(k) * r, r, 0, -Math.PI / 2, Math.PI / 2, k > 0);
      ctxTmp.fill();
    }
    ctxTmp.restore();
  }

  function updateGerhana() {
    // 0° = Bulan Baru (di -X antara Matahari dan Bumi)
    const rad = (deg * Math.PI) / 180;
    const mx = -Math.cos(rad) * 2.7;
    const mz = -Math.sin(rad) * 2.7;
    const tiltAmp = orbitTilted ? (inSeason ? 0.0 : 0.65) : 0.0;
    const my = Math.cos(rad) * tiltAmp;
    gMoon.position.set(mx, my, mz);
    moonUmbra.position.set(mx + 1.6, my, mz);

    const aligned = (!orbitTilted || inSeason);
    let evt = 'Tidak ada gerhana', evtType = 'none';
    if (aligned && (deg <= 10 || deg >= 350)) {
      evt = 'Gerhana Matahari (Bulan menutupi Matahari)'; evtType = 'solar';
    } else if (aligned && deg >= 170 && deg <= 190) {
      evt = 'Gerhana Bulan (Bulan masuk Umbra Bumi)'; evtType = 'lunar';
    }
    gMoon.material.color.setHex(evtType === 'lunar' ? 0xc2410c : 0xffffff);
    solarSpot.visible = evtType === 'solar';

    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('o-grpos', Math.round(deg) + '°');
    set('rgr-fase', phaseName(deg));
    set('rgr-hari', ((deg / 360) * 29.5).toFixed(1).replace('.', ',') + ' hari');
    set('rgr-evt', evt);
    drawTampak(deg, evtType);
  }

  slPos?.addEventListener('input', () => { autoMoon = false; deg = Number(slPos.value); updateGerhana(); });
  document.querySelectorAll('#gr-fase button').forEach((b) => b.addEventListener('click', () => {
    autoMoon = false; deg = Number(b.getAttribute('data-e')); if (slPos) slPos.value = deg; updateGerhana();
  }));
  document.getElementById('gr-run')?.addEventListener('click', (e) => {
    autoMoon = !autoMoon; e.currentTarget.textContent = autoMoon ? '⏸ Jeda' : '▶ Jalankan Bulan';
  });
  document.getElementById('gr-tilt')?.addEventListener('click', (e) => {
    orbitTilted = !orbitTilted;
    e.currentTarget.classList.toggle('active', orbitTilted);
    e.currentTarget.textContent = orbitTilted ? 'Orbit Miring 5°: Ya' : 'Orbit Miring 5°: Tidak (Datar)';
    gOrbitRing.rotation.z = orbitTilted && !inSeason ? 0.22 : 0;
    updateGerhana();
  });
  document.querySelectorAll('#gr-musim button').forEach((b) => b.addEventListener('click', () => {
    inSeason = b.getAttribute('data-m') === 'musim';
    document.querySelectorAll('#gr-musim button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    gOrbitRing.rotation.z = orbitTilted && !inSeason ? 0.22 : 0;
    updateGerhana();
  }));

  let lastGt = null;
  vGer.onFrame((tNow) => {
    if (lastGt === null) lastGt = tNow;
    const dt = Math.min(0.05, Math.max(0.001, tNow - lastGt));
    lastGt = tNow;
    gEarth.rotation.y += dt * 0.4;
    gClouds.rotation.y += dt * 0.14;
    if (autoMoon) {
      deg = (deg + dt * 28) % 360;
      if (slPos) slPos.value = Math.round(deg);
      updateGerhana();
    }
  });
  updateGerhana();

  /* =======================================================================
     2. BEDAH GEOMETRI UMBRA & PENUMBRA 3D (LEPAS-PASANG)
     ======================================================================= */
  const vUm = createViewer({
    stage: 'stage-umbra',
    toolbar: 'tb-umbra',
    challenge: 'chal-umbra',
    partList: 'parts-umbra',
    inspector: 'insp-umbra',
    bg: 0x050a18,
    badge: '🌑 Bedah Geometri Umbra & Penumbra 3D · Lepas-Pasang',
    cam: { pos: [0.1, 2.2, 6.2], target: [0.0, 0, 0] }
  });
  addSpaceSkybox(vUm.scene, texP + '2k_stars_milky_way.jpg');
  vUm.scene.add(makeStarfield(900, 80));

  const uSun = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 22), makeRealSunMat());
  uSun.position.set(-2.3, 0, 0);
  uSun.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.12, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.22, side: THREE.BackSide, depthWrite: false })
  ));
  const uBlocker = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 22), makeRealMoonMat());
  uBlocker.position.set(-0.2, 0, 0);
  const uTarget = new THREE.Mesh(new THREE.SphereGeometry(0.65, 32, 24), makeRealEarthMat());
  uTarget.position.set(1.9, 0, 0);

  const uUmbraCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.45, 2.3, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  uUmbraCone.rotation.z = Math.PI / 2; uUmbraCone.position.set(0.95, 0, 0);

  const uPenumCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.45, 2.3, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
  );
  uPenumCone.rotation.z = Math.PI / 2; uPenumCone.position.set(0.95, 0, 0);

  vUm.registerPart({
    id: 'sumber-matahari', mesh: uSun, nameId: 'Matahari (Sumber Cahaya)', nameLatin: 'Sol',
    layer: 'Sumber Sinar', color: '#facc15', explodeVec: [-0.8, 0, 0], detachVec: [-1.5, 0.4, 0],
    pinAnchor: [-2.3, 0.9, 0],
    structure: 'Bintang berukuran besar pemancar berkas cahaya lurus ke segala arah.', func: 'Membentuk dua daerah bayangan (umbra dan penumbra) ketika terhalang benda langit.', clinical: '-'
  });
  vUm.registerPart({
    id: 'penghalang', mesh: uBlocker, nameId: 'Benda Penghalang (Bulan / Bumi)', nameLatin: 'Corpus',
    layer: 'Penghalang Cahaya', color: '#94a3b8', explodeVec: [0, 0.65, 0], detachVec: [0, 1.35, 0],
    pinAnchor: [-0.2, 0.55, 0],
    structure: 'Bulan (saat Gerhana Matahari) atau Bumi (saat Gerhana Bulan).', func: 'Menghalangi cahaya Matahari sehingga terbentuk bayangan di belakangnya.', clinical: '-'
  });
  vUm.registerPart({
    id: 'umbra', mesh: uUmbraCone, nameId: 'Kerucut Umbra (Bayangan Inti)', nameLatin: 'Umbra',
    layer: 'Gelap Total', color: '#0f172a', explodeVec: [0, -0.45, 0.6], detachVec: [0.4, -1.1, 0.8],
    pinAnchor: [0.95, 0.22, 0],
    structure: 'Kerucut bayangan inti yang paling gelap karena seluruh cahaya Matahari tertutup.', func: 'Menghasilkan Gerhana Total di area yang dilintasi kerucut ini.', clinical: '-'
  });
  vUm.registerPart({
    id: 'penumbra', mesh: uPenumCone, nameId: 'Daerah Penumbra (Bayangan Kabur)', nameLatin: 'Penumbra',
    layer: 'Gelap Sebagian', color: '#64748b', explodeVec: [0, 0.45, -0.6], detachVec: [0.4, 1.1, -0.8],
    pinAnchor: [1.1, 0.72, 0.2],
    structure: 'Bayangan semu/kabur di sekeliling umbra yang masih mendapat sebagian sinar Matahari.', func: 'Pengamat di daerah ini melihat Gerhana Sebagian.', clinical: '-'
  });
  vUm.registerPart({
    id: 'penerima', mesh: uTarget, nameId: 'Permukaan Penerima Bayangan', nameLatin: 'Terra / Luna',
    layer: 'Lokasi Pengamat', color: '#38bdf8', explodeVec: [0.85, 0, 0], detachVec: [1.55, 0.4, 0],
    pinAnchor: [1.9, 0.75, 0],
    structure: 'Permukaan Bumi (saat gerhana Matahari) atau Bulan (saat gerhana Bulan).', func: 'Menerima jatuhan bayangan umbra maupun penumbra.', clinical: '-'
  });
  vUm.finalize();

  document.querySelectorAll('#um-jenis button').forEach((b) => b.addEventListener('click', () => {
    const isMat = b.getAttribute('data-j') === 'matahari';
    document.querySelectorAll('#um-jenis button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    uBlocker.material = isMat ? makeRealMoonMat() : makeRealEarthMat();
    uTarget.material = isMat ? makeRealEarthMat() : makeRealMoonMat();
    uBlocker.scale.setScalar(isMat ? 0.8 : 1.25);
    uTarget.scale.setScalar(isMat ? 1.1 : 0.65);
  }));

  /* =======================================================================
     3. FASE BULAN & PASANG SURUT AIR LAUT 3D
     ======================================================================= */
  const vFas = createViewer({
    stage: 'stage-fase',
    dissectable: false,
    bg: 0x040814,
    badge: '🌊 Gravitasi Bulan & Pasang Surut Air Laut 3D',
    cam: { pos: [0, 3.8, 5.2], target: [0, 0, 0] }
  });
  addSpaceSkybox(vFas.scene, texP + '2k_stars_milky_way.jpg');
  vFas.scene.add(makeStarfield(900, 80));

  const fSunBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.65, 28, 22), makeRealSunMat());
  fSunBeacon.position.set(-6.2, 0, 0);
  fSunBeacon.add(new THREE.Mesh(
    new THREE.SphereGeometry(0.82, 22, 16),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.25, side: THREE.BackSide, depthWrite: false })
  ));
  const fEarth = new THREE.Mesh(new THREE.SphereGeometry(0.85, 36, 26), makeRealEarthMat());
  const fClouds = addEarthClouds(fEarth, 0.85);
  const tidalBulge = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 32, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.40, roughness: 0.12, clearcoat: 0.9, depthWrite: false })
  );
  tidalBulge.scale.set(1.45, 0.96, 1.0);
  const fMoonOrbit = new THREE.Mesh(
    new THREE.RingGeometry(2.47, 2.53, 72),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.30, side: THREE.DoubleSide })
  );
  fMoonOrbit.rotation.x = Math.PI / 2;
  const fMoon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 22), makeRealMoonMat());
  fMoon.position.set(2.5, 0, 0);
  vFas.modelRoot.add(fSunBeacon, fEarth, tidalBulge, fMoonOrbit, fMoon);
  vFas.onFrame((tNow) => {
    fEarth.rotation.y = tNow * 0.22;
    fClouds.rotation.y = tNow * 0.10;
  });

  document.querySelectorAll('#fs-pick button').forEach((b) => b.addEventListener('click', () => {
    const ang = Number(b.getAttribute('data-ang'));
    document.querySelectorAll('#fs-pick button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    const rad = (ang * Math.PI) / 180;
    fMoon.position.set(Math.cos(rad) * 2.5, 0, Math.sin(rad) * 2.5);
    const isSpring = ang === 0 || ang === 180;
    tidalBulge.rotation.y = -rad;
    tidalBulge.scale.set(isSpring ? 1.48 : 1.22, 0.96, 1.0);
    const st = document.getElementById('fs-status');
    if (st) st.textContent = isSpring
      ? 'Pasang Purnama (Spring Tide): Matahari–Bumi–Bulan segaris → tonjolan air laut maksimal (pasang tertinggi)!'
      : 'Pasang Perbani (Neap Tide): Tarikan Bulan & Matahari tegak lurus (90°) → perbedaan pasang & surut lebih kecil.';
  }));
});
