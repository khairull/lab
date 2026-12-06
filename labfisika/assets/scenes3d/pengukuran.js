/* 3D WebGL Scenes: PENGUKURAN (Jangka Sorong, Mikrometer, Berulang, Akurasi)
   Skala 3D beresolusi tinggi agar dapat dibaca langsung oleh siswa */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, metal, glow, spriteLabel } = Lab3D;

  /* =========================================================
     1. JANGKA SORONG 3D (Skala Utama & Nonius terbaca jelas)
     ========================================================= */
  function makeCaliperMainTexture() {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 256;
    const cx = c.getContext('2d');
    cx.fillStyle = '#e2e8f0';
    cx.fillRect(0, 0, c.width, c.height);

    // Subtle brushed steel band
    cx.fillStyle = '#cbd5e1';
    cx.fillRect(0, 0, c.width, 40);
    cx.fillRect(0, 224, c.width, 32);

    // 0 .. 10 cm across x = 140 .. 1940 (180 px per cm, 18 px per mm)
    const x0 = 140, pxPerCm = 180;
    cx.strokeStyle = '#0f172a';
    cx.fillStyle = '#0f172a';
    cx.font = 'bold 42px Consolas, Segoe UI, sans-serif';
    cx.textAlign = 'center';

    for (let mm = 0; mm <= 100; mm++) {
      const x = x0 + (mm / 10) * pxPerCm;
      const isCm = mm % 10 === 0;
      const isHalf = mm % 5 === 0;
      const len = isCm ? 82 : (isHalf ? 60 : 40);
      cx.lineWidth = isCm ? 4.5 : (isHalf ? 3.5 : 2.2);
      cx.beginPath();
      cx.moveTo(x, 256);
      cx.lineTo(x, 256 - len);
      cx.stroke();
      if (isCm) {
        cx.fillText(String(mm / 10), x, 148);
      }
    }
    cx.font = 'bold 28px Segoe UI, sans-serif';
    cx.textAlign = 'right';
    cx.fillStyle = '#334155';
    cx.fillText('cm (0,01 cm)', 2020, 80);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
  }

  function makeVernierTexture() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 256;
    const cx = c.getContext('2d');
    cx.fillStyle = '#e0f2fe';
    cx.fillRect(0, 0, c.width, c.height);
    cx.strokeStyle = '#0284c7';
    cx.lineWidth = 6;
    cx.strokeRect(3, 3, c.width - 6, c.height - 6);

    // 0 .. 10 nonius ticks across x = 90 .. 934
    const x0 = 90, span = 844;
    cx.font = 'bold 52px Consolas, Segoe UI, sans-serif';
    cx.textAlign = 'center';
    for (let k = 0; k <= 10; k++) {
      const x = x0 + (k / 10) * span;
      const isMajor = k % 5 === 0;
      const len = isMajor ? 105 : 70;
      cx.strokeStyle = k === 0 ? '#dc2626' : '#0369a1';
      cx.lineWidth = k === 0 ? 7 : (isMajor ? 5 : 3.5);
      cx.beginPath();
      cx.moveTo(x, 0);
      cx.lineTo(x, len);
      cx.stroke();
      if (isMajor || k % 2 === 0) {
        cx.fillStyle = k === 0 ? '#dc2626' : '#0f172a';
        cx.fillText(String(k), x, 175);
      }
    }
    cx.font = 'bold 30px Segoe UI, sans-serif';
    cx.fillStyle = '#0369a1';
    cx.fillText('NONIUS', 512, 232);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
  }

  mount('cv-js', ({ scene }) => {
    const steel = metal(0xcbd5e1, 0.75, 0.28);
    const brass = metal(0xf59e0b, 0.85, 0.22);

    const caliper = new THREE.Group();
    caliper.position.y = 2.6;
    scene.add(caliper);

    // Main ruler beam (width 11.4, xZero corresponds to 0 cm)
    // Texture: 2048px width -> 10cm spans 1800px (140..1940) => 1cm = 180/2048 * 11.4 = 1.00195 units
    const beamW = 11.4;
    const unitPerCm = (180 / 2048) * beamW;
    const xZero = -beamW / 2 + (140 / 2048) * beamW;

    const beam = new THREE.Mesh(new THREE.BoxGeometry(beamW, 1.05, 0.18), steel);
    beam.position.x = 0;
    beam.castShadow = true;
    caliper.add(beam);

    // Main scale readable face plate on front of beam
    const mainFace = new THREE.Mesh(
      new THREE.PlaneGeometry(beamW, 1.05),
      new THREE.MeshBasicMaterial({ map: makeCaliperMainTexture() })
    );
    mainFace.position.set(0, 0, 0.095);
    caliper.add(mainFace);

    // Fixed jaw (left)
    const jawL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.35, 0.22), steel);
    jawL.position.set(xZero - 0.25, -1.05, 0);
    jawL.castShadow = true;
    caliper.add(jawL);

    // Sliding vernier assembly
    // Vernier texture has 0..10 spanning (844/1024) of plateW, which must equal 0.9 cm = 0.9 * unitPerCm!
    const noniusSpanWorld = 0.9 * unitPerCm;
    const plateW = noniusSpanWorld * (1024 / 844);
    const zeroOffsetOnPlate = -plateW / 2 + (90 / 1024) * plateW;

    const slider = new THREE.Group();
    // Open-window carriage: top rail + bottom rail + back bridge so main scale stays 100% visible!
    const darkCar = metal(0x1e293b, 0.65, 0.35);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(plateW + 0.5, 0.24, 0.28), darkCar);
    topRail.position.set(0.5, 0.64, 0);
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(plateW + 0.5, 0.66, 0.28), darkCar);
    botRail.position.set(0.5, -0.84, 0);
    const backBridge = new THREE.Mesh(new THREE.BoxGeometry(plateW + 0.5, 1.6, 0.08), darkCar);
    backBridge.position.set(0.5, -0.1, -0.12);

    const noniusFace = new THREE.Mesh(
      new THREE.PlaneGeometry(plateW, 0.62),
      new THREE.MeshBasicMaterial({ map: makeVernierTexture() })
    );
    // Align nonius 0 tick at slider local x = 0, top edge touching main scale bottom (-0.525)
    noniusFace.position.set(-zeroOffsetOnPlate, -0.835, 0.145);

    const jawR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.55, 0.22), steel);
    jawR.position.set(0.23, -1.45, 0);
    jawR.castShadow = true;

    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.36, 16), brass);
    knob.position.set(0.5, 0.9, 0);

    slider.add(topRail, botRail, backBridge, noniusFace, jawR, knob);
    caliper.add(slider);

    // Measured 3D brass specimen between jaws
    const specimen = new THREE.Mesh(new THREE.BoxGeometry(1, 0.95, 0.55), brass);
    specimen.castShadow = true;
    caliper.add(specimen);

    const lbl = spriteLabel('Baca skala! (? cm)', '#38bdf8');
    lbl.position.set(0, 1.4, 0);
    lbl.scale.set(3.6, 0.52, 1);
    caliper.add(lbl);

    return () => {
      const raw = (typeof JS !== 'undefined' && JS.t !== undefined) ? JS.t : val('j-L', 236);
      const L = raw / 100; // cm
      const shown = (typeof JS !== 'undefined') ? !!JS.show : true;
      const span = L * unitPerCm;
      slider.position.x = xZero + span;
      specimen.scale.x = Math.max(0.08, span);
      specimen.position.set(xZero + span / 2, -1.6, 0);
      lbl.setText(shown ? ('L = ' + L.toFixed(2).replace('.', ',') + ' cm') : 'Baca skala! (? cm)');
    };
  }, { cam: { theta: 0.08, phi: 1.42, dist: 9.2, tx: -1.2, ty: 2.0, tz: 0 } });

  /* =========================================================
     2. MIKROMETER SEKRUP 3D (Skala Utama 0,5 mm & Skala Putar 0..50)
     ========================================================= */
  function makeSleeveTexture() {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 512;
    const cx = c.getContext('2d');
    cx.fillStyle = '#e2e8f0';
    cx.fillRect(0, 0, c.width, c.height);

    // Horizontal datum line across center (y = 256)
    cx.strokeStyle = '#0f172a';
    cx.lineWidth = 6;
    cx.beginPath();
    cx.moveTo(0, 256);
    cx.lineTo(2048, 256);
    cx.stroke();

    // 0 .. 25 mm across x = 120 .. 1920 (72 px per mm)
    const x0 = 120, pxPerMm = 72;
    cx.fillStyle = '#0f172a';
    cx.font = 'bold 42px Consolas, Segoe UI, sans-serif';
    cx.textAlign = 'center';

    for (let half = 0; half <= 50; half++) {
      const mm = half * 0.5;
      const x = x0 + mm * pxPerMm;
      if (half % 2 === 0) {
        // 1 mm tick ABOVE datum line
        const isFive = (half / 2) % 5 === 0;
        cx.lineWidth = isFive ? 5 : 3;
        cx.beginPath();
        cx.moveTo(x, 256);
        cx.lineTo(x, isFive ? 160 : 190);
        cx.stroke();
        if (isFive) {
          cx.fillText(String(half / 2), x, 130);
        }
      } else {
        // 0.5 mm tick BELOW datum line
        cx.lineWidth = 3.5;
        cx.strokeStyle = '#0369a1';
        cx.beginPath();
        cx.moveTo(x, 256);
        cx.lineTo(x, 328);
        cx.stroke();
        cx.strokeStyle = '#0f172a';
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
  }

  function makeThimbleTexture() {
    // Wrapped around cylinder (u = 0..1 -> 0..50 divisions)
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 1024;
    const cx = c.getContext('2d');
    cx.fillStyle = '#1e293b';
    cx.fillRect(0, 0, c.width, c.height);

    // Metallic rim band on left edge (where it meets sleeve)
    cx.fillStyle = '#334155';
    cx.fillRect(0, 0, 1024, 240);

    cx.strokeStyle = '#f8fafc';
    cx.fillStyle = '#f8fafc';
    cx.font = 'bold 40px Consolas, Segoe UI, sans-serif';
    cx.textAlign = 'center';

    // In Three.js CylinderGeometry, U wraps around circumference (0..1024)
    // Wait: after rotation.z = PI/2, we want horizontal ticks on the left bevel (x = 0..180? No, Y is cylinder height!)
    // Cylinder height (V = 0..1) runs along local Y. After rotation.z = PI/2, top of cylinder (V=0, y=+h/2) points -X (toward sleeve)!
    // So V=0..0.35 (y=0..350) is the left edge of the thimble!
    for (let i = 0; i < 50; i++) {
      const u = (i / 50) * 1024;
      const isFive = i % 5 === 0;
      cx.lineWidth = isFive ? 5 : 2.5;
      cx.beginPath();
      cx.moveTo(u, 0);
      cx.lineTo(u, isFive ? 120 : 75);
      cx.stroke();
      if (isFive) {
        cx.save();
        cx.translate(u, 175);
        cx.rotate(Math.PI / 2);
        cx.fillText(String(i), 0, 14);
        cx.restore();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  }

  mount('cv-ms', ({ scene }) => {
    const frameMat = metal(0x1e293b, 0.7, 0.35);
    const chrome = metal(0xe2e8f0, 0.88, 0.2);
    const copper = metal(0xea580c, 0.85, 0.22);

    const g = new THREE.Group();
    g.position.y = 2.6;
    scene.add(g);

    const cFrame = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.26, 16, 36, Math.PI), frameMat);
    cFrame.rotation.z = Math.PI;
    cFrame.position.set(-1.6, -0.2, 0);
    cFrame.castShadow = true;
    g.add(cFrame);

    const anvil = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.7, 24), chrome);
    anvil.rotation.z = Math.PI / 2;
    anvil.position.set(-3.25, 0.1, 0);
    g.add(anvil);

    // Fixed Sleeve with crisp readable 0.5mm scale texture
    const sleeveLen = 3.2;
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, sleeveLen, 32), chrome);
    sleeve.rotation.z = Math.PI / 2;
    sleeve.position.set(1.6, 0.1, 0);
    g.add(sleeve);

    // Readable flat-ish scale strip on front of sleeve
    // 25 mm = (25*72)/2048 * sleeveLen = 2.8125 units; x0 = left of sleeve + (120/2048)*sleeveLen
    const sleeveZeroX = (1.6 - sleeveLen / 2) + (120 / 2048) * sleeveLen;
    const unitPerMm = (72 / 2048) * sleeveLen;

    const sleeveScale = new THREE.Mesh(
      new THREE.PlaneGeometry(sleeveLen, 0.72),
      new THREE.MeshBasicMaterial({ map: makeSleeveTexture() })
    );
    sleeveScale.position.set(1.6, 0.1, 0.455);
    g.add(sleeveScale);

    // Movable Spindle + Rotating Thimble (aligned so left edge of thimble sits at sleeveZeroX + x * unitPerMm)
    const spindleGrp = new THREE.Group();
    const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 3.2, 24), chrome);
    spindle.rotation.z = Math.PI / 2;
    spindle.position.set(-1.6, 0.1, 0);

    const thimbleLen = 2.1;
    const thimbleMat = new THREE.MeshStandardMaterial({
      map: makeThimbleTexture(),
      roughness: 0.4,
      metalness: 0.35
    });
    const thimble = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, thimbleLen, 48), thimbleMat);
    thimble.rotation.z = Math.PI / 2;
    thimble.position.set(thimbleLen / 2, 0.1, 0);

    // Proper axial knurling ridges along the RIGHT half of the thimble (NO radial spikes!)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      // In thimble local space, cylinder axis is Y! So axial ridges are BoxGeometry(0.035, 0.9, 0.035)
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.9, 0.035), chrome);
      bar.position.set(Math.cos(a) * 0.625, -0.45, Math.sin(a) * 0.625);
      thimble.add(bar);
    }

    const ratchet = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.7, 20), chrome);
    ratchet.rotation.z = Math.PI / 2;
    ratchet.position.set(thimbleLen + 0.35, 0.1, 0);

    spindleGrp.add(spindle, thimble, ratchet);
    g.add(spindleGrp);

    const plate = new THREE.Mesh(new THREE.BoxGeometry(1, 1.3, 1.3), copper);
    plate.castShadow = true;
    g.add(plate);

    const lbl = spriteLabel('Baca skala! (? mm)', '#38bdf8');
    lbl.position.set(0, 1.55, 0);
    lbl.scale.set(3.6, 0.52, 1);
    g.add(lbl);

    return () => {
      const raw = (typeof MS !== 'undefined' && MS.h !== undefined) ? MS.h : val('m-x', 578);
      const x = raw / 100; // mm (0.30 .. 24.70)
      const shown = (typeof MS !== 'undefined') ? !!MS.show : true;

      // Left edge of thimble aligns with x * unitPerMm on sleeve
      const edgeX = sleeveZeroX + x * unitPerMm;
      spindleGrp.position.x = edgeX;

      // Specimen clamped between anvil (-2.9) and spindle left tip
      const spindleTipX = edgeX - 3.2;
      const gap = Math.max(0.08, spindleTipX - (-2.9));
      plate.scale.x = gap;
      plate.position.set(-2.9 + gap / 2, 0.1, 0);

      // Rotate thimble around X so division (raw % 50) aligns directly with datum line (+Z)
      const div = (raw % 50) / 50; // 0..1
      thimble.rotation.x = div * Math.PI * 2;

      lbl.setText(shown ? ('d = ' + x.toFixed(2).replace('.', ',') + ' mm') : 'Baca skala! (? mm)');
    };
  }, { cam: { theta: -0.06, phi: 1.42, dist: 8.5, tx: 0.3, ty: 2.35, tz: 0 } });

  /* =========================================================
     3. PENGUKURAN BERULANG 3D (BANDUL + STOPWATCH DIGITAL 3D)
     ========================================================= */
  mount('cv-br', ({ scene }) => {
    const steel = metal(0x94a3b8, 0.8, 0.25);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5.2, 16), steel);
    stand.position.set(-3.4, 2.6, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 0.16), steel);
    arm.position.set(-2.3, 5.1, 0);
    scene.add(stand, arm);

    const pivot = new THREE.Group();
    pivot.position.set(-1.3, 5.05, 0);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 10), steel);
    const bob = new THREE.Mesh(new THREE.SphereGeometry(0.4, 28, 28), metal(0xf59e0b, 0.85, 0.2));
    bob.castShadow = true;
    pivot.add(rod, bob);
    scene.add(pivot);

    const swGroup = new THREE.Group();
    swGroup.position.set(2.3, 2.4, 0);
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.0, 0.7), metal(0x0f172a, 0.55, 0.35));
    body.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.45, 16), metal(0xf59e0b, 0.8, 0.25));
    crown.position.set(0, 1.2, 0);
    swGroup.add(body, crown);

    const swLbl = spriteLabel('0,00 s (0/20)', '#5eead4');
    swLbl.position.set(0, 0.24, 0.42);
    swLbl.scale.set(3.4, 0.58, 1);
    swGroup.add(swLbl);

    const subLbl = spriteLabel('Stopwatch 10 Ayunan', '#94a3b8');
    subLbl.position.set(0, -0.44, 0.42);
    subLbl.scale.set(3.0, 0.52, 1);
    swGroup.add(subLbl);
    scene.add(swGroup);

    return (t) => {
      const L = (typeof BR !== 'undefined') ? BR.L : val('b-L', 1.0);
      const tSim = (typeof BR !== 'undefined') ? BR.t : t;
      const T = 2 * Math.PI * Math.sqrt(Math.max(0.2, L) / 9.8);
      const visLen = 1.4 + L * 1.15;
      rod.scale.y = visLen;
      rod.position.y = -visLen / 2;
      bob.position.y = -visLen;
      pivot.rotation.z = 0.32 * Math.cos((2 * Math.PI * tSim) / T);

      if (typeof BR !== 'undefined' && BR.data) {
        const n = BR.data.length;
        const last = n ? BR.data[n - 1] : 0;
        swLbl.setText(last.toFixed(2).replace('.', ',') + ' s (' + n + '/20)');
      }
    };
  }, { cam: { theta: 0.25, phi: 1.25, dist: 11.5, tx: 0.4, ty: 2.4, tz: 0 } });

  /* =========================================================
     4. AKURASI & PRESISI 3D (PAPAN TARGET + TEMBAKAN AK.pts)
     ========================================================= */
  mount('cv-ak', ({ scene }) => {
    const board = new THREE.Group();
    board.position.set(0, 2.5, 0);
    scene.add(board);

    const rings = [
      { r: 2.4, c: 0xe2e8f0 }, { r: 1.9, c: 0x0ea5e9 },
      { r: 1.4, c: 0xf8fafc }, { r: 0.9, c: 0xe11d48 }, { r: 0.35, c: 0xfacc15 }
    ];
    rings.forEach((rg, i) => {
      const disk = new THREE.Mesh(
        new THREE.CylinderGeometry(rg.r, rg.r, 0.16, 40),
        new THREE.MeshStandardMaterial({ color: rg.c, roughness: 0.5 })
      );
      disk.rotation.x = Math.PI / 2;
      disk.position.z = i * 0.015;
      disk.receiveShadow = true;
      board.add(disk);
    });

    const legMat = metal(0x475569, 0.7, 0.4);
    const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 12), legMat);
    leg1.position.set(-1.1, -1.4, -0.4); leg1.rotation.z = 0.25;
    const leg2 = leg1.clone(); leg2.position.x = 1.1; leg2.rotation.z = -0.25;
    board.add(leg1, leg2);

    const darts = [];
    for (let i = 0; i < 10; i++) {
      const d = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.014, 0.78, 10), metal(0xf97316, 0.6, 0.3));
      shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.39;
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), glow(0x38bdf8, 0.55));
      fin.rotation.x = Math.PI / 2; fin.position.z = 0.76;
      d.add(shaft, fin);
      d.visible = false;
      board.add(d);
      darts.push(d);
    }

    // 3D Purple Mean Marker (✕) & Spread Ring (sebaran sd)
    const meanGrp = new THREE.Group();
    const xMat = glow(0xa855f7, 0.9);
    const xBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.055, 0.04), xMat);
    xBar1.rotation.z = Math.PI / 4;
    const xBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.055, 0.04), xMat);
    xBar2.rotation.z = -Math.PI / 4;
    meanGrp.add(xBar1, xBar2);
    meanGrp.visible = false;
    board.add(meanGrp);

    const spreadRing = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.025, 10, 48),
      glow(0xa855f7, 0.8)
    );
    spreadRing.visible = false;
    board.add(spreadRing);

    const lbl = spriteLabel('Klik "Lakukan 10 pengukuran"', '#38bdf8');
    lbl.position.set(0, 2.75, 0);
    lbl.scale.set(3.6, 0.52, 1);
    board.add(lbl);

    return () => {
      const pts = (typeof AK !== 'undefined' && AK.pts) ? AK.pts : [];
      for (let i = 0; i < darts.length; i++) {
        if (i < pts.length) {
          darts[i].visible = true;
          const px = Math.max(-2.35, Math.min(2.35, pts[i][0] * 0.24));
          const py = Math.max(-2.35, Math.min(2.35, -pts[i][1] * 0.24));
          darts[i].position.set(px, py, 0.12);
        } else {
          darts[i].visible = false;
        }
      }
      if (!pts.length) {
        meanGrp.visible = false;
        spreadRing.visible = false;
        lbl.setText('Klik "Lakukan 10 pengukuran"');
      } else {
        let mx = 0, my = 0;
        pts.forEach(([x, y]) => { mx += x; my += y; });
        mx /= pts.length; my /= pts.length;
        const dm = Math.hypot(mx, my);
        const sd = Math.sqrt(pts.reduce((a, [x, y]) => a + (x - mx) ** 2 + (y - my) ** 2, 0) / pts.length);
        const mx3 = Math.max(-2.35, Math.min(2.35, mx * 0.24));
        const my3 = Math.max(-2.35, Math.min(2.35, -my * 0.24));
        meanGrp.visible = true;
        meanGrp.position.set(mx3, my3, 0.16);
        spreadRing.visible = true;
        spreadRing.position.set(mx3, my3, 0.15);
        spreadRing.scale.setScalar(Math.max(0.14, Math.min(2.3, sd * 0.24)));

        const ak = dm < 1.5, pr = sd < 1.5;
        lbl.setText(ak && pr ? 'Akurat & Presisi' : pr ? 'Presisi, Tidak Akurat' : ak ? 'Akurat, Tidak Presisi' : 'Tidak Akurat & Tidak Presisi');
      }
    };
  }, { cam: { theta: 0.35, phi: 1.3, dist: 10.4, tx: 0, ty: 2.5, tz: 0 } });
})();
