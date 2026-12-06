/* 3D WebGL Scenes: USAHA, ENERGI & MOMENTUM (Usaha, Bandul, Impuls, Tumbukan)
   Sinkron 100% dengan state US, BD, IM, TB di usaha-energi/index.html */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, metal, glow, arrow, spriteLabel } = Lab3D;

  /* 1. USAHA & ENERGI KINETIK 3D (sinkron dengan US) */
  mount('cv-us', ({ scene }) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(14, 0.16, 2.4), metal(0x334155, 0.6, 0.4));
    rail.position.y = 0.08; rail.receiveShadow = true; scene.add(rail);

    const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 1.2), metal(0x0ea5e9, 0.5, 0.25));
    box.castShadow = true; scene.add(box);

    const fArr = arrow(0xf97316, 2.0, 0.06);
    scene.add(fArr);

    const lbl = spriteLabel('W = F cos θ · s', '#38bdf8');
    lbl.position.set(0, 3.0, 0); lbl.scale.set(4.0, 0.62, 1);
    scene.add(lbl);

    return () => {
      const hasU = typeof US !== 'undefined';
      const F = hasU ? US.F : val('u-F', 20);
      const th = (hasU ? US.th : val('u-th', 0)) * Math.PI / 180;
      const m = hasU ? US.m : val('u-m', 4);
      const s = hasU ? US.s : 0;
      const D = hasU && US.D ? US.D : 10;

      const sc = 0.72 + (m / 10) * 0.45;
      box.scale.setScalar(sc);
      const x = -5.4 + (Math.min(D, Math.max(0, s)) / D) * 10.8;
      box.position.set(x, 0.16 + 0.55 * sc, 0);

      fArr.visible = F > 0.1;
      fArr.position.set(x + 0.75 * sc, 0.16 + 0.65 * sc, 0);
      fArr.rotation.z = -Math.PI / 2 + th;
      fArr.setLength(Math.min(2.8, 0.3 + F * 0.045));

      const W = F * Math.cos(th) * s;
      lbl.setText('s=' + s.toFixed(1) + 'm · W=' + W.toFixed(1) + 'J · v=' + (hasU ? US.v.toFixed(1) : '0.0') + 'm/s');
    };
  }, { cam: { theta: 0.25, phi: 1.22, dist: 12.8, tx: 0, ty: 1.3, tz: 0 } });

  /* 2. KEKEKALAN ENERGI 3D (BANDUL + BAR Ep/Ek, sinkron dengan BD) */
  mount('cv-bd', ({ scene }) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 0.3), metal(0x64748b, 0.8, 0.3));
    frame.position.set(-1.0, 5.2, 0); scene.add(frame);

    const pivot = new THREE.Group();
    pivot.position.set(-1.0, 5.15, 0);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 10), metal(0xcbd5e1, 0.8, 0.2));
    const bob = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 28), metal(0xf59e0b, 0.85, 0.2));
    bob.castShadow = true;
    pivot.add(rod, bob);
    scene.add(pivot);

    const epBar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1, 0.75), glow(0x38bdf8, 0.55));
    epBar.position.set(2.4, 0.5, 0); scene.add(epBar);
    const ekBar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1, 0.75), glow(0x10b981, 0.55));
    ekBar.position.set(3.4, 0.5, 0); scene.add(ekBar);

    const lbl = spriteLabel('Ep & Ek Bandul 3D', '#38bdf8');
    lbl.position.set(0.5, 6.0, 0); lbl.scale.set(4.0, 0.62, 1);
    scene.add(lbl);

    return () => {
      const hasB = typeof BD !== 'undefined';
      const L = hasB ? BD.L : val('b-L', 2);
      const th0 = (hasB ? BD.th0 : val('b-th', 40)) * Math.PI / 180;
      const m = hasB ? BD.m : val('b-m', 1);
      const th = hasB ? BD.th : th0;
      const om = hasB ? BD.om : 0;

      const visLen = 1.6 + (L / 3) * 2.2;
      rod.scale.y = visLen; rod.position.y = -visLen / 2;
      bob.position.y = -visLen;
      bob.scale.setScalar(0.68 + (m / 5) * 0.55);
      pivot.rotation.z = th;

      const h = L * (1 - Math.cos(th));
      const Ep = m * 10 * h;
      const v = L * om;
      const Ek = 0.5 * m * v * v;
      const Em = Math.max(0.1, m * 10 * L * (1 - Math.cos(th0)));

      const hEp = Math.max(0.12, (Ep / Em) * 3.8);
      const hEk = Math.max(0.12, (Ek / Em) * 3.8);
      epBar.scale.y = hEp; epBar.position.y = hEp / 2;
      ekBar.scale.y = hEk; ekBar.position.y = hEk / 2;
      lbl.setText('Ep=' + Ep.toFixed(1) + 'J · Ek=' + Ek.toFixed(1) + 'J · Em=' + (Ep + Ek).toFixed(1) + 'J');
    };
  }, { cam: { theta: 0.28, phi: 1.24, dist: 12.8, tx: 0.5, ty: 2.7, tz: 0 } });

  /* 3. IMPULS 3D (TELUR JATUH KE PERMUKAAN, sinkron dengan IM.y = 0 di atas -> IM.h di bawah) */
  const SF_COLS = [0x94a3b8, 0xd6b98c, 0xfbcfe8];
  const SF_DT = [0.005, 0.03, 0.15];
  const SF_NAMES = ['Keramik (Δt=0,005s)', 'Kardus (Δt=0,03s)', 'Bantal busa (Δt=0,15s)'];

  mount('cv-im', ({ scene }) => {
    const padMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.55, 3.0), padMat);
    pad.position.y = 0.28; pad.receiveShadow = true; scene.add(pad);

    const eggGrp = new THREE.Group();
    const shellMat = new THREE.MeshStandardMaterial({ color: 0xfde7c7, roughness: 0.35, metalness: 0.1 });
    const eggMesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 24), shellMat);
    eggMesh.scale.set(0.82, 1.15, 0.82);
    eggMesh.castShadow = true;
    const yolkMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), glow(0xf59e0b, 0.35));
    yolkMesh.position.set(0.08, 0.06, 0);
    yolkMesh.visible = false;
    eggGrp.add(eggMesh, yolkMesh);
    scene.add(eggGrp);

    const lbl = spriteLabel('Impuls & Gaya Tumbukan', '#f97316');
    lbl.position.set(0, 5.4, 0); lbl.scale.set(4.2, 0.62, 1);
    scene.add(lbl);

    return () => {
      const hasI = typeof IM !== 'undefined';
      const h0 = hasI ? IM.h : val('i-h', 1.25);
      const sf = hasI ? IM.sf : Math.round(val('i-sf', 0));
      const ySim = hasI ? IM.y : 0; // 0 = top, h0 = bottom
      const phase = hasI ? IM.phase : 'ready';
      const hAbove = Math.max(0, h0 - ySim);

      padMat.color.setHex(SF_COLS[sf] || 0x94a3b8);
      pad.scale.y = sf === 2 ? 1.35 : (sf === 1 ? 1.0 : 0.65);
      const matTopY = 0.28 + 0.275 * pad.scale.y;

      const F = (0.06 * Math.sqrt(2 * 10 * h0)) / (SF_DT[sf] || 0.005);
      const isLanded = phase === 'land';
      const broken = isLanded && F > 25;

      const yVis = matTopY + 0.45 + (hAbove / 3.0) * 3.8;
      eggGrp.position.y = broken ? (matTopY + 0.08) : yVis;

      if (broken) {
        eggMesh.scale.set(1.9, 0.22, 1.6);
        shellMat.color.setHex(0xfff7ed);
        yolkMesh.visible = true;
      } else {
        eggMesh.scale.set(0.82, 1.15, 0.82);
        shellMat.color.setHex(0xfde7c7);
        yolkMesh.visible = false;
        if (isLanded && sf === 2) pad.scale.y = 0.95;
      }

      lbl.setText(SF_NAMES[sf] + (isLanded ? (broken ? ' · PECAH!' : ' · UTUH!') : (' · h=' + h0.toFixed(2) + 'm')));
    };
  }, { cam: { theta: 0.38, phi: 1.2, dist: 11.2, tx: 0, ty: 2.4, tz: 0 } });

  /* 4. TUMBUKAN 3D (DUA KERETA DI REL, sinkron dengan TB & koefisien restitusi t-e) */
  mount('cv-tb', ({ scene }) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(14, 0.18, 2.2), metal(0x334155, 0.7, 0.35));
    rail.position.y = 0.09; scene.add(rail);

    const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.2), metal(0x0284c7, 0.55, 0.25));
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.2), metal(0xe11d48, 0.55, 0.25));
    c1.castShadow = true; c2.castShadow = true;
    scene.add(c1, c2);

    const v1Arr = arrow(0x38bdf8, 1.2, 0.055);
    const v2Arr = arrow(0xf43f5e, 1.2, 0.055);
    scene.add(v1Arr, v2Arr);

    const lbl = spriteLabel('Tumbukan 3D', '#38bdf8');
    lbl.position.set(0, 3.2, 0); lbl.scale.set(4.2, 0.62, 1);
    scene.add(lbl);

    return () => {
      const hasT = typeof TB !== 'undefined';
      const m1 = hasT ? TB.m1 : val('t-m1', 2);
      const m2 = hasT ? TB.m2 : val('t-m2', 1);
      const u1 = hasT ? TB.u1 : val('t-v1', 3);
      const u2 = hasT ? TB.u2 : val('t-v2', 0);
      const e = hasT ? TB.e : val('t-e', 1);
      const x1Sim = hasT ? TB.x1 : 2.5;
      const x2Sim = hasT ? TB.x2 : 6.5;
      const Ltr = (hasT && TB.Ltr) ? TB.Ltr : 12;

      const s1 = 0.75 + (m1 / 5) * 0.42;
      const s2 = 0.75 + (m2 / 5) * 0.42;
      c1.scale.setScalar(s1); c2.scale.setScalar(s2);

      const x1 = -6.0 + (x1Sim / Ltr) * 12.0;
      const x2 = -6.0 + (x2Sim / Ltr) * 12.0;
      c1.position.set(x1, 0.18 + 0.5 * s1, 0);
      c2.position.set(x2, 0.18 + 0.5 * s2, 0);

      v1Arr.visible = Math.abs(u1) > 0.05;
      v1Arr.position.set(x1, 0.5 + s1, 0);
      v1Arr.rotation.z = u1 >= 0 ? -Math.PI / 2 : Math.PI / 2;
      v1Arr.setLength(Math.min(2.2, Math.abs(u1) * 0.35));

      v2Arr.visible = Math.abs(u2) > 0.05;
      v2Arr.position.set(x2, 0.5 + s2, 0);
      v2Arr.rotation.z = u2 >= 0 ? -Math.PI / 2 : Math.PI / 2;
      v2Arr.setLength(Math.min(2.2, Math.abs(u2) * 0.35));

      lbl.setText('e=' + e + ' · v₁\'=' + u1.toFixed(1) + 'm/s · v₂\'=' + u2.toFixed(1) + 'm/s');
    };
  }, { cam: { theta: 0.25, phi: 1.22, dist: 13.5, tx: 0, ty: 1.2, tz: 0 } });
})();
