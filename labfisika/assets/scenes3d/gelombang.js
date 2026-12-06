/* 3D WebGL Scenes: GELOMBANG & BUNYI
   Sinkron 100% dengan state GB, ST, DP, TI di gelombang/index.html */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, metal, glass, glow, spriteLabel } = Lab3D;

  /* 1. GELOMBANG BERJALAN 3D (Transversal & Longitudinal, sinkron dengan GB) */
  mount('cv-gb', ({ scene }) => {
    const N = 44;
    const spheres = Array.from({ length: N }, (_, i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), glow(i % 5 === 0 ? 0xf97316 : 0x38bdf8, 0.6));
      s.position.set(-5.5 + (i / (N - 1)) * 11, 2.2, 0);
      scene.add(s); return s;
    });

    const lbl = spriteLabel('Gelombang Berjalan', '#38bdf8');
    lbl.position.set(0, 4.4, 0); lbl.scale.set(4.2, 0.62, 1);
    scene.add(lbl);

    return (t) => {
      const hasG = typeof GB !== 'undefined';
      const A = hasG ? GB.A : val('w-A', 6);     // 2..10 cm
      const f = hasG ? GB.f : val('w-f', 1);     // 0.5..3 Hz
      const v = hasG ? GB.v : val('w-v', 2);     // 1..6 m/s
      const curT = hasG ? GB.t : t;
      const isLon = hasG ? !!GB.lon : false;

      const lam = Math.max(0.4, v / Math.max(0.2, f));
      const k = (Math.PI * 2) / lam, w = Math.PI * 2 * f;
      const ampVis = (A / 10) * 1.55;

      spheres.forEach((s, i) => {
        const xReal = (i / (N - 1)) * 8;
        const xBase = -5.5 + (i / (N - 1)) * 11;
        const ph = xReal > v * curT ? 0 : Math.sin(k * xReal - w * curT);
        if (isLon) {
          s.position.set(xBase + ampVis * 0.38 * ph, 2.2, 0);
        } else {
          s.position.set(xBase, 2.2 + ampVis * ph, 0);
        }
      });
      lbl.setText((isLon ? 'Longitudinal' : 'Transversal') + ' · λ=' + lam.toFixed(2) + 'm · A=' + A + 'cm');
    };
  }, { cam: { theta: 0.18, phi: 1.28, dist: 12.5, tx: 0, ty: 2.1, tz: 0 } });

  /* 2. GELOMBANG STASIONER 3D (DAWAI + SIMPUL & PERUT, sinkron dengan ST) */
  const NADA_NAMES = ['Nada dasar', 'Nada atas 1', 'Nada atas 2', 'Nada atas 3', 'Nada atas 4', 'Nada atas 5'];
  mount('cv-st', ({ scene }) => {
    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.2, 16), metal(0x64748b, 0.8, 0.25));
    postL.position.set(-5, 1.6, 0); scene.add(postL);
    const postR = postL.clone(); postR.position.x = 5; scene.add(postR);

    const N = 48;
    const beads = Array.from({ length: N }, (_, i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), glow(0x38bdf8, 0.65));
      s.position.set(-5 + (i / (N - 1)) * 10, 2.4, 0);
      scene.add(s); return s;
    });

    const lbl = spriteLabel('Gelombang Stasioner', '#38bdf8');
    lbl.position.set(0, 4.4, 0); lbl.scale.set(4.2, 0.62, 1);
    scene.add(lbl);

    return (t) => {
      const hasS = typeof ST !== 'undefined';
      const n = hasS ? ST.n : Math.round(val('s-n', 1));
      const L = hasS ? ST.L : val('s-L', 0.64);
      const v = hasS ? ST.v : val('s-v', 320);

      const halfSpan = 2.6 + (L / 1.0) * 2.6;
      postL.position.x = -halfSpan;
      postR.position.x = halfSpan;

      const freq = (n * v) / (2 * L);
      const omegaVis = 4 + n * 2.5;
      beads.forEach((b, i) => {
        const u = i / (N - 1);
        b.position.x = -halfSpan + u * (halfSpan * 2);
        b.position.y = 2.4 + 1.25 * Math.sin(n * Math.PI * u) * Math.cos(t * omegaVis);
      });
      lbl.setText('n=' + n + ' (' + (NADA_NAMES[n - 1] || '') + ') · f=' + Math.round(freq) + ' Hz');
    };
  }, { cam: { theta: 0.22, phi: 1.28, dist: 12.5, tx: 0, ty: 2.2, tz: 0 } });

  /* 3. EFEK DOPPLER 3D (AMBULANS SERIUS + PENGAMAT + MUKA GELOMBANG ASLI DP.fronts) */
  mount('cv-dp', ({ scene }) => {
    // Road + lane markings
    const road = new THREE.Mesh(new THREE.BoxGeometry(16, 0.12, 3.0), metal(0x1e293b, 0.2, 0.85));
    road.position.y = 0.06; road.receiveShadow = true; scene.add(road);
    for (let i = -7; i <= 7; i += 1.8) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.13, 0.12), glow(0xf8fafc, 0.25));
      dash.position.set(i, 0.065, 0); scene.add(dash);
    }

    // Detailed 3D Ambulance
    const amb = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.15 });
    const tireMat = metal(0x0f172a, 0.2, 0.85);
    const rimMat = metal(0xe2e8f0, 0.85, 0.2);
    const winMat = glass(0x38bdf8, 0.6);
    const redMat = glow(0xef4444, 0.6);
    const blueLightMat = glow(0x3b82f6, 1.3);
    const redLightMat = glow(0xef4444, 1.3);

    // Rear medical box + Front sloped cab
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.05, 1.18), whiteMat);
    box.position.set(-0.35, 0.78, 0); box.castShadow = true;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.78, 1.12), whiteMat);
    cab.position.set(0.92, 0.64, 0); cab.castShadow = true;
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 1.1), whiteMat);
    hood.position.set(1.38, 0.48, 0); hood.castShadow = true;
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 1.02), winMat);
    windshield.position.set(1.33, 0.82, 0); windshield.rotation.z = 0.25;
    const sideWinL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 1.15), winMat);
    sideWinL.position.set(0.95, 0.8, 0);

    // Red stripe + Red Cross (+) on both sides
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 1.2), redMat);
    stripe.position.set(0.1, 0.56, 0);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 1.21), redMat);
    crossH.position.set(-0.35, 0.96, 0);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 1.21), redMat);
    crossV.position.set(-0.35, 0.96, 0);

    // Roof Lightbar (Red + Blue strobing sirens)
    const barBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.78), metal(0x334155, 0.6, 0.3));
    barBase.position.set(0.85, 1.08, 0);
    const beaconR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.34), redLightMat);
    beaconR.position.set(0.85, 1.18, 0.22);
    const beaconB = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.34), blueLightMat);
    beaconB.position.set(0.85, 1.18, -0.22);

    // Headlights & Taillights
    const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.2), glow(0xfef08a, 1.2));
    hl1.position.set(1.61, 0.48, 0.36);
    const hl2 = hl1.clone(); hl2.position.z = -0.36;
    const tl1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.18), redMat);
    tl1.position.set(-1.28, 0.55, 0.42);
    const tl2 = tl1.clone(); tl2.position.z = -0.42;

    amb.add(box, cab, hood, windshield, sideWinL, stripe, crossH, crossV, barBase, beaconR, beaconB, hl1, hl2, tl1, tl2);
    [[-0.78, 0.24, 0.6], [1.05, 0.24, 0.6], [-0.78, 0.24, -0.6], [1.05, 0.24, -0.6]].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 20), tireMat);
      w.rotation.x = Math.PI / 2; w.position.set(wx, wy, wz);
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.18, 14), rimMat);
      r.rotation.x = Math.PI / 2; r.position.set(wx, wy, wz);
      amb.add(w, r);
    });
    scene.add(amb);

    // Observer person standing on sidewalk
    const obs = new THREE.Group();
    const obsLegs = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.7, 12), metal(0x1e293b, 0.3, 0.7));
    obsLegs.position.y = 0.35;
    const obsBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.7, 14), metal(0x10b981, 0.4, 0.5));
    obsBody.position.y = 1.0;
    const obsHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), metal(0xfde68a, 0.2, 0.6));
    obsHead.position.y = 1.55;
    obs.add(obsLegs, obsBody, obsHead);
    obs.position.set(1.7, 0, 1.65);
    scene.add(obs);

    // Pool of 28 wavefront rings synced directly to DP.fronts
    const rings = Array.from({ length: 28 }, () => {
      const m = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
      const r = new THREE.Mesh(new THREE.RingGeometry(0.96, 1.0, 48), m);
      r.rotation.x = -Math.PI / 2; r.position.y = 0.14;
      r.visible = false;
      scene.add(r);
      return { mesh: r, mat: m };
    });

    const lbl = spriteLabel('Efek Doppler 3D', '#38bdf8');
    lbl.position.set(0, 3.6, 0); lbl.scale.set(4.4, 0.62, 1);
    scene.add(lbl);

    return (t) => {
      const hasD = typeof DP !== 'undefined';
      const f = hasD ? DP.f : val('d-f', 680);
      const vs = hasD ? DP.vs : val('d-vs', 20);
      const vp = hasD ? DP.vp : val('d-vp', 0);
      const run = hasD ? DP.run : false;
      const tSim = hasD ? DP.t : 0;
      const wRef = (typeof dpW !== 'undefined' && dpW > 100) ? dpW : 640;
      const scl = (typeof SCL !== 'undefined') ? SCL : 1.15;

      const xsPx = 60 + vs * scl * tSim;
      const xpPx = wRef * 0.66 - vp * scl * tSim;
      const ax = -5.4 + (xsPx / wRef) * 10.8;
      const ox = -5.4 + (xpPx / wRef) * 10.8;
      amb.position.x = ax;
      obs.position.x = ox;

      // Alternate red/blue emergency strobe
      if (run) {
        const s = Math.sin(t * 18) > 0;
        redLightMat.emissiveIntensity = s ? 2.0 : 0.25;
        blueLightMat.emissiveIntensity = s ? 0.25 : 2.0;
      } else {
        redLightMat.emissiveIntensity = 0.4;
        blueLightMat.emissiveIntensity = 0.4;
      }

      const fronts = (hasD && DP.fronts) ? DP.fronts : [];
      for (let i = 0; i < rings.length; i++) {
        if (i < fronts.length) {
          const fr = fronts[fronts.length - 1 - i];
          const radWorld = ((tSim - fr.t0) * 340 * scl / wRef) * 10.8;
          if (radWorld > 0.1 && radWorld < 14) {
            rings[i].mesh.visible = true;
            rings[i].mesh.position.x = -5.4 + (fr.x / wRef) * 10.8;
            rings[i].mesh.scale.setScalar(radWorld);
            rings[i].mat.opacity = Math.max(0.08, 0.75 - radWorld / 14);
          } else {
            rings[i].mesh.visible = false;
          }
        } else {
          rings[i].mesh.visible = false;
        }
      }

      const fA = f * (340 + vp) / (340 - vs);
      const fB = f * (340 - vp) / (340 + vs);
      const appr = xsPx < xpPx;
      lbl.setText((tSim === 0 ? 'Siap' : (appr ? 'MENDEKAT ' + Math.round(fA) + ' Hz' : 'MENJAUH ' + Math.round(fB) + ' Hz')) + ' (f₀=' + f + 'Hz)');
    };
  }, { cam: { theta: 0.25, phi: 1.05, dist: 13.5, tx: 0, ty: 1.1, tz: 0 } });

  /* 4. INTENSITAS & TARAF INTENSITAS BUNYI 3D (Speaker Studio + Orang Pendengar + dB Meter) */
  const NLIST_3D = [1, 2, 5, 10, 20, 50, 100];
  mount('cv-ti', ({ scene }) => {
    // Speaker cabinet with woofer & tweeter
    const spkGrp = new THREE.Group();
    const spk = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.1, 1.25), metal(0x1e293b, 0.5, 0.4));
    spk.position.y = 1.05; spk.castShadow = true;
    const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.25, 0.18, 24), metal(0x475569, 0.7, 0.3));
    woofer.rotation.z = -Math.PI / 2; woofer.position.set(0.62, 0.85, 0);
    const tweeter = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.14, 20), metal(0x94a3b8, 0.8, 0.25));
    tweeter.rotation.z = -Math.PI / 2; tweeter.position.set(0.62, 1.65, 0);
    spkGrp.add(spk, woofer, tweeter);
    spkGrp.position.set(-4.5, 0, 0);
    scene.add(spkGrp);

    // 3D Listener Person facing the speaker, holding a dB meter
    const listener = new THREE.Group();
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.8, 12), metal(0x1e293b, 0.2, 0.8));
    legL.position.set(0, 0.4, 0.14);
    const legR = legL.clone(); legR.position.z = -0.14;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.78, 16), metal(0x0284c7, 0.35, 0.55));
    torso.position.y = 1.18; torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 16), metal(0xfde68a, 0.15, 0.6));
    head.position.y = 1.82; head.castShadow = true;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.52, 10), metal(0x0284c7, 0.35, 0.55));
    arm.rotation.z = Math.PI / 2 - 0.35; arm.position.set(-0.28, 1.32, 0.22);
    const dbMeter = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.18), glow(0x38bdf8, 0.8));
    dbMeter.position.set(-0.52, 1.44, 0.22);
    listener.add(legL, legR, torso, head, arm, dbMeter);
    scene.add(listener);

    const waves = Array.from({ length: 6 }, (_, i) => {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.04, 10, 32), glow(0x38bdf8, 0.7));
      w.rotation.y = Math.PI / 2; w.position.y = 1.25;
      scene.add(w); return { mesh: w, ph: i / 6 };
    });

    const lbl = spriteLabel('Intensitas & dB 3D', '#38bdf8');
    lbl.position.set(0, 3.8, 0); lbl.scale.set(4.2, 0.62, 1);
    scene.add(lbl);

    return (t) => {
      const hasT = typeof TI !== 'undefined';
      const p = hasT ? TI.p : val('i-P', -5);
      const n = hasT ? TI.n : NLIST_3D[Math.round(val('i-n', 0))] || 1;
      const r = hasT ? TI.r : val('i-r', 1);

      listener.position.x = -3.0 + ((r - 1) / 19) * 8.0;
      const vib = 1 + 0.06 * Math.sin(t * 28);
      woofer.scale.set(vib, 1, vib);

      waves.forEach(w => {
        const u = (w.ph + t * 0.75) % 1;
        w.mesh.position.x = -3.6 + u * 8.8;
        w.mesh.scale.setScalar(0.5 + u * 2.2);
      });

      const Ptot = n * Math.pow(10, p);
      const I = Ptot / (4 * Math.PI * r * r);
      const TI_dB = 10 * Math.log10(Math.max(1e-12, I) / 1e-12);
      lbl.setText('n=' + n + ' · r=' + r + 'm · TI=' + TI_dB.toFixed(1) + ' dB');
    };
  }, { cam: { theta: 0.32, phi: 1.2, dist: 12.5, tx: 0, ty: 1.4, tz: 0 } });
})();
