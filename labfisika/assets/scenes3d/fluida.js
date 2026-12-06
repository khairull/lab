/* 3D WebGL Scenes: FLUIDA (Hidrostatis, Pascal, Archimedes, Bernoulli, Torricelli) */
(function () {
  // 1. TEKANAN HIDROSTATIS 3D (dengan skala kedalaman tabung & dial manometer berangka)
  function makeManoDialTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const cx = c.getContext('2d');
    cx.fillStyle = '#0f172a';
    cx.beginPath(); cx.arc(256, 256, 250, 0, Math.PI * 2); cx.fill();
    cx.strokeStyle = '#38bdf8'; cx.lineWidth = 6;
    cx.beginPath(); cx.arc(256, 256, 232, 0, Math.PI * 2); cx.stroke();
    cx.fillStyle = '#e2e8f0';
    cx.font = 'bold 26px Consolas, Segoe UI, sans-serif';
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI * 0.75 + (i / 20) * Math.PI * 1.5;
      const r1 = i % 5 === 0 ? 185 : 205, r2 = 225;
      cx.strokeStyle = i >= 15 ? '#f43f5e' : '#94a3b8';
      cx.lineWidth = i % 5 === 0 ? 5 : 2.5;
      cx.beginPath();
      cx.moveTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1);
      cx.lineTo(256 + Math.cos(a) * r2, 256 + Math.sin(a) * r2);
      cx.stroke();
      if (i % 5 === 0) {
        cx.fillText(String(i * 10), 256 + Math.cos(a) * 145, 256 + Math.sin(a) * 145);
      }
    }
    cx.fillStyle = '#7dd3fc';
    cx.font = 'bold 28px Segoe UI, sans-serif';
    cx.fillText('kPa', 256, 360);
    return new THREE.CanvasTexture(c);
  }

  Lab3D.mount('canvas-hidro', ({ scene }) => {
    const tank = Lab3D.glassCylinder(1.85, 5.2);
    tank.position.set(-1.2, 2.6, 0); scene.add(tank);

    // Depth ticks along tank front (0 .. 10 m)
    for (let m = 0; m <= 10; m += 2) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.04), Lab3D.glow(0x7dd3fc, 0.6));
      tick.position.set(-1.2, 4.55 - (m / 10) * 4.2, 1.86);
      scene.add(tick);
    }

    const fluidMat = Lab3D.glass(0x0ea5e9, 0.48);
    const fluid = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.78, 4.6, 36), fluidMat);
    fluid.position.set(-1.2, 2.35, 0); scene.add(fluid);

    const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.45, 24), Lab3D.metal(0xf59e0b, 0.85, 0.2));
    scene.add(probe);

    const arrows = [0, Math.PI / 2, Math.PI, Math.PI * 1.5].map(a => {
      const ar = Lab3D.arrow(0xf43f5e, 0.7, 0.045);
      ar.rotation.z = a + Math.PI / 2;
      scene.add(ar); return { ar, a };
    });

    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.4, 16), Lab3D.metal(0x64748b, 0.8, 0.25));
    stand.position.set(2.4, 1.2, 0); scene.add(stand);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.26, 32), Lab3D.metal(0xe2e8f0, 0.85, 0.2));
    dial.rotation.x = Math.PI / 2; dial.position.set(2.4, 2.8, 0); scene.add(dial);
    const face = new THREE.Mesh(
      new THREE.CircleGeometry(1.08, 36),
      new THREE.MeshBasicMaterial({ map: makeManoDialTexture() })
    );
    face.position.set(2.4, 2.8, 0.14); scene.add(face);
    const needle = new THREE.Group(); needle.position.set(2.4, 2.8, 0.17);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.82, 0.04), Lab3D.glow(0xf43f5e, 0.9));
    hand.position.y = 0.36; needle.add(hand); scene.add(needle);

    const lbl = Lab3D.spriteLabel('Ph = 39,2 kPa', '#38bdf8');
    lbl.position.set(0.4, 5.75, 0); lbl.scale.set(4.0, 0.62, 1);
    scene.add(lbl);

    return () => {
      const h = Lab3D.val('hidro-h', 4), rho = Lab3D.val('hidro-fluid', 1000), g = Lab3D.val('hidro-g', 9.8);
      const col = rho <= 850 ? 0xeab308 : (rho > 5000 ? 0x94a3b8 : 0x0ea5e9);
      fluidMat.color.setHex(col);
      const py = 4.55 - (h / 10) * 4.2;
      probe.position.set(-1.2, py, 0);
      const len = Math.min(1.05, 0.15 + (h / 10) * 0.85);
      arrows.forEach(({ ar, a }) => {
        ar.position.set(-1.2 + Math.cos(a) * (0.4 + len), py + Math.sin(a) * (0.4 + len), 0);
        ar.setLength(len);
      });
      const phKpa = (rho * g * h) / 1000;
      const frac = Math.min(1, phKpa / 200);
      needle.rotation.z = Math.PI * 0.75 - frac * Math.PI * 1.5;
      lbl.setText('h=' + h.toFixed(2) + 'm · Ph=' + phKpa.toFixed(1) + ' kPa');
    };
  }, { cam: { theta: 0.25, phi: 1.24, dist: 12.2, tx: 0.3, ty: 2.6, tz: 0 } });

  // 2. HUKUM PASCAL 3D
  Lab3D.mount('canvas-pascal', ({ scene }) => {
    const cyl1 = Lab3D.glassCylinder(0.85, 3.6); cyl1.position.set(-2.6, 1.8, 0); scene.add(cyl1);
    const cyl2 = Lab3D.glassCylinder(1.75, 3.6); cyl2.position.set(2.0, 1.8, 0); scene.add(cyl2);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 4.6, 20), Lab3D.glass(0x0ea5e9, 0.55));
    pipe.rotation.z = Math.PI / 2; pipe.position.set(-0.3, 0.45, 0); scene.add(pipe);

    const oil1 = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 2.4, 28), Lab3D.glass(0x0284c7, 0.55));
    const oil2 = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 2.0, 32), Lab3D.glass(0x0284c7, 0.55));
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.35, 28), Lab3D.metal(0x94a3b8, 0.85, 0.2));
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.72, 0.35, 32), Lab3D.metal(0x94a3b8, 0.85, 0.2));

    const car = new THREE.Group();
    const bodyMat = Lab3D.metal(0x0284c7, 0.72, 0.2);
    const tireMat = Lab3D.metal(0x1e293b, 0.2, 0.85);
    const rimMat = Lab3D.metal(0xe2e8f0, 0.85, 0.2);
    const winMat = Lab3D.glass(0xbae6fd, 0.55);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.48, 1.32), bodyMat);
    chassis.position.y = 0.48; chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.44, 1.18), bodyMat);
    cabin.position.set(-0.08, 0.9, 0); cabin.castShadow = true;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.34, 1.2), winMat);
    glass.position.set(-0.08, 0.9, 0);
    const bumpF = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 1.36), Lab3D.metal(0x334155, 0.5, 0.4));
    bumpF.position.set(1.36, 0.34, 0);
    const bumpB = bumpF.clone(); bumpB.position.x = -1.36;
    const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.24), Lab3D.glow(0xfef08a, 1.0));
    hl1.position.set(1.36, 0.54, 0.4);
    const hl2 = hl1.clone(); hl2.position.z = -0.4;
    const tl1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.24), Lab3D.glow(0xef4444, 0.9));
    tl1.position.set(-1.36, 0.54, 0.4);
    const tl2 = tl1.clone(); tl2.position.z = -0.4;
    car.add(chassis, cabin, glass, bumpF, bumpB, hl1, hl2, tl1, tl2);

    [[-0.82, 0.26, 0.66], [0.82, 0.26, 0.66], [-0.82, 0.26, -0.66], [0.82, 0.26, -0.66]].forEach(([wx, wy, wz]) => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.18, 22), tireMat);
      tire.rotation.x = Math.PI / 2; tire.position.set(wx, wy, wz);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 16), rimMat);
      rim.rotation.x = Math.PI / 2; rim.position.set(wx, wy, wz);
      car.add(tire, rim);
    });
    scene.add(oil1, oil2, p1, p2, car);

    let prog = 0;
    return (t, dt) => {
      const pressed = (document.getElementById('pascal-press-btn')?.textContent || '').includes('Lepas');
      prog += ((pressed ? 1 : 0) - prog) * Math.min(1, dt * 6);
      const h1 = 2.6 - prog * 1.4, h2 = 1.6 + prog * 1.1;
      oil1.scale.y = h1 / 2.4; oil1.position.set(-2.6, h1 / 2, 0);
      oil2.scale.y = h2 / 2.0; oil2.position.set(2.0, h2 / 2, 0);
      p1.position.set(-2.6, h1 + 0.18, 0);
      p2.position.set(2.0, h2 + 0.18, 0);
      car.position.set(2.0, h2 + 0.36, 0);
    };
  }, { cam: { theta: 0.32, phi: 1.22, dist: 12.5, tx: 0, ty: 2.0, tz: 0 } });

  // 3. HUKUM ARCHIMEDES 3D
  Lab3D.mount('canvas-arch', ({ scene }) => {
    const tank = Lab3D.glassCylinder(2.2, 4.8); tank.position.y = 2.4; scene.add(tank);
    const fluid = new THREE.Mesh(new THREE.CylinderGeometry(2.14, 2.14, 3.2, 36), Lab3D.glass(0x0ea5e9, 0.42));
    fluid.position.y = 1.6; scene.add(fluid);
    const cube = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), Lab3D.metal(0xd97706, 0.35, 0.45));
    cube.castShadow = true; scene.add(cube);

    let y = 3.8, vy = 0;
    return (t, dt) => {
      const rhob = Lab3D.val('arch-rhob', 600), rhof = Lab3D.val('arch-rhof', 1000);
      cube.material.color.setHex(rhob < 900 ? 0xd97706 : (rhob <= 1150 ? 0x0d9488 : 0x64748b));
      const surfY = 3.2;
      const subFrac = Math.max(0, Math.min(1, (surfY - (y - 0.65)) / 1.3));
      const acc = -9.8 * (1 - (rhof / rhob) * subFrac);
      vy = (vy + acc * dt * 2.2) * (subFrac > 0 ? 0.92 : 0.99);
      y += vy * dt;
      if (y < 0.7) { y = 0.7; vy *= -0.2; }
      cube.position.set(0, y, 0);
      cube.rotation.y = Math.sin(t * 0.7) * 0.15;
    };
  }, { cam: { theta: 0.4, phi: 1.22, dist: 11.5, tx: 0, ty: 2.2, tz: 0 } });

  // 4. BERNOULLI VENTURI 3D
  Lab3D.mount('canvas-bernoulli', ({ scene }) => {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, x = -5 + u * 10;
      const r = u < 0.25 || u > 0.75 ? 1.15 : (u >= 0.38 && u <= 0.62 ? 0.58 : 0.85);
      pts.push(new THREE.Vector2(r, x));
    }
    const venturi = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), Lab3D.glass(0x38bdf8, 0.34));
    venturi.rotation.z = -Math.PI / 2; venturi.position.y = 1.6; scene.add(venturi);

    const p1Tube = Lab3D.glassCylinder(0.24, 3.6); p1Tube.position.set(-3.4, 4.3, 0); scene.add(p1Tube);
    const p2Tube = Lab3D.glassCylinder(0.24, 4.0); p2Tube.position.set(0, 4.0, 0); scene.add(p2Tube);
    const col1 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1, 20), Lab3D.glow(0x0ea5e9, 0.4));
    const col2 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1, 20), Lab3D.glow(0x0ea5e9, 0.4));
    scene.add(col1, col2);

    const beads = Array.from({ length: 36 }, (_, i) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), Lab3D.glow(0x38bdf8, 0.8));
      scene.add(b); return { mesh: b, u: i / 36, ry: (Math.random() - 0.5) * 0.7, rz: (Math.random() - 0.5) * 0.7 };
    });

    return (t, dt) => {
      const v1 = Lab3D.val('bern-v1', 2.0), d1 = Lab3D.val('bern-d1', 20), d2 = Math.min(d1, Lab3D.val('bern-d2', 12));
      const ratio = Math.pow(d1 / Math.max(6, d2), 2);
      const h1 = 2.6, h2 = Math.max(0.35, 2.6 - 0.14 * v1 * v1 * (ratio * ratio - 1));
      col1.scale.y = h1; col1.position.set(-3.4, 2.6 + h1 / 2, 0);
      col2.scale.y = h2; col2.position.set(0, 2.1 + h2 / 2, 0);
      beads.forEach(b => {
        const fast = b.u > 0.34 && b.u < 0.66;
        b.u = (b.u + dt * v1 * 0.08 * (fast ? ratio : 1)) % 1;
        const rHere = fast ? 0.45 : 0.9;
        b.mesh.position.set(-5 + b.u * 10, 1.6 + b.ry * rHere, b.rz * rHere);
        b.mesh.material.color.setHex(fast ? 0xf97316 : 0x38bdf8);
        b.mesh.material.emissive.setHex(fast ? 0xf97316 : 0x38bdf8);
      });
    };
  }, { cam: { theta: 0.3, phi: 1.25, dist: 14, tx: 0, ty: 2.6, tz: 0 } });

  // 5. TORRICELLI 3D
  Lab3D.mount('canvas-torr', ({ scene }) => {
    const tank = Lab3D.glassCylinder(1.35, 5.4); tank.position.set(-3.6, 2.7, 0); scene.add(tank);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.28, 4.4, 32), Lab3D.glass(0x0ea5e9, 0.5));
    scene.add(water);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.45, 16), Lab3D.metal(0xf59e0b, 0.85, 0.2));
    nozzle.rotation.z = Math.PI / 2; scene.add(nozzle);

    const drops = Array.from({ length: 30 }, (_, i) => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), Lab3D.glow(0x38bdf8, 0.7));
      scene.add(d); return { mesh: d, ph: i / 30 };
    });

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 8, 24), Lab3D.glow(0x7dd3fc, 0.8));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.04; scene.add(ring);

    return (t) => {
      const H = Lab3D.val('torr-H', 8), hDepth = Lab3D.val('torr-h', 4), h2 = Math.max(0.5, H - hDepth);
      const s = 0.52;
      water.scale.y = (H * s) / 4.4; water.position.set(-3.6, (H * s) / 2, 0);
      const holeY = h2 * s;
      nozzle.position.set(-2.2, holeY, 0);

      const v = Math.sqrt(2 * 9.8 * hDepth), tFall = Math.sqrt((2 * h2) / 9.8);
      drops.forEach(d => {
        const ti = ((d.ph + t * 0.9) % 1) * tFall;
        d.mesh.position.set(-2.0 + v * ti * s, Math.max(0.08, holeY - 0.5 * 9.8 * ti * ti * s), 0);
      });
      ring.position.x = -2.0 + v * tFall * s;
      ring.scale.setScalar(0.8 + ((t * 2) % 1) * 0.8);
    };
  }, { cam: { theta: 0.3, phi: 1.24, dist: 14, tx: 0, ty: 2.2, tz: 0 } });
})();
