/* 3D WebGL Scenes: ENERGI TERBARUKAN (PLTMH, Panel Surya, Turbin Angin, Audit Rumah)
   Sinkron 100% dengan input & fisika energi-terbarukan/index.html */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, metal, glass, glow, spriteLabel } = Lab3D;

  /* 1. PLTMH 3D (DAM AIR + TURBIN PELTON BERPUTAR) */
  mount('cv-air', ({ scene }) => {
    const rock = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.4, 3.2), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 }));
    rock.position.set(-3.2, 2.2, 0); rock.castShadow = true; scene.add(rock);

    const waterTop = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.55, 3.0), glass(0x0ea5e9, 0.68));
    waterTop.position.set(-3.2, 3.2, 0); scene.add(waterTop);

    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 4.5, 20), metal(0x64748b, 0.8, 0.3));
    pipe.position.set(-0.8, 2.8, 0); pipe.rotation.z = 0.85; scene.add(pipe);

    const wheel = new THREE.Group();
    wheel.position.set(1.6, 1.4, 0);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.5, 24), metal(0x94a3b8, 0.85, 0.2));
    hub.rotation.x = Math.PI / 2; wheel.add(hub);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.45), metal(0x38bdf8, 0.7, 0.25));
      blade.position.set(Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0);
      blade.rotation.z = a + Math.PI / 2;
      wheel.add(blade);
    }
    scene.add(wheel);

    const gen = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.2), metal(0x1e293b, 0.7, 0.3));
    gen.position.set(1.6, 1.2, -1.3); scene.add(gen);
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x475569, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.2, metalness: 0.1 });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 24), lampMat);
    lamp.position.set(1.6, 2.25, -1.3); scene.add(lamp);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0, depthWrite: false });
    const lampHalo = new THREE.Mesh(new THREE.SphereGeometry(0.65, 20, 20), haloMat);
    lampHalo.position.copy(lamp.position); scene.add(lampHalo);
    const lampLight = new THREE.PointLight(0xfde047, 0, 12);
    lampLight.position.set(1.6, 2.4, -1.0); scene.add(lampLight);

    const drops = Array.from({ length: 16 }, (_, i) => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), glow(0x38bdf8, 0.5));
      scene.add(d);
      return { mesh: d, ph: i / 16 };
    });

    const lbl = spriteLabel('PLTMH 3D', '#38bdf8');
    lbl.position.set(0.2, 4.9, 0); lbl.scale.set(3.8, 0.62, 1);
    scene.add(lbl);

    return (t, dt) => {
      const H = val('a-h', 10);   // 2..100 m
      const Q = val('a-q', 0.5);  // 0.05..5 m3/s
      const eta = val('a-e', 60) / 100;
      const Pout = 1000 * 10 * Q * H * eta / 1000; // kW (g = 10 m/s² sesuai kartu bacaan)

      waterTop.position.y = 2.5 + (H / 100) * 1.9;
      wheel.rotation.z -= dt * Math.min(18, 0.8 + Math.sqrt(Q * H) * 1.1);

      // 4 tahap nyala lampu yang kontras: Mati -> Redup -> Terang -> Terang Sekali
      if (Pout < 0.5) {
        lampMat.color.setHex(0x475569);
        lampMat.emissive.setHex(0x000000);
        lampMat.emissiveIntensity = 0;
        lampHalo.visible = false;
        lampLight.intensity = 0;
      } else if (Pout < 25) {
        // Redup (oranye hangat)
        const f = Pout / 25;
        lampMat.color.setHex(0xf59e0b);
        lampMat.emissive.setHex(0xd97706);
        lampMat.emissiveIntensity = 0.35 + f * 0.45;
        lampHalo.visible = true;
        haloMat.color.setHex(0xf59e0b);
        haloMat.opacity = 0.1 + f * 0.12;
        lampHalo.scale.setScalar(1.1 + f * 0.2);
        lampLight.intensity = 0.4 + f * 0.6;
      } else if (Pout < 250) {
        // Terang (kuning cerah)
        const f = (Pout - 25) / 225;
        lampMat.color.setHex(0xfef08a);
        lampMat.emissive.setHex(0xfacc15);
        lampMat.emissiveIntensity = 1.0 + f * 0.9;
        lampHalo.visible = true;
        haloMat.color.setHex(0xfde047);
        haloMat.opacity = 0.25 + f * 0.2;
        lampHalo.scale.setScalar(1.35 + f * 0.45 + 0.05 * Math.sin(t * 6));
        lampLight.intensity = 1.2 + f * 1.4;
      } else {
        // Terang Sekali (putih-kuning menyilaukan + halo berdenyut)
        lampMat.color.setHex(0xffffff);
        lampMat.emissive.setHex(0xfef08a);
        lampMat.emissiveIntensity = 2.8;
        lampHalo.visible = true;
        haloMat.color.setHex(0xfef08a);
        haloMat.opacity = 0.55 + 0.1 * Math.sin(t * 8);
        lampHalo.scale.setScalar(2.0 + 0.18 * Math.sin(t * 8));
        lampLight.intensity = 3.8;
      }

      const flowSpd = 0.45 + Math.min(1.6, Q * 0.35);
      drops.forEach(d => {
        const u = (d.ph + t * flowSpd) % 1;
        d.mesh.position.set(-2.0 + u * 3.1, 4.15 - u * 2.45 - u * u * 0.4, 0);
      });
      lbl.setText('H=' + H + 'm · Q=' + Q.toFixed(2) + 'm³/s · P=' + (Pout >= 1000 ? (Pout / 1000).toFixed(2) + ' MW' : Pout.toFixed(1) + ' kW'));
    };
  }, { cam: { theta: 0.38, phi: 1.22, dist: 12, tx: 0, ty: 2.3, tz: 0 } });

  /* 2. PANEL SURYA 3D (Jam 06..18, Kemiringan β -60..60°, Luas A, Efisiensi, Cuaca) */
  mount('cv-sr', ({ scene }) => {
    const sunMat = glow(0xfacc15, 1.6);
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.65, 24, 24), sunMat);
    scene.add(sun);

    // 3D Cloud for Berawan / Mendung
    const cloudGrp = new THREE.Group();
    const clMat = metal(0xcbd5e1, 0.1, 0.85);
    [[-0.7, 0, 0, 0.55], [0, 0.2, 0, 0.72], [0.75, 0, 0, 0.52]].forEach(([x, y, z, r]) => {
      const c = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), clMat);
      c.position.set(x, y, z);
      cloudGrp.add(c);
    });
    cloudGrp.position.set(0, 4.6, 0);
    cloudGrp.visible = false;
    scene.add(cloudGrp);

    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.6, 16), metal(0x64748b, 0.8, 0.3));
    stand.position.set(0, 0.8, 0); scene.add(stand);

    const panelPivot = new THREE.Group();
    panelPivot.position.set(0, 1.7, 0);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 2.8), metal(0xcbd5e1, 0.8, 0.2));
    const cells = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.18, 2.5), metal(0x1d4ed8, 0.75, 0.18));
    cells.position.y = 0.02;
    panelPivot.add(frame, cells);
    scene.add(panelPivot);

    const rays = Array.from({ length: 3 }, (_, i) => {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), glow(0xfde047, 0.7));
      scene.add(r);
      return { m: r, ox: (i - 1) * 0.7 };
    });

    const lbl = spriteLabel('Panel Surya 3D', '#facc15');
    lbl.position.set(0, 5.2, 0); lbl.scale.set(3.8, 0.62, 1);
    scene.add(lbl);

    const up = new THREE.Vector3(0, 1, 0);

    return () => {
      const jam = val('s-t', 12);     // 6..18
      const beta = val('s-b', 0);     // -60..60 deg
      const area = val('s-A', 16);    // 2..40 m2
      const eff = val('s-e', 20) / 100;
      const weather = val('s-c', 1);  // 1, 0.5, 0.2

      // Sun arc from 6:00 (-X) through 12:00 (+Y) to 18:00 (+X)
      const sunAng = ((jam - 6) / 12) * Math.PI; // 0 .. PI
      const sx = -Math.cos(sunAng) * 5.2;
      const sy = 1.6 + Math.sin(sunAng) * 4.5;
      sun.position.set(sx, sy, -0.5);

      const sc = 0.5 + Math.sqrt(area / 40) * 0.75;
      panelPivot.scale.set(sc, 1, sc);
      panelPivot.rotation.z = -(beta * Math.PI) / 180;

      cloudGrp.visible = weather < 0.9;
      cloudGrp.position.set(sx * 0.55, sy - 0.85, 0.2);

      // Rays from sun toward panel center
      const pTarget = new THREE.Vector3(0, 1.7, 0);
      rays.forEach((r) => {
        r.m.visible = weather >= 0.4;
        const start = new THREE.Vector3(sx + r.ox, sy, -0.5);
        const end = new THREE.Vector3(r.ox * 0.6, 1.7, 0);
        const dir = new THREE.Vector3().subVectors(end, start);
        const len = dir.length();
        r.m.position.copy(start).addScaledVector(dir, 0.5);
        r.m.scale.set(1, len, 1);
        r.m.quaternion.setFromUnitVectors(up, dir.normalize());
      });

      const srI = (jam <= 6 || jam >= 18) ? 0 : 1000 * Math.pow(Math.sin(Math.PI * (jam - 6) / 12), 1.2);
      const thRad = ((180 * (jam - 6) / 12) - (90 + beta)) * Math.PI / 180;
      const Pout = Math.max(0, Math.cos(thRad)) * srI * weather * area * eff; // W
      const pTxt = Pout >= 1000 ? (Pout / 1000).toFixed(2) + ' kW' : Math.round(Pout) + ' W';
      lbl.setText('Jam ' + jam.toFixed(1) + ' · β=' + beta + '° · P=' + pTxt);
    };
  }, { cam: { theta: 0.25, phi: 1.24, dist: 12, tx: 0, ty: 2.5, tz: 0 } });

  /* 3. TURBIN ANGIN 3D (w-v 0..15 m/s, w-r 1..50 m, w-e 20..59%) */
  mount('cv-an', ({ scene }) => {
    const whiteMat = metal(0xf8fafc, 0.25, 0.35);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 5.2, 24), whiteMat);
    tower.position.set(0, 2.6, 0); tower.castShadow = true; scene.add(tower);

    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 1.4), whiteMat);
    nacelle.position.set(0, 5.2, -0.2); scene.add(nacelle);

    const rotor = new THREE.Group();
    rotor.position.set(0, 5.2, 0.6);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 20), metal(0x38bdf8, 0.5, 0.3));
    nose.rotation.x = Math.PI / 2; nose.position.z = 0.25; rotor.add(nose);

    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const bGrp = new THREE.Group();
      bGrp.rotation.z = a;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.6, 0.07), whiteMat);
      blade.position.y = 1.4; blade.rotation.y = 0.22; blade.castShadow = true;
      bGrp.add(blade);
      rotor.add(bGrp);
    }
    scene.add(rotor);

    const winds = Array.from({ length: 10 }, () => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.6), glow(0x7dd3fc, 0.6));
      w.position.set((Math.random() - 0.5) * 6, 2 + Math.random() * 5, (Math.random() - 0.5) * 8);
      scene.add(w); return w;
    });

    const lbl = spriteLabel('Turbin Angin 3D', '#38bdf8');
    lbl.position.set(1.8, 6.2, 0); lbl.scale.set(3.8, 0.62, 1);
    scene.add(lbl);

    return (t, dt) => {
      const v = val('w-v', 5);   // 0..15 m/s
      const R = val('w-r', 2);   // 1..50 m
      const cp = val('w-e', 40) / 100;
      const sc = 0.55 + Math.sqrt(R / 50) * 0.72; // safe 0.65..1.27
      rotor.scale.set(sc, sc, 1);

      if (v > 0.05) {
        rotor.rotation.z -= dt * (v * 0.45);
      }
      winds.forEach(w => {
        w.visible = v > 0.1;
        w.position.z += dt * (1.2 + v * 0.9);
        if (w.position.z > 6) w.position.z = -6;
      });
      const P = 0.5 * 1.2 * Math.PI * R * R * Math.pow(v, 3) * cp / 1000;
      lbl.setText('v=' + v + 'm/s · R=' + R + 'm · P=' + (P >= 1000 ? (P / 1000).toFixed(2) + ' MW' : P.toFixed(1) + ' kW'));
    };
  }, { cam: { theta: 0.65, phi: 1.24, dist: 12.8, tx: 0, ty: 3.6, tz: 0 } });

  /* 4. AUDIT ENERGI RUMAH 3D (6 Alat HM + h-lamp) */
  mount('cv-hm', ({ scene }) => {
    const house = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.3, 3.2), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 }));
    base.position.y = 1.15; base.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.6, 4), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.55 }));
    roof.position.y = 3.1; roof.rotation.y = Math.PI / 4; roof.castShadow = true;
    const winMat = glow(0xfacc15, 0.8);
    const winL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.75, 0.1), winMat);
    winL.position.set(-1.0, 1.35, 1.62);
    const winR = winL.clone(); winR.position.x = 1.0;
    house.add(base, roof, winL, winR);
    house.position.x = -2.4;
    scene.add(house);

    const barColors = [0xfacc15, 0x0284c7, 0x7c3aed, 0xea580c, 0xdc2626, 0x16a34a];
    const bars = barColors.map((c, i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1, 0.55), glow(c, 0.45));
      b.position.set(1.0 + i * 0.78, 0.5, 0); b.castShadow = true;
      scene.add(b); return b;
    });

    const lbl = spriteLabel('Audit Energi Rumah 3D', '#facc15');
    lbl.position.set(0.4, 4.5, 0); lbl.scale.set(3.8, 0.62, 1);
    scene.add(lbl);

    return () => {
      const lampW = 5 * val('h-lamp', 10);
      const watts = [lampW, 100, 80, 300, 350, 45];
      const defH = [10, 24, 5, 2, 0.5, 8];
      let totKwh = 0;
      const eList = watts.map((w, i) => {
        const hrs = val('h-' + i, defH[i]);
        const kwh = (w * hrs) / 1000;
        totKwh += kwh;
        return kwh;
      });
      const maxE = Math.max(1, ...eList);
      bars.forEach((b, i) => {
        const h = Math.max(0.15, (eList[i] / maxE) * 3.6);
        b.scale.y = h; b.position.y = h / 2;
      });
      winMat.emissiveIntensity = val('h-lamp', 10) > 20 ? 1.4 : 0.65;
      lbl.setText('Total: ' + totKwh.toFixed(2) + ' kWh/hari (' + (totKwh * 30).toFixed(0) + ' kWh/bln)');
    };
  }, { cam: { theta: 0.35, phi: 1.18, dist: 12.2, tx: 0.3, ty: 2.0, tz: 0 } });
})();
