/* 3D WebGL Scenes: SUHU, KALOR & TERMODINAMIKA
   Sinkron dengan PM, KL, BL, TM dan indeks bahan p-mat / l-mat */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, metal, glass, glow, spriteLabel } = Lab3D;

  const MAT_COLS = [0xe2e8f0, 0xd97706, 0x64748b, 0x7dd3fc];

  // 1. PEMUAIAN 3D (cv-pm)
  mount('cv-pm', ({ scene }) => {
    const supL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.2, 1.2), metal(0x475569, 0.7, 0.35));
    supL.position.set(-3.5, 1.1, 0); scene.add(supL);
    const supR = supL.clone(); supR.position.x = 3.5; scene.add(supR);

    const rodMat = metal(0x64748b, 0.85, 0.25);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 7.2, 24), rodMat);
    rod.rotation.z = Math.PI / 2; rod.position.set(0, 2.55, 0); rod.castShadow = true; scene.add(rod);

    // 3D Bunsen Burner Apparatus
    const burner = new THREE.Group();
    const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 0.22, 24), metal(0x1e293b, 0.7, 0.35));
    bBase.position.y = 0.11; bBase.castShadow = true;
    const bCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 20), metal(0xd97706, 0.85, 0.25));
    bCollar.position.y = 0.3;
    const bTube = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.85, 20), metal(0xcbd5e1, 0.88, 0.2));
    bTube.position.y = 0.78;
    const bNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.1, 20), metal(0xd97706, 0.85, 0.25));
    bNozzle.position.y = 1.22;
    burner.add(bBase, bCollar, bTube, bNozzle);
    scene.add(burner);

    // Multi-layered Realistic Bunsen Flame (Outer Orange + Mid Yellow + Inner Blue Core + PointLight)
    const flameGrp = new THREE.Group();
    flameGrp.position.set(0, 1.26, 0);
    const outerFlameMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.58, blending: THREE.AdditiveBlending, depthWrite: false });
    const outerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.35, 24), outerFlameMat);
    outerFlame.position.y = 0.65;
    const midFlameMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false });
    const midFlame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.95, 22), midFlameMat);
    midFlame.position.y = 0.48;
    const coreFlameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const coreFlame = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.52, 18), coreFlameMat);
    coreFlame.position.y = 0.26;
    const flameLight = new THREE.PointLight(0xf97316, 0, 8);
    flameLight.position.set(0, 0.6, 0.3);
    flameGrp.add(outerFlame, midFlame, coreFlame, flameLight);
    scene.add(flameGrp);

    const lbl = spriteLabel('Pemuaian Panjang 3D', '#fbbf24');
    lbl.position.set(0, 3.8, 0); lbl.scale.set(3.6, 0.62, 1);
    scene.add(lbl);

    return (t) => {
      const idx = (typeof PM !== 'undefined') ? PM.i : Math.round(val('p-mat', 2));
      const L0 = (typeof PM !== 'undefined') ? PM.L0 : val('p-L0', 2);
      const T = (typeof PM !== 'undefined') ? PM.T : val('p-T', 20);
      rodMat.color.setHex(MAT_COLS[idx] || 0x64748b);

      const heat = Math.max(0, Math.min(1, (T - 20) / 280));
      rod.scale.set(1, (0.55 + L0 * 0.14) * (1 + heat * 0.18), 1);
      rodMat.emissive.setRGB(heat * 0.85, heat * 0.22, 0);
      flameGrp.visible = T > 25;
      if (flameGrp.visible) {
        const flickY = 1 + 0.1 * Math.sin(t * 17) + 0.06 * Math.cos(t * 23);
        const flickXZ = 1 + 0.06 * Math.cos(t * 15);
        const s = 0.45 + heat * 0.72;
        flameGrp.scale.set(s * flickXZ, s * flickY, s * flickXZ);
        flameGrp.rotation.z = 0.04 * Math.sin(t * 13);
        flameLight.intensity = 0.6 + heat * 2.2 + 0.2 * Math.sin(t * 17);
      } else {
        flameLight.intensity = 0;
      }
      lbl.setText('L₀=' + L0.toFixed(1) + 'm · T=' + T.toFixed(0) + '°C');
    };
  }, { cam: { theta: 0.35, phi: 1.24, dist: 12, tx: 0, ty: 1.8, tz: 0 } });

  // 2. KALOR & PERUBAHAN WUJUD 3D (cv-kl)
  mount('cv-kl', ({ scene }) => {
    const beaker = Lab3D.glassCylinder(1.8, 3.8); beaker.position.y = 2.2; scene.add(beaker);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.72, 2.2, 32), glass(0x0ea5e9, 0.45));
    water.position.y = 1.4; scene.add(water);
    const ice = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), glass(0xe0f2fe, 0.82));
    ice.position.y = 2.0; scene.add(ice);
    const heater = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 0.35, 32), glow(0xe11d48, 0.7));
    heater.position.y = 0.2; scene.add(heater);

    const steam = Array.from({ length: 12 }, (_, i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), glass(0xf8fafc, 0.4));
      scene.add(s); return { mesh: s, ph: i / 12, ox: (Math.random() - 0.5) * 1.6, oz: (Math.random() - 0.5) * 1.6 };
    });

    const lbl = spriteLabel('Kalor & Perubahan Wujud', '#38bdf8');
    lbl.position.set(0, 4.7, 0); lbl.scale.set(3.8, 0.62, 1);
    scene.add(lbl);

    return (t) => {
      const m = (typeof KL !== 'undefined') ? KL.m : val('k-m', 0.5);
      const Q = (typeof KL !== 'undefined') ? KL.Q : 0;
      const run = (typeof KL !== 'undefined') ? KL.run : false;
      const Q1 = m * 2100 * 20;
      const QmeltEnd = Q1 + m * 336000;
      const QboilStart = QmeltEnd + m * 4200 * 100;
      let T = 100;
      if (Q < Q1) T = -20 + Q / Math.max(1, m * 2100);
      else if (Q < QmeltEnd) T = 0;
      else if (Q < QboilStart) T = (Q - QmeltEnd) / Math.max(1, m * 4200);

      const iceFrac = Q < Q1 ? 1 : Math.max(0.02, 1 - (Q - Q1) / Math.max(1, m * 336000));
      ice.visible = Q < QmeltEnd;
      ice.scale.setScalar(iceFrac);
      ice.rotation.y = t * 0.4;
      water.visible = Q > Q1;
      heater.material.emissiveIntensity = run ? 1.2 : 0.2;
      steam.forEach(s => {
        const u = (s.ph + t * 0.5) % 1;
        s.mesh.visible = Q >= QboilStart * 0.95;
        s.mesh.position.set(s.ox, 2.6 + u * 3.0, s.oz);
      });
      lbl.setText('T=' + T.toFixed(1) + '°C · Q=' + (Q / 1000).toFixed(1) + ' kJ');
    };
  }, { cam: { theta: 0.4, phi: 1.2, dist: 11, tx: 0, ty: 2.2, tz: 0 } });

  // 3. ASAS BLACK 3D (cv-bl)
  mount('cv-bl', ({ scene }) => {
    const vessel = Lab3D.glassCylinder(2.0, 4.0); vessel.position.y = 2.0; scene.add(vessel);
    const liqMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.25, transparent: true, opacity: 0.68, roughness: 0.15 });
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.92, 2.8, 32), liqMat);
    liq.position.y = 1.45; scene.add(liq);
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), metal(0xf97316, 0.7, 0.25));
    block.position.y = 1.2; scene.add(block);

    const lbl = spriteLabel('Asas Black (Kalorimeter)', '#f97316');
    lbl.position.set(0, 4.6, 0); lbl.scale.set(4.0, 0.62, 1);
    scene.add(lbl);

    const BL_C = [4200, 900, 450, 390];
    return (t) => {
      const idx = (typeof BL !== 'undefined') ? BL.i : Math.round(val('l-mat', 0));
      const m1 = (typeof BL !== 'undefined') ? BL.m1 : val('l-m1', 0.2);
      const m2 = (typeof BL !== 'undefined') ? BL.m2 : val('l-m2', 0.1);
      const T1 = (typeof BL !== 'undefined') ? BL.T1 : val('l-T1', 90);
      const T2 = (typeof BL !== 'undefined') ? BL.T2 : val('l-T2', 30);
      const tMix = (typeof BL !== 'undefined') ? BL.t : 0;

      const c1 = BL_C[idx] || 4200, c2 = 4200;
      const Tc = (m1 * c1 * T1 + m2 * c2 * T2) / Math.max(1, m1 * c1 + m2 * c2);
      const k = 1 - Math.exp(-tMix * 0.45);
      const Tcur = T2 + (Tc - T2) * k;

      block.visible = idx > 0;
      block.rotation.y = t * 0.4;
      const frac = Math.max(0, Math.min(1, (Tcur - 15) / 80));
      liqMat.color.setRGB(0.15 + frac * 0.85, 0.35 + (1 - frac) * 0.35, 0.9 - frac * 0.75);
      liqMat.emissive.setRGB(frac * 0.5, 0.15, (1 - frac) * 0.45);
      lbl.setText(tMix > 0.05 ? ('T air=' + Tcur.toFixed(1) + '°C → Tc=' + Tc.toFixed(1) + '°C') : ('T₁=' + T1 + '°C · T₂=' + T2 + '°C'));
    };
  }, { cam: { theta: 0.4, phi: 1.2, dist: 10.5, tx: 0, ty: 2.0, tz: 0 } });

  // 4. HUKUM I TERMODINAMIKA 3D (cv-tm)
  mount('cv-tm', ({ scene }) => {
    const cyl = Lab3D.glassCylinder(1.8, 5.0); cyl.position.y = 2.5; scene.add(cyl);
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.74, 0.38, 32), metal(0x94a3b8, 0.85, 0.2));
    scene.add(piston);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.0, 16), metal(0xcbd5e1, 0.9, 0.15));
    scene.add(rod);

    const atoms = Array.from({ length: 28 }, () => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), glow(0xf97316, 0.7));
      scene.add(m);
      return {
        m,
        x: (Math.random() - 0.5) * 2.4, y: 0.4 + Math.random() * 2.0, z: (Math.random() - 0.5) * 2.4,
        vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, vz: (Math.random() - 0.5) * 4
      };
    });

    const lbl = spriteLabel('Hukum I Termodinamika', '#38bdf8');
    lbl.position.set(0, 5.5, 0); lbl.scale.set(3.8, 0.62, 1);
    scene.add(lbl);

    return (t, dt) => {
      const xSim = (typeof TM !== 'undefined') ? TM.x : val('m-x', 40);
      const proc = (typeof TM !== 'undefined') ? TM.p : 'isobarik';
      const sProg = (typeof TM !== 'undefined') ? TM.s : 0;
      const V0 = 24.9;
      const isIsochoric = proc === 'isokhorik';
      const Vnow = isIsochoric ? V0 : (V0 + (xSim - V0) * sProg);
      const Pnow = isIsochoric ? (100 + (xSim - 100) * sProg) : (proc === 'isobarik' ? 100 : (100 * V0 / Math.max(5, Vnow)));

      const vFrac = Math.max(0.15, Math.min(0.95, Vnow / 55));
      const py = 1.2 + vFrac * 3.3;
      piston.position.y = py;
      rod.position.y = py + 1.1;
      atoms.forEach(a => {
        a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt;
        if (Math.hypot(a.x, a.z) > 1.45) { a.vx *= -1; a.vz *= -1; }
        if (a.y < 0.25) { a.y = 0.25; a.vy = Math.abs(a.vy); }
        if (a.y > py - 0.3) { a.y = py - 0.3; a.vy = -Math.abs(a.vy); }
        a.m.position.set(a.x, a.y, a.z);
      });
      lbl.setText(proc.toUpperCase() + (isIsochoric ? (' · V=24.9 L · P=' + Pnow.toFixed(0) + ' kPa') : (' · V=' + Vnow.toFixed(1) + ' L')));
    };
  }, { cam: { theta: 0.42, phi: 1.22, dist: 12, tx: 0, ty: 2.5, tz: 0 } });
})();
