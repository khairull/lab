/* =========================================================================
   LAB FISIKA 3D WEBGL — OPTIK GEOMETRIS (Kelas XII)
   4 Simulasi 3D akurat secara fisika:
   1. Cermin Lengkung (cv-cm): 1/f = 1/s + 1/s', sinar pantul nyata vs perpanjangan maya, titik F & M
   2. Pembiasan Snellius (cv-sn): n₁ sin θ₁ = n₂ sin θ₂, pemantulan sempurna (TIR)
   3. Lensa Tipis (cv-ln): 1/f = 1/s + 1/s', sinar bias nyata vs maya, titik F, F', 2F, 2F'
   4. Mata & Kacamata (cv-mt): Rumus daya mata & lensa (mt-PR, mt-PP, mt-k, mt-d, mt-g)
   ========================================================================= */
(function () {
  if (!window.Lab3D) return;
  const { mount, val, str, metal, glass, glow, arrow, spriteLabel } = Lab3D;
  let UP = null;

  function makeBeam(colorHex, opacity) {
    const isDim = opacity !== undefined && opacity < 1;
    const mat = isDim
      ? new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: opacity })
      : glow(colorHex, 0.9);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(isDim ? 0.022 : 0.032, isDim ? 0.022 : 0.032, 1, 8), mat);
    m.setEndpoints = function (a, b) {
      if (!UP) UP = new THREE.Vector3(0, 1, 0);
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      if (len < 0.01) { m.visible = false; return; }
      m.visible = true;
      m.position.copy(a).addScaledVector(dir, 0.5);
      m.scale.set(1, len, 1);
      m.quaternion.setFromUnitVectors(UP, dir.normalize());
    };
    return m;
  }

  function makeMarker(scene, labelTxt, colorHex) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), glow(colorHex, 0.9));
    const tag = spriteLabel(labelTxt, '#' + colorHex.toString(16).padStart(6, '0'));
    tag.scale.set(0.8, 0.34, 1);
    scene.add(dot, tag);
    return {
      setPos(x, y) {
        dot.position.set(x, y, 0);
        tag.position.set(x, y - 0.35, 0);
      },
      setVisible(v) { dot.visible = v; tag.visible = v; }
    };
  }

  /* =========================================================================
     1. CERMIN LENGKUNG (cv-cm)
     ========================================================================= */
  mount('cv-cm', ({ scene }) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.22, 1.2), metal(0x334155, 0.6, 0.35));
    bench.position.y = 0.11; bench.receiveShadow = true;
    scene.add(bench);

    // Optical axis
    const axis = makeBeam(0x94a3b8, 0.45);
    axis.setEndpoints(new THREE.Vector3(-5.5, 1.5, 0), new THREE.Vector3(5.5, 1.5, 0));
    scene.add(axis);

    const mirrorGeo = new THREE.CylinderGeometry(3.2, 3.2, 2.4, 24, 1, true, -0.45, 0.9);
    const mirror = new THREE.Mesh(mirrorGeo, metal(0xe2e8f0, 0.95, 0.08));
    mirror.material.side = THREE.DoubleSide;
    mirror.position.set(2.5, 1.8, 0);
    scene.add(mirror);

    const objArrow = arrow(0x22c55e, 1.2, 0.065);
    const imgArrow = arrow(0xfbbf24, 1.2, 0.065);
    scene.add(objArrow, imgArrow);

    const fMark = makeMarker(scene, 'F', 0x38bdf8);
    const mMark = makeMarker(scene, 'M', 0xa78bfa);

    const ray1 = makeBeam(0xef4444), ray2 = makeBeam(0xef4444);
    const ray3 = makeBeam(0x38bdf8), ray4 = makeBeam(0x38bdf8);
    const vRay2 = makeBeam(0xef4444, 0.35), vRay4 = makeBeam(0x38bdf8, 0.35);
    scene.add(ray1, ray2, ray3, ray4, vRay2, vRay4);

    const lbl = spriteLabel('Cermin Lengkung 3D', '#38bdf8');
    lbl.position.set(0, 4.15, 0); lbl.scale.set(4.8, 0.62, 1);
    scene.add(lbl);

    const AX_Y = 1.5, mX = 2.5, scale = 0.085, hObj = 1.1;

    return () => {
      const typ = str('cm-t', 'cekung').toLowerCase();
      const isConvex = /cembung|conv/i.test(typ);
      const fMag = Math.max(5, val('cm-f', 10));
      const f = isConvex ? -fMag : fMag;
      const s = Math.max(2, val('cm-s', 30));

      mirror.rotation.y = isConvex ? -Math.PI / 2 : Math.PI / 2;
      mirror.position.x = isConvex ? mX + 3.2 : mX - 3.2;

      const fX = mX - f * scale;
      const cX = mX - 2 * f * scale;
      fMark.setPos(fX, AX_Y);
      mMark.setPos(cX, AX_Y);

      const oX = Math.max(-5.2, mX - s * scale);
      objArrow.position.set(oX, AX_Y, 0);
      objArrow.setLength(hObj);

      const oTop = new THREE.Vector3(oX, AX_Y + hObj, 0);
      const hitTop = new THREE.Vector3(mX, AX_Y + hObj, 0);
      const hitMid = new THREE.Vector3(mX, AX_Y, 0);

      ray1.setEndpoints(oTop, hitTop);
      ray3.setEndpoints(oTop, hitMid);

      const denom = s - f;
      if (Math.abs(denom) < 0.15) {
        imgArrow.visible = false;
        vRay2.visible = vRay4.visible = false;
        // Parallel reflected rays toward F and parallel to ray3
        const dir1 = new THREE.Vector3(fX - mX, -hObj, 0).normalize();
        const dir2 = new THREE.Vector3(oX - mX, -hObj, 0).normalize();
        ray2.setEndpoints(hitTop, hitTop.clone().addScaledVector(dir1, 6.0));
        ray4.setEndpoints(hitMid, hitMid.clone().addScaledVector(dir2, 6.0));
        lbl.setText((isConvex ? 'Cembung' : 'Cekung') + ' · s = f → Bayangan di ∞');
        return;
      }

      const si = (s * f) / denom;
      const M = -si / s;
      const iX = Math.max(-5.3, Math.min(5.3, mX - si * scale));
      const iH = Math.max(-1.85, Math.min(1.85, M * hObj));

      imgArrow.visible = true;
      imgArrow.position.set(iX, AX_Y, 0);
      imgArrow.rotation.z = iH >= 0 ? 0 : Math.PI;
      imgArrow.setLength(Math.max(0.08, Math.abs(iH)));

      const iTop = new THREE.Vector3(iX, AX_Y + iH, 0);
      if (si > 0) {
        // Real image in front of mirror (left of mX)
        ray2.setEndpoints(hitTop, iTop);
        ray4.setEndpoints(hitMid, iTop);
        vRay2.visible = vRay4.visible = false;
      } else {
        // Virtual image behind mirror (right of mX): real rays reflect LEFT, virtual extensions go RIGHT
        const dir1 = new THREE.Vector3(hitTop.x - iTop.x, hitTop.y - iTop.y, 0).normalize();
        const dir2 = new THREE.Vector3(hitMid.x - iTop.x, hitMid.y - iTop.y, 0).normalize();
        ray2.setEndpoints(hitTop, hitTop.clone().addScaledVector(dir1, 5.8));
        ray4.setEndpoints(hitMid, hitMid.clone().addScaledVector(dir2, 5.8));
        vRay2.setEndpoints(hitTop, iTop);
        vRay4.setEndpoints(hitMid, iTop);
      }

      const sif = (si > 0 ? 'Nyata, terbalik' : 'Maya, tegak');
      lbl.setText((isConvex ? 'Cembung' : 'Cekung') + " · s'=" + si.toFixed(1) + 'cm · M=' + Math.abs(M).toFixed(2) + '× (' + sif + ')');
    };
  }, { cam: { theta: 0.2, phi: 1.24, dist: 11.4, tx: 0, ty: 1.9, tz: 0 } });

  /* =========================================================================
     2. PEMBIASAN SNELLIUS (cv-sn)
     ========================================================================= */
  const N_LIST = [1.00, 1.33, 1.50, 2.42];
  const N_NAMES = ['Udara', 'Air', 'Kaca', 'Intan'];

  mount('cv-sn', ({ scene }) => {
    const topMat = glass(0x94a3b8, 0.10);
    const topBlock = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.4, 3.2), topMat);
    topBlock.position.set(0, 3.8, 0);
    const blockMat = glass(0x38bdf8, 0.34);
    const block = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.6, 3.2), blockMat);
    block.position.set(0, 1.3, 0);
    scene.add(topBlock, block);

    const normal = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 5.2, 8), metal(0x94a3b8, 0.4, 0.5));
    normal.position.set(0, 2.6, 0);
    scene.add(normal);

    const beamIn = makeBeam(0xef4444);
    const beamRefl = makeBeam(0xfbbf24);
    const beamRefr = makeBeam(0x22c55e);
    scene.add(beamIn, beamRefl, beamRefr);

    const m1Lbl = spriteLabel('n₁ = 1.00', '#cbd5e1'); m1Lbl.position.set(2.4, 3.3, 1.65); m1Lbl.scale.set(2.1, 0.38, 1);
    const m2Lbl = spriteLabel('n₂ = 1.50', '#7dd3fc'); m2Lbl.position.set(2.4, 1.8, 1.65); m2Lbl.scale.set(2.1, 0.38, 1);
    const lbl = spriteLabel('Hukum Snellius 3D', '#22c55e');
    lbl.position.set(0, 5.25, 0); lbl.scale.set(4.8, 0.62, 1);
    scene.add(m1Lbl, m2Lbl, lbl);

    return () => {
      const iA = Math.max(0, Math.min(3, Math.round(val('sn-a', 0))));
      const iB = Math.max(0, Math.min(3, Math.round(val('sn-b', 2))));
      const n1 = N_LIST[iA], n2 = N_LIST[iB];
      const deg = val('sn-t', 40);
      const rad = deg * Math.PI / 180;

      topMat.opacity = iA === 0 ? 0.03 : (0.14 + iA * 0.08);
      blockMat.opacity = iB === 0 ? 0.08 : (0.20 + iB * 0.1);
      m1Lbl.setText(N_NAMES[iA] + ' · n₁=' + n1.toFixed(2));
      m2Lbl.setText(N_NAMES[iB] + ' · n₂=' + n2.toFixed(2));

      const hit = new THREE.Vector3(0, 2.6, 0);
      const pIn = new THREE.Vector3(-Math.sin(rad) * 3.1, 2.6 + Math.cos(rad) * 3.1, 0);
      const pRefl = new THREE.Vector3(Math.sin(rad) * 2.9, 2.6 + Math.cos(rad) * 2.9, 0);
      beamIn.setEndpoints(pIn, hit);
      beamRefl.setEndpoints(hit, pRefl);

      const sinR = (n1 / n2) * Math.sin(rad);
      if (sinR > 1) {
        beamRefr.visible = false;
        const tc = (Math.asin(n2 / n1) * 180 / Math.PI).toFixed(1);
        lbl.setText(N_NAMES[iA] + '→' + N_NAMES[iB] + ' · Pemantulan Sempurna (θc=' + tc + '°)');
      } else {
        const radR = Math.asin(sinR);
        const pRefr = new THREE.Vector3(Math.sin(radR) * 2.6, 2.6 - Math.cos(radR) * 2.6, 0);
        beamRefr.setEndpoints(hit, pRefr);
        lbl.setText(N_NAMES[iA] + '→' + N_NAMES[iB] + ' · θ₁=' + deg + '° → θ₂=' + (radR * 180 / Math.PI).toFixed(1) + '°');
      }
    };
  }, { cam: { theta: 0.25, phi: 1.2, dist: 10.8, tx: 0, ty: 2.5, tz: 0 } });

  /* =========================================================================
     3. LENSA TIPIS (cv-ln)
     ========================================================================= */
  mount('cv-ln', ({ scene }) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.2, 1.0), metal(0x334155, 0.6, 0.35));
    rail.position.y = 0.1; rail.receiveShadow = true;
    scene.add(rail);

    const AX_Y = 1.85;
    const axis = makeBeam(0x94a3b8, 0.45);
    axis.setEndpoints(new THREE.Vector3(-5.6, AX_Y, 0), new THREE.Vector3(5.6, AX_Y, 0));
    scene.add(axis);

    const lensMat = glass(0x7dd3fc, 0.42);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(1.45, 32, 24), lensMat);
    lens.scale.set(0.22, 1.0, 1.0);
    lens.position.set(0, AX_Y, 0);
    const lensRim = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.055, 12, 40), metal(0x94a3b8, 0.8, 0.2));
    lensRim.rotation.y = Math.PI / 2;
    lensRim.position.set(0, AX_Y, 0);
    scene.add(lens, lensRim);

    const fL = makeMarker(scene, 'F', 0x38bdf8);
    const fR = makeMarker(scene, "F'", 0x38bdf8);

    const objArrow = arrow(0x22c55e, 1.1, 0.065);
    const imgArrow = arrow(0xfbbf24, 1.1, 0.065);
    scene.add(objArrow, imgArrow);

    const r1 = makeBeam(0xef4444), r2 = makeBeam(0xef4444), r3 = makeBeam(0x38bdf8);
    const vr2 = makeBeam(0xef4444, 0.35), vr3 = makeBeam(0x38bdf8, 0.35);
    scene.add(r1, r2, r3, vr2, vr3);

    const lbl = spriteLabel('Lensa Tipis 3D', '#7dd3fc');
    lbl.position.set(0, 4.15, 0); lbl.scale.set(4.8, 0.62, 1);
    scene.add(lbl);

    const sc = 0.085, hObj = 1.05;

    return () => {
      const typ = str('ln-t', 'cembung').toLowerCase();
      const isConcave = /cekung|conc/i.test(typ);
      const fMag = Math.max(5, val('ln-f', 10));
      const f = isConcave ? -fMag : fMag;
      const s = Math.max(2, val('ln-s', 30));

      lens.scale.set(isConcave ? 0.06 : 0.24, 1.0, 1.0);
      lensMat.color.setHex(isConcave ? 0xa78bfa : 0x7dd3fc);

      fL.setPos(-fMag * sc, AX_Y);
      fR.setPos(fMag * sc, AX_Y);

      const oX = Math.max(-5.2, -s * sc);
      objArrow.position.set(oX, AX_Y, 0);
      objArrow.setLength(hObj);

      const oTop = new THREE.Vector3(oX, AX_Y + hObj, 0);
      const lTop = new THREE.Vector3(0, AX_Y + hObj, 0);
      const lMid = new THREE.Vector3(0, AX_Y, 0);
      r1.setEndpoints(oTop, lTop);

      const denom = s - f;
      if (Math.abs(denom) < 0.15) {
        imgArrow.visible = false;
        vr2.visible = vr3.visible = false;
        const dir1 = new THREE.Vector3(fMag * sc, -hObj, 0).normalize();
        const dir2 = new THREE.Vector3(-oX, -hObj, 0).normalize();
        r2.setEndpoints(lTop, lTop.clone().addScaledVector(dir1, 5.5));
        r3.setEndpoints(oTop, lMid.clone().addScaledVector(dir2, 5.5));
        lbl.setText((isConcave ? 'Cekung (−)' : 'Cembung (+)') + ' · s = f → Bayangan di ∞');
        return;
      }

      const si = (s * f) / denom;
      const M = -si / s;
      const iX = Math.max(-5.2, Math.min(5.2, si * sc));
      const iH = Math.max(-1.8, Math.min(1.8, M * hObj));

      imgArrow.visible = true;
      imgArrow.position.set(iX, AX_Y, 0);
      imgArrow.rotation.z = iH >= 0 ? 0 : Math.PI;
      imgArrow.setLength(Math.max(0.08, Math.abs(iH)));

      const iTop = new THREE.Vector3(iX, AX_Y + iH, 0);
      if (si > 0) {
        // Real image on right side of lens
        r2.setEndpoints(lTop, iTop);
        r3.setEndpoints(oTop, iTop);
        vr2.visible = vr3.visible = false;
      } else {
        // Virtual image on left side: real rays refract RIGHTWARD diverging away from iTop!
        const dir1 = new THREE.Vector3(lTop.x - iTop.x, lTop.y - iTop.y, 0).normalize();
        const dir2 = new THREE.Vector3(lMid.x - oTop.x, lMid.y - oTop.y, 0).normalize();
        r2.setEndpoints(lTop, lTop.clone().addScaledVector(dir1, 5.2));
        r3.setEndpoints(oTop, lMid.clone().addScaledVector(dir2, 5.2));
        vr2.setEndpoints(iTop, lTop);
        vr3.setEndpoints(iTop, lMid);
      }

      const sif = si > 0 ? 'Nyata, terbalik' : 'Maya, tegak';
      lbl.setText((isConcave ? 'Cekung (−)' : 'Cembung (+)') + " · s'=" + si.toFixed(1) + 'cm · M=' + Math.abs(M).toFixed(2) + '× (' + sif + ')');
    };
  }, { cam: { theta: 0.22, phi: 1.22, dist: 11.4, tx: 0, ty: 1.9, tz: 0 } });

  /* =========================================================================
     4. MATA & KACAMATA (cv-mt) — sinkron penuh dengan mt-k, mt-PR, mt-PP, mt-d, mt-g
     ========================================================================= */
  mount('cv-mt', ({ scene }) => {
    const eyeShell = new THREE.Mesh(new THREE.SphereGeometry(1.75, 32, 24), glass(0xe2e8f0, 0.24));
    eyeShell.position.set(1.6, 2.1, 0);
    scene.add(eyeShell);

    const eyeLens = new THREE.Mesh(new THREE.SphereGeometry(0.7, 24, 18), glass(0x7dd3fc, 0.55));
    eyeLens.scale.set(0.32, 1.0, 1.0);
    eyeLens.position.set(0.15, 2.1, 0);
    scene.add(eyeLens);

    const retina = new THREE.Mesh(
      new THREE.SphereGeometry(1.68, 24, 18, -0.6, 1.2, 0.9, 1.3),
      glow(0xf59e0b, 0.45)
    );
    retina.material.side = THREE.DoubleSide;
    retina.position.set(1.6, 2.1, 0);
    scene.add(retina);

    const specMat = glass(0x34d399, 0.48);
    const specLens = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 28), specMat);
    specLens.rotation.z = Math.PI / 2;
    specLens.position.set(-1.35, 2.1, 0);
    scene.add(specLens);

    const bTopIn = makeBeam(0xef4444), bBotIn = makeBeam(0xef4444);
    const bTopMid = makeBeam(0xf59e0b), bBotMid = makeBeam(0xf59e0b);
    const bTopOut = makeBeam(0x22c55e), bBotOut = makeBeam(0x22c55e);
    scene.add(bTopIn, bBotIn, bTopMid, bBotMid, bTopOut, bBotOut);

    const focusDot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), glow(0xfef08a, 1.0));
    scene.add(focusDot);

    const lbl = spriteLabel('Model Bola Mata 3D', '#34d399');
    lbl.position.set(0.4, 4.45, 0); lbl.scale.set(5.2, 0.62, 1);
    scene.add(lbl);

    return () => {
      const cond = str('mt-k', 'miopi').toLowerCase();
      const PR = Math.max(25, val('mt-PR', 200));
      const PP = Math.max(25, val('mt-PP', 100));
      const dist = str('mt-d', 'jauh').toLowerCase();
      const hasGlasses = str('mt-g', 'tanpa').toLowerCase() === 'pakai';

      const rec = cond === 'miopi' ? -100 / PR : cond === 'hiper' ? 4 - 100 / PP : 0;
      const Pmin = cond === 'miopi' ? 50 + 100 / PR : 50;
      const Pmax = cond === 'hiper' ? 50 + 100 / PP : 60;
      const Pk = hasGlasses ? rec : 0;
      const inv = dist === 'jauh' ? 0 : 4;
      const Pe = Math.max(Pmin, Math.min(Pmax, 50 + inv - Pk));
      const v = 1 / (Pe + Pk - inv);
      const shift = v - 0.02;

      const sp = shift === 0 ? 0 : Math.sign(shift) * Math.min(1.5, Math.sqrt(Math.abs(shift) / 0.02) * 1.15);
      const focusX = 3.25 + sp;
      focusDot.position.set(focusX, 2.1, 0);

      const showSpec = hasGlasses && Math.abs(Pk) > 1e-4;
      specLens.visible = showSpec;
      specMat.color.setHex(Pk < 0 ? 0x38bdf8 : 0x34d399);

      const srcX = dist === 'dekat' ? -3.0 : -4.4;
      const srcYTop = dist === 'dekat' ? 2.22 : 2.65;
      const srcYBot = dist === 'dekat' ? 1.98 : 1.55;
      const lensTop = new THREE.Vector3(0.15, 2.65, 0);
      const lensBot = new THREE.Vector3(0.15, 1.55, 0);
      const foc = new THREE.Vector3(focusX, 2.1, 0);

      if (showSpec) {
        const spYTop = dist === 'dekat' ? 2.38 : 2.65;
        const spYBot = dist === 'dekat' ? 1.82 : 1.55;
        const spTop = new THREE.Vector3(-1.35, spYTop, 0);
        const spBot = new THREE.Vector3(-1.35, spYBot, 0);
        // Diverge slightly for concave (Pk < 0), converge for convex (Pk > 0)
        const defl = Pk < 0 ? 0.14 : -0.14;
        const eTop = new THREE.Vector3(0.15, spYTop + defl, 0);
        const eBot = new THREE.Vector3(0.15, spYBot - defl, 0);
        bTopIn.setEndpoints(new THREE.Vector3(srcX, srcYTop, 0), spTop);
        bBotIn.setEndpoints(new THREE.Vector3(srcX, srcYBot, 0), spBot);
        bTopMid.setEndpoints(spTop, eTop);
        bBotMid.setEndpoints(spBot, eBot);
        bTopOut.setEndpoints(eTop, foc);
        bBotOut.setEndpoints(eBot, foc);
      } else {
        bTopMid.visible = bBotMid.visible = false;
        bTopIn.setEndpoints(new THREE.Vector3(srcX, srcYTop, 0), lensTop);
        bBotIn.setEndpoints(new THREE.Vector3(srcX, srcYBot, 0), lensBot);
        bTopOut.setEndpoints(lensTop, foc);
        bBotOut.setEndpoints(lensBot, foc);
      }

      const sharp = Math.abs(sp) < 0.06;
      const pTxt = Math.abs(Pk) > 1e-4 ? ' (' + (Pk > 0 ? '+' : '') + Pk.toFixed(2) + ' D)' : '';
      if (sharp) {
        lbl.setText('Fokus tepat di retina' + pTxt + ' · Jelas');
      } else {
        lbl.setText(sp < 0 ? 'Miopi · Fokus di depan retina' : 'Hipermetropi · Fokus di belakang retina');
      }
    };
  }, { cam: { theta: 0.25, phi: 1.2, dist: 10.6, tx: 0.2, ty: 2.1, tz: 0 } });
})();
