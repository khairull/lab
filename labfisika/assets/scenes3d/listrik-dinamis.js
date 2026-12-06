/* =========================================================================
   LAB FISIKA 3D WEBGL — LISTRIK DINAMIS (Kelas XII)
   4 Simulasi 3D akurat secara fisika:
   1. Hukum Ohm (cv-oh): Resistor ohmik vs Lampu non-ohmik + Amperemeter & Voltmeter
   2. Hambatan Kawat (cv-hj): R = ρL/A (Tembaga, Aluminium, Besi, Nikrom)
   3. Hukum Kirchhoff (cv-kf): 2 Loop, I₁ + I₂ = I₃ di titik cabang, arah arus bertanda
   4. Daya & Energi 2 Lampu (cv-dy): Seri vs Paralel PLN 220V + kWh meter
   ========================================================================= */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, str, metal, glass, glow, arrow, spriteLabel } = Lab3D;

  function makeWireSeg(parent, x1, y1, z1, x2, y2, z2, mat, r = 0.045) {
    const p1 = new THREE.Vector3(x1, y1, z1), p2 = new THREE.Vector3(x2, y2, z2);
    const len = p1.distanceTo(p2);
    if (len < 1e-4) return null;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat);
    m.position.copy(p1).add(p2).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
    parent.add(m);
    return m;
  }

  function makeWirePath(parent, pts, mat, r = 0.045) {
    for (let i = 0; i < pts.length - 1; i++) {
      makeWireSeg(parent, pts[i][0], pts[i][1], pts[i][2], pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], mat, r);
    }
  }

  function pathPos(pts, u) {
    const p = ((u % 1) + 1) % 1;
    let total = 0;
    const lens = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      lens.push(l); total += l;
    }
    let d = p * total;
    for (let i = 0; i < lens.length; i++) {
      if (d <= lens[i] || i === lens.length - 1) {
        const f = lens[i] > 0 ? d / lens[i] : 0;
        return [
          pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
          pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f,
          pts[i][2] + (pts[i + 1][2] - pts[i][2]) * f
        ];
      }
      d -= lens[i];
    }
    return pts[0];
  }

  function makeBatteryDC(parent, x, z, labelText, accent = '#fca5a5') {
    const g = new THREE.Group();
    g.position.set(x, 0.25, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 1.35), metal(0x1e293b, 0.45, 0.5));
    body.position.y = 0.475; body.castShadow = true;
    const posBand = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.22, 0.45), metal(0xdc2626, 0.5, 0.35));
    posBand.position.set(0, 0.85, -0.42);
    const termP = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 14), metal(0xef4444, 0.7, 0.25));
    termP.position.set(0, 1.07, -0.42);
    const termN = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 14), metal(0x3b82f6, 0.7, 0.25));
    termN.position.set(0, 1.07, 0.42);
    const tag = spriteLabel(labelText, accent);
    tag.position.set(0, 1.65, 0); tag.scale.set(1.85, 0.42, 1);
    g.add(body, posBand, termP, termN, tag);
    parent.add(g);
    return { g, tag };
  }

  function makeResistor(parent, x, y, z, rotY, bandHex) {
    const g = new THREE.Group();
    g.position.set(x, y, z); g.rotation.y = rotY;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.15, 18), metal(0xe7e5e4, 0.2, 0.65));
    body.rotation.z = Math.PI / 2; body.castShadow = true;
    const capL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 18), metal(0xd6d3d1, 0.4, 0.5));
    capL.rotation.z = Math.PI / 2; capL.position.x = -0.5;
    const capR = capL.clone(); capR.position.x = 0.5;
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.226, 0.226, 0.12, 18), metal(bandHex, 0.3, 0.5));
    b1.rotation.z = Math.PI / 2; b1.position.x = -0.22;
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.226, 0.226, 0.12, 18), metal(0xf59e0b, 0.5, 0.4));
    b2.rotation.z = Math.PI / 2; b2.position.x = 0.05;
    const b3 = new THREE.Mesh(new THREE.CylinderGeometry(0.226, 0.226, 0.10, 18), metal(0x78350f, 0.3, 0.5));
    b3.rotation.z = Math.PI / 2; b3.position.x = 0.28;
    g.add(body, capL, capR, b1, b2, b3);
    parent.add(g);
    return g;
  }

  function makeBulbUnit(parent, x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0.25, z);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.46, 0.42, 20), metal(0x475569, 0.7, 0.3));
    base.position.y = 0.21;
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 20), metal(0xf59e0b, 0.85, 0.25));
    ring.position.y = 0.48;
    const mat = glow(0xfef08a, 0.4);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 20), mat);
    bulb.position.y = 1.02;
    const fil = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 8, 16, Math.PI), glow(0xf97316, 0.8));
    fil.position.y = 0.92;
    const lgt = new THREE.PointLight(0xfde047, 0.8, 8);
    lgt.position.y = 1.15;
    g.add(base, ring, bulb, fil, lgt);
    parent.add(g);
    return { g, mat, filMat: fil.material, lgt };
  }

  /* =========================================================================
     1. HUKUM OHM (cv-oh)
     V = I * R_eff ; ohmik: R_eff = R ; non-ohmik (lampu): R_eff = R*(0.3 + 0.7*V/12)
     ========================================================================= */
  mount('cv-oh', ({ scene }) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.25, 5.4), metal(0x0f172a, 0.3, 0.7));
    board.position.y = 0.125; board.receiveShadow = true;
    scene.add(board);

    const wireMat = metal(0xd97706, 0.85, 0.25);
    const probeMat = metal(0x16a34a, 0.5, 0.4);
    const loopPts = [[-3.1, 0.55, -1.6], [3.1, 0.55, -1.6], [3.1, 0.55, 1.6], [-3.1, 0.55, 1.6], [-3.1, 0.55, -1.6]];
    makeWirePath(scene, loopPts, wireMat);

    // Parallel Voltmeter probe branch across top load
    makeWirePath(scene, [[-1.3, 0.55, -1.6], [-1.3, 0.55, -0.35], [1.3, 0.55, -0.35], [1.3, 0.55, -1.6]], probeMat, 0.032);

    const batt = makeBatteryDC(scene, -3.1, 0, 'V = 6.0 V', '#fde047');
    const resObj = makeResistor(scene, 0, 0.58, -1.6, 0, 0x7c3aed);
    const lampObj = makeBulbUnit(scene, 0, -1.6);
    lampObj.g.position.y = 0.25;

    // Amperemeter (seri di kanan) & Voltmeter (paralel di tengah)
    const amm = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.32, 24), metal(0x0284c7, 0.55, 0.35));
    amm.position.set(3.1, 0.55, 0);
    const volt = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.30, 24), metal(0x16a34a, 0.55, 0.35));
    volt.position.set(0, 0.55, -0.35);
    scene.add(amm, volt);

    const ammLbl = spriteLabel('A: 0.30 A', '#38bdf8');
    ammLbl.position.set(3.1, 1.45, 0); ammLbl.scale.set(2.1, 0.45, 1);
    const voltLbl = spriteLabel('V: 6.0 V', '#4ade80');
    voltLbl.position.set(0, 1.42, -0.35); voltLbl.scale.set(1.9, 0.42, 1);
    const loadLbl = spriteLabel('R = 20 Ω', '#c4b5fd');
    loadLbl.position.set(0, 2.25, -1.6); loadLbl.scale.set(2.4, 0.45, 1);
    const topLbl = spriteLabel('Hukum Ohm', '#fde047');
    topLbl.position.set(0, 3.85, 0); topLbl.scale.set(4.5, 0.62, 1);
    scene.add(ammLbl, voltLbl, loadLbl, topLbl);

    const electrons = [];
    const eGeo = new THREE.SphereGeometry(0.10, 12, 10), eMat = glow(0x38bdf8, 1.0);
    for (let i = 0; i < 20; i++) {
      const e = new THREE.Mesh(eGeo, eMat);
      scene.add(e);
      electrons.push({ mesh: e, u: i / 20 });
    }
    let phase = 0;

    return (t, dt) => {
      const V = val('o-V', 6), R = Math.max(0.5, val('o-R', 20));
      const kind = str('o-k', 'res');
      const Reff = kind === 'lamp' ? R * (0.3 + 0.7 * V / 12) : R;
      const I = V / Reff;
      const speed = Math.min(0.75, I * 0.25);

      phase = (phase + dt * speed) % 1;
      for (let i = 0; i < electrons.length; i++) {
        const pos = pathPos(loopPts, phase + i / electrons.length);
        electrons[i].mesh.position.set(pos[0], pos[1], pos[2]);
        electrons[i].mesh.visible = I > 0.005;
      }

      resObj.visible = kind === 'res';
      lampObj.g.visible = kind === 'lamp';
      const P = V * I;
      const glowAmt = kind === 'lamp' ? Math.min(2.4, P / 3.5) : 0;
      lampObj.mat.emissiveIntensity = 0.08 + glowAmt;
      lampObj.filMat.emissiveIntensity = 0.2 + glowAmt * 1.3;
      lampObj.lgt.intensity = glowAmt * 1.4;

      batt.tag.setText('V = ' + V.toFixed(1) + ' V');
      ammLbl.setText('A: ' + (I < 0.1 ? (I * 1000).toFixed(0) + ' mA' : I.toFixed(2) + ' A'));
      voltLbl.setText('V: ' + V.toFixed(1) + ' V');
      loadLbl.setText(kind === 'res' ? 'Resistor R=' + R.toFixed(0) + 'Ω' : 'Lampu (Non-Ohmik)');
      topLbl.setText('V=' + V.toFixed(1) + 'V · V/I=' + Reff.toFixed(1) + 'Ω · I=' + I.toFixed(2) + 'A');
    };
  }, { cam: { theta: 0.28, phi: 0.98, dist: 11.2, tx: 0, ty: 1.35, tz: -0.2 } });

  /* =========================================================================
     2. HAMBATAN JENIS KAWAT (cv-hj)
     R = ρ * L / A ; A = π * (d/2 * 1e-3)²
     ========================================================================= */
  const WIRE_MATS = [
    { name: 'Tembaga', rho: 1.7e-8, col: 0xc2410c },
    { name: 'Aluminium', rho: 2.8e-8, col: 0x94a3b8 },
    { name: 'Besi', rho: 1.0e-7, col: 0x57534e },
    { name: 'Nikrom', rho: 1.1e-6, col: 0xa16207 }
  ];

  mount('cv-hj', ({ scene }) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.3, 4.4), metal(0x0f172a, 0.3, 0.7));
    bench.position.y = 0.15; bench.receiveShadow = true;
    scene.add(bench);

    const wireMat = metal(0xa16207, 0.85, 0.25);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1, 32), wireMat);
    wire.rotation.z = Math.PI / 2; wire.position.y = 2.0; wire.castShadow = true;
    scene.add(wire);

    function makePost() {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.9, 1.1), metal(0x334155, 0.6, 0.4));
      base.position.y = 1.1;
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.9, 0.9), metal(0xd97706, 0.8, 0.25));
      jaw.position.y = 2.0;
      g.add(base, jaw);
      scene.add(g);
      return g;
    }
    const clampL = makePost(), clampR = makePost();

    // Dimension ruler bar below wire
    const dimBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), metal(0x38bdf8, 0.4, 0.5));
    dimBar.rotation.z = Math.PI / 2; dimBar.position.y = 0.75;
    scene.add(dimBar);

    const dots = [];
    for (let i = 0; i < 20; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), glow(0x38bdf8, 0.95));
      scene.add(m);
      dots.push({ m, off: i / 20, ang: (i * 2.39996), rad: 0.25 + ((i * 7) % 10) * 0.05 });
    }

    const lbl = spriteLabel('R = 0.00 Ω', '#fbbf24');
    lbl.position.set(0, 3.65, 0); lbl.scale.set(4.6, 0.62, 1);
    const dimLbl = spriteLabel('L = 2.0 m · d = 0.5 mm', '#7dd3fc');
    dimLbl.position.set(0, 0.98, 0.65); dimLbl.scale.set(3.2, 0.45, 1);
    scene.add(lbl, dimLbl);

    let drift = 0;
    return (t, dt) => {
      const idx = Math.max(0, Math.min(3, Math.round(val('h-m', 3))));
      const L = val('h-L', 2), d = val('h-d', 0.5);
      const wm = WIRE_MATS[idx];
      wireMat.color.setHex(wm.col);

      const A = Math.PI * Math.pow((d / 2) * 1e-3, 2);
      const R = (wm.rho * L) / A;

      const visL = Math.max(1.4, Math.min(8.0, 1.0 + L * 0.7));
      const visR = Math.max(0.14, Math.min(0.82, 0.12 + d * 0.28));
      wire.scale.set(visR / 0.45, visL, visR / 0.45);
      clampL.position.x = -visL / 2 - 0.22;
      clampR.position.x = visL / 2 + 0.22;
      dimBar.scale.set(1, visL, 1);

      // Drift velocity scales inversely with resistivity/R (clamped for visual clarity)
      const vDrift = Math.max(0.06, Math.min(0.65, 0.35 / Math.max(0.25, Math.sqrt(R))));
      drift = (drift + dt * vDrift) % 1;
      for (let i = 0; i < dots.length; i++) {
        const p = dots[i], u = (p.off + drift) % 1;
        const x = -visL / 2 + u * visL, rr = visR * p.rad + 0.07;
        p.m.position.set(x, 2.0 + Math.sin(p.ang + t * 1.8) * rr, Math.cos(p.ang + t * 1.8) * rr);
      }

      const rTxt = R < 0.01 ? R.toExponential(2) : R < 10 ? R.toFixed(3) : R.toFixed(2);
      lbl.setText(wm.name + ' · R = ' + rTxt + ' Ω');
      dimLbl.setText('L = ' + L.toFixed(1) + ' m · d = ' + d.toFixed(1) + ' mm');
    };
  }, { cam: { theta: 0.32, phi: 1.15, dist: 10.2, tx: 0, ty: 1.75, tz: 0 } });

  /* =========================================================================
     3. HUKUM KIRCHHOFF 2 LOOP (cv-kf)
     Loop kiri: ε₁, R₁ ; Cabang tengah: R₃ ; Loop kanan: ε₂, R₂
     Titik cabang atas: I₁ + I₂ = I₃
     ========================================================================= */
  mount('cv-kf', ({ scene }) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.25, 5.2), metal(0x0f172a, 0.3, 0.7));
    board.position.y = 0.125; board.receiveShadow = true;
    scene.add(board);

    const wMat = metal(0xd97706, 0.85, 0.25);
    const Lx = -3.6, Rx = 3.6, xm = 0, Tz = -1.8, Bz = 1.8;
    makeWirePath(scene, [[Lx, 0.5, Bz], [Lx, 0.5, Tz], [Rx, 0.5, Tz], [Rx, 0.5, Bz], [Lx, 0.5, Bz]], wMat);
    makeWireSeg(scene, xm, 0.5, Tz, xm, 0.5, Bz, wMat);

    // Junction spheres
    const jGeo = new THREE.SphereGeometry(0.13, 14, 12), jMat = metal(0xfbbf24, 0.8, 0.25);
    const jTop = new THREE.Mesh(jGeo, jMat), jBot = new THREE.Mesh(jGeo, jMat);
    jTop.position.set(xm, 0.5, Tz); jBot.position.set(xm, 0.5, Bz);
    scene.add(jTop, jBot);

    const batt1 = makeBatteryDC(scene, Lx, -0.7, 'ε₁ = 12 V', '#fca5a5');
    const batt2 = makeBatteryDC(scene, Rx, -0.7, 'ε₂ = 6 V', '#93c5fd');
    makeResistor(scene, Lx, 0.55, 0.8, Math.PI / 2, 0xdc2626);
    makeResistor(scene, Rx, 0.55, 0.8, Math.PI / 2, 0x0284c7);
    makeResistor(scene, xm, 0.55, 0, Math.PI / 2, 0x16a34a);

    const r1Lbl = spriteLabel('R₁ = 2 Ω', '#fca5a5'); r1Lbl.position.set(Lx - 0.95, 1.05, 0.8); r1Lbl.scale.set(1.65, 0.38, 1);
    const r2Lbl = spriteLabel('R₂ = 2 Ω', '#93c5fd'); r2Lbl.position.set(Rx + 0.95, 1.05, 0.8); r2Lbl.scale.set(1.65, 0.38, 1);
    const r3Lbl = spriteLabel('R₃ = 4 Ω', '#86efac'); r3Lbl.position.set(xm + 1.05, 1.05, 0); r3Lbl.scale.set(1.65, 0.38, 1);

    const i1Lbl = spriteLabel('I₁ = 0.00 A', '#f87171'); i1Lbl.position.set(-1.8, 1.25, Tz); i1Lbl.scale.set(2.0, 0.42, 1);
    const i2Lbl = spriteLabel('I₂ = 0.00 A', '#60a5fa'); i2Lbl.position.set(1.8, 1.25, Tz); i2Lbl.scale.set(2.0, 0.42, 1);
    const i3Lbl = spriteLabel('I₃ = 0.00 A', '#34d399'); i3Lbl.position.set(xm, 1.55, 0); i3Lbl.scale.set(2.0, 0.42, 1);

    const arr1 = arrow(0xf87171, 0.8); arr1.position.set(-1.8, 0.72, Tz);
    const arr2 = arrow(0x60a5fa, 0.8); arr2.position.set(1.8, 0.72, Tz);
    const arr3 = arrow(0x34d399, 0.8); arr3.position.set(xm, 0.72, -1.0);
    scene.add(r1Lbl, r2Lbl, r3Lbl, i1Lbl, i2Lbl, i3Lbl, arr1, arr2, arr3);

    // Full branch paths:
    const path1 = [[xm, 0.55, Bz], [Lx, 0.55, Bz], [Lx, 0.55, Tz], [xm, 0.55, Tz]];
    const path2 = [[xm, 0.55, Bz], [Rx, 0.55, Bz], [Rx, 0.55, Tz], [xm, 0.55, Tz]];
    const path3 = [[xm, 0.55, Tz], [xm, 0.55, Bz]];

    const pL = [], pR = [], pM = [];
    for (let i = 0; i < 8; i++) {
      const m1 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), glow(0xf87171, 1.0));
      const m2 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), glow(0x60a5fa, 1.0));
      scene.add(m1, m2);
      pL.push(m1); pR.push(m2);
    }
    for (let i = 0; i < 5; i++) {
      const m3 = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), glow(0x34d399, 1.0));
      scene.add(m3);
      pM.push(m3);
    }

    const lbl = spriteLabel('Hukum Kirchhoff: I₁ + I₂ = I₃', '#34d399');
    lbl.position.set(0, 3.65, 0); lbl.scale.set(4.8, 0.62, 1);
    scene.add(lbl);

    const UP = new THREE.Vector3(0, 1, 0);
    function setDir(arr, dx, dy, dz) {
      arr.quaternion.setFromUnitVectors(UP, new THREE.Vector3(dx, dy, dz).normalize());
    }

    let ph1 = 0, ph2 = 0, ph3 = 0;
    return (t, dt) => {
      const E1 = val('k-E1', 12), E2 = val('k-E2', 6);
      const R1 = Math.max(0.5, val('k-R1', 2)), R2 = Math.max(0.5, val('k-R2', 2)), R3 = Math.max(0.5, val('k-R3', 4));
      const I3 = (E1 / R1 + E2 / R2) / (1 + R3 / R1 + R3 / R2);
      const I1 = (E1 - I3 * R3) / R1;
      const I2 = (E2 - I3 * R3) / R2;

      ph1 = (ph1 + dt * I1 * 0.16) % 1;
      ph2 = (ph2 + dt * I2 * 0.16) % 1;
      ph3 = (ph3 + dt * I3 * 0.28) % 1;

      for (let i = 0; i < pL.length; i++) {
        const a = pathPos(path1, ph1 + i / pL.length);
        pL[i].position.set(a[0], a[1], a[2]);
        pL[i].visible = Math.abs(I1) > 0.02;
        const b = pathPos(path2, ph2 + i / pR.length);
        pR[i].position.set(b[0], b[1], b[2]);
        pR[i].visible = Math.abs(I2) > 0.02;
      }
      for (let i = 0; i < pM.length; i++) {
        const c = pathPos(path3, ph3 + i / pM.length);
        pM[i].position.set(c[0], c[1], c[2]);
        pM[i].visible = Math.abs(I3) > 0.02;
      }

      setDir(arr1, I1 >= 0 ? 1 : -1, 0, 0);
      arr1.setLength(Math.min(1.4, Math.abs(I1) * 0.35));
      setDir(arr2, I2 >= 0 ? -1 : 1, 0, 0);
      arr2.setLength(Math.min(1.4, Math.abs(I2) * 0.35));
      setDir(arr3, 0, 0, I3 >= 0 ? 1 : -1);
      arr3.setLength(Math.min(1.3, Math.abs(I3) * 0.35));

      batt1.tag.setText('ε₁ = ' + E1 + ' V');
      batt2.tag.setText('ε₂ = ' + E2 + ' V');
      r1Lbl.setText('R₁ = ' + R1 + ' Ω');
      r2Lbl.setText('R₂ = ' + R2 + ' Ω');
      r3Lbl.setText('R₃ = ' + R3 + ' Ω');
      i1Lbl.setText('I₁ = ' + I1.toFixed(2) + ' A');
      i2Lbl.setText('I₂ = ' + I2.toFixed(2) + ' A');
      i3Lbl.setText('I₃ = ' + I3.toFixed(2) + ' A');
      lbl.setText('I₁ (' + I1.toFixed(2) + ') + I₂ (' + I2.toFixed(2) + ') = I₃ (' + I3.toFixed(2) + ' A)');
    };
  }, { cam: { theta: 0.25, phi: 0.96, dist: 11.6, tx: 0, ty: 1.25, tz: 0 } });

  /* =========================================================================
     4. DAYA & ENERGI LISTRIK 2 LAMPU (cv-dy)
     PLN 220V; R_i = 220² / P_nom,i ; Seri: I sama -> R lebih besar lebih terang!
     ========================================================================= */
  mount('cv-dy', ({ scene }) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.25, 5.2), metal(0x0f172a, 0.3, 0.7));
    board.position.y = 0.125; board.receiveShadow = true;
    scene.add(board);

    const wMat = metal(0xd97706, 0.85, 0.25);

    // kWh meter & PLN 220V source on left
    const meter = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.75, 1.05), metal(0x334155, 0.5, 0.4));
    meter.position.set(-3.4, 1.12, 0); meter.castShadow = true;
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 24), metal(0xe2e8f0, 0.85, 0.2));
    disk.position.set(-3.4, 1.0, 0.54); disk.rotation.x = Math.PI / 2;
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.07, 0.1), glow(0xef4444, 0.95));
    mark.position.x = 0.18; disk.add(mark);
    const plnTag = spriteLabel('PLN 220 V · kWh', '#93c5fd');
    plnTag.position.set(-3.4, 2.35, 0); plnTag.scale.set(2.3, 0.42, 1);
    scene.add(meter, disk, plnTag);

    // Two circuit wire groups (seri vs paralel)
    const seriG = new THREE.Group(), parG = new THREE.Group();
    scene.add(seriG, parG);

    const seriPts = [[-2.75, 0.55, -0.4], [-2.75, 0.55, -1.5], [3.2, 0.55, -1.5], [3.2, 0.55, 1.5], [-2.75, 0.55, 1.5], [-2.75, 0.55, 0.4]];
    makeWirePath(seriG, seriPts, wMat);

    const parMainPts = [[-2.75, 0.55, -0.4], [-2.75, 0.55, -1.4], [-1.3, 0.55, -1.4]];
    const parRetPts = [[-1.3, 0.55, 1.4], [-2.75, 0.55, 1.4], [-2.75, 0.55, 0.4]];
    const parB1 = [[-1.3, 0.55, -1.4], [3.2, 0.55, -1.4], [3.2, 0.55, 1.4], [-1.3, 0.55, 1.4]];
    const parB2 = [[-1.3, 0.55, -1.4], [-1.3, 0.55, 0.3], [3.2, 0.55, 0.3], [3.2, 0.55, 1.4]];
    makeWirePath(parG, parMainPts, wMat);
    makeWirePath(parG, parRetPts, wMat);
    makeWirePath(parG, parB1, wMat);
    makeWirePath(parG, parB2, wMat);

    const lamp1 = makeBulbUnit(scene, -0.4, -1.5);
    const lamp2 = makeBulbUnit(scene, 1.8, -1.5);

    const l1Tag = spriteLabel('L₁', '#fca5a5'); l1Tag.scale.set(2.2, 0.42, 1);
    const l2Tag = spriteLabel('L₂', '#93c5fd'); l2Tag.scale.set(2.2, 0.42, 1);
    const topLbl = spriteLabel('Daya 2 Lampu 3D', '#fde047');
    topLbl.position.set(0.3, 3.9, 0); topLbl.scale.set(5.0, 0.62, 1);
    scene.add(l1Tag, l2Tag, topLbl);

    // Current beads
    const sBeads = [], pBeads1 = [], pBeads2 = [];
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), glow(0xfbbf24, 1.0));
      seriG.add(m); sBeads.push(m);
    }
    for (let i = 0; i < 10; i++) {
      const m1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glow(0xf87171, 1.0));
      const m2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glow(0x60a5fa, 1.0));
      parG.add(m1, m2); pBeads1.push(m1); pBeads2.push(m2);
    }

    let phS = 0, ph1 = 0, ph2 = 0;
    return (t, dt) => {
      const mode = str('d-m', 'seri');
      const P1n = val('d-1', 40), P2n = val('d-2', 100), jam = val('d-j', 10);
      const V = 220, R1 = (V * V) / P1n, R2 = (V * V) / P2n;

      let P1, P2, I1, I2;
      const isPar = mode === 'paralel';
      seriG.visible = !isPar;
      parG.visible = isPar;

      if (isPar) {
        lamp1.g.position.set(0.95, 0.25, -1.4);
        lamp2.g.position.set(0.95, 0.25, 0.3);
        l1Tag.position.set(0.95, 2.25, -1.4);
        l2Tag.position.set(0.95, 2.25, 0.3);
        P1 = P1n; P2 = P2n;
        I1 = V / R1; I2 = V / R2;

        ph1 = (ph1 + dt * Math.min(0.65, I1 * 0.45)) % 1;
        ph2 = (ph2 + dt * Math.min(0.65, I2 * 0.45)) % 1;
        for (let i = 0; i < pBeads1.length; i++) {
          const a = pathPos(parB1, ph1 + i / pBeads1.length);
          pBeads1[i].position.set(a[0], a[1], a[2]);
          const b = pathPos(parB2, ph2 + i / pBeads2.length);
          pBeads2[i].position.set(b[0], b[1], b[2]);
        }
      } else {
        lamp1.g.position.set(-0.6, 0.25, -1.5);
        lamp2.g.position.set(1.6, 0.25, -1.5);
        l1Tag.position.set(-0.6, 2.25, -1.5);
        l2Tag.position.set(1.6, 2.25, -1.5);
        const Is = V / (R1 + R2);
        P1 = Is * Is * R1; P2 = Is * Is * R2;

        phS = (phS + dt * Math.min(0.65, Is * 0.55)) % 1;
        for (let i = 0; i < sBeads.length; i++) {
          const a = pathPos(seriPts, phS + i / sBeads.length);
          sBeads[i].position.set(a[0], a[1], a[2]);
        }
      }

      const b1 = Math.min(2.4, P1 / 42), b2 = Math.min(2.4, P2 / 42);
      lamp1.mat.emissiveIntensity = 0.08 + b1; lamp1.filMat.emissiveIntensity = 0.2 + b1 * 1.2; lamp1.lgt.intensity = b1 * 1.3;
      lamp2.mat.emissiveIntensity = 0.08 + b2; lamp2.filMat.emissiveIntensity = 0.2 + b2 * 1.2; lamp2.lgt.intensity = b2 * 1.3;

      const Ptot = P1 + P2;
      disk.rotation.z -= dt * (0.3 + Ptot / 35);
      const kwh = (Ptot * jam) / 1000;

      l1Tag.setText('L₁ (' + P1n + 'W): ' + P1.toFixed(1) + ' W');
      l2Tag.setText('L₂ (' + P2n + 'W): ' + P2.toFixed(1) + ' W');
      const br = Math.abs(P1 - P2) < 0.1 ? 'Sama terang' : (P1 > P2 ? 'L₁ lebih terang' : 'L₂ lebih terang');
      topLbl.setText(mode.toUpperCase() + ' · Ptot=' + Ptot.toFixed(1) + 'W · ' + br + ' · ' + kwh.toFixed(2) + 'kWh');
    };
  }, { cam: { theta: 0.26, phi: 0.96, dist: 11.8, tx: 0, ty: 1.35, tz: 0 } });
})();
