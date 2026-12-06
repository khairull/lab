/* =========================================================================
   LAB FISIKA 3D WEBGL — FISIKA MODERN (Kelas XII)
   4 Simulasi 3D: Efek Fotolistrik, Relativitas Khusus, Peluruhan Radioaktif, Energi Ikat Inti
   ========================================================================= */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, metal, glass, glow, spriteLabel } = Lab3D;

  function wavelengthToHex(nm) {
    if (nm < 380) return 0xa855f7;
    if (nm < 450) return 0x6366f1;
    if (nm < 495) return 0x3b82f6;
    if (nm < 570) return 0x22c55e;
    if (nm < 590) return 0xeab308;
    if (nm < 620) return 0xf97316;
    return 0xef4444;
  }

  /* 1. EFEK FOTOLISTRIK (cv-ft) — ft-m adalah indeks 0..4! */
  const FT_PHI = [2.14, 2.28, 2.87, 4.30, 4.70];
  const FT_NAMES = ['Cesium', 'Natrium', 'Kalsium', 'Seng', 'Tembaga'];

  mount('cv-ft', ({ scene }) => {
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 6.4, 32, 1, true),
      glass(0xbae6fd, 0.2)
    );
    tube.rotation.z = Math.PI / 2; tube.position.y = 2.1;
    scene.add(tube);

    const cathode = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.22, 28), metal(0x94a3b8, 0.85, 0.2));
    cathode.rotation.z = Math.PI / 2; cathode.position.set(-2.5, 2.1, 0);
    const anode = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.22, 28), metal(0xd97706, 0.8, 0.25));
    anode.rotation.z = Math.PI / 2; anode.position.set(2.5, 2.1, 0);
    const cLbl = spriteLabel('Katoda', '#cbd5e1'); cLbl.position.set(-2.5, 0.65, 0); cLbl.scale.set(1.5, 0.36, 1);
    const aLbl = spriteLabel('Anoda (+)', '#fbbf24'); aLbl.position.set(2.5, 0.65, 0); aLbl.scale.set(1.6, 0.36, 1);
    scene.add(cathode, anode, cLbl, aLbl);

    const photons = [], phMat = glow(0xa855f7, 1.0);
    for (let i = 0; i < 10; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), phMat);
      scene.add(p);
      photons.push({ m: p, off: i / 10, dy: (Math.random() - 0.5) * 0.9, dz: (Math.random() - 0.5) * 0.9 });
    }

    const electrons = [], eMat = glow(0x38bdf8, 1.0);
    for (let i = 0; i < 14; i++) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), eMat);
      scene.add(e);
      electrons.push({ m: e, off: i / 14, dy: (Math.random() - 0.5) * 1.1, dz: (Math.random() - 0.5) * 1.1 });
    }

    const lbl = spriteLabel('Tabung Fotolistrik 3D', '#a855f7');
    lbl.position.set(0, 4.25, 0); lbl.scale.set(4.8, 0.62, 1);
    scene.add(lbl);

    return (t) => {
      const idx = Math.max(0, Math.min(4, Math.round(val('ft-m', 1))));
      const lam = val('ft-l', 400), inten = val('ft-I', 50);
      const phi = FT_PHI[idx];
      const Eph = 1240 / Math.max(100, lam);
      const Ek = Eph - phi;

      const col = wavelengthToHex(lam);
      phMat.color.setHex(col); phMat.emissive.setHex(col);

      const nActivePh = inten <= 0 ? 0 : Math.max(2, Math.round((inten / 100) * photons.length));
      for (let i = 0; i < photons.length; i++) {
        const p = photons[i];
        p.m.visible = i < nActivePh;
        const u = (t * 0.7 + p.off) % 1;
        p.m.position.set(0.6 - u * 3.1, 3.8 - u * 1.7 + p.dy * 0.4, p.dz * 0.4);
      }

      const emit = Ek > 0 && inten > 0;
      const nActiveE = emit ? Math.max(2, Math.round((inten / 100) * electrons.length)) : 0;
      const spd = 0.4 + Math.min(1.6, Math.max(0, Ek) * 0.45);
      for (let i = 0; i < electrons.length; i++) {
        const e = electrons[i];
        e.m.visible = i < nActiveE;
        const u = (t * spd + e.off) % 1;
        e.m.position.set(-2.35 + u * 4.75, 2.1 + e.dy, e.dz);
      }
      lbl.setText(FT_NAMES[idx] + ' (φ=' + phi + 'eV) · E_f=' + Eph.toFixed(2) + 'eV · ' + (emit ? 'Ek=' + Ek.toFixed(2) + 'eV' : 'Tidak ada elektron!'));
    };
  }, { cam: { theta: 0.28, phi: 1.18, dist: 10.4, tx: 0, ty: 2.1, tz: 0 } });

  /* 2. RELATIVITAS KHUSUS (cv-rl) — Kontraksi Panjang & Dilatasi Waktu */
  mount('cv-rl', ({ scene }) => {
    const ship = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 3.8, 24), metal(0xe2e8f0, 0.75, 0.2));
    hull.rotation.z = -Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.3, 24), metal(0xef4444, 0.6, 0.3));
    nose.rotation.z = -Math.PI / 2; nose.position.x = 2.55;
    const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.6, 20), glow(0x38bdf8, 1.0));
    engine.rotation.z = -Math.PI / 2; engine.position.x = -2.15;
    const finTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.1), metal(0x0284c7, 0.6, 0.3));
    finTop.position.set(-1.2, 0.75, 0);
    const finBot = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.1), metal(0x0284c7, 0.6, 0.3));
    finBot.position.set(-1.2, -0.75, 0);
    ship.add(hull, nose, engine, finTop, finBot);
    ship.position.y = 2.35;
    scene.add(ship);

    const ghost = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 1.3, 1.3),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.3 })
    );
    ghost.position.y = 2.35;
    scene.add(ghost);

    const stars = [];
    for (let i = 0; i < 36; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.05), glow(0xbae6fd, 0.9));
      s.position.set((Math.random() - 0.5) * 18, 0.6 + Math.random() * 4.5, (Math.random() - 0.5) * 9);
      scene.add(s); stars.push(s);
    }

    const lbl = spriteLabel('Kontraksi Panjang & Dilatasi Waktu', '#38bdf8');
    lbl.position.set(0, 4.45, 0); lbl.scale.set(5.2, 0.62, 1);
    const tEarthLbl = spriteLabel('Jam Bumi: 0.0 s', '#86efac');
    tEarthLbl.position.set(-2.2, 0.65, 1.2); tEarthLbl.scale.set(2.3, 0.42, 1);
    const tShipLbl = spriteLabel('Jam Roket: 0.0 s', '#fde047');
    tShipLbl.position.set(2.2, 0.65, 1.2); tShipLbl.scale.set(2.3, 0.42, 1);
    scene.add(lbl, tEarthLbl, tShipLbl);

    let tEarth = 0, tShip = 0, lastBeta = -1;
    return (t, dt) => {
      const beta = Math.max(0, Math.min(0.99, val('rl-v', 0.8)));
      const L0 = val('rl-L', 100);
      if (Math.abs(beta - lastBeta) > 1e-4) { tEarth = 0; tShip = 0; lastBeta = beta; }
      const gamma = 1 / Math.sqrt(Math.max(0.005, 1 - beta * beta));
      const invG = 1 / gamma;

      tEarth += dt;
      tShip += dt * invG;
      ship.scale.set(invG, 1, 1);
      ship.position.y = 2.35 + 0.08 * Math.sin(t * 3);

      const starSpd = 2 + beta * 24;
      for (let i = 0; i < stars.length; i++) {
        stars[i].position.x -= dt * starSpd;
        stars[i].scale.x = 0.4 + beta * 3.5;
        if (stars[i].position.x < -9) stars[i].position.x = 9;
      }
      tEarthLbl.setText('Jam Bumi: ' + tEarth.toFixed(1) + ' s');
      tShipLbl.setText('Jam Roket: ' + tShip.toFixed(1) + ' s');
      lbl.setText('v=' + beta.toFixed(2) + 'c · γ=' + gamma.toFixed(2) + ' · L=' + (L0 * invG).toFixed(1) + 'm');
    };
  }, { cam: { theta: 0.35, phi: 1.18, dist: 10.6, tx: 0, ty: 2.1, tz: 0 } });

  /* 3. PELURUHAN RADIOAKTIF (cv-pl) — sinkron dengan PL.t, pl-i, pl-m */
  const ISO_NAMES = ['I-131', 'Tc-99m', 'Co-60', 'C-14'];
  mount('cv-pl', ({ scene }) => {
    const atoms = [];
    const geo = new THREE.SphereGeometry(0.24, 16, 12);
    let idx = 0;
    for (let x = -1.5; x <= 1.5; x += 1.0) {
      for (let y = 0.8; y <= 3.8; y += 1.0) {
        for (let z = -1.5; z <= 1.5; z += 1.0) {
          const m = glow(0xf59e0b, 0.8);
          const sp = new THREE.Mesh(geo, m);
          sp.position.set(x * 0.72, y * 0.72 + 0.5, z * 0.72);
          sp.castShadow = true;
          scene.add(sp);
          const thr = ((idx * 37 + 13) % 64) / 64;
          atoms.push({ sp, m, thr, base: sp.position.clone() });
          idx++;
        }
      }
    }

    const lbl = spriteLabel('Peluruhan Radioaktif 3D', '#f59e0b');
    lbl.position.set(0, 4.35, 0); lbl.scale.set(4.5, 0.62, 1);
    scene.add(lbl);

    return (t) => {
      const iso = Math.max(0, Math.min(3, Math.round(val('pl-i', 0))));
      const m0 = val('pl-m', 80);
      const elapsed = (typeof PL !== 'undefined' && PL.t !== undefined) ? PL.t : val('pl-t', 0);
      const fracAlive = Math.pow(0.5, Math.max(0, elapsed));
      let aliveCount = 0;
      for (let i = 0; i < atoms.length; i++) {
        const a = atoms[i], alive = a.thr < fracAlive;
        if (alive) {
          aliveCount++;
          a.m.color.setHex(0xf59e0b); a.m.emissive.setHex(0xf59e0b);
          a.m.emissiveIntensity = 0.7 + 0.25 * Math.sin(t * 5 + i);
          a.sp.position.set(a.base.x + 0.03 * Math.sin(t * 8 + i), a.base.y + 0.03 * Math.cos(t * 7 + i), a.base.z);
        } else {
          a.m.color.setHex(0x475569); a.m.emissive.setHex(0x1e293b); a.m.emissiveIntensity = 0.1;
          a.sp.position.copy(a.base);
        }
      }
      lbl.setText(ISO_NAMES[iso] + ' · m=' + (m0 * fracAlive).toFixed(1) + ' mg (' + aliveCount + '/64)');
    };
  }, { cam: { theta: 0.45, phi: 1.1, dist: 9.2, tx: 0, ty: 2.1, tz: 0 } });

  /* 4. ENERGI IKAT INTI (cv-ik) — ik-n adalah indeks 0..5! */
  const IK_COUNTS = [2, 4, 12, 16, 32, 40];
  const IK_DATA = [
    ['²H (Deuterium)', 1, 1, 2.013553],
    ['⁴He (Helium)', 2, 2, 4.001504],
    ['¹²C (Karbon)', 6, 6, 11.996706],
    ['¹⁶O (Oksigen)', 8, 8, 15.990523],
    ['⁵⁶Fe (Besi)', 26, 30, 55.920663],
    ['²³⁵U (Uranium)', 92, 143, 234.993422]
  ];

  mount('cv-ik', ({ scene }) => {
    const cluster = new THREE.Group();
    cluster.position.set(0, 2.2, 0);
    scene.add(cluster);

    const nucleons = [], geo = new THREE.SphereGeometry(0.32, 18, 14);
    const pMat = glow(0xef4444, 0.55), nMat = metal(0x3b82f6, 0.45, 0.3);

    for (let i = 0; i < 40; i++) {
      const m = new THREE.Mesh(geo, i % 2 === 0 ? pMat : nMat);
      const r = i === 0 ? 0 : 0.45 * Math.cbrt(i);
      const phi = Math.acos(1 - 2 * ((i + 0.5) / 40));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      m.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
      cluster.add(m); nucleons.push(m);
    }

    const aura = new THREE.Mesh(new THREE.SphereGeometry(1.9, 24, 18), glass(0x38bdf8, 0.16));
    cluster.add(aura);

    const lbl = spriteLabel('Inti Atom 3D', '#38bdf8');
    lbl.position.set(0, 4.45, 0); lbl.scale.set(5.2, 0.62, 1);
    const leg = spriteLabel('Merah: Proton (+) · Biru: Neutron (0)', '#cbd5e1');
    leg.position.set(0, 0.45, 0); leg.scale.set(4.2, 0.42, 1);
    scene.add(lbl, leg);

    return (t) => {
      const idx = Math.max(0, Math.min(5, Math.round(val('ik-n', 1))));
      const count = IK_COUNTS[idx];
      const nuc = IK_DATA[idx];
      const A = nuc[1] + nuc[2];
      const dm = nuc[1] * 1.007276 + nuc[2] * 1.008665 - nuc[3];
      const Eb = dm * 931.5;
      for (let i = 0; i < nucleons.length; i++) nucleons[i].visible = i < count;
      cluster.rotation.y = t * 0.55;
      cluster.rotation.x = 0.25 * Math.sin(t * 0.4);
      aura.scale.setScalar(0.55 + Math.cbrt(count) * 0.26 + 0.04 * Math.sin(t * 4));
      lbl.setText(nuc[0] + ' · E_ikat/A = ' + (Eb / A).toFixed(2) + ' MeV');
    };
  }, { cam: { theta: 0.35, phi: 1.15, dist: 9.0, tx: 0, ty: 2.2, tz: 0 } });
})();
