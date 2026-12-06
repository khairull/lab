/* 3D WebGL Scenes: KINEMATIKA (GLBB, Gerak Vertikal, Parabola, Melingkar)
   Sinkron 100% dengan state G, V, P, C di kinematika/index.html */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, metal, glow, arrow, spriteLabel } = Lab3D;

  /* 1. GLB & GLBB 3D (sinkron dengan G & glbbState) */
  mount('cv-glbb', ({ scene }) => {
    const road = new THREE.Mesh(new THREE.BoxGeometry(18, 0.14, 3.2), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 }));
    road.position.y = 0.07; road.receiveShadow = true; scene.add(road);

    for (let i = -7; i <= 7; i += 2) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.14), glow(0xfacc15, 0.4));
      dash.position.set(i, 0.08, 0); scene.add(dash);
    }

    const car = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.52, 1.15), metal(0x0284c7, 0.7, 0.22));
    chassis.position.y = 0.52; chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.44, 0.98), metal(0x38bdf8, 0.6, 0.2));
    cabin.position.set(-0.15, 0.94, 0);
    const wheels = [[-0.65, 0.25, 0.6], [0.65, 0.25, 0.6], [-0.65, 0.25, -0.6], [0.65, 0.25, -0.6]].map(([x, y, z]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.16, 18), metal(0x0f172a, 0.4, 0.6));
      w.rotation.x = Math.PI / 2; w.position.set(x, y, z); car.add(w); return w;
    });
    const vArr = arrow(0x38bdf8, 1.4, 0.055);
    vArr.rotation.z = -Math.PI / 2; vArr.position.set(1.15, 0.65, 0);
    const aArr = arrow(0xf97316, 0.8, 0.05);
    aArr.position.set(0, 1.45, 0);
    car.add(chassis, cabin, vArr, aArr);
    scene.add(car);

    const lbl = spriteLabel('t = 0,0 s · x = 0,0 m', '#38bdf8');
    lbl.position.set(0, 3.2, 0); lbl.scale.set(4.0, 0.62, 1);
    scene.add(lbl);

    return (t, dt) => {
      const hasG = typeof G !== 'undefined' && typeof glbbState === 'function';
      const v0 = hasG ? G.v0 : val('g-v0', 10);
      const a = hasG ? G.a : val('g-a', 0);
      const curT = hasG ? G.t : 0;
      const s = hasG ? glbbState(curT) : { v: v0, x: 0 };

      let xmax = 10;
      if (hasG) {
        for (let tt = 0; tt <= G.T; tt += 0.5) xmax = Math.max(xmax, glbbState(tt).x);
      } else {
        xmax = 100;
      }
      xmax = Math.ceil(xmax / 20) * 20;

      const xVis = -7.2 + (Math.max(0, s.x) / Math.max(10, xmax)) * 14.4;
      car.position.x = xVis;
      if (hasG && G.run) wheels.forEach(w => { w.rotation.y -= dt * s.v * 0.8; });

      vArr.visible = Math.abs(s.v) > 0.05;
      vArr.rotation.z = s.v >= 0 ? -Math.PI / 2 : Math.PI / 2;
      vArr.setLength(Math.min(2.8, Math.max(0.25, Math.abs(s.v) * 0.09)));

      aArr.visible = a !== 0 && !(a < 0 && s.v === 0);
      aArr.rotation.z = a >= 0 ? -Math.PI / 2 : Math.PI / 2;
      aArr.setLength(Math.min(2.2, Math.abs(a) * 0.45));

      lbl.setText('t=' + curT.toFixed(1) + 's · x=' + s.x.toFixed(1) + 'm · v=' + s.v.toFixed(1) + 'm/s');
    };
  }, { cam: { theta: 0.25, phi: 1.2, dist: 14.2, tx: 0, ty: 1.3, tz: 0 } });

  /* 2. GERAK VERTIKAL & JATUH BEBAS 3D (sinkron dengan V & vertState) */
  mount('cv-vert', ({ scene }) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.25, 32), metal(0x475569, 0.7, 0.35));
    pad.position.y = 0.125; pad.receiveShadow = true; scene.add(pad);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 8.2, 12), metal(0x64748b, 0.8, 0.3));
    pole.position.set(-2.0, 4.1, 0); scene.add(pole);
    for (let m = 1; m <= 5; m++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 20), glow(0x38bdf8, 0.5));
      ring.rotation.x = Math.PI / 2; ring.position.set(-2.0, m * 1.5, 0); scene.add(ring);
    }

    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 28), metal(0x0ea5e9, 0.5, 0.18));
    ball.castShadow = true; scene.add(ball);

    const maxRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.04, 12, 32), glow(0xf97316, 0.9));
    maxRing.rotation.x = Math.PI / 2; scene.add(maxRing);

    const vArr = arrow(0x38bdf8, 1.2, 0.055);
    const gArr = arrow(0xf97316, 1.0, 0.05);
    gArr.rotation.z = Math.PI;
    scene.add(vArr, gArr);

    const lbl = spriteLabel('h maks', '#f97316');
    lbl.scale.set(3.4, 0.56, 1);
    scene.add(lbl);

    return () => {
      const hasV = typeof V !== 'undefined' && typeof vertState === 'function';
      const v0 = hasV ? V.v0 : val('v-v0', 20);
      const g = hasV ? V.g : val('v-g', 9.8);
      const mode = hasV ? V.mode : 'up';
      const curT = hasV ? V.t : 0;
      const s = hasV ? vertState(curT) : { h: 0, v: v0 };

      const hMax = mode === 'drop' ? (V.h0 || 45) : (v0 * v0) / (2 * Math.max(0.5, g));
      const scale = 6.6 / Math.max(10, hMax * 1.15);
      const y = 0.7 + Math.max(0, s.h) * scale;

      ball.position.set(0, y, 0);
      maxRing.position.set(0, 0.7 + hMax * scale, 0);
      lbl.position.set(2.3, Math.min(7.5, 0.7 + hMax * scale), 0);
      lbl.setText((mode === 'drop' ? 'h₀ = ' : 'h maks = ') + hMax.toFixed(1).replace('.', ',') + ' m');

      vArr.visible = Math.abs(s.v) > 0.1;
      vArr.position.set(0.75, y, 0);
      vArr.rotation.z = s.v >= 0 ? 0 : Math.PI;
      vArr.setLength(Math.min(2.2, Math.abs(s.v) * 0.07));

      gArr.position.set(-0.75, y + 0.4, 0);
      gArr.setLength(0.65 + (g / 10) * 0.6);
    };
  }, { cam: { theta: 0.3, phi: 1.28, dist: 13.5, tx: 0.4, ty: 3.6, tz: 0 } });

  /* 3. GERAK PARABOLA 3D (sinkron dengan P: P.th, P.v0, P.cur, P.shots, P.t) */
  mount('cv-para', ({ scene }) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 0.45, 24), metal(0x475569, 0.75, 0.3));
    base.position.set(-6.0, 0.22, 0); scene.add(base);

    const barrelPivot = new THREE.Group();
    barrelPivot.position.set(-6.0, 0.55, 0);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.6, 20), metal(0xf97316, 0.7, 0.25));
    barrel.rotation.z = -Math.PI / 2; barrel.position.x = 0.75;
    barrelPivot.add(barrel); scene.add(barrelPivot);

    const proj = new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 22), glow(0x38bdf8, 0.85));
    proj.castShadow = true; scene.add(proj);

    const targetRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.06, 10, 28), glow(0x10b981, 0.8));
    targetRing.rotation.x = Math.PI / 2; targetRing.position.y = 0.06; scene.add(targetRing);

    const trail = Array.from({ length: 24 }, () => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), glow(0x7dd3fc, 0.6));
      scene.add(m); return m;
    });

    const lbl = spriteLabel('θ = 45° · v₀ = 20 m/s', '#38bdf8');
    lbl.position.set(0, 6.2, 0); lbl.scale.set(4.0, 0.62, 1);
    scene.add(lbl);

    return () => {
      const hasP = typeof P !== 'undefined';
      const active = hasP && P.cur ? P.cur : (hasP && P.shots.length ? P.shots[P.shots.length - 1] : null);
      const thDeg = active ? active.th : (hasP ? P.th : val('p-th', 45));
      const v0 = active ? active.v0 : (hasP ? P.v0 : val('p-v0', 20));
      const g = hasP ? P.g : 10;
      const th = thDeg * Math.PI / 180;
      barrelPivot.rotation.z = (hasP ? P.th : thDeg) * Math.PI / 180;

      const tTot = Math.max(0.3, (2 * v0 * Math.sin(th)) / g);
      const R = (v0 * v0 * Math.sin(2 * th)) / g;
      const sc = 11.5 / Math.max(15, 95); // fixed scale up to ~95m so multiple angles compare accurately!

      const tt = hasP && P.cur ? Math.min(P.t, tTot) : (hasP && P.shots.length ? tTot : 0);
      const x = v0 * Math.cos(th) * tt;
      const y = Math.max(0, v0 * Math.sin(th) * tt - 0.5 * g * tt * tt);
      proj.position.set(-6.0 + x * sc, 0.55 + y * sc, 0);
      targetRing.position.x = -6.0 + R * sc;

      trail.forEach((m, i) => {
        const ti = (i / 23) * tTot;
        const tx = v0 * Math.cos(th) * ti;
        const ty = Math.max(0, v0 * Math.sin(th) * ti - 0.5 * g * ti * ti);
        m.position.set(-6.0 + tx * sc, 0.55 + ty * sc, 0);
      });
      lbl.setText('θ=' + thDeg + '° · R=' + R.toFixed(1) + 'm · H=' + ((v0 * v0 * Math.sin(th) * Math.sin(th)) / (2 * g)).toFixed(1) + 'm');
    };
  }, { cam: { theta: 0.25, phi: 1.24, dist: 15.5, tx: 0, ty: 2.6, tz: 0 } });

  /* 4. GERAK MELINGKAR BERATURAN 3D (sinkron dengan C: C.r, C.f, C.ang, C.run, C.cut) */
  mount('cv-ling', ({ scene }) => {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.2, 24), metal(0x64748b, 0.8, 0.25));
    axle.position.y = 0.6; scene.add(axle);

    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.05, 12, 48), glow(0x38bdf8, 0.6));
    orbitRing.rotation.x = Math.PI / 2; orbitRing.position.y = 1.2; scene.add(orbitRing);

    const armGrp = new THREE.Group();
    armGrp.position.y = 1.2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.08), metal(0xcbd5e1, 0.8, 0.2));
    arm.position.x = 1.6;
    armGrp.add(arm);
    scene.add(armGrp);

    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 26, 26), metal(0xf97316, 0.5, 0.2));
    orb.castShadow = true;
    const vArr = arrow(0x38bdf8, 1.8, 0.055);
    const asArr = arrow(0xf43f5e, 1.5, 0.055);
    scene.add(orb, vArr, asArr);

    const lbl = spriteLabel('GMB 3D', '#38bdf8');
    lbl.position.set(0, 3.6, 0); lbl.scale.set(3.8, 0.62, 1);
    scene.add(lbl);

    return () => {
      const hasC = typeof C !== 'undefined';
      const r = hasC ? C.r : val('l-r', 1.5);
      const f = hasC ? C.f : val('l-f', 0.5);
      const ang = hasC ? -C.ang : 0; // match screen CCW rotation
      const sc = 0.4 + (r / 3) * 0.85;
      const rad = 3.2 * sc;

      orbitRing.scale.set(sc, sc, 1);
      arm.visible = !(hasC && C.cut);
      arm.scale.x = sc; arm.position.x = 1.6 * sc;
      armGrp.rotation.y = ang;

      let bx, bz;
      if (hasC && C.cut) {
        const a0 = -C.cut.ang;
        const dVis = C.cut.d * 1.1;
        bx = Math.cos(a0) * rad + Math.sin(a0) * dVis;
        bz = -Math.sin(a0) * rad + Math.cos(a0) * dVis;
        asArr.visible = false;
      } else {
        bx = Math.cos(ang) * rad;
        bz = -Math.sin(ang) * rad;
        asArr.visible = true;
        asArr.position.set(bx, 1.2, bz);
        const inward = new THREE.Vector3(-bx, 0, -bz).normalize();
        asArr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), inward);
        asArr.setLength(1.4);
      }

      orb.position.set(bx, 1.2, bz);
      vArr.position.set(bx, 1.2, bz);
      const tangAngle = hasC && C.cut ? -C.cut.ang : ang;
      const tang = new THREE.Vector3(Math.sin(tangAngle), 0, Math.cos(tangAngle)).normalize();
      vArr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tang);
      vArr.setLength(Math.min(2.4, 0.7 + 2 * Math.PI * f * r * 0.2));

      lbl.setText((hasC && C.cut ? 'Tali putus! Gerak lurus tangensial' : ('r=' + r.toFixed(1) + 'm · f=' + f.toFixed(1) + 'Hz')));
    };
  }, { cam: { theta: 0.45, phi: 0.92, dist: 11.5, tx: 0, ty: 1.0, tz: 0 } });
})();
