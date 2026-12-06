/* 3D WebGL Scenes: DINAMIKA ROTASI & KESETIMBANGAN
   Sinkron 100% dengan state TQ, GL, SB, TB di rotasi/index.html */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, metal, glow, arrow, spriteLabel } = Lab3D;

  /* 1. MOMEN GAYA (TORSI) 3D — KUNCI PAS + BAUT HEX (sinkron dengan TQ) */
  mount('cv-tq', ({ scene }) => {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.6, 6), metal(0x94a3b8, 0.85, 0.22));
    bolt.rotation.x = Math.PI / 2; bolt.position.set(-2.0, 2.4, 0); scene.add(bolt);

    const wrench = new THREE.Group();
    wrench.position.set(-2.0, 2.4, 0.1);
    const head = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.18, 12, 24), metal(0xe2e8f0, 0.88, 0.2));
    const handle = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.42, 0.18), metal(0xcbd5e1, 0.85, 0.22));
    handle.position.x = 2.6;
    const fArr = arrow(0xf97316, 2.0, 0.065);
    wrench.add(head, handle, fArr);
    scene.add(wrench);

    const lbl = spriteLabel('τ = r·F sin θ', '#f97316');
    lbl.position.set(0.4, 4.7, 0); lbl.scale.set(4.2, 0.62, 1);
    scene.add(lbl);

    return () => {
      const hasT = typeof TQ !== 'undefined';
      const F = hasT ? TQ.F : val('t-F', 100);
      const r = hasT ? TQ.r : val('t-r', 0.3);
      const thDeg = hasT ? TQ.th : val('t-th', 90);
      const th = thDeg * Math.PI / 180;
      const phi = hasT ? TQ.phi : 0;

      const px = 1.0 + (r / 0.5) * 3.6;
      fArr.visible = F > 0.1;
      fArr.position.set(px, 0, 0.15);
      fArr.rotation.z = th - Math.PI / 2;
      fArr.setLength(Math.min(2.6, 0.3 + F * 0.011));

      wrench.rotation.z = phi;
      bolt.rotation.y = phi;

      const tau = r * F * Math.sin(th);
      const warn = tau < 39.99 ? ' · Torsi < 40 N·m!' : ' · Baut berputar!';
      lbl.setText('τ = ' + tau.toFixed(1) + ' N·m' + warn);
    };
  }, { cam: { theta: 0.22, phi: 1.3, dist: 10.5, tx: 0.4, ty: 2.5, tz: 0 } });

  /* 2. MOMEN INERSIA 3D (LOMBA 5 BENDA MENGGELINDING, sinkron dengan GL) */
  mount('cv-gl', ({ scene }) => {
    const ramp = new THREE.Group();
    ramp.position.set(-4.5, 0.25, 0);
    const board = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.22, 6.2), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }));
    board.position.x = 5.25; board.receiveShadow = true;
    ramp.add(board);

    // 5 objects matching BENDA: Balok(k=0), Bola pejal(0.4), Silinder pejal(0.5), Bola berongga(2/3), Cincin(1)
    const ks = [0, 0.4, 0.5, 2 / 3, 1.0];
    const cols = [0x64748b, 0x059669, 0x0284c7, 0x7c3aed, 0xea580c];
    const zs = [-2.2, -1.1, 0, 1.1, 2.2];

    const racers = ks.map((k, i) => {
      let mesh;
      if (i === 0) {
        mesh = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), metal(cols[i], 0.5, 0.3));
      } else if (i === 1 || i === 3) {
        mesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), metal(cols[i], 0.55, 0.25));
      } else if (i === 2) {
        mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.72, 24), metal(cols[i], 0.6, 0.22));
        mesh.rotation.x = Math.PI / 2;
      } else {
        mesh = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.11, 12, 24), metal(cols[i], 0.65, 0.22));
      }
      mesh.castShadow = true;
      ramp.add(mesh);
      return { mesh, k, z: zs[i] };
    });
    scene.add(ramp);

    const lbl = spriteLabel('Lomba 5 Benda Menggelinding', '#38bdf8');
    lbl.position.set(0, 5.2, 0); lbl.scale.set(4.2, 0.62, 1);
    scene.add(lbl);

    return () => {
      const hasG = typeof GL !== 'undefined';
      const aDeg = hasG ? GL.a : val('g-a', 20);
      const h = hasG ? GL.h : val('g-h', 1.2);
      const tSim = hasG ? GL.t : 0;
      const aRad = aDeg * Math.PI / 180;
      ramp.rotation.z = aRad;

      const sTot = h / Math.sin(aRad);
      const trackLen = 9.0;

      racers.forEach((r, i) => {
        const acc = (10 * Math.sin(aRad)) / (1 + r.k);
        const sNow = Math.min(sTot, 0.5 * acc * tSim * tSim);
        const frac = sNow / Math.max(0.1, sTot);
        const xLocal = 9.6 - frac * trackLen;
        const yOff = i === 0 ? 0.48 : 0.52;
        r.mesh.position.set(xLocal, yOff, r.z);
        if (i === 2) r.mesh.rotation.y = frac * 14;
        else if (i > 0) r.mesh.rotation.z = frac * 14;
      });
      lbl.setText('α=' + aDeg + '° · h=' + h.toFixed(1) + 'm · t=' + tSim.toFixed(2) + 's');
    };
  }, { cam: { theta: 0.48, phi: 1.15, dist: 14.5, tx: 0, ty: 2.2, tz: 0 } });

  /* 3. KESETIMBANGAN 3D (JUNGKAT-JUNGKIT, sinkron dengan SB) */
  mount('cv-sb', ({ scene }) => {
    const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.5, 4), metal(0x64748b, 0.7, 0.3));
    fulcrum.position.y = 0.75; fulcrum.rotation.y = Math.PI / 4; scene.add(fulcrum);

    const beamGrp = new THREE.Group();
    beamGrp.position.y = 1.55;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.22, 1.2), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 }));
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), metal(0x0284c7, 0.5, 0.3));
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), metal(0xe11d48, 0.5, 0.3));
    beamGrp.add(plank, b1, b2); scene.add(beamGrp);

    const lbl = spriteLabel('Kesetimbangan Rotasi', '#38bdf8');
    lbl.position.set(0, 3.8, 0); lbl.scale.set(4.2, 0.62, 1);
    scene.add(lbl);

    return () => {
      const hasS = typeof SB !== 'undefined';
      const m1 = hasS ? SB.m1 : val('s-m1', 40), d1 = hasS ? SB.d1 : val('s-d1', 1.5);
      const m2 = hasS ? SB.m2 : val('s-m2', 30), d2 = hasS ? SB.d2 : val('s-d2', 1.5);

      b1.scale.setScalar(0.65 + (m1 / 70) * 0.55);
      b2.scale.setScalar(0.65 + (m2 / 70) * 0.55);
      b1.position.set(-d1 * 2.0, 0.11 + 0.45 * b1.scale.y, 0);
      b2.position.set(d2 * 2.0, 0.11 + 0.45 * b2.scale.y, 0);

      if (hasS && SB.ang !== undefined) {
        beamGrp.rotation.z = -SB.ang;
      } else {
        const diff = (m1 * d1 - m2 * d2) / 100;
        beamGrp.rotation.z += (Math.max(-0.28, Math.min(0.28, diff * 0.45)) - beamGrp.rotation.z) * 0.12;
      }

      const t1 = m1 * 10 * d1, t2 = m2 * 10 * d2;
      lbl.setText('τ₁=' + Math.round(t1) + 'N·m vs τ₂=' + Math.round(t2) + 'N·m' + (Math.abs(t1 - t2) < 1 ? ' (SETIMBANG)' : ''));
    };
  }, { cam: { theta: 0.25, phi: 1.26, dist: 12.5, tx: 0, ty: 1.8, tz: 0 } });

  /* 4. TITIK BERAT 3D (PELAT BENTUK-L + ORB PUSAT MASSA, sinkron dengan TB) */
  mount('cv-tb', ({ scene }) => {
    const g = new THREE.Group(); g.position.set(-2.5, 0.6, 0); scene.add(g);
    const pA = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.28), metal(0x0ea5e9, 0.4, 0.35));
    const pB = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.28), metal(0x6366f1, 0.4, 0.35));
    const com = new THREE.Mesh(new THREE.SphereGeometry(0.26, 22, 22), glow(0xf43f5e, 1.0));
    g.add(pA, pB, com);

    const lbl = spriteLabel('Titik Berat (x₀, y₀)', '#f43f5e');
    lbl.position.set(0, 5.2, 0); lbl.scale.set(4.0, 0.62, 1);
    scene.add(lbl);

    return () => {
      const hasT = typeof TB !== 'undefined';
      const wa = hasT ? TB.wa : val('b-wa', 6), ha = hasT ? TB.ha : val('b-ha', 2);
      const wb = hasT ? TB.wb : val('b-wb', 2), hb = hasT ? TB.hb : val('b-hb', 4);
      const phi = hasT ? (TB.phi || 0) : 0;

      const s = 0.55;
      pA.scale.set(wa * s, ha * s, 1); pA.position.set((wa * s) / 2, (ha * s) / 2, 0);
      pB.scale.set(wb * s, hb * s, 1); pB.position.set((wb * s) / 2, ha * s + (hb * s) / 2, 0);
      const A1 = wa * ha, A2 = wb * hb;
      const cx = (A1 * (wa / 2) + A2 * (wb / 2)) / (A1 + A2);
      const cy = (A1 * (ha / 2) + A2 * (ha + hb / 2)) / (A1 + A2);
      com.position.set(cx * s, cy * s, 0.22);
      g.rotation.z = -phi;
      lbl.setText('Titik Berat: x₀=' + cx.toFixed(2) + 'cm · y₀=' + cy.toFixed(2) + 'cm');
    };
  }, { cam: { theta: 0.28, phi: 1.28, dist: 12.8, tx: 0, ty: 2.8, tz: 0 } });
})();
