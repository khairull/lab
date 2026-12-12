/* =========================================================================
   LAB IPA 3D — RANGKAIAN LISTRIK SEDERHANA (Kelas IX · Fisika)
   1. Papan Rangkaian 3D Seri & Paralel (Baterai, Saklar Pisau, 2 Bohlam + Elektron)
   2. Bangku Uji Hukum Ohm 3D (Reostat Geser + Meter Jarum + Grafik I-V)
   3. Atlas Bedah Bohlam Pijar & Sel Kering 3D (Lepas-Pasang 6 Komponen)
   ========================================================================= */
import { IPA3D } from '../ipa3d-engine.js?v=5';

IPA3D.ready(function ({ THREE, createViewer, makeMaterial, makeTube, loadLabGLB }) {
  const MOD = '../../assets/models/lab/';

  function makeGlowTex() {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
    const cx = cv.getContext('2d');
    const g = cx.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(254, 240, 138, 1)');
    g.addColorStop(0.45, 'rgba(250, 204, 21, 0.55)');
    g.addColorStop(1, 'rgba(245, 158, 11, 0)');
    cx.fillStyle = g; cx.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const bulbHaloTex = makeGlowTex();

  /* =======================================================================
     1. SERI & PARALEL 3D
     ======================================================================= */
  const vRangk = createViewer({
    stage: 'stage-rangkaian',
    dissectable: false,
    badge: '💡 Papan Rangkaian 3D · Klik saklar atau Lampu 1 langsung di layar',
    cam: { pos: [0.2, 4.4, 6.4], target: [0, 0.2, 0] }
  });

  const board = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.24, 4.4), makeMaterial('woodBench'));
  board.position.y = -0.15;
  board.receiveShadow = true;
  vRangk.modelRoot.add(board);

  // Baterai AA nyata 3D terpusat simetris (1..3 di sisi kiri x = -2.35)
  const batGrp = new THREE.Group();
  const batGoldMat = makeMaterial('brushedBrass');
  const batBakeliteMat = makeMaterial('bakelite');
  const batTray = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 1), batBakeliteMat);
  batTray.position.set(-2.35, 0.01, 0);
  const clipFront = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.24, 0.04), batGoldMat);
  const clipBack = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.24, 0.04), batGoldMat);
  const midClips = [
    new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.03), batGoldMat),
    new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.03), batGoldMat)
  ];
  batGrp.add(batTray, clipFront, clipBack, ...midClips);

  const batMeshes = [];
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Group();
    const fb = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.78, 18), makeMaterial('blackMatte'));
    fb.rotation.x = Math.PI / 2;
    b.add(fb);
    loadLabGLB(MOD + 'aa_battery.glb', { size: 0.82, center: true }).then((bat) => {
      const sz = new THREE.Box3().setFromObject(bat).getSize(new THREE.Vector3());
      if (sz.y >= sz.x && sz.y >= sz.z) bat.rotation.x = Math.PI / 2;
      else if (sz.x > sz.z) bat.rotation.y = Math.PI / 2;
      b.remove(fb);
      b.add(bat);
    });
    b.position.set(-2.35, 0.19, 0);
    batGrp.add(b);
    batMeshes.push(b);
  }
  vRangk.modelRoot.add(batGrp);

  // Saklar pisau interaktif di sisi depan (x = 0, z = 1.55)
  const switchHit = new THREE.Group();
  const swBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.48), batBakeliteMat);
  const swBladePivot = new THREE.Group();
  swBladePivot.position.set(-0.34, 0.12, 0);
  const swBlade = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.06, 0.09), makeMaterial('brushedCopper'));
  swBlade.position.x = 0.35;
  const swHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 12), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
  swHandle.rotation.z = Math.PI / 2; swHandle.position.set(0.70, 0.05, 0);
  swBladePivot.add(swBlade, swHandle);
  switchHit.add(swBase, swBladePivot);
  switchHit.position.set(0, 0.04, 1.55);
  vRangk.modelRoot.add(switchHit);

  // Fungsi pembuat modul bohlam E10: dudukan tetap di papan, hanya bohlam atas yg bisa dilepas
  function makeBulb(x, z) {
    const grp = new THREE.Group();
    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.33, 0.24, 24), batBakeliteMat);
    const bulbHead = new THREE.Group();
    const brassRing = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 18), batGoldMat);
    brassRing.position.y = 0.16;
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.38, roughness: 0.08, clearcoat: 0.95, depthWrite: false });
    const globeFb = new THREE.Mesh(new THREE.SphereGeometry(0.30, 22, 18), glassMat);
    globeFb.position.y = 0.48;
    const filMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.1, roughness: 0.3 });
    const fil = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 8, 18, Math.PI * 1.4), filMat);
    fil.position.y = 0.56;
    const haloMat = new THREE.SpriteMaterial({
      map: bulbHaloTex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.y = 0.56;
    halo.scale.set(0.85, 0.85, 1);
    const ptLight = new THREE.PointLight(0xfde047, 0, 4.5);
    ptLight.position.y = 0.72;
    bulbHead.add(brassRing, globeFb, fil, halo, ptLight);
    grp.add(socket, bulbHead);
    loadLabGLB(MOD + 'light_bulb.glb', { size: 0.80, anchorBottom: true, glassOverride: true, tint: 0xfef9c3 }).then((bulb) => {
      bulb.position.y = 0.12;
      bulbHead.remove(globeFb);
      bulbHead.add(bulb);
    });
    grp.position.set(x, 0.09, z);
    vRangk.modelRoot.add(grp);
    return { grp, bulbHead, globe: globeFb, filMat, halo, haloMat, ptLight };
  }

  const lamp1 = makeBulb(1.45, -0.78);
  const lamp2 = makeBulb(1.45, 0.78);

  // Helper kabel lurus-siku presisi (0% meleset di sudut) & CurvePath elektron identik
  const wireMat = makeMaterial('rubberWire', { color: 0xb91c1c });
  const wireNegMat = makeMaterial('rubberWire', { color: 0x1e293b });
  const wireDynGrp = new THREE.Group();
  vRangk.modelRoot.add(wireDynGrp);

  function addWirePath(pts, radius, mat) {
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = new THREE.Vector3(...pts[i]);
      const b = new THREE.Vector3(...pts[i + 1]);
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      if (len < 1e-4) continue;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), mat);
      seg.position.addVectors(a, b).multiplyScalar(0.5);
      seg.quaternion.setFromUnitVectors(up, dir.normalize());
      seg.castShadow = true;
      wireDynGrp.add(seg);
      if (i > 0) {
        const elbow = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.04, 10, 8), mat);
        elbow.position.copy(a);
        wireDynGrp.add(elbow);
      }
    }
  }

  function addBindingPost(x, y, z, lugToCenter = null) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.11, 12), batGoldMat);
    post.position.set(x, y, z);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.035, 12), batGoldMat);
    cap.position.set(x, y + 0.05, z);
    wireDynGrp.add(post, cap);
    if (lugToCenter) {
      const a = new THREE.Vector3(x, y - 0.02, z);
      const b = new THREE.Vector3(lugToCenter[0], y - 0.02, lugToCenter[1]);
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      if (len > 1e-4) {
        const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, len, 8), batGoldMat);
        lug.position.addVectors(a, b).multiplyScalar(0.5);
        lug.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        wireDynGrp.add(lug);
      }
    }
  }

  function addJunctionNode(x, y, z) {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), batGoldMat);
    nut.position.set(x, y, z);
    wireDynGrp.add(nut);
  }

  function makeLineCurvePath(pts) {
    const path = new THREE.CurvePath();
    for (let i = 0; i < pts.length - 1; i++) {
      path.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[i + 1])));
    }
    return path;
  }

  let seriCurve = makeLineCurvePath([[-2.35, 0.06, 1.55], [1.45, 0.06, 1.55], [1.45, 0.06, -1.55], [-2.35, 0.06, -1.55], [-2.35, 0.06, 1.55]]);
  let parCurve1 = seriCurve;
  let parCurve2 = seriCurve;

  const eMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.9 });
  const electrons = [];
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), eMat);
    vRangk.modelRoot.add(sp);
    electrons.push({ mesh: sp, ph: i / 16, branchPh: (i % 8) / 8 });
  }

  let lrMode = 'seri', lrBat = 2, swClosed = true, l1Installed = true, curI = 0, curI1 = 0, curI2 = 0;
  let lastWireMode = '', lastWireBat = -1;

  function rebuildWiresAndBattery() {
    const pitch = 0.86;
    const halfSpan = (lrBat * pitch) * 0.5;
    batTray.scale.z = lrBat * pitch + 0.24;
    batMeshes.forEach((b, idx) => {
      b.visible = idx < lrBat;
      if (b.visible) b.position.z = (idx - (lrBat - 1) * 0.5) * pitch;
    });

    const zFront = halfSpan + 0.02;
    const zBack = -halfSpan - 0.02;
    clipFront.position.set(-2.35, 0.14, zFront);
    clipBack.position.set(-2.35, 0.14, zBack);
    midClips.forEach((mc, idx) => {
      mc.visible = idx < lrBat - 1;
      if (mc.visible) mc.position.set(-2.35, 0.14, (idx - (lrBat - 2) * 0.5) * pitch);
    });

    const termF = [-2.35, 0.11, zFront + 0.07];
    const termB = [-2.35, 0.11, zBack - 0.07];
    wireDynGrp.clear();

    // Terminal kutub baterai + terminal saklar kiri/kanan
    addBindingPost(termF[0], termF[1], termF[2], [-2.35, zFront]);
    addBindingPost(termB[0], termB[1], termB[2], [-2.35, zBack]);
    addBindingPost(-0.36, 0.12, 1.55);
    addBindingPost(0.36, 0.12, 1.55);

    const batToSw = [
      termF,
      [-2.35, 0.06, termF[2] + 0.09],
      [-2.35, 0.06, 1.55],
      [-0.36, 0.06, 1.55],
      [-0.36, 0.12, 1.55]
    ];
    addWirePath(batToSw, 0.04, wireNegMat);

    if (lrMode === 'seri') {
      // Terminal depan-belakang fiting Lampu 2 (z=0.78) dan Lampu 1 (z=-0.78)
      addBindingPost(1.45, 0.11, 1.12, [1.45, 0.78]);
      addBindingPost(1.45, 0.11, 0.44, [1.45, 0.78]);
      addBindingPost(1.45, 0.11, -0.44, [1.45, -0.78]);
      addBindingPost(1.45, 0.11, -1.12, [1.45, -0.78]);

      const swToL2 = [
        [0.36, 0.12, 1.55], [0.36, 0.06, 1.55], [1.45, 0.06, 1.55],
        [1.45, 0.06, 1.12], [1.45, 0.11, 1.12]
      ];
      const l2ToL1 = [
        [1.45, 0.11, 0.44], [1.45, 0.06, 0.44],
        [1.45, 0.06, -0.44], [1.45, 0.11, -0.44]
      ];
      const l1ToBat = [
        [1.45, 0.11, -1.12], [1.45, 0.06, -1.12], [1.45, 0.06, -1.55],
        [-2.35, 0.06, -1.55], [-2.35, 0.06, termB[2] - 0.09], termB
      ];
      addWirePath(swToL2, 0.04, wireMat);
      addWirePath(l2ToL1, 0.04, wireMat);
      addWirePath(l1ToBat, 0.04, wireMat);

      seriCurve = makeLineCurvePath([
        ...batToSw,
        [0.36, 0.12, 1.55],
        ...swToL2.slice(1),
        ...l2ToL1,
        ...l1ToBat
      ]);
    } else {
      // Paralel: terminal kiri (x=1.11) & kanan (x=1.79) pada masing-masing fiting
      addBindingPost(1.11, 0.11, 0.78, [1.45, 0.78]);
      addBindingPost(1.79, 0.11, 0.78, [1.45, 0.78]);
      addBindingPost(1.11, 0.11, -0.78, [1.45, -0.78]);
      addBindingPost(1.79, 0.11, -0.78, [1.45, -0.78]);

      addJunctionNode(0.65, 0.06, 0.78);
      addJunctionNode(2.25, 0.06, -0.78);

      const swToT1 = [[0.36, 0.12, 1.55], [0.36, 0.06, 1.55], [0.65, 0.06, 1.55], [0.65, 0.06, 0.78]];
      const t1ToL2 = [[0.65, 0.06, 0.78], [1.11, 0.06, 0.78], [1.11, 0.11, 0.78]];
      const t1ToL1 = [[0.65, 0.06, 0.78], [0.65, 0.06, -0.78], [1.11, 0.06, -0.78], [1.11, 0.11, -0.78]];

      const l2ToT2 = [[1.79, 0.11, 0.78], [1.79, 0.06, 0.78], [2.25, 0.06, 0.78]];
      const l1ToT3 = [[1.79, 0.11, -0.78], [1.79, 0.06, -0.78], [2.25, 0.06, -0.78]];
      const returnRail = [
        [2.25, 0.06, 0.78], [2.25, 0.06, -0.78], [2.25, 0.06, -1.55],
        [-2.35, 0.06, -1.55], [-2.35, 0.06, termB[2] - 0.09], termB
      ];

      addWirePath(swToT1, 0.04, wireMat);
      addWirePath(t1ToL2, 0.04, wireMat);
      addWirePath(t1ToL1, 0.04, wireMat);
      addWirePath(l2ToT2, 0.04, wireMat);
      addWirePath(l1ToT3, 0.04, wireMat);
      addWirePath(returnRail, 0.04, wireMat);

      parCurve1 = makeLineCurvePath([
        ...batToSw,
        ...swToT1,
        ...t1ToL1.slice(1),
        ...l1ToT3,
        ...returnRail.slice(1)
      ]);
      parCurve2 = makeLineCurvePath([
        ...batToSw,
        ...swToT1,
        ...t1ToL2.slice(1),
        ...l2ToT2,
        ...returnRail
      ]);
    }

    lastWireMode = lrMode;
    lastWireBat = lrBat;
  }

  function updateRangkaian() {
    if (lastWireMode !== lrMode || lastWireBat !== lrBat) rebuildWiresAndBattery();
    swBladePivot.rotation.z = swClosed ? 0 : 0.65;
    lamp1.bulbHead.position.y = l1Installed ? 0 : 0.62;

    const V = lrBat * 1.5;
    const R = 4;
    let i1 = 0, i2 = 0;
    if (swClosed) {
      if (lrMode === 'seri') {
        if (l1Installed) { i1 = i2 = V / (R + R); }
      } else {
        if (l1Installed) i1 = V / R;
        i2 = V / R;
      }
    }
    curI = i1 + i2;
    curI1 = i1;
    curI2 = i2;

    const brightTxt = (i) => i <= 0.01 ? 'Padam' : (i < 0.3 ? 'Redup sekali' : (i < 0.6 ? 'Redup' : (i < 0.9 ? 'Terang' : 'Sangat Terang')));
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('rl-v', V.toFixed(1).replace('.', ',') + ' V');
    set('rl-i', curI.toFixed(2).replace('.', ',') + ' A');
    set('rl-l1', l1Installed ? brightTxt(i1) : 'Dilepas');
    set('rl-l2', brightTxt(i2));

    const applyGlow = (lamp, i) => {
      const g = Math.min(2.5, i * 2.2);
      lamp.filMat.emissiveIntensity = 0.1 + g * 1.8;
      lamp.haloMat.opacity = i <= 0.01 ? 0 : Math.min(0.92, 0.25 + g * 0.35);
      const hSc = 0.65 + g * 0.24;
      lamp.halo.scale.set(hSc, hSc, 1);
      lamp.ptLight.intensity = g * 1.3;
    };
    applyGlow(lamp1, i1);
    applyGlow(lamp2, i2);

    const stEl = document.getElementById('lr-status');
    if (stEl) {
      if (!swClosed) { stEl.classList.add('warn'); stEl.textContent = 'Saklar terbuka — rangkaian terputus, tidak ada arus listrik.'; }
      else if (lrMode === 'seri' && !l1Installed) { stEl.classList.add('warn'); stEl.textContent = 'Pada susunan seri, melepas Lampu 1 memutus jalur sehingga Lampu 2 ikut padam!'; }
      else if (lrMode === 'paralel' && !l1Installed) { stEl.classList.remove('warn'); stEl.textContent = 'Pada susunan paralel, Lampu 2 tetap menyala terang walau Lampu 1 dilepas!'; }
      else { stEl.classList.remove('warn'); stEl.textContent = `Rangkaian ${lrMode} tertutup: arus mengalir dengan total ${curI.toFixed(2)} A.`; }
    }
  }

  document.querySelectorAll('#lr-susun button').forEach((b) => b.addEventListener('click', () => {
    lrMode = b.getAttribute('data-s');
    document.querySelectorAll('#lr-susun button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    updateRangkaian();
  }));
  document.querySelectorAll('#lr-bat button').forEach((b) => b.addEventListener('click', () => {
    lrBat = Number(b.getAttribute('data-n'));
    document.querySelectorAll('#lr-bat button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    updateRangkaian();
  }));
  document.getElementById('btn-saklar')?.addEventListener('click', (e) => {
    swClosed = !swClosed;
    e.currentTarget.textContent = swClosed ? '⚡ Buka Saklar' : '⚡ Tutup Saklar';
    updateRangkaian();
  });
  document.getElementById('btn-lampu1')?.addEventListener('click', (e) => {
    l1Installed = !l1Installed;
    e.currentTarget.textContent = l1Installed ? '💡 Lepas Lampu 1' : '💡 Pasang Lampu 1';
    updateRangkaian();
  });

  vRangk.onClick((ray) => {
    if (ray.intersectObject(switchHit, true).length) {
      swClosed = !swClosed;
      const b = document.getElementById('btn-saklar');
      if (b) b.textContent = swClosed ? '⚡ Buka Saklar' : '⚡ Tutup Saklar';
      updateRangkaian();
    } else if (ray.intersectObject(lamp1.grp, true).length) {
      l1Installed = !l1Installed;
      const b = document.getElementById('btn-lampu1');
      if (b) b.textContent = l1Installed ? '💡 Lepas Lampu 1' : '💡 Pasang Lampu 1';
      updateRangkaian();
    }
  });

  vRangk.onFrame((tNow) => {
    electrons.forEach((e, idx) => {
      if (lrMode === 'seri') {
        e.mesh.visible = swClosed && l1Installed && curI > 0.01;
        if (e.mesh.visible) {
          const p = (tNow * Math.min(0.8, 0.12 + curI * 0.28) + e.ph) % 1;
          e.mesh.position.copy(seriCurve.getPointAt(p));
        }
      } else {
        const isBranch1 = idx < 8;
        const iBr = isBranch1 ? curI1 : curI2;
        e.mesh.visible = swClosed && iBr > 0.01 && (!isBranch1 || l1Installed);
        if (e.mesh.visible) {
          const p = (tNow * Math.min(0.8, 0.12 + iBr * 0.28) + e.branchPh) % 1;
          e.mesh.position.copy((isBranch1 ? parCurve1 : parCurve2).getPointAt(p));
        }
      }
    });
  });
  updateRangkaian();

  /* =======================================================================
     2. HUKUM OHM 3D (REOSTAT GESER + GRAFIK I-V)
     ======================================================================= */
  const vOhm = createViewer({
    stage: 'stage-ohm',
    dissectable: false,
    badge: '🎚️ Bangku Uji Hukum Ohm 3D · Reostat Kawat & Jarum Amperemeter',
    cam: { pos: [0.2, 2.6, 5.8], target: [0, 0.25, 0] }
  });

  const ohmBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 3.0), makeMaterial('woodBench'));
  ohmBase.position.y = -0.15;
  vOhm.modelRoot.add(ohmBase);

  // Reostat lilitan kawat tembaga + tuas geser di bagian belakang agar tidak tertutup multimeter
  const rheoCore = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.2, 20), makeMaterial('porcelain'));
  rheoCore.rotation.z = Math.PI / 2; rheoCore.position.set(0, 0.28, -0.82);
  const rheoCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.295, 2.0, 20), makeMaterial('brushedCopper', { repeat: [12, 2] }));
  rheoCoil.rotation.z = Math.PI / 2; rheoCoil.position.set(0, 0.28, -0.82);
  const sliderKnob = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.42), makeMaterial('bakelite'));
  sliderKnob.position.set(0, 0.65, -0.82);

  // Kabel penghubung Amperemeter -> Reostat -> Bohlam -> Amperemeter
  const ohmWireR = new THREE.Mesh(makeTube([[-1.65, 0.05, 0.55], [-1.65, 0.02, -0.82], [-1.1, 0.28, -0.82]], 0.036, 24, 8), wireMat);
  const ohmWireM = new THREE.Mesh(makeTube([[1.1, 0.28, -0.82], [1.55, 0.02, -0.82], [1.55, 0.09, 0.55]], 0.036, 24, 8), wireMat);
  const ohmWireB = new THREE.Mesh(makeTube([[1.55, 0.05, 0.55], [1.55, 0.02, 1.18], [-1.65, 0.02, 1.18], [-1.65, 0.05, 0.55]], 0.036, 28, 8), makeMaterial('bakelite'));

  // Skala canvas 256x256 pada Amperemeter Analog (0..3 A)
  function makeAmmeterDialTex() {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const cx = cv.getContext('2d');
    cx.fillStyle = '#f8fafc'; cx.fillRect(0, 0, 256, 256);
    cx.strokeStyle = '#334155'; cx.lineWidth = 4;
    cx.beginPath(); cx.arc(128, 152, 92, Math.PI * 1.15, Math.PI * 1.85); cx.stroke();
    cx.fillStyle = '#0f172a'; cx.font = 'bold 20px sans-serif'; cx.textAlign = 'center';
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI * (1.15 + (i / 6) * 0.70);
      const x1 = 128 + Math.cos(a) * 78, y1 = 152 + Math.sin(a) * 78;
      const x2 = 128 + Math.cos(a) * 94, y2 = 152 + Math.sin(a) * 94;
      cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke();
      if (i % 2 === 0) cx.fillText((i / 2) + 'A', 128 + Math.cos(a) * 58, 158 + Math.sin(a) * 58);
    }
    cx.fillStyle = '#0284c7'; cx.font = 'bold 22px monospace'; cx.fillText('AMPEREMETER', 128, 212);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  // Amperemeter analog kayu-kuningan dengan jarum berputar
  const meterBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 0.65), makeMaterial('woodOak'));
  meterBox.position.set(-1.65, 0.45, 0.55);
  const dialFace = new THREE.Mesh(new THREE.CircleGeometry(0.38, 28), new THREE.MeshStandardMaterial({ map: makeAmmeterDialTex(), roughness: 0.35 }));
  dialFace.position.set(-1.65, 0.52, 0.89);
  const needlePivot = new THREE.Group();
  needlePivot.position.set(-1.65, 0.34, 0.91);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.34, 0.02), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
  needle.position.y = 0.17;
  needlePivot.add(needle);

  const ohmBulb = makeBulb(1.55, 0.55);
  const dmmGrp = new THREE.Group();
  dmmGrp.position.set(-0.32, -0.03, 0.72);
  loadLabGLB(MOD + 'digital_multimeter.glb', { size: 0.92, anchorBottom: true }).then((dmm) => {
    dmm.rotation.y = 0.24;
    dmmGrp.add(dmm);
  });
  vOhm.modelRoot.add(rheoCore, rheoCoil, sliderKnob, ohmWireR, ohmWireM, ohmWireB, meterBox, dialFace, needlePivot, dmmGrp);
  // Pindahkan ohmBulb ke modelRoot vOhm
  vOhm.modelRoot.add(ohmBulb.grp);

  const slOhmV = document.getElementById('ohm-v');
  const slOhmR = document.getElementById('ohm-r');
  const cOhm = document.getElementById('g-ohm');
  const ctxOhm = cOhm ? cOhm.getContext('2d') : null;

  function updateOhm() {
    const V = slOhmV ? Number(slOhmV.value) : 6;
    const R = slOhmR ? Number(slOhmR.value) : 6;
    const I = V / R;
    const P = V * I;
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('o-ohmv', V.toFixed(1).replace('.', ',') + ' V');
    set('o-ohmr', R + ' Ω');
    set('ro-i', I.toFixed(2).replace('.', ',') + ' A');
    set('ro-p', P.toFixed(2).replace('.', ',') + ' W');

    sliderKnob.position.x = -0.9 + ((R - 2) / 18) * 1.8;
    const ang = 0.85 - Math.min(1, I / 3.0) * 1.7;
    needlePivot.rotation.z = ang;
    ohmBulb.filMat.emissiveIntensity = 0.1 + Math.min(3.5, I * 1.4);
    ohmBulb.haloMat.opacity = I <= 0.01 ? 0 : Math.min(0.95, 0.25 + I * 0.35);
    const oSc = 0.65 + Math.min(1.8, I * 0.25);
    ohmBulb.halo.scale.set(oSc, oSc, 1);
    ohmBulb.ptLight.intensity = Math.min(3.2, I * 1.1);

    if (ctxOhm) {
      const w = cOhm.width, h = cOhm.height;
      ctxOhm.fillStyle = '#07101f'; ctxOhm.fillRect(0, 0, w, h);
      ctxOhm.strokeStyle = 'rgba(148,163,184,0.18)';
      ctxOhm.beginPath(); ctxOhm.moveTo(48, 16); ctxOhm.lineTo(48, h - 26); ctxOhm.lineTo(w - 18, h - 26); ctxOhm.stroke();
      ctxOhm.fillStyle = '#94a3b8'; ctxOhm.font = '12px JetBrains Mono, monospace';
      ctxOhm.fillText('I (A)', 8, 22); ctxOhm.fillText('V (Volt)', w - 68, h - 8);

      ctxOhm.strokeStyle = '#38bdf8'; ctxOhm.lineWidth = 2.6;
      ctxOhm.beginPath();
      const maxI = 6;
      for (let vv = 0; vv <= 12; vv += 1) {
        const px = 48 + (vv / 12) * (w - 72);
        const py = (h - 26) - Math.min(1, (vv / R) / maxI) * (h - 46);
        if (vv === 0) ctxOhm.moveTo(px, py); else ctxOhm.lineTo(px, py);
      }
      ctxOhm.stroke();

      const cx = 48 + (V / 12) * (w - 72);
      const cy = (h - 26) - Math.min(1, I / maxI) * (h - 46);
      ctxOhm.fillStyle = '#f59e0b';
      ctxOhm.beginPath(); ctxOhm.arc(cx, cy, 6, 0, Math.PI * 2); ctxOhm.fill();
    }
  }
  slOhmV?.addEventListener('input', updateOhm);
  slOhmR?.addEventListener('input', updateOhm);
  updateOhm();

  /* =======================================================================
     3. ATLAS BEDAH BOHLAM & BATERAI 3D (LEPAS-PASANG 6 KOMPONEN)
     ======================================================================= */
  const vKomp = createViewer({
    stage: 'stage-komponen',
    toolbar: 'tb-komponen',
    challenge: 'chal-komponen',
    partList: 'parts-komponen',
    inspector: 'insp-komponen',
    badge: '🔋 Bedah Bohlam Pijar & Sel Kering 3D · Klik tiap komponen',
    cam: { pos: [0.4, 1.3, 4.8], target: [0, 0.2, 0] }
  });

  // Kiri: Bohlam Pijar (x = -1.1) berulir realistis + filamen spiral tungsten + kaca GLB
  const kGlass = new THREE.Group();
  kGlass.position.set(-1.1, 0.12, 0);
  const kGlassFb = new THREE.Mesh(new THREE.SphereGeometry(0.58, 28, 22), makeMaterial('glassLab', { transparent: true, opacity: 0.32 }));
  kGlassFb.position.y = 0.60;
  kGlass.add(kGlassFb);

  const kFil = new THREE.Group();
  const kFilStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.38, 14), makeMaterial('glassLab', { transparent: true, opacity: 0.72 }));
  kFilStem.position.set(-1.1, 0.44, 0);
  const kFilCoil = new THREE.Mesh(makeTube([[-1.24, 0.46, 0], [-1.22, 0.78, 0], [-1.14, 0.88, 0.04], [-1.1, 0.82, -0.04], [-1.06, 0.88, 0.04], [-0.98, 0.78, 0], [-0.96, 0.46, 0]], 0.028, 36, 10), makeMaterial('brushedBrass', { emissive: 0xf59e0b, emissiveIntensity: 0.65 }));
  kFil.add(kFilStem, kFilCoil);

  const kBase = new THREE.Group();
  kBase.position.set(-1.1, 0.04, 0);
  const kBaseCore = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.48, 22), makeMaterial('brushedBrass'));
  kBase.add(kBaseCore);
  for (let i = 0; i < 4; i++) {
    const th = new THREE.Mesh(new THREE.TorusGeometry(0.265 - i * 0.008, 0.022, 8, 24), makeMaterial('brushedBrass'));
    th.rotation.x = Math.PI / 2; th.position.y = -0.14 + i * 0.09;
    kBase.add(th);
  }
  const kTip = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.12, 16), makeMaterial('castIron'));
  kTip.position.y = -0.26;
  kBase.add(kTip);

  // Kanan: Baterai Sel Kering (x = +1.1)
  const bShell = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.45, 24, 1, true, 0, Math.PI * 1.45), makeMaterial('brushedAluminum'));
  bShell.position.set(1.1, 0.35, 0);
  const bPaste = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.28, 22), makeMaterial('blackMatte'));
  bPaste.position.set(1.1, 0.34, 0);
  const bRod = new THREE.Group();
  const bCarbon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.52, 16), makeMaterial('castIron'));
  bCarbon.position.set(1.1, 0.42, 0);
  const bCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 18), makeMaterial('brushedBrass'));
  bCap.position.set(1.1, 1.18, 0);
  bRod.add(bCarbon, bCap);

  function registerKompParts() {
    vKomp.registerPart({
      id: 'kaca-bohlam', mesh: kGlass, nameId: 'Selubung Kaca & Gas Argon', nameLatin: 'Bulbus vitreus',
      layer: 'Pelindung Bohlam', color: '#38bdf8', explodeVec: [-0.6, 0.9, 0.3], detachVec: [-1.4, 1.2, 0.4],
      pinAnchor: [-1.1, 1.15, 0],
      structure: 'Kaca tipis berisi gas mulia argon atau nitrogen bertekanan rendah (tanpa oksigen).',
      func: 'Melindungi filamen dari oksidasi/terbakar habis saat berpijar di suhu >2.500 °C.',
      clinical: '-'
    });
    vKomp.registerPart({
      id: 'filamen', mesh: kFil, nameId: 'Filamen Wolfram (Tungsten)', nameLatin: 'Filamentum tungsteni',
      layer: 'Elemen Pemancar Cahaya', color: '#f59e0b', explodeVec: [-0.4, 0.2, 0.6], detachVec: [-1.5, 0.3, 0.9],
      pinAnchor: [-1.1, 0.85, 0.1],
      structure: 'Kawat spiral logam wolfram super halus dengan titik lebur sangat tinggi (~3.422 °C).',
      func: 'Menghambat arus listrik sehingga berpijar panas dan memancarkan cahaya tampak.',
      clinical: '-'
    });
    vKomp.registerPart({
      id: 'ulir-kontak', mesh: kBase, nameId: 'Ulir Kuningan & Kontak Dasar', nameLatin: 'Basis metallica',
      layer: 'Terminal Bohlam', color: '#d4a638', explodeVec: [-0.5, -0.7, 0], detachVec: [-1.4, -0.9, 0],
      pinAnchor: [-1.1, 0.0, 0.25],
      structure: 'Dua konduktor logam terpisah isolator hitam: ulir samping dan titik kontak bawah.',
      func: 'Menghubungkan kedua ujung kawat filamen ke soket rangkaian listrik.',
      clinical: '-'
    });
    vKomp.registerPart({
      id: 'selubung-seng', mesh: bShell, nameId: 'Selubung Seng (Kutub Negatif −)', nameLatin: 'Anoda Zn',
      layer: 'Baterai Sel Kering', color: '#94a3b8', explodeVec: [0.8, 0, 0.4], detachVec: [1.7, 0.2, 0.5],
      pinAnchor: [1.55, 0.55, 0],
      structure: 'Tabung logam seng (Zn) di bagian luar baterai yang berperan sebagai anoda.',
      func: 'Mengalami oksidasi melepaskan elektron menuju kutub negatif baterai.',
      clinical: '-'
    });
    vKomp.registerPart({
      id: 'elektrolit-pasta', mesh: bPaste, nameId: 'Pasta Elektrolit NH₄Cl & MnO₂', nameLatin: 'Electrolytum',
      layer: 'Reaksi Kimia Baterai', color: '#334155', explodeVec: [0.4, -0.5, 0.5], detachVec: [1.4, -0.8, 0.6],
      pinAnchor: [1.1, 0.2, 0.45],
      structure: 'Campuran amonium klorida dan mangan dioksida lembap di antara seng dan karbon.',
      func: 'Menghantarkan ion di dalam sel sehingga reaksi kimia menghasilkan beda potensial 1,5 V.',
      clinical: '-'
    });
    vKomp.registerPart({
      id: 'batang-karbon', mesh: bRod, nameId: 'Batang Karbon (Kutub Positif +)', nameLatin: 'Katoda Grafit',
      layer: 'Terminal Positif Baterai', color: '#64748b', explodeVec: [0.2, 0.9, 0], detachVec: [0.9, 1.35, 0],
      pinAnchor: [1.1, 1.15, 0],
      structure: 'Batang grafit/karbon konduktif di sumbu tengah baterai dengan tutup kuningan di atasnya.',
      func: 'Bertindak sebagai katoda (kutub +) yang menerima elektron dari rangkaian luar.',
      clinical: '-'
    });
  }

  loadLabGLB(MOD + 'light_bulb.glb', { size: 1.55, anchorBottom: true, glassOverride: true }).then((glb) => {
    kGlass.remove(kGlassFb);
    kGlass.add(glb);
    registerKompParts();
    vKomp.finalize();
  }).catch(() => {
    registerKompParts();
    vKomp.finalize();
  });
});
