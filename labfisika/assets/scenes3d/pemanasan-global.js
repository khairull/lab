/* 3D WebGL Scenes: PEMANASAN GLOBAL (Rumah Kaca, Data Iklim, Muka Laut 3 Wadah, Jejak Karbon)
   Sinkron 100% dengan GH, DT, ES, JK di pemanasan-global/index.html */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, metal, glass, glow, arrow, spriteLabel, glassCylinder } = Lab3D;

  /* 1. EFEK RUMAH KACA 3D (Bumi + Lapisan GRK + Sinar Matahari & IR + Mode Tanpa GRK) */
  mount('cv-gh', ({ scene }) => {
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(2.0, 36, 36),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.55, metalness: 0.15 })
    );
    earth.position.y = 2.5; scene.add(earth);

    const landMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 });
    [[0.75, 0.55, 1.75], [-1.05, 0.35, 1.6], [0.2, -0.65, 1.8], [-0.45, 1.1, 1.5]].forEach(([x, y, z]) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 16), landMat);
      p.position.set(x, y, z); p.scale.set(1.2, 0.8, 0.4); earth.add(p);
    });

    const atmoMat = glass(0xf59e0b, 0.22);
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(2.65, 32, 32), atmoMat);
    atmo.position.y = 2.5; scene.add(atmo);

    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 20), glow(0xfacc15, 1.4));
    sun.position.set(-4.6, 4.7, 0); scene.add(sun);

    // Animated 3D Solar (yellow) & Reflected/Trapped IR Heat (red) photons
    const phGeo = new THREE.SphereGeometry(0.095, 10, 8);
    const solMat = glow(0xfde047, 1.0);
    const irMat = glow(0xf43f5e, 1.1);
    const photons = [];
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(phGeo, solMat);
      scene.add(m);
      const a = ((i * 137.5) % 360) * Math.PI / 180;
      const zOff = ((i % 5) - 2) * 0.25;
      photons.push({ m, a, zOff, r: 2.05 + (i / 36) * 2.2, state: i % 2 === 0 ? 'in' : 'ir_out', seed: (i * 0.37) % 1 });
    }

    const lbl = spriteLabel('Efek Rumah Kaca 3D', '#f59e0b');
    lbl.position.set(0.4, 5.1, 0); lbl.scale.set(4.0, 0.62, 1);
    scene.add(lbl);

    const SIG = 5.67e-8;
    const calcEps = (C) => (C <= 0 ? 0 : Math.max(0, 0.78 + 0.073 * Math.log(C / 280)));
    const calcT = (C, a) => Math.pow((1 - a) * 340 / (SIG * (1 - calcEps(C) / 2)), 0.25) - 273.15;

    return (t, dt) => {
      const none = (typeof GH !== 'undefined') ? !!GH.none : false;
      const co2 = (typeof GH !== 'undefined') ? GH.C : val('g-c', 420);
      const alb = (typeof GH !== 'undefined') ? GH.a : val('g-a', 0.3);
      const eps = none ? 0 : calcEps(co2);
      const T = none ? calcT(1e-9, alb) : calcT(co2, alb);

      earth.rotation.y += dt * 0.35;
      atmo.visible = !none;
      const frac = Math.max(0, Math.min(1, (co2 - 180) / 820));
      atmoMat.opacity = 0.08 + frac * 0.36;
      atmoMat.color.setHex(frac > 0.45 ? 0xf97316 : 0x38bdf8);

      // Animate solar inward -> surface -> IR outward -> reflect back at atmo (r=2.65)
      for (let i = 0; i < photons.length; i++) {
        const p = photons[i];
        if (p.state === 'in') {
          p.m.material = solMat;
          p.r -= dt * 1.45;
          if (p.r <= 2.02) {
            p.r = 2.03;
            p.state = (p.seed < alb) ? 'sol_refl' : 'ir_out';
          }
        } else if (p.state === 'sol_refl') {
          p.m.material = solMat;
          p.r += dt * 1.5;
          if (p.r >= 4.4) { p.r = 4.3; p.state = 'in'; }
        } else if (p.state === 'ir_out') {
          p.m.material = irMat;
          p.r += dt * 1.25;
          if (!none && p.r >= 2.65 && p.r <= 2.78) {
            // Trap fraction eps bounces back toward Earth!
            if (((p.seed + t * 0.13) % 1) < eps) {
              p.state = 'ir_back';
            }
          }
          if (p.r >= 4.4) { p.r = 4.3; p.state = 'in'; }
        } else {
          // ir_back: reflected downward back to Earth's surface
          p.m.material = irMat;
          p.r -= dt * 1.25;
          if (p.r <= 2.02) {
            p.r = 2.03;
            p.state = 'ir_out';
          }
        }
        p.m.position.set(Math.cos(p.a) * p.r, 2.5 + Math.sin(p.a) * p.r, p.zOff);
      }
      lbl.setText((none ? 'Tanpa GRK' : ('CO₂ ' + co2 + ' ppm')) + ' · α=' + alb.toFixed(2) + ' · T=' + T.toFixed(1) + '°C');
    };
  }, { cam: { theta: 0.35, phi: 1.24, dist: 10.6, tx: 0, ty: 2.6, tz: 0 }, floor: false });

  /* 2. MEMBACA DATA IKLIM 3D (1960..2024 + Proyeksi 2100 sesuai DT.y & DT.s) */
  mount('cv-dt', ({ scene }) => {
    const yrs = [1960, 1970, 1980, 1990, 2000, 2010, 2020, 2024];
    const co2Vals = [316.9, 325.7, 338.8, 354.4, 369.7, 389.9, 414.2, 424.6];
    const bars = yrs.map((yr, i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1, 0.62), glow(0x38bdf8, 0.35));
      b.position.set(-3.3 + i * 0.85, 0.5, 0); b.castShadow = true;
      scene.add(b); return b;
    });
    const projBar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1, 0.75), glow(0xf59e0b, 0.7));
    projBar.position.set(3.75, 0.5, 0); projBar.castShadow = true;
    scene.add(projBar);

    const lbl = spriteLabel('Data Iklim 1960–2024', '#38bdf8');
    lbl.position.set(0.2, 4.7, 0); lbl.scale.set(4.0, 0.62, 1);
    scene.add(lbl);

    const SKEN_COLS = [0x16a34a, 0xf59e0b, 0xdc2626];
    const SKEN_T = ['+1,8°C', '+2,7°C', '+4,4°C'];

    return () => {
      const yr = (typeof DT !== 'undefined') ? DT.y : val('d-y', 2024);
      const sk = (typeof DT !== 'undefined') ? DT.s : Math.round(val('d-s', 1));
      bars.forEach((b, i) => {
        const h = 0.8 + ((co2Vals[i] - 300) / 140) * 2.8;
        b.scale.y = h; b.position.y = h / 2;
        const active = yrs[i] <= yr;
        b.material.emissiveIntensity = active ? 0.75 : 0.12;
        b.material.color.setHex(active ? (i >= 6 ? 0xf97316 : 0x38bdf8) : 0x334155);
      });
      const ph = 1.6 + sk * 1.15;
      projBar.scale.y = ph; projBar.position.y = ph / 2;
      projBar.material.color.setHex(SKEN_COLS[sk] || 0xf59e0b);
      projBar.material.emissive.setHex(SKEN_COLS[sk] || 0xf59e0b);
      lbl.setText('Tahun ' + yr + ' · Proyeksi 2100: ' + (SKEN_T[sk] || '+2,7°C'));
    };
  }, { cam: { theta: 0.35, phi: 1.2, dist: 11.5, tx: 0.2, ty: 2.0, tz: 0 } });

  /* 3. KENAIKAN MUKA LAUT 3D (3 Wadah: A Es Terapung, B Es Daratan, C Air Dipanaskan) */
  mount('cv-es', ({ scene }) => {
    const xs = [-3.0, 0, 3.0];
    const waters = [];

    xs.forEach((x, i) => {
      const cyl = glassCylinder(1.15, 3.4);
      cyl.position.set(x, 1.85, 0);
      scene.add(cyl);

      const wMat = glass(i === 2 ? 0x38bdf8 : 0x0ea5e9, 0.55);
      const wat = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 1, 28), wMat);
      wat.position.set(x, 0.8, 0);
      scene.add(wat);
      waters.push({ mesh: wat, mat: wMat });

      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.17, 0.032, 8, 36), glow(0xef4444, 0.85));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(x, i === 0 ? 1.85 : 1.7, 0);
      scene.add(ring);
    });

    const iceA = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), glass(0xe0f2fe, 0.85));
    iceA.position.set(-3.0, 1.8, 0);
    scene.add(iceA);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.2, 12), metal(0x78716c, 0.4, 0.7));
    pillar.position.set(0, 1.25, 0);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 1.2), metal(0xa16207, 0.3, 0.7));
    shelf.position.set(0, 2.35, 0);
    const iceB = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), glass(0xe0f2fe, 0.85));
    iceB.position.set(0, 2.85, 0);
    scene.add(pillar, shelf, iceB);

    const heater = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.28, 28), glow(0xe11d48, 0.2));
    heater.position.set(3.0, 0.14, 0);
    scene.add(heater);

    const lblA = spriteLabel('A: +0,0 mm', '#38bdf8');
    lblA.position.set(-3.0, 4.1, 0); lblA.scale.set(2.4, 0.48, 1);
    const lblB = spriteLabel('B: +0,0 mm', '#f59e0b');
    lblB.position.set(0, 4.1, 0); lblB.scale.set(2.4, 0.48, 1);
    const lblC = spriteLabel('C: +0,00 mm', '#ef4444');
    lblC.position.set(3.0, 4.1, 0); lblC.scale.set(2.4, 0.48, 1);
    scene.add(lblA, lblB, lblC);

    return () => {
      const f = (typeof ES !== 'undefined') ? ES.f : val('e-f', 0);
      const dT = (typeof ES !== 'undefined') ? ES.dT : val('e-dT', 0);

      const hA = 1.70;
      const hB = 1.55 + f * 0.55;
      const dCmm = 1000 * 2.1e-4 * dT / 100 * 10;
      const hC = 1.55 + (dCmm / 10) * 0.55 * 3;

      waters[0].mesh.scale.y = hA; waters[0].mesh.position.y = 0.15 + hA / 2;
      waters[1].mesh.scale.y = hB; waters[1].mesh.position.y = 0.15 + hB / 2;
      waters[2].mesh.scale.y = hC; waters[2].mesh.position.y = 0.15 + hC / 2;
      waters[2].mat.color.setRGB(0.06 + (dT / 20) * 0.85, 0.55 - (dT / 20) * 0.2, 0.85 - (dT / 20) * 0.6);

      const sIce = Math.cbrt(Math.max(0.001, 1 - f));
      iceA.visible = f < 0.99; iceA.scale.setScalar(sIce); iceA.position.y = 0.15 + hA - 0.1 * sIce;
      iceB.visible = f < 0.99; iceB.scale.setScalar(sIce); iceB.position.y = 2.44 + 0.425 * sIce;

      heater.material.emissiveIntensity = dT > 0 ? (0.4 + (dT / 20) * 1.4) : 0.1;

      lblA.setText('A: +0,0 mm');
      lblB.setText('B: +' + (f * 10).toFixed(1).replace('.', ',') + ' mm');
      lblC.setText('C: +' + dCmm.toFixed(2).replace('.', ',') + ' mm');
    };
  }, { cam: { theta: 0.12, phi: 1.28, dist: 11.2, tx: 0, ty: 2.1, tz: 0 } });

  /* 4. JEJAK KARBON 3D (Transportasi sesuai Moda j-m + Emisi CO2 + Pohon Penyerap) */
  const MODA_F = [0.17, 0.057, 0.08, 0.03, 0.02, 0];
  const MODA_N = ['Mobil pribadi', 'Mobil berbagi', 'Motor', 'Bus', 'Kereta/KRL', 'Sepeda/Jalan'];
  const MODA_C = [0xdc2626, 0xf97316, 0xf59e0b, 0x0284c7, 0x7c3aed, 0x16a34a];

  mount('cv-jk', ({ scene }) => {
    const tireMat = metal(0x1e293b, 0.2, 0.85);
    const rimMat = metal(0xe2e8f0, 0.85, 0.2);
    const winMat = glass(0xbae6fd, 0.55);
    const headMat = glow(0xfef08a, 0.9);

    function makeWheel(r, w) {
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 20), tireMat);
      tire.rotation.x = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, w + 0.02, 16), rimMat);
      rim.rotation.x = Math.PI / 2;
      wg.add(tire, rim);
      return wg;
    }

    // 1. Mobil (Pribadi / Berbagi)
    const carGrp = new THREE.Group();
    const carBodyMat = metal(0xdc2626, 0.6, 0.25);
    const carChassis = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.52, 1.25), carBodyMat);
    carChassis.position.y = 0.52; carChassis.castShadow = true;
    const carCabin = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.48, 1.12), carBodyMat);
    carCabin.position.set(-0.1, 0.98, 0); carCabin.castShadow = true;
    const carGlass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.36, 1.14), winMat);
    carGlass.position.set(-0.1, 0.98, 0);
    const carHL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.22), headMat);
    carHL.position.set(1.25, 0.54, 0.38);
    const carHL2 = carHL.clone(); carHL2.position.z = -0.38;
    carGrp.add(carChassis, carCabin, carGlass, carHL, carHL2);
    [[-0.78, 0.28, 0.62], [0.78, 0.28, 0.62], [-0.78, 0.28, -0.62], [0.78, 0.28, -0.62]].forEach(([x, y, z]) => {
      const w = makeWheel(0.28, 0.18); w.position.set(x, y, z); carGrp.add(w);
    });
    carGrp.position.set(-2.4, 0, 0);
    scene.add(carGrp);

    // 2. Bus / Kereta
    const busGrp = new THREE.Group();
    const busBodyMat = metal(0x0284c7, 0.55, 0.3);
    const busBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.28, 1.32), busBodyMat);
    busBody.position.y = 0.94; busBody.castShadow = true;
    const busWin = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.45, 1.35), winMat);
    busWin.position.set(0.05, 1.16, 0);
    const busFront = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 1.16), winMat);
    busFront.position.set(1.71, 1.12, 0);
    const busHL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.22), headMat);
    busHL.position.set(1.71, 0.52, 0.42);
    const busHL2 = busHL.clone(); busHL2.position.z = -0.42;
    busGrp.add(busBody, busWin, busFront, busHL, busHL2);
    [[-1.05, 0.32, 0.66], [1.05, 0.32, 0.66], [-1.05, 0.32, -0.66], [1.05, 0.32, -0.66]].forEach(([x, y, z]) => {
      const w = makeWheel(0.32, 0.2); w.position.set(x, y, z); busGrp.add(w);
    });
    busGrp.position.set(-2.4, 0, 0);
    scene.add(busGrp);

    // 3. Sepeda Motor
    const motoGrp = new THREE.Group();
    const motoFrame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.28, 0.32), metal(0xf59e0b, 0.65, 0.25));
    motoFrame.position.set(0, 0.62, 0);
    const motoSeat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 0.34), tireMat);
    motoSeat.position.set(-0.22, 0.82, 0);
    const motoFork = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 10), rimMat);
    motoFork.position.set(0.55, 0.66, 0); motoFork.rotation.z = 0.35;
    const motoBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.68, 10), rimMat);
    motoBar.rotation.x = Math.PI / 2; motoBar.position.set(0.42, 0.96, 0);
    const motoHL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), headMat);
    motoHL.position.set(0.62, 0.85, 0);
    const mw1 = makeWheel(0.32, 0.14); mw1.position.set(-0.62, 0.32, 0);
    const mw2 = makeWheel(0.32, 0.14); mw2.position.set(0.65, 0.32, 0);
    motoGrp.add(motoFrame, motoSeat, motoFork, motoBar, motoHL, mw1, mw2);
    motoGrp.position.set(-2.3, 0, 0);
    scene.add(motoGrp);

    // 4. Sepeda
    const bikeGrp = new THREE.Group();
    const bikeMat = metal(0x16a34a, 0.65, 0.25);
    function makeSpokedWheel(x) {
      const wg = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 10, 28), tireMat);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 10), rimMat);
      hub.rotation.x = Math.PI / 2;
      wg.add(rim, hub);
      wg.position.set(x, 0.36, 0);
      return wg;
    }
    const bw1 = makeSpokedWheel(-0.68), bw2 = makeSpokedWheel(0.68);
    const bBar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), bikeMat);
    bBar1.rotation.z = Math.PI / 2 - 0.15; bBar1.position.set(0, 0.72, 0);
    const bBar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), bikeMat);
    bBar2.rotation.z = 0.28; bBar2.position.set(-0.18, 0.65, 0);
    const bFork = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), bikeMat);
    bFork.rotation.z = 0.25; bFork.position.set(0.56, 0.66, 0);
    const bSeat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.16), tireMat);
    bSeat.position.set(-0.28, 1.0, 0);
    const bHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.56, 8), rimMat);
    bHandle.rotation.x = Math.PI / 2; bHandle.position.set(0.46, 0.98, 0);
    bikeGrp.add(bw1, bw2, bBar1, bBar2, bFork, bSeat, bHandle);
    bikeGrp.position.set(-2.3, 0, 0);
    scene.add(bikeGrp);

    const clouds = Array.from({ length: 6 }, (_, i) => {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 14), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 }));
      c.position.set(-4.0 - i * 0.3, 1.0 + i * 0.4, (i % 2 - 0.5) * 0.4);
      scene.add(c); return c;
    });

    const trees = Array.from({ length: 8 }, (_, i) => {
      const tg = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.75, 10), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      trunk.position.y = 0.375;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.5, 12), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
      crown.position.y = 1.3;
      tg.add(trunk, crown);
      tg.position.set(0.8 + (i % 4) * 1.15, 0, (Math.floor(i / 4) - 0.5) * 1.6);
      scene.add(tg); return tg;
    });

    const lbl = spriteLabel('Jejak Karbon 3D', '#38bdf8');
    lbl.position.set(0, 3.8, 0); lbl.scale.set(4.0, 0.62, 1);
    scene.add(lbl);

    return (t) => {
      const d = val('j-d', 10), n = val('j-n', 200);
      const m = Math.max(0, Math.min(5, Math.round(val('j-m', 0))));
      const f = MODA_F[m];
      const kgYr = d * 2 * n * f;
      const nTrees = Math.ceil(kgYr / 22);

      carGrp.visible = (m === 0 || m === 1);
      carBodyMat.color.setHex(MODA_C[m]);
      motoGrp.visible = (m === 2);
      busGrp.visible = (m === 3 || m === 4);
      busBodyMat.color.setHex(MODA_C[m]);
      bikeGrp.visible = (m === 5);

      const smokeScale = f === 0 ? 0 : Math.max(0.35, Math.min(1.4, (kgYr / 1000) * 0.9));
      clouds.forEach((c, i) => {
        c.visible = f > 0;
        c.scale.setScalar(smokeScale * (0.7 + 0.2 * Math.sin(t * 2 + i)));
        c.position.y = 0.8 + ((t * 0.6 + i * 0.4) % 2.4);
      });

      const visTrees = f === 0 ? 0 : Math.max(1, Math.min(8, Math.ceil(nTrees / 4)));
      trees.forEach((tr, i) => { tr.visible = i < visTrees; });

      lbl.setText(MODA_N[m] + ' · ' + Math.round(kgYr) + ' kg CO₂/thn (' + nTrees + ' pohon)');
    };
  }, { cam: { theta: 0.38, phi: 1.2, dist: 11.5, tx: 0, ty: 1.7, tz: 0 } });
})();
