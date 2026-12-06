/* =========================================================================
   LAB FISIKA 3D WEBGL — MEDAN MAGNET & INDUKSI ELEKTROMAGNETIK (Kelas XII)
   4 Simulasi 3D akurat secara fisika:
   1. Medan Magnet Kawat Lurus (cv-mg): B = μ₀I/(2πa), kaidah tangan kanan + kompas
   2. Gaya Lorentz (cv-lz): R = mv/(|q|B) untuk Proton, Elektron, dan Partikel Alfa
   3. Induksi Faraday (cv-in): ε = -N dΦ/dt, Hukum Lenz, sinkron mode Masuk/Keluar/Osilasi/Diam
   4. Generator AC (cv-gn): ε_max = N B A ω, slip-ring & sikat ke lampu AC
   ========================================================================= */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, str, metal, glow, arrow, spriteLabel } = Lab3D;
  let UP = null;

  function setDir(arr, dx, dy, dz) {
    if (!UP) UP = new THREE.Vector3(0, 1, 0);
    const v = new THREE.Vector3(dx, dy, dz);
    if (v.lengthSq() < 1e-8) return;
    arr.quaternion.setFromUnitVectors(UP, v.normalize());
  }

  /* =========================================================================
     1. MEDAN MAGNET KAWAT LURUS (cv-mg)
     B = μ₀ I / (2π a) ; Kaidah tangan kanan: I(+Y) -> B melingkar searah tangan kanan
     ========================================================================= */
  mount('cv-mg', ({ scene }) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.25, 6.0), metal(0x0f172a, 0.3, 0.7));
    base.position.y = 0.125; base.receiveShadow = true;
    scene.add(base);

    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 5.2, 24), metal(0xd97706, 0.85, 0.25));
    wire.position.y = 2.65; wire.castShadow = true;
    scene.add(wire);

    const iArrow = arrow(0xef4444, 1.8, 0.085);
    iArrow.position.set(0.45, 2.5, 0);
    const iLbl = spriteLabel('I = 10 A', '#fca5a5');
    iLbl.position.set(0.6, 4.15, 0); iLbl.scale.set(1.7, 0.4, 1);
    scene.add(iArrow, iLbl);

    // Concentric B-field rings with tangent direction arrows
    const rings = [];
    const radii = [1.05, 1.9, 2.75, 3.6];
    radii.forEach((r) => {
      const grp = new THREE.Group();
      grp.position.y = 2.45;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.032, 10, 56), glow(0x38bdf8, 0.65));
      ring.rotation.x = Math.PI / 2;
      const a1 = arrow(0x38bdf8, 0.45, 0.055);
      a1.position.set(r, 0, 0);
      const a2 = arrow(0x38bdf8, 0.45, 0.055);
      a2.position.set(-r, 0, 0);
      grp.add(ring, a1, a2);
      scene.add(grp);
      rings.push({ grp, a1, a2, r });
    });

    // Ruler from wire to compass
    const distBar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 8), metal(0xfbbf24, 0.5, 0.4));
    distBar.rotation.z = Math.PI / 2; distBar.position.y = 2.45;
    scene.add(distBar);

    // 3D Compass at distance a
    const compGroup = new THREE.Group();
    const compBase = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.2, 24), metal(0x334155, 0.6, 0.35));
    const needleN = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.48, 12), glow(0xef4444, 0.65));
    needleN.rotation.x = Math.PI / 2; needleN.position.set(0, 0.18, 0.24);
    const needleS = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.48, 12), metal(0xe2e8f0, 0.6, 0.3));
    needleS.rotation.x = -Math.PI / 2; needleS.position.set(0, 0.18, -0.24);
    compGroup.add(compBase, needleN, needleS);
    compGroup.position.y = 2.45;
    scene.add(compGroup);

    const aLbl = spriteLabel('a = 4 cm', '#fde047');
    aLbl.position.set(1.2, 1.85, 0); aLbl.scale.set(1.6, 0.38, 1);
    const lbl = spriteLabel('B = μ₀I / 2πa', '#38bdf8');
    lbl.position.set(0, 5.15, 0); lbl.scale.set(4.4, 0.62, 1);
    scene.add(aLbl, lbl);

    return (t) => {
      const I = val('m-I', 10);
      const aCm = Math.max(1, val('m-a', 4));
      const distVis = Math.max(1.0, Math.min(4.0, 0.8 + aCm * 0.2));
      compGroup.position.x = distVis;
      distBar.position.x = distVis / 2;
      distBar.scale.set(1, distVis, 1);
      aLbl.position.set(distVis / 2, 1.85, 0);
      aLbl.setText('a = ' + aCm + ' cm');

      const hasI = Math.abs(I) > 0.05;
      iArrow.visible = hasI;
      if (hasI) {
        setDir(iArrow, 0, I >= 0 ? 1 : -1, 0);
        iArrow.position.y = I >= 0 ? 1.8 : 3.2;
        iArrow.setLength(0.6 + Math.min(1.6, Math.abs(I) * 0.08));
      }
      iLbl.setText('I = ' + I + ' A');

      // Right-hand rule: I along +Y => at +X, B points along -Z (into screen)
      const targetYaw = hasI ? (I > 0 ? Math.PI : 0) : Math.PI * 0.5;
      compGroup.rotation.y = targetYaw + (hasI ? 0.04 * Math.sin(t * 4) : 0);

      rings.forEach((rg) => {
        rg.grp.visible = hasI;
        if (!hasI) return;
        const sgn = I >= 0 ? -1 : 1; // +Y thumb => CCW from above (+Y), so at +X tangent is -Z
        setDir(rg.a1, 0, 0, sgn);
        setDir(rg.a2, 0, 0, -sgn);
        rg.grp.rotation.y = t * (I >= 0 ? 1 : -1) * (0.5 + Math.abs(I) * 0.04);
      });

      const B = (2e-7 * Math.abs(I)) / (aCm / 100);
      const bTxt = B >= 1e-3 ? (B * 1e3).toFixed(2) + ' mT' : (B * 1e6).toFixed(1) + ' μT';
      lbl.setText('I=' + I + 'A · a=' + aCm + 'cm · B=' + bTxt);
    };
  }, { cam: { theta: 0.42, phi: 1.02, dist: 10.8, tx: 0.5, ty: 2.5, tz: 0 } });

  /* =========================================================================
     2. GAYA LORENTZ (cv-lz)
     F = qvB ; R = m v / (|q| B)
     Proton (m_p, +e), Elektron (m_e, -e), Partikel Alfa (4m_p, +2e => R_α = 2 R_p)
     ========================================================================= */
  const PT_INFO = {
    proton:   { n: 'Proton (+)',        m: 1.67e-27, q: 1.6e-19,  col: 0xef4444, acc: '#fca5a5' },
    elektron: { n: 'Elektron (−)',      m: 9.11e-31, q: -1.6e-19, col: 0x3b82f6, acc: '#93c5fd' },
    alfa:     { n: 'Partikel Alfa (2+)',m: 6.64e-27, q: 3.2e-19,  col: 0xf97316, acc: '#fdba74' }
  };

  mount('cv-lz', ({ scene }) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.25, 7.6), metal(0x0f172a, 0.3, 0.7));
    base.position.y = 0.125; base.receiveShadow = true;
    scene.add(base);

    // Uniform B-field vertical arrows (+Y)
    for (let x = -3.2; x <= 3.2; x += 1.6) {
      for (let z = -2.4; z <= 2.4; z += 1.6) {
        const ba = arrow(0x38bdf8, 3.2, 0.032);
        ba.position.set(x, 0.35, z);
        scene.add(ba);
      }
    }

    const partMat = glow(0xef4444, 0.95);
    const particle = new THREE.Mesh(new THREE.SphereGeometry(0.26, 22, 18), partMat);
    particle.castShadow = true;
    scene.add(particle);

    const trailRing = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.032, 10, 72), glow(0xfbbf24, 0.55));
    trailRing.rotation.x = Math.PI / 2;
    trailRing.position.y = 2.0;
    scene.add(trailRing);

    const fArrow = arrow(0xef4444, 1.2, 0.055);
    const vArrow = arrow(0x22c55e, 1.2, 0.05);
    scene.add(fArrow, vArrow);

    const fLbl = spriteLabel('F_L', '#fca5a5'); fLbl.scale.set(1.1, 0.32, 1);
    const vLbl = spriteLabel('v', '#86efac'); vLbl.scale.set(0.9, 0.32, 1);
    const lbl = spriteLabel('Lintasan Lorentz 3D', '#fbbf24');
    lbl.position.set(0, 4.45, 0); lbl.scale.set(5.2, 0.62, 1);
    scene.add(fLbl, vLbl, lbl);

    let ang = 0;
    return (t, dt) => {
      const pKey = str('l-p', 'proton').toLowerCase();
      const pt = PT_INFO[pKey] || PT_INFO.proton;
      const v = val('l-v', 2);
      const B = Math.max(0.05, val('l-B', 0.5));
      const isNeg = pt.q < 0;

      partMat.color.setHex(pt.col);
      partMat.emissive.setHex(pt.col);

      // True physical radius in meters: R = m * v*1e6 / (|q| * B)
      const R_m = (pt.m * v * 1e6) / (Math.abs(pt.q) * B);
      // Visual radius: proton/alfa proportional to R_m (R_alfa = 2 * R_proton), electron compact so curve is clearly visible
      const rRef = (1.67e-27 * 2e6) / (1.6e-19 * 0.5); // ~0.04175 m
      const Rvis = isNeg
        ? Math.max(0.45, Math.min(1.1, 0.55 * (v / 2) / (B / 0.5)))
        : Math.max(0.55, Math.min(3.3, 1.35 * (R_m / rRef)));

      trailRing.scale.set(Rvis, Rvis, 1);

      const omega = (isNeg ? -1 : 1) * Math.min(6.0, (1.2 + v * 0.45) / Math.max(0.45, Rvis));
      ang = (ang + dt * omega) % (Math.PI * 2);
      const px = Math.cos(ang) * Rvis;
      const pz = Math.sin(ang) * Rvis;
      particle.position.set(px, 2.0, pz);

      // Centripetal Lorentz force F = q(v × B) points radially inward
      fArrow.position.set(px, 2.0, pz);
      setDir(fArrow, -px, 0, -pz);
      fArrow.setLength(Math.min(Rvis * 0.85, 0.6 + B * 0.45));
      fLbl.position.set(px * 0.65, 2.42, pz * 0.65);

      // Tangent velocity vector v
      const tx = -Math.sin(ang) * (isNeg ? -1 : 1);
      const tz = Math.cos(ang) * (isNeg ? -1 : 1);
      vArrow.position.set(px, 2.0, pz);
      setDir(vArrow, tx, 0, tz);
      vArrow.setLength(Math.min(1.6, 0.55 + v * 0.16));
      vLbl.position.set(px + tx * 0.9, 2.42, pz + tz * 0.9);

      const rTxt = R_m >= 0.01 ? (R_m * 100).toFixed(2) + ' cm' : R_m >= 1e-4 ? (R_m * 1000).toFixed(2) + ' mm' : (R_m * 1e6).toFixed(1) + ' μm';
      lbl.setText(pt.n + ' · v=' + v.toFixed(1) + 'e6 · B=' + B.toFixed(2) + 'T · R=' + rTxt);
    };
  }, { cam: { theta: 0.42, phi: 1.02, dist: 11.2, tx: 0, ty: 2.1, tz: 0 } });

  /* =========================================================================
     3. INDUKSI FARADAY (cv-in)
     ε = −N dΦ/dt ; Sinkron tombol mode: Masuk / Keluar / Bolak-balik / Diam
     ========================================================================= */
  mount('cv-in', ({ scene }) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.25, 4.6), metal(0x0f172a, 0.3, 0.7));
    bench.position.y = 0.125; bench.receiveShadow = true;
    scene.add(bench);

    // Solenoid copper coil
    const coilGroup = new THREE.Group();
    const copper = metal(0xd97706, 0.85, 0.25);
    const loops = [];
    for (let i = 0; i < 16; i++) {
      const torus = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 12, 32), copper);
      torus.rotation.y = Math.PI / 2;
      torus.position.set(-0.4 + i * 0.24, 2.0, 0);
      coilGroup.add(torus);
      loops.push(torus);
    }
    scene.add(coilGroup);

    // Wires up to Galvanometer & Lamp
    const wMat = metal(0x94a3b8, 0.65, 0.35);
    const wL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 10), wMat);
    wL.position.set(-0.4, 3.25, 0);
    const wR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 10), wMat);
    wR.position.set(3.2, 3.25, 0);
    const wTop = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.6, 10), wMat);
    wTop.rotation.z = Math.PI / 2; wTop.position.set(1.4, 4.0, 0);
    scene.add(wL, wR, wTop);

    // Galvanometer dial + needle
    const galv = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.24, 24), metal(0x1e293b, 0.5, 0.4));
    galv.rotation.x = Math.PI / 2; galv.position.set(0.7, 4.0, 0);
    const gNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), glow(0xef4444, 0.9));
    gNeedle.position.set(0.7, 4.0, 0.15);
    scene.add(galv, gNeedle);

    // Induced bulb
    const bulbMat = glow(0xfef08a, 0.15);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), bulbMat);
    bulb.position.set(2.2, 4.0, 0);
    const bulbLgt = new THREE.PointLight(0xfde047, 0.3, 8);
    bulbLgt.position.set(2.2, 4.0, 0);
    scene.add(bulb, bulbLgt);

    // 3D Bar Magnet (Blue S left / Red N right entering coil)
    const magnet = new THREE.Group();
    const poleS = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.65, 0.65), metal(0x2563eb, 0.5, 0.35));
    poleS.position.x = -0.7;
    const poleN = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.65, 0.65), metal(0xef4444, 0.5, 0.35));
    poleN.position.x = 0.7;
    const nTag = spriteLabel('U', '#fca5a5'); nTag.position.set(0.7, 0.65, 0); nTag.scale.set(0.65, 0.36, 1);
    const sTag = spriteLabel('S', '#93c5fd'); sTag.position.set(-0.7, 0.65, 0); sTag.scale.set(0.65, 0.36, 1);
    magnet.add(poleS, poleN, nTag, sTag);
    magnet.position.set(-3.2, 2.0, 0);
    scene.add(magnet);

    // Track current mode from page buttons
    let mode = 'osc', p = 0, tOsc = 0, Fprev = null, emf = 0;
    document.querySelectorAll('button[onclick*="inMode"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oc = btn.getAttribute('onclick') || '';
        const m = oc.match(/inMode\('([^']+)'\)/);
        if (m) {
          mode = m[1];
          if (mode === 'osc') {
            const sp = Math.max(0.2, val('i-s', 1));
            tOsc = Math.acos(Math.max(-1, Math.min(1, 1 - 2 * p))) / (1.6 * sp);
          }
        }
      });
    });

    const lbl = spriteLabel('Hukum Faraday: ε = −N dΦ/dt', '#fde047');
    lbl.position.set(0.6, 5.15, 0); lbl.scale.set(5.0, 0.62, 1);
    scene.add(lbl);

    return (t, dt) => {
      const N = val('i-N', 200);
      const Fmax = val('i-F', 4);
      const sp = val('i-s', 1);

      if (mode === 'osc') { tOsc += dt; p = 0.5 - 0.5 * Math.cos(tOsc * 1.6 * sp); }
      else if (mode === 'in') p = Math.min(1, p + 0.6 * sp * dt);
      else if (mode === 'out') p = Math.max(0, p - 0.6 * sp * dt);

      const Phi = (Fmax * 1e-3) / Math.pow(1 + Math.pow((1 - p) * 4, 2), 1.5);
      const dPhi = Fprev === null ? 0 : Phi - Fprev;
      if (dt > 0) emf = -N * dPhi / dt;
      Fprev = Phi;

      // Magnet moves from x=-3.3 (outside left) to x=0.5 (inside coil)
      magnet.position.x = -3.3 + p * 3.8;

      const visibleLoops = Math.max(5, Math.min(16, Math.round(N / 40) + 5));
      loops.forEach((l, idx) => { l.visible = idx < visibleLoops; });

      // Galvanometer needle deflects with signed EMF
      const defl = Math.max(-0.95, Math.min(0.95, -emf * 0.25));
      gNeedle.rotation.z = defl;

      const magE = Math.abs(emf);
      bulbMat.emissiveIntensity = 0.08 + Math.min(2.4, magE * 0.45);
      bulbLgt.intensity = Math.min(2.5, magE * 0.6);

      const dirTxt = magE < 0.03 ? 'Diam (ε = 0 V)' : (emf < 0 ? 'Fluks naik · ε=' : 'Fluks turun · ε=') + emf.toFixed(2) + ' V';
      lbl.setText('N=' + N + ' · Φ=' + (Phi * 1000).toFixed(2) + 'mWb · ' + dirTxt);
    };
  }, { cam: { theta: 0.3, phi: 1.08, dist: 11.4, tx: 0.4, ty: 2.5, tz: 0 } });

  /* =========================================================================
     4. GENERATOR AC (cv-gn)
     ε_max = N * B * A * ω ; Lampu terhubung ke slip-ring & sikat karbon
     ========================================================================= */
  mount('cv-gn', ({ scene }) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.25, 6.2), metal(0x0f172a, 0.3, 0.7));
    base.position.y = 0.125; base.receiveShadow = true;
    scene.add(base);

    const poleN = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.4, 2.2), metal(0xef4444, 0.55, 0.35));
    poleN.position.set(-2.7, 2.1, 0); poleN.castShadow = true;
    const poleS = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.4, 2.2), metal(0x2563eb, 0.55, 0.35));
    poleS.position.set(2.7, 2.1, 0); poleS.castShadow = true;
    const uTag = spriteLabel('U', '#fca5a5'); uTag.position.set(-2.7, 3.6, 0); uTag.scale.set(0.7, 0.38, 1);
    const sTag = spriteLabel('S', '#93c5fd'); sTag.position.set(2.7, 3.6, 0); sTag.scale.set(0.7, 0.38, 1);
    scene.add(poleN, poleS, uTag, sTag);

    // Subtle B-field arrows U -> S
    for (let y = 1.4; y <= 2.8; y += 0.7) {
      const ba = arrow(0xa78bfa, 3.6, 0.028);
      ba.position.set(-1.8, y, 0);
      setDir(ba, 1, 0, 0);
      scene.add(ba);
    }

    // Rotating rectangular armature coil
    const rotor = new THREE.Group();
    rotor.position.set(0, 2.1, 0);
    const cMat = metal(0xd97706, 0.85, 0.22);
    const coilBox = new THREE.Group();
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.2, 12), cMat);
    topBar.rotation.z = Math.PI / 2; topBar.position.y = 0.85;
    const botBar = topBar.clone(); botBar.position.y = -0.85;
    const lBar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.7, 12), cMat);
    lBar.position.x = -1.1;
    const rBar = lBar.clone(); rBar.position.x = 1.1;
    coilBox.add(topBar, botBar, lBar, rBar);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.0, 14), metal(0x94a3b8, 0.8, 0.25));
    shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.4;
    const ring1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 18), metal(0xf59e0b, 0.85, 0.25));
    ring1.rotation.x = Math.PI / 2; ring1.position.z = 1.65;
    const ring2 = ring1.clone(); ring2.position.z = 2.0;
    rotor.add(coilBox, shaft, ring1, ring2);
    scene.add(rotor);

    // Wires from slip rings to AC lamp
    const wMat = metal(0xd97706, 0.8, 0.25);
    const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 10), wMat);
    w1.position.set(-0.22, 1.3, 1.65);
    const w2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 10), wMat);
    w2.position.set(0.22, 1.3, 2.0);
    const w3 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 10), wMat);
    w3.rotation.x = Math.PI / 2; w3.position.set(0, 0.52, 2.25);
    scene.add(w1, w2, w3);

    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.35, 18), metal(0x475569, 0.7, 0.3));
    sock.position.set(0, 0.42, 2.65);
    const bulbMat = glow(0xfef08a, 0.5);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 22, 18), bulbMat);
    bulb.position.set(0, 0.95, 2.65);
    const bulbLgt = new THREE.PointLight(0xfde047, 0.8, 7);
    bulbLgt.position.set(0, 1.05, 2.65);
    scene.add(sock, bulb, bulbLgt);

    let running = true;
    document.querySelectorAll('button[onclick*="GN.run"]').forEach((btn) => {
      btn.addEventListener('click', () => { running = !running; });
    });

    const lbl = spriteLabel('Generator AC 3D', '#38bdf8');
    lbl.position.set(0, 4.55, 0); lbl.scale.set(5.2, 0.62, 1);
    scene.add(lbl);

    let ph = 0;
    return (t, dt) => {
      const f = val('g-f', 5);
      const N = val('g-N', 100);
      const B = val('g-B', 0.5);
      const A = val('g-A', 200);

      const omega = 2 * Math.PI * f;
      if (running) ph = (ph + (omega * dt) / 10) % (Math.PI * 4);
      rotor.rotation.z = ph;

      const areaScale = Math.max(0.65, Math.min(1.25, 0.65 + (A / 400) * 0.6));
      coilBox.scale.set(areaScale, areaScale, 1);

      const emax = N * B * (A * 1e-4) * omega;
      const eInst = emax * Math.cos(ph);
      const bright = Math.min(2.4, (Math.abs(eInst) / 35) * 1.8);
      bulbMat.emissiveIntensity = 0.08 + bright;
      bulbLgt.intensity = bright * 1.4;

      lbl.setText('εₘ=' + emax.toFixed(1) + 'V · ε(t)=' + eInst.toFixed(1) + 'V · f=' + f + 'Hz');
    };
  }, { cam: { theta: 0.4, phi: 1.1, dist: 10.8, tx: 0, ty: 2.1, tz: 0.3 } });
})();
