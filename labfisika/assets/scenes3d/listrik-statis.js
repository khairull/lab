/* =========================================================================
   LAB FISIKA 3D WEBGL — LISTRIK STATIS (Kelas XII)
   4 Simulasi 3D: Hukum Coulomb, Medan Listrik, Kapasitor Keping Sejajar, Rangkaian Kapasitor (3 Kapasitor)
   ========================================================================= */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, str, metal, glass, glow, arrow, spriteLabel } = Lab3D;

  /* 1. HUKUM COULOMB (cv-cl) */
  mount('cv-cl', ({ scene }) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.25, 0.9), metal(0x334155, 0.6, 0.35));
    rail.position.y = 0.125; rail.receiveShadow = true;
    scene.add(rail);

    function makeChargeAssembly() {
      const g = new THREE.Group();
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 1.9, 18), metal(0x64748b, 0.5, 0.4));
      stand.position.y = 1.05;
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.9), metal(0x1e293b, 0.6, 0.4));
      base.position.y = 0.3;
      const mat = glow(0xef4444, 0.65);
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 24), mat);
      sphere.position.y = 2.2; sphere.castShadow = true;
      const haloMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.18, wireframe: true });
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12), haloMat);
      halo.position.y = 2.2;
      g.add(stand, base, sphere, halo);
      return { g, mat, haloMat, sphere, halo };
    }

    const q1Obj = makeChargeAssembly(), q2Obj = makeChargeAssembly();
    scene.add(q1Obj.g, q2Obj.g);

    const arr1 = arrow(0xfbbf24, 1.5, 0.065), arr2 = arrow(0xfbbf24, 1.5, 0.065);
    arr1.position.y = 2.2; arr2.position.y = 2.2;
    scene.add(arr1, arr2);

    const lbl1 = spriteLabel('q₁', '#f87171'), lbl2 = spriteLabel('q₂', '#38bdf8'), lblF = spriteLabel('F = 0 N', '#fbbf24');
    lbl1.scale.set(2.0, 0.52, 1); lbl2.scale.set(2.0, 0.52, 1); lblF.scale.set(2.8, 0.62, 1);
    scene.add(lbl1, lbl2, lblF);

    const distLine = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 8), glow(0x38bdf8, 0.6));
    distLine.rotation.z = Math.PI / 2; distLine.position.y = 0.55;
    scene.add(distLine);

    return (t) => {
      const q1 = val('c-q1', 4), q2 = val('c-q2', -6), rCm = val('c-r', 30);
      const rVis = Math.max(1.8, Math.min(8.2, (rCm / 100) * 9.5 + 1.2));
      const x1 = -rVis / 2, x2 = rVis / 2;
      q1Obj.g.position.x = x1; q2Obj.g.position.x = x2;

      const s1 = 0.72 + Math.min(1.0, Math.abs(q1) / 10) * 0.5;
      const s2 = 0.72 + Math.min(1.0, Math.abs(q2) / 10) * 0.5;
      q1Obj.sphere.scale.setScalar(s1); q2Obj.sphere.scale.setScalar(s2);

      const c1 = q1 > 0 ? 0xef4444 : (q1 < 0 ? 0x3b82f6 : 0x64748b);
      const c2 = q2 > 0 ? 0xef4444 : (q2 < 0 ? 0x3b82f6 : 0x64748b);
      q1Obj.mat.color.setHex(c1); q1Obj.mat.emissive.setHex(c1); q1Obj.haloMat.color.setHex(c1);
      q2Obj.mat.color.setHex(c2); q2Obj.mat.emissive.setHex(c2); q2Obj.haloMat.color.setHex(c2);
      q1Obj.halo.visible = q1 !== 0; q2Obj.halo.visible = q2 !== 0;

      q1Obj.halo.rotation.y = t * 0.8; q2Obj.halo.rotation.y = -t * 0.8;
      q1Obj.halo.scale.setScalar(s1 * (1 + 0.08 * Math.sin(t * 4)));
      q2Obj.halo.scale.setScalar(s2 * (1 + 0.08 * Math.cos(t * 4)));

      const rM = Math.max(0.01, rCm / 100);
      const F = 8.99e9 * Math.abs(q1 * 1e-6 * q2 * 1e-6) / (rM * rM);
      const attract = (q1 * q2) < 0;
      const arrowLen = Math.min(2.6, Math.max(0.45, Math.log10(F + 1) * 1.1));

      arr1.position.x = x1; arr2.position.x = x2;
      if (q1 === 0 || q2 === 0) {
        arr1.visible = arr2.visible = false;
      } else {
        arr1.visible = arr2.visible = true;
        arr1.setLength(arrowLen); arr2.setLength(arrowLen);
        arr1.rotation.z = attract ? -Math.PI / 2 : Math.PI / 2;
        arr2.rotation.z = attract ? Math.PI / 2 : -Math.PI / 2;
      }

      distLine.scale.y = rVis;
      lbl1.position.set(x1, 3.35, 0); lbl1.setText((q1 > 0 ? '+' : '') + q1.toFixed(0) + ' μC');
      lbl2.position.set(x2, 3.35, 0); lbl2.setText((q2 > 0 ? '+' : '') + q2.toFixed(0) + ' μC');
      lblF.position.set(0, 3.9, 0);
      lblF.setText((q1 === 0 || q2 === 0) ? 'Netral · F = 0,00 N' : ((attract ? 'Tarik: ' : 'Tolak: ') + F.toFixed(2).replace('.', ',') + ' N'));
    };
  }, { cam: { theta: 0.25, phi: 1.22, dist: 11.5, tx: 0, ty: 1.8, tz: 0 } });

  /* 2. MEDAN LISTRIK 3D (cv-md) */
  mount('cv-md', ({ scene }) => {
    const q1Mat = glow(0xef4444, 0.8), q2Mat = glow(0x3b82f6, 0.8);
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.48, 28, 20), q1Mat);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.48, 28, 20), q2Mat);
    s1.position.set(-2.4, 2.0, 0); s2.position.set(2.4, 2.0, 0);
    s1.castShadow = true; s2.castShadow = true;
    scene.add(s1, s2);

    const needles = [];
    const coneGeo = new THREE.ConeGeometry(0.08, 0.26, 8);
    const shaftGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.42, 6);
    for (let ix = -4; ix <= 4; ix += 1.6) {
      for (let iy = 0.6; iy <= 3.6; iy += 1.0) {
        for (let iz = -2.0; iz <= 2.0; iz += 1.0) {
          if (Math.hypot(ix + 2.4, iy - 2.0, iz) < 1.0 || Math.hypot(ix - 2.4, iy - 2.0, iz) < 1.0) continue;
          const g = new THREE.Group(), m = glow(0x38bdf8, 0.55);
          const sh = new THREE.Mesh(shaftGeo, m), hd = new THREE.Mesh(coneGeo, m);
          hd.position.y = 0.26;
          g.add(sh, hd); g.position.set(ix, iy, iz);
          scene.add(g);
          needles.push({ g, m, pos: new THREE.Vector3(ix, iy, iz) });
        }
      }
    }

    const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
    const qPos1 = new THREE.Vector3(-2.4, 2.0, 0), qPos2 = new THREE.Vector3(2.4, 2.0, 0);
    const lbl = spriteLabel('Medan Listrik 3D', '#38bdf8');
    lbl.position.set(0, 4.3, 0); lbl.scale.set(3.2, 0.6, 1);
    scene.add(lbl);

    return (t) => {
      const q1 = val('m-q1', 5), q2 = val('m-q2', -5);
      const c1 = q1 >= 0 ? 0xef4444 : 0x3b82f6, c2 = q2 >= 0 ? 0xef4444 : 0x3b82f6;
      q1Mat.color.setHex(c1); q1Mat.emissive.setHex(c1);
      q2Mat.color.setHex(c2); q2Mat.emissive.setHex(c2);
      s1.visible = q1 !== 0; s2.visible = q2 !== 0;
      s1.scale.setScalar(0.75 + Math.abs(q1) * 0.05);
      s2.scale.setScalar(0.75 + Math.abs(q2) * 0.05);

      const pulse = 0.85 + 0.15 * Math.sin(t * 3.5);
      for (let i = 0; i < needles.length; i++) {
        const n = needles[i];
        let ex = 0, ey = 0, ez = 0;
        const dx1 = n.pos.x - qPos1.x, dy1 = n.pos.y - qPos1.y, dz1 = n.pos.z - qPos1.z;
        const r1 = Math.max(0.6, Math.hypot(dx1, dy1, dz1)), f1 = q1 / (r1 * r1 * r1);
        ex += dx1 * f1; ey += dy1 * f1; ez += dz1 * f1;
        const dx2 = n.pos.x - qPos2.x, dy2 = n.pos.y - qPos2.y, dz2 = n.pos.z - qPos2.z;
        const r2 = Math.max(0.6, Math.hypot(dx2, dy2, dz2)), f2 = q2 / (r2 * r2 * r2);
        ex += dx2 * f2; ey += dy2 * f2; ez += dz2 * f2;

        const mag = Math.hypot(ex, ey, ez);
        if (mag < 0.001) { n.g.visible = false; continue; }
        n.g.visible = true;
        dir.set(ex / mag, ey / mag, ez / mag);
        n.g.quaternion.setFromUnitVectors(up, dir);
        n.g.scale.set(0.85, Math.min(1.35, Math.max(0.45, mag * 1.4)) * pulse, 0.85);
        const hue = Math.max(0.02, Math.min(0.58, 0.58 - mag * 0.45));
        n.m.color.setHSL(hue, 0.9, 0.58); n.m.emissive.setHSL(hue, 0.9, 0.42);
      }
      lbl.setText('q₁=' + q1 + 'μC · q₂=' + q2 + 'μC');
    };
  }, { cam: { theta: 0.42, phi: 1.18, dist: 12.8, tx: 0, ty: 2.0, tz: 0 } });

  /* 3. KAPASITOR KEPING SEJAJAR (cv-kp) */
  mount('cv-kp', ({ scene }) => {
    const plate1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 2.6), metal(0xf87171, 0.72, 0.25));
    const plate2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 2.6), metal(0x60a5fa, 0.72, 0.25));
    plate1.castShadow = true; plate2.castShadow = true;
    plate1.position.y = 2.2; plate2.position.y = 2.2;
    scene.add(plate1, plate2);

    const dielMat = glass(0x34d399, 0.32);
    const diel = new THREE.Mesh(new THREE.BoxGeometry(1, 2.5, 2.5), dielMat);
    diel.position.y = 2.2;
    scene.add(diel);

    const st1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.4, 14), metal(0x475569, 0.4, 0.5));
    const st2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.4, 14), metal(0x475569, 0.4, 0.5));
    st1.position.y = 0.7; st2.position.y = 0.7;
    scene.add(st1, st2);

    const eArrows = [];
    for (let iy = -0.8; iy <= 0.8; iy += 0.8) {
      for (let iz = -0.8; iz <= 0.8; iz += 0.8) {
        const a = arrow(0xfbbf24, 1.2, 0.035);
        a.rotation.z = -Math.PI / 2;
        a.position.set(0, 2.2 + iy, iz);
        scene.add(a);
        eArrows.push(a);
      }
    }

    const lbl = spriteLabel('Kapasitor Keping Sejajar', '#34d399');
    lbl.position.set(0, 4.1, 0); lbl.scale.set(3.4, 0.62, 1);
    scene.add(lbl);

    return (t) => {
      const A = val('k-A', 200), d = val('k-d', 1), V = val('k-V', 12), er = val('k-e', 1);
      const sArea = 0.65 + Math.sqrt(Math.max(50, A) / 200) * 0.5;
      const gap = 0.7 + Math.min(3.8, (d / 5) * 3.0);

      plate1.scale.set(1, sArea, sArea); plate2.scale.set(1, sArea, sArea);
      plate1.position.x = -gap / 2 - 0.11; plate2.position.x = gap / 2 + 0.11;
      st1.position.x = plate1.position.x; st2.position.x = plate2.position.x;

      diel.visible = er > 1.05;
      diel.scale.set(Math.max(0.2, gap - 0.08), sArea * 0.96, sArea * 0.96);
      dielMat.opacity = Math.min(0.65, 0.18 + (er / 5) * 0.35);

      const pulse = 0.9 + 0.1 * Math.sin(t * 4);
      eArrows.forEach((a) => {
        if (V <= 0.1) {
          a.visible = false;
        } else {
          a.position.x = -gap / 2 + 0.15;
          a.setLength(Math.max(0.25, (gap - 0.45) * pulse));
          a.visible = true;
        }
      });
      lbl.setText('A=' + A + 'cm² · d=' + d + 'mm · εr=' + er);
    };
  }, { cam: { theta: 0.55, phi: 1.18, dist: 9.5, tx: 0, ty: 2.1, tz: 0 } });

  /* 4. RANGKAIAN 3 KAPASITOR (cv-rk) — Kabel Tersambung Nyata + Label C₁,C₂,C₃ + Aliran Muatan Q */
  mount('cv-rk', ({ scene }) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.24, 5.2), metal(0x0f172a, 0.35, 0.65));
    board.position.y = 0.12; board.receiveShadow = true;
    scene.add(board);

    function makeCap(name, accentHex) {
      const g = new THREE.Group();
      // Parallel-plate 3D capacitor so students see the two plates + dielectric gap!
      const pPosMat = glow(0xef4444, 0.35);
      const pNegMat = glow(0x3b82f6, 0.35);
      const plateL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 0.85), pPosMat);
      plateL.position.set(-0.2, 0.85, 0); plateL.castShadow = true;
      const plateR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 0.85), pNegMat);
      plateR.position.set(0.2, 0.85, 0); plateR.castShadow = true;
      const gap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.78), glass(0x34d399, 0.25));
      gap.position.set(0, 0.85, 0);
      const leadL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 10), metal(0xfbbf24, 0.85, 0.25));
      leadL.position.set(-0.2, 0.28, 0);
      const leadR = leadL.clone(); leadR.position.x = 0.2;
      const tag = spriteLabel(name, accentHex);
      tag.position.set(0, 1.9, 0); tag.scale.set(2.5, 0.44, 1);
      g.add(plateL, plateR, gap, leadL, leadR, tag);
      return { g, plateL, plateR, pPosMat, pNegMat, tag };
    }

    const c1 = makeCap('C₁', '#38bdf8');
    const c2 = makeCap('C₂', '#34d399');
    const c3 = makeCap('C₃', '#a78bfa');
    scene.add(c1.g, c2.g, c3.g);

    // 3D Battery with + (red) and - (blue) terminals
    const battGrp = new THREE.Group();
    const battBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 1.35), metal(0x334155, 0.55, 0.35));
    battBody.position.y = 0.92; battBody.castShadow = true;
    const termP = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.25, 14), glow(0xef4444, 0.7));
    termP.position.set(0.22, 1.7, -0.35);
    const termN = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.25, 14), glow(0x3b82f6, 0.7));
    termN.position.set(0.22, 1.7, 0.35);
    const battTag = spriteLabel('12 V', '#fbbf24');
    battTag.position.set(0, 2.35, 0); battTag.scale.set(1.8, 0.42, 1);
    battGrp.add(battBody, termP, termN, battTag);
    battGrp.position.set(-3.7, 0, 0);
    scene.add(battGrp);

    // Pool of dynamic copper wire segments that connect exact nodes
    const wireMat = metal(0xf59e0b, 0.85, 0.22);
    const wires = Array.from({ length: 14 }, () => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 10), wireMat);
      m.visible = false;
      scene.add(m);
      return m;
    });
    const up = new THREE.Vector3(0, 1, 0);
    function setWire(idx, x1, z1, x2, z2) {
      const m = wires[idx];
      if (!m) return;
      const a = new THREE.Vector3(x1, 0.34, z1);
      const b = new THREE.Vector3(x2, 0.34, z2);
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      if (len < 0.02) { m.visible = false; return; }
      m.visible = true;
      m.position.copy(a).addScaledVector(dir, 0.5);
      m.scale.set(1, len, 1);
      m.quaternion.setFromUnitVectors(up, dir.normalize());
    }

    // Animated glowing charge beads flowing along active wires
    const charges = Array.from({ length: 16 }, (_, i) => {
      const q = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), glow(0x38bdf8, 1.0));
      scene.add(q);
      return { m: q, u: i / 16 };
    });

    const lbl = spriteLabel('Rangkaian Kapasitor', '#38bdf8');
    lbl.position.set(0.3, 4.15, 0); lbl.scale.set(4.6, 0.62, 1);
    scene.add(lbl);

    function lerpPath(pts, u) {
      const p = Math.max(0, Math.min(1, u));
      const n = pts.length - 1;
      const idx = Math.min(n - 1, Math.floor(p * n));
      const f = p * n - idx;
      return [pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * f, pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * f];
    }

    let lastKey = '', chargeProg = 0;
    return (t, dt) => {
      const mode = str('r-m', 'campur');
      const v1 = val('r-1', 6), v2 = val('r-2', 2), v3 = val('r-3', 4), V = val('r-V', 12);
      const key = mode + ':' + v1 + ':' + v2 + ':' + v3 + ':' + V;
      if (key !== lastKey) { lastKey = key; chargeProg = 0; }
      // Transient DC charging 0 -> 1 then stops when equilibrium is reached!
      chargeProg = Math.min(1, chargeProg + dt * 0.65);

      battTag.setText(V + ' V');
      wires.forEach(w => { w.visible = false; });

      let Ceq = 0, q1 = 0, q2 = 0, q3 = 0, u1 = 0, u2 = 0, u3 = 0;
      const isCharging = chargeProg < 0.99;

      if (mode === 'seri') {
        c1.g.position.set(-1.4, 0.15, -1.6);
        c2.g.position.set(1.0, 0.15, -1.6);
        c3.g.position.set(3.4, 0.15, -1.6);
        setWire(0, -3.7, -0.35, -3.7, -1.6);
        setWire(1, -3.7, -1.6, 3.4, -1.6);
        setWire(2, 3.4, -1.6, 3.4, 1.6);
        setWire(3, 3.4, 1.6, -3.7, 1.6);
        setWire(4, -3.7, 1.6, -3.7, 0.35);
        const loop = [[-3.7, -0.35], [-3.7, -1.6], [-1.4, -1.6]];
        charges.forEach((ch, i) => {
          ch.m.visible = isCharging;
          const pos = lerpPath(loop, Math.min(1, chargeProg * 1.15 - i * 0.04));
          ch.m.position.set(pos[0], 0.42, pos[1]);
        });
        Ceq = 1 / (1 / v1 + 1 / v2 + 1 / v3);
        q1 = q2 = q3 = Ceq * V;
        u1 = q1 / v1; u2 = q2 / v2; u3 = q3 / v3;
      } else if (mode === 'paralel') {
        c1.g.position.set(-0.8, 0.15, 0);
        c2.g.position.set(1.4, 0.15, 0);
        c3.g.position.set(3.6, 0.15, 0);
        setWire(0, -3.7, -0.35, -3.7, -1.6);
        setWire(1, -3.7, -1.6, 3.6, -1.6);
        setWire(2, -3.7, 1.6, 3.6, 1.6);
        setWire(3, -3.7, 1.6, -3.7, 0.35);
        setWire(4, -0.8, -1.6, -0.8, 1.6);
        setWire(5, 1.4, -1.6, 1.4, 1.6);
        setWire(6, 3.6, -1.6, 3.6, 1.6);
        const branches = [
          [[-3.7, -0.35], [-3.7, -1.6], [-0.8, -1.6], [-0.8, 0]],
          [[-3.7, -0.35], [-3.7, -1.6], [1.4, -1.6], [1.4, 0]],
          [[-3.7, -0.35], [-3.7, -1.6], [3.6, -1.6], [3.6, 0]]
        ];
        charges.forEach((ch, i) => {
          ch.m.visible = isCharging;
          const pos = lerpPath(branches[i % 3], Math.min(1, chargeProg * 1.15 - (i / 16) * 0.25));
          ch.m.position.set(pos[0], 0.42, pos[1]);
        });
        Ceq = v1 + v2 + v3;
        u1 = u2 = u3 = V;
        q1 = v1 * V; q2 = v2 * V; q3 = v3 * V;
      } else {
        c1.g.position.set(-1.5, 0.15, -1.6);
        c2.g.position.set(1.2, 0.15, 0);
        c3.g.position.set(3.4, 0.15, 0);
        setWire(0, -3.7, -0.35, -3.7, -1.6);
        setWire(1, -3.7, -1.6, 3.4, -1.6);
        setWire(2, 1.2, -1.6, 1.2, 1.6);
        setWire(3, 3.4, -1.6, 3.4, 1.6);
        setWire(4, 3.4, 1.6, -3.7, 1.6);
        setWire(5, -3.7, 1.6, -3.7, 0.35);
        const paths = [
          [[-3.7, -0.35], [-3.7, -1.6], [1.2, -1.6], [1.2, 0]],
          [[-3.7, -0.35], [-3.7, -1.6], [3.4, -1.6], [3.4, 0]]
        ];
        charges.forEach((ch, i) => {
          ch.m.visible = isCharging;
          const pos = lerpPath(paths[i % 2], Math.min(1, chargeProg * 1.15 - (i / 16) * 0.25));
          ch.m.position.set(pos[0], 0.42, pos[1]);
        });
        const cp = v2 + v3;
        Ceq = (v1 * cp) / (v1 + cp);
        q1 = Ceq * V; u1 = q1 / v1;
        u2 = u3 = V - u1;
        q2 = v2 * u2; q3 = v3 * u3;
      }

      c1.tag.setText('C₁:' + q1.toFixed(0) + 'μC·' + u1.toFixed(1) + 'V');
      c2.tag.setText('C₂:' + q2.toFixed(0) + 'μC·' + u2.toFixed(1) + 'V');
      c3.tag.setText('C₃:' + q3.toFixed(0) + 'μC·' + u3.toFixed(1) + 'V');

      [ [c1, v1, q1], [c2, v2, q2], [c3, v3, q3] ].forEach(([c, cap, q]) => {
        const s = 0.75 + (cap / 12) * 0.35;
        c.plateL.scale.set(1, s, s); c.plateR.scale.set(1, s, s);
        const glowAmt = (0.15 + Math.min(1.2, q / 60)) * chargeProg;
        c.pPosMat.emissiveIntensity = glowAmt;
        c.pNegMat.emissiveIntensity = glowAmt;
      });

      lbl.setText(mode.toUpperCase() + ' · Ctot=' + Ceq.toFixed(2) + 'μF · Q=' + (Ceq * V).toFixed(1) + 'μC' + (isCharging ? ' (Mengisi...)' : ' (Penuh)'));
    };
  }, { cam: { theta: 0.25, phi: 1.0, dist: 12.2, tx: 0, ty: 1.4, tz: 0 } });
})();
