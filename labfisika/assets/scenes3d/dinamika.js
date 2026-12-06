/* 3D WebGL Scenes: DINAMIKA (Hukum Newton, Gaya Gesek, Bidang Miring, Katrol)
   Sinkron langsung dengan state NW, GS, MR, KT dan pilihan permukaan s-sf / m-sf / k-mu */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, metal, arrow, spriteLabel } = Lab3D;

  // 1. HUKUM I & II NEWTON 3D (sinkron dengan NW)
  mount('cv-nw', ({ scene }) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 2.6), metal(0x334155, 0.6, 0.4));
    rail.position.y = 0.1; rail.receiveShadow = true; scene.add(rail);

    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.4), metal(0x0284c7, 0.4, 0.35));
    crate.castShadow = true; scene.add(crate);

    const fArr = arrow(0xf97316, 1.8, 0.065);
    fArr.rotation.z = -Math.PI / 2; scene.add(fArr);

    const lbl = spriteLabel('F = 20 N · m = 4 kg', '#38bdf8');
    lbl.position.set(0, 3.0, 0); lbl.scale.set(3.8, 0.62, 1);
    scene.add(lbl);

    return () => {
      const F = (typeof NW !== 'undefined') ? (NW.off ? 0 : NW.F) : val('n-F', 20);
      const m = (typeof NW !== 'undefined') ? NW.m : val('n-m', 4);
      const xSim = (typeof NW !== 'undefined') ? NW.x : 0;
      const L = (typeof NW !== 'undefined' && NW.L) ? NW.L : 60;

      const x = -6.2 + (Math.min(L, Math.max(0, xSim)) / L) * 12.4;
      const sc = 0.7 + (m / 12) * 0.55;
      crate.scale.setScalar(sc);
      crate.position.set(x, 0.2 + 0.6 * sc, 0);

      fArr.visible = Math.abs(F) > 0.1;
      fArr.position.set(x + (F >= 0 ? 0.85 * sc : -0.85 * sc), 0.2 + 0.6 * sc, 0);
      fArr.rotation.z = F >= 0 ? -Math.PI / 2 : Math.PI / 2;
      fArr.setLength(Math.min(3.2, Math.abs(F) * 0.07));
      lbl.setText('F=' + F + 'N · m=' + m + 'kg · a=' + (F / Math.max(1, m)).toFixed(2) + 'm/s²');
    };
  }, { cam: { theta: 0.3, phi: 1.22, dist: 13.5, tx: 0, ty: 1.3, tz: 0 } });

  // 2. GAYA GESEK 3D (sinkron dengan GS & s-sf)
  const SF_TABLE = [[0.5, 0.3], [0.9, 0.7], [0.1, 0.05]];
  mount('cv-gs', ({ scene }) => {
    const floor = new THREE.Mesh(new THREE.BoxGeometry(14, 0.2, 3.4), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }));
    floor.position.y = 0.1; floor.receiveShadow = true; scene.add(floor);

    const box = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 1.5), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 }));
    box.castShadow = true; scene.add(box);

    const fPush = arrow(0x38bdf8, 1.6, 0.065); fPush.rotation.z = -Math.PI / 2;
    const fFric = arrow(0xf43f5e, 1.2, 0.065); fFric.rotation.z = Math.PI / 2;
    scene.add(fPush, fFric);

    const lbl = spriteLabel('Gaya Gesek 3D', '#f43f5e');
    lbl.position.set(0, 3.0, 0); lbl.scale.set(3.8, 0.62, 1);
    scene.add(lbl);

    return () => {
      const F = (typeof GS !== 'undefined') ? GS.F : val('s-F', 0);
      const m = (typeof GS !== 'undefined') ? GS.m : val('s-m', 10);
      const sfIdx = (typeof GS !== 'undefined') ? GS.sf : Math.round(val('s-sf', 0));
      const [mus, muk] = SF_TABLE[sfIdx] || [0.5, 0.3];
      const fsMax = mus * m * 10, fk = muk * m * 10;
      const moving = (typeof GS !== 'undefined') ? GS.moving : (F > fsMax);
      const xSim = (typeof GS !== 'undefined') ? GS.x : 0;
      const x = -4.5 + (xSim % 9);

      const sc = 0.75 + (m / 20) * 0.45;
      box.scale.setScalar(sc);
      box.position.set(x, 0.2 + 0.7 * sc, 0);

      fPush.position.set(x + 0.95 * sc, 0.2 + 0.7 * sc, 0);
      fPush.setLength(Math.min(3.2, F * 0.025));

      const fNow = moving ? fk : Math.min(F, fsMax);
      fFric.position.set(x - 0.95 * sc, 0.35, 0);
      fFric.setLength(Math.min(3.0, fNow * 0.025));
      lbl.setText((moving ? 'Bergerak (fk=' + fk.toFixed(1) : 'Diam (fs=' + fNow.toFixed(1)) + 'N)');
    };
  }, { cam: { theta: 0.35, phi: 1.2, dist: 12, tx: 0, ty: 1.3, tz: 0 } });

  // 3. BIDANG MIRING 3D (sinkron dengan MR)
  mount('cv-mr', ({ scene }) => {
    const rampGrp = new THREE.Group();
    rampGrp.position.set(-4.2, 0.1, 0);
    const plank = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.22, 2.4), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }));
    plank.position.set(4.75, 0, 0); plank.receiveShadow = true;
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.2), metal(0x0ea5e9, 0.45, 0.3));
    block.castShadow = true;
    const nArr = arrow(0x10b981, 1.4, 0.055);
    const wArr = arrow(0xf43f5e, 1.6, 0.055); wArr.rotation.z = Math.PI;
    rampGrp.add(plank, block, nArr);
    scene.add(rampGrp, wArr);

    const lbl = spriteLabel('Bidang Miring 3D', '#38bdf8');
    lbl.position.set(0, 5.2, 0); lbl.scale.set(3.8, 0.62, 1);
    scene.add(lbl);

    return () => {
      const thDeg = (typeof MR !== 'undefined') ? MR.th : val('m-th', 30);
      const th = thDeg * Math.PI / 180;
      const dSim = (typeof MR !== 'undefined') ? MR.d : 0;
      const len = (typeof MR !== 'undefined' && MR.len) ? MR.len : 10;

      rampGrp.rotation.z = th;
      const sPos = Math.max(0.8, 8.5 - (dSim / len) * 7.6);
      block.position.set(sPos, 0.56, 0);
      nArr.position.set(sPos, 1.02, 0);
      nArr.setLength(1.6 * Math.cos(th));
      rampGrp.updateMatrixWorld();
      const worldP = new THREE.Vector3(sPos, 0.56, 0).applyMatrix4(rampGrp.matrixWorld);
      wArr.position.copy(worldP);
      lbl.setText('θ=' + thDeg + '° · d=' + dSim.toFixed(1) + 'm');
    };
  }, { cam: { theta: 0.32, phi: 1.25, dist: 14, tx: 0, ty: 2.2, tz: 0 } });

  // 4. SISTEM KATROL 3D (sinkron dengan KT & k-mu)
  mount('cv-kt', ({ scene }) => {
    const table = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 3.0), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 }));
    table.position.set(-2.2, 1.8, 0); table.receiveShadow = true; scene.add(table);

    const pulleyGrp = new THREE.Group();
    pulleyGrp.position.set(1.65, 3.85, 0);
    const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.28, 24), metal(0xf59e0b, 0.8, 0.25));
    pulley.rotation.x = Math.PI / 2;
    const spoke1 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.32), metal(0x1e293b, 0.6, 0.4));
    const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.84, 0.32), metal(0x1e293b, 0.6, 0.4));
    pulleyGrp.add(pulley, spoke1, spoke2);
    scene.add(pulleyGrp);

    const m1Mesh = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 1.2), metal(0x0284c7, 0.5, 0.3));
    m1Mesh.castShadow = true; scene.add(m1Mesh);
    const m2Mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 1.0, 24), metal(0xf97316, 0.65, 0.25));
    m2Mesh.castShadow = true; scene.add(m2Mesh);

    const ropeH = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), metal(0xe2e8f0, 0.2, 0.8));
    ropeH.rotation.z = Math.PI / 2; scene.add(ropeH);
    const ropeV = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), metal(0xe2e8f0, 0.2, 0.8));
    scene.add(ropeV);

    // Green tension arrows T
    const tArrH = arrow(0x10b981, 1.0, 0.05); tArrH.rotation.z = -Math.PI / 2;
    const tArrV = arrow(0x10b981, 1.0, 0.05);
    scene.add(tArrH, tArrV);

    const lbl = spriteLabel('Sistem Katrol 3D', '#f59e0b');
    lbl.position.set(-0.5, 5.4, 0); lbl.scale.set(3.8, 0.62, 1);
    scene.add(lbl);

    return () => {
      const m1 = (typeof KT !== 'undefined') ? KT.m1 : val('k-m1', 6);
      const m2 = (typeof KT !== 'undefined') ? KT.m2 : val('k-m2', 4);
      const mu = (typeof KT !== 'undefined') ? KT.mu : val('k-mu', 0);
      const dSim = (typeof KT !== 'undefined') ? KT.d : 0;
      const len = (typeof KT !== 'undefined' && KT.len) ? KT.len : 2.2;
      const dVis = (Math.min(len, Math.max(0, dSim)) / len) * 2.6;

      m1Mesh.scale.setScalar(0.75 + (m1 / 12) * 0.45);
      m2Mesh.scale.setScalar(0.75 + (m2 / 12) * 0.45);

      const x1 = -3.8 + dVis, y2 = 3.1 - dVis;
      m1Mesh.position.set(x1, 4.1, 0);
      m2Mesh.position.set(2.1, y2, 0);
      pulleyGrp.rotation.z = -dVis * 2.2;
      const lenH = Math.max(0.2, 1.65 - x1);
      ropeH.scale.y = lenH; ropeH.position.set(x1 + lenH / 2, 4.2, 0);
      const lenV = Math.max(0.2, 3.85 - y2);
      ropeV.scale.y = lenV; ropeV.position.set(2.1, y2 + lenV / 2, 0);

      tArrH.position.set(x1 + 0.65, 4.45, 0);
      tArrV.position.set(2.38, y2 + 0.55, 0);
      lbl.setText('m₁=' + m1 + 'kg · m₂=' + m2 + 'kg · μ=' + mu.toFixed(2));
    };
  }, { cam: { theta: 0.35, phi: 1.24, dist: 13.5, tx: -0.5, ty: 2.6, tz: 0 } });
})();
