/* =========================================================================
   LAB IPA 3D — TATA SURYA (Kelas VII · Bumi & Antariksa)
   1. Orbit Tata Surya 3D (Tekstur Nyata 2K + Sabuk Asteroid + Starfield + Klik Ikuti Planet)
   2. Inspektor Bola Planet 3D Close-Up (Perbandingan Planet Dalam vs Luar)
   3. Musim Bumi 3D (NASA 2K Earth + Awan + Kemiringan 23,5° Mengelilingi Matahari)
   ========================================================================= */
import { IPA3D } from '../ipa3d-engine.js?v=5';

IPA3D.ready(function ({ THREE, createViewer, loadPhotoTexture, addSpaceSkybox, makePlanetMaterial, makeStarfield }) {
  const texP = '../../assets/textures/planets/';
  const texE = '../../assets/textures/earth/';

  function makeRadialRingGeo(innerR, outerR, segs = 72) {
    const geo = new THREE.RingGeometry(innerR, outerR, segs);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getY(i));
      const u = Math.max(0, Math.min(1, (r - innerR) / (outerR - innerR)));
      uv.setXY(i, u, 0.5);
    }
    return geo;
  }

  function makeRealSaturnRingMat() {
    return new THREE.MeshBasicMaterial({
      map: loadPhotoTexture(texP + '2k_saturn_ring_alpha.png', true, [1, 1], false),
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    });
  }

  function makeDetailedEarthMat() {
    return new THREE.MeshStandardMaterial({
      map: loadPhotoTexture(texE + 'earth_atmos_2048.jpg', true, [1, 1], false),
      normalMap: loadPhotoTexture(texE + 'earth_normal_2048.jpg', false, [1, 1], false),
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: loadPhotoTexture(texE + 'earth_specular_2048.jpg', false, [1, 1], false),
      roughness: 0.72,
      metalness: 0.05
    });
  }

  const PLANETS = [
    { id: 'merkurius', nama: 'Merkurius', kat: 'Planet Dalam (Berbatu)', kind: 'mercury', url: texP + '2k_mercury.jpg',
      r: 0.24, orbit: 3.4, rev: 88, rot: '1.408 jam', diam: '4.879 km', jarak: '57,9 juta km', revT: '88 hari',
      ket: 'Planet terkecil dan terdekat dari Matahari dengan permukaan penuh kawah tanpa atmosfer tebal.' },
    { id: 'venus', nama: 'Venus', kat: 'Planet Dalam (Berbatu)', kind: 'venus', url: texP + '2k_venus_surface.jpg',
      r: 0.34, orbit: 4.8, rev: 225, rot: '5.832 jam (mundur)', diam: '12.104 km', jarak: '108,2 juta km', revT: '225 hari',
      ket: 'Planet terpanas akibat efek rumah kaca atmosfer CO₂ yang sangat pekat; berotasi berlawanan arah (retrograde).' },
    { id: 'bumi', nama: 'Bumi', kat: 'Planet Dalam (Berbatu)', kind: 'earth', url: texE + 'earth_atmos_2048.jpg',
      r: 0.36, orbit: 6.5, rev: 365.25, rot: '24 jam', diam: '12.756 km', jarak: '149,6 juta km', revT: '365,2 hari',
      ket: 'Satu-satunya planet yang diketahui memiliki air cair melimpah, atmosfer pelindung beroksigen, dan kehidupan.' },
    { id: 'mars', nama: 'Mars', kat: 'Planet Dalam (Berbatu)', kind: 'mars', url: texP + '2k_mars.jpg',
      r: 0.28, orbit: 8.4, rev: 687, rot: '24,6 jam', diam: '6.792 km', jarak: '227,9 juta km', revT: '687 hari',
      ket: 'Planet Merah kaya oksida besi, memiliki gunung tertinggi (Olympus Mons) dan tudung es kutub.' },
    { id: 'jupiter', nama: 'Jupiter', kat: 'Planet Luar (Raksasa Gas)', kind: 'jupiter', url: texP + '2k_jupiter.jpg',
      r: 0.85, orbit: 11.8, rev: 4333, rot: '9,9 jam', diam: '142.984 km', jarak: '778,5 juta km', revT: '11,9 tahun',
      ket: 'Planet terbesar di tata surya tersusun dari hidrogen & helium, terkenal dengan badai Bintik Merah Raksasa.' },
    { id: 'saturnus', nama: 'Saturnus', kat: 'Planet Luar (Raksasa Gas)', kind: 'saturn', url: texP + '2k_saturn.jpg',
      r: 0.72, orbit: 15.6, rev: 10759, rot: '10,7 jam', diam: '120.536 km', jarak: '1.434 juta km', revT: '29,4 tahun',
      ket: 'Memiliki sistem cincin megah dari miliaran pecahan es dan batuan; massa jenis rata-ratanya lebih ringan dari air.' },
    { id: 'uranus', nama: 'Uranus', kat: 'Planet Luar (Raksasa Es)', kind: 'uranus', url: texP + '2k_uranus.jpg',
      r: 0.50, orbit: 19.2, rev: 30687, rot: '17,2 jam', diam: '51.118 km', jarak: '2.871 juta km', revT: '84 tahun',
      ket: 'Raksasa es berwarna biru kehijauan (metana) dengan sumbu rotasi sangat miring (~98°) seolah menggelinding.' },
    { id: 'neptunus', nama: 'Neptunus', kat: 'Planet Luar (Raksasa Es)', kind: 'neptune', url: texP + '2k_neptune.jpg',
      r: 0.48, orbit: 22.4, rev: 60190, rot: '16,1 jam', diam: '49.528 km', jarak: '4.495 juta km', revT: '164,8 tahun',
      ket: 'Planet terjauh dari Matahari dengan angin supersonik paling kencang dan kala revolusi paling lama.' }
  ];

  /* =======================================================================
     1. ORBIT TATA SURYA 3D
     ======================================================================= */
  const vOrb = createViewer({
    stage: 'stage-orbit',
    dissectable: false,
    bg: 0x030712,
    defaultLights: false,
    useEnv: false,
    badge: '🪐 Tata Surya 3D · Tekstur Real Image 2K · Klik planet untuk mengikuti',
    cam: { pos: [0, 18.5, 31], target: [0, 0, 0] },
    maxDistance: 58
  });

  vOrb.scene.add(makeStarfield(1800, 95));
  addSpaceSkybox(vOrb.scene, texP + '2k_stars_milky_way.jpg');
  vOrb.scene.add(new THREE.AmbientLight(0x334155, 0.85));
  const sunLight = new THREE.PointLight(0xfffbeb, 2.8, 120, 0.35);
  vOrb.scene.add(sunLight);

  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 42, 32),
    makePlanetMaterial('sun', texP + '2k_sun.jpg')
  );
  const sunGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.78, 32, 24),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.24, side: THREE.BackSide })
  );
  vOrb.modelRoot.add(sunMesh, sunGlow);

  // Sabuk asteroid di antara Mars (8.4) dan Jupiter (11.8)
  const astCount = 340;
  const astPos = new Float32Array(astCount * 3);
  for (let i = 0; i < astCount; i++) {
    const a = (i / astCount) * Math.PI * 2 + Math.random() * 0.2;
    const r = 9.6 + (Math.random() - 0.5) * 1.1;
    astPos[i * 3] = Math.cos(a) * r;
    astPos[i * 3 + 1] = (Math.random() - 0.5) * 0.35;
    astPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const astGeo = new THREE.BufferGeometry();
  astGeo.setAttribute('position', new THREE.BufferAttribute(astPos, 3));
  vOrb.modelRoot.add(new THREE.Points(astGeo, new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.14 })));

  const orbitLines = new THREE.Group();
  vOrb.modelRoot.add(orbitLines);

  const planetObjs = [];
  const daftarEl = document.getElementById('ts-daftar');

  PLANETS.forEach((p, idx) => {
    const ringGeo = new THREE.RingGeometry(p.orbit - 0.03, p.orbit + 0.03, 96);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, side: THREE.DoubleSide }));
    ring.rotation.x = Math.PI / 2;
    orbitLines.add(ring);

    const pGrp = new THREE.Group();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(p.r, 36, 26),
      p.id === 'bumi' ? makeDetailedEarthMat() : makePlanetMaterial(p.kind, p.url)
    );
    pGrp.add(mesh);

    if (p.id === 'bumi') {
      const clouds = new THREE.Mesh(
        new THREE.SphereGeometry(p.r * 1.025, 28, 20),
        new THREE.MeshStandardMaterial({ map: loadPhotoTexture(texE + 'earth_clouds_1024.png', true, [1, 1], false), transparent: true, opacity: 0.55, depthWrite: false })
      );
      pGrp.add(clouds);
      const moon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), makePlanetMaterial('moon', texP + '2k_moon.jpg'));
      moon.position.set(0.68, 0.05, 0);
      pGrp.add(moon);
    }
    if (p.id === 'saturnus') {
      const satRing = new THREE.Mesh(
        makeRadialRingGeo(p.r * 1.32, p.r * 2.35, 64),
        makeRealSaturnRingMat()
      );
      satRing.rotation.x = Math.PI / 2.25;
      pGrp.add(satRing);
    }

    const angle0 = idx * 0.85;
    pGrp.position.set(Math.cos(angle0) * p.orbit, 0, Math.sin(angle0) * p.orbit);
    vOrb.modelRoot.add(pGrp);
    const lbl = vOrb.addFloatingLabel(p.nama, pGrp, p.r + 0.3);

    planetObjs.push({ data: p, grp: pGrp, mesh, lbl, angle: angle0 });

    if (daftarEl) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = p.nama;
      btn.addEventListener('click', () => followPlanet(p.id));
      daftarEl.appendChild(btn);
    }
  });

  const SPEEDS = [0, 2, 10, 20, 50, 120, 300, 600, 1200];
  let simSpeed = SPEEDS[3], paused = false, totalDays = 0, followedId = null;
  let showOrbits = true, showNames = true;

  function followPlanet(id) {
    followedId = id;
    const po = planetObjs.find((o) => o.data.id === id);
    if (!po) {
      followedId = null;
      vOrb.resetCamera();
      return;
    }
    const p = po.data;
    const set = (elId, v) => { const e = document.getElementById(elId); if (e) e.textContent = v; };
    set('ts-nama-pl', p.nama);
    set('ts-kat-pl', p.kat);
    set('ts-ket-pl', p.ket);
    set('rts-diam', p.diam); set('rts-jarak', p.jarak); set('rts-rev', p.revT); set('rts-rot', p.rot);
    document.querySelectorAll('#ts-daftar button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === p.nama ? 'true' : 'false'));
  }

  document.getElementById('ts-laju')?.addEventListener('input', (e) => {
    simSpeed = SPEEDS[Number(e.target.value)] ?? 20;
    const o = document.getElementById('o-tslaju');
    if (o) o.textContent = simSpeed + ' hari/detik';
  });
  document.getElementById('ts-jeda')?.addEventListener('click', (e) => {
    paused = !paused;
    e.currentTarget.textContent = paused ? '▶ Lanjutkan' : '⏸ Jeda';
  });
  document.getElementById('ts-ulang')?.addEventListener('click', () => {
    totalDays = 0; followedId = null;
    planetObjs.forEach((po, idx) => { po.angle = idx * 0.85; });
    document.querySelectorAll('#ts-daftar button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    vOrb.resetCamera();
  });
  document.getElementById('ts-orbit')?.addEventListener('click', (e) => {
    showOrbits = !showOrbits; orbitLines.visible = showOrbits; e.currentTarget.classList.toggle('active', showOrbits);
  });
  document.getElementById('ts-nama')?.addEventListener('click', (e) => {
    showNames = !showNames;
    planetObjs.forEach((po) => po.lbl.setVisible(showNames));
    e.currentTarget.classList.toggle('active', showNames);
  });

  vOrb.onClick((ray) => {
    for (const po of planetObjs) {
      if (ray.intersectObject(po.grp, true).length) { followPlanet(po.data.id); return; }
    }
    followedId = null;
    vOrb.resetCamera();
  });

  let lastOt = null;
  vOrb.onFrame((tNow) => {
    if (lastOt === null) lastOt = tNow;
    const dt = Math.min(0.05, Math.max(0.001, tNow - lastOt));
    lastOt = tNow;

    sunMesh.rotation.y += dt * 0.15;
    if (!paused) {
      totalDays += dt * simSpeed;
      planetObjs.forEach((po) => {
        po.angle += (dt * simSpeed / po.data.rev) * Math.PI * 2;
        po.grp.position.set(Math.cos(po.angle) * po.data.orbit, 0, Math.sin(po.angle) * po.data.orbit);
        po.mesh.rotation.y += dt * 0.7;
      });
      const elH = document.getElementById('rts-hari'), elT = document.getElementById('rts-tahun');
      if (elH) elH.textContent = Math.floor(totalDays).toLocaleString('id-ID') + ' hari';
      if (elT) elT.textContent = (totalDays / 365.25).toFixed(2).replace('.', ',') + ' tahun';
    }
    if (followedId) {
      const po = planetObjs.find((o) => o.data.id === followedId);
      if (po) vOrb.controls.target.lerp(po.grp.position, 0.12);
    }
  });

  /* =======================================================================
     2. INSPEKTOR BOLA PLANET 3D CLOSE-UP
     ======================================================================= */
  const vPl = createViewer({
    stage: 'stage-planet',
    dissectable: false,
    bg: 0x050914,
    badge: '🔭 Inspektor Planet 3D Close-Up · Tekstur 2K Nyata',
    cam: { pos: [0, 1.4, 6.6], target: [0, 0, 0] }
  });
  addSpaceSkybox(vPl.scene, texP + '2k_stars_milky_way.jpg');

  const plSphereMat = makeDetailedEarthMat();
  const plSphere = new THREE.Mesh(new THREE.SphereGeometry(1.28, 48, 36), plSphereMat);
  const plClouds = new THREE.Mesh(
    new THREE.SphereGeometry(1.31, 40, 28),
    new THREE.MeshStandardMaterial({ map: loadPhotoTexture(texE + 'earth_clouds_1024.png', true, [1, 1], false), transparent: true, opacity: 0.52, depthWrite: false })
  );
  const plAtmos = new THREE.Mesh(
    new THREE.SphereGeometry(1.36, 36, 26),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, side: THREE.BackSide, depthWrite: false })
  );
  const plRing = new THREE.Mesh(
    makeRadialRingGeo(1.62, 2.55, 72),
    makeRealSaturnRingMat()
  );
  plRing.rotation.x = Math.PI / 2.2;
  plRing.visible = false;
  vPl.modelRoot.add(plSphere, plClouds, plAtmos, plRing);

  const pickEl = document.getElementById('pl-pick');
  const tblBody = document.querySelector('#pl-table tbody');
  PLANETS.forEach((p) => {
    if (pickEl) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = p.nama;
      btn.setAttribute('aria-pressed', p.id === 'bumi' ? 'true' : 'false');
      btn.addEventListener('click', () => {
        document.querySelectorAll('#pl-pick button').forEach((x) => x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'));
        plSphere.material = p.id === 'bumi' ? makeDetailedEarthMat() : makePlanetMaterial(p.kind, p.url);
        plSphere.rotation.z = p.id === 'saturnus' ? 0.28 : 0;
        plClouds.visible = p.id === 'bumi';
        plAtmos.visible = p.id === 'bumi';
        plRing.visible = p.id === 'saturnus';
        plRing.rotation.set(Math.PI / 2 - 0.38, 0.22, 0);
        const dEl = document.getElementById('pl-desc');
        if (dEl) dEl.textContent = `${p.nama} (${p.kat}) — ${p.ket}`;
      });
      pickEl.appendChild(btn);
    }
    if (tblBody) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><b>${p.nama}</b></td><td>${p.kat.replace('Planet ', '')}</td><td>${p.diam}</td><td>${p.revT}</td>`;
      tblBody.appendChild(tr);
    }
  });
  vPl.onFrame((tNow) => { plSphere.rotation.y = tNow * 0.22; plClouds.rotation.y = tNow * 0.28; });

  /* =======================================================================
     3. MUSIM BUMI 3D (KEMIRINGAN 23,5° + NASA 2K EARTH)
     ======================================================================= */
  const vMus = createViewer({
    stage: 'stage-musim',
    dissectable: false,
    bg: 0x040814,
    defaultLights: false,
    useEnv: false,
    badge: '🌍 Kemiringan Poros Bumi 23,5° & Pergantian Musim',
    cam: { pos: [0, 4.2, 7.4], target: [0, 0, 0] }
  });
  addSpaceSkybox(vMus.scene, texP + '2k_stars_milky_way.jpg');
  vMus.scene.add(makeStarfield(900, 80));
  vMus.scene.add(new THREE.AmbientLight(0x334155, 1.05));
  const mSunLight = new THREE.PointLight(0xfffbeb, 3.4, 40, 0.2);
  vMus.scene.add(mSunLight);

  const mSun = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 24), makePlanetMaterial('sun', texP + '2k_sun.jpg'));
  const mOrbit = new THREE.Mesh(new THREE.RingGeometry(2.96, 3.04, 72), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
  mOrbit.rotation.x = Math.PI / 2;

  const earthTiltPivot = new THREE.Group();
  earthTiltPivot.rotation.z = (23.5 * Math.PI) / 180; // Kemiringan tetap 23,5°
  const mEarth = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 30), makeDetailedEarthMat());
  const mClouds = new THREE.Mesh(
    new THREE.SphereGeometry(0.635, 32, 24),
    new THREE.MeshStandardMaterial({ map: loadPhotoTexture(texE + 'earth_clouds_1024.png', true, [1, 1], false), transparent: true, opacity: 0.55, depthWrite: false })
  );
  const mAtmos = new THREE.Mesh(
    new THREE.SphereGeometry(0.665, 28, 20),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, side: THREE.BackSide, depthWrite: false })
  );
  const axisRod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.75, 10), new THREE.MeshBasicMaterial({ color: 0x2dd4bf }));
  const eqBelt = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.012, 8, 48), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 }));
  eqBelt.rotation.x = Math.PI / 2;
  earthTiltPivot.add(mEarth, mClouds, mAtmos, axisRod, eqBelt);
  earthTiltPivot.position.set(3.0, 0, 0);
  vMus.modelRoot.add(mSun, mOrbit, earthTiltPivot);

  const slMus = document.getElementById('ms-bln');
  function updateMusim(deg) {
    const rad = (deg * Math.PI) / 180;
    earthTiltPivot.position.set(Math.cos(rad) * 3.0, 0, Math.sin(rad) * 3.0);

    let bln = 'Juni (Solstis)', u = 'Musim Panas', s = 'Musim Dingin', msg = '21 Juni: Kutub Utara miring ke Matahari → Belahan Utara panas (siang lebih lama).';
    if (deg >= 45 && deg < 135) {
      bln = 'September (Ekuinoks)'; u = 'Musim Gugur'; s = 'Musim Semi'; msg = '23 September: Sinar Matahari tegak lurus di khatulistiwa → panjang siang & malam sama 12 jam.';
    } else if (deg >= 135 && deg < 225) {
      bln = 'Desember (Solstis)'; u = 'Musim Dingin'; s = 'Musim Panas'; msg = '21 Desember: Kutub Selatan miring ke Matahari → Belahan Selatan panas, Utara dingin.';
    } else if (deg >= 225 && deg < 315) {
      bln = 'Maret (Ekuinoks)'; u = 'Musim Semi'; s = 'Musim Gugur'; msg = '21 Maret: Ekuinoks musim semi di utara & musim gugur di selatan.';
    }
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('o-msbln', bln); set('rms-u', u); set('rms-s', s); set('ms-status', msg);
  }
  slMus?.addEventListener('input', () => updateMusim(Number(slMus.value)));
  document.querySelectorAll('#ms-jump button').forEach((b) => b.addEventListener('click', () => {
    const a = Number(b.getAttribute('data-a'));
    if (slMus) slMus.value = a;
    updateMusim(a);
  }));
  updateMusim(0);

  vMus.onFrame((tNow) => { mEarth.rotation.y = tNow * 0.65; mClouds.rotation.y = tNow * 0.72; });
});
