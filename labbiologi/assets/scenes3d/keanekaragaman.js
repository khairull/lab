/* =========================================================================
   LAB BIOLOGI 3D — KEANEKARAGAMAN HAYATI (Kelas X · Fase E)
   1. Tingkat Gen (3 Kultivar Mangga pada Ranting Berdaun), Jenis (Palem Berdaun Sirip) & Ekosistem 3D
   2. Peta Relief Biogeografi Nusantara 3D (Garis Pantai Multi-Titik + Batimetri Paparan Sunda/Sahul)
   3. Lab Spesimen Kunci Determinasi Dikotom 3D (5 spesimen botani/fungi detail)
   4. Simulasi Fragmentasi Hutan & Jembatan Koridor Satwa 3D
   ========================================================================= */
import { INDONESIA_GEO } from './indonesia-geo.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {

  function makeGeoIsland(pts, depth, mat, y = 0) {
    if (!pts || pts.length < 3) return null;
    const s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    let g = new THREE.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.002,
      bevelSegments: 1
    });
    g.computeBoundingSphere();
    if (!g.boundingSphere || !Number.isFinite(g.boundingSphere.radius) || g.boundingSphere.radius <= 0) {
      g.dispose();
      g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
      g.computeBoundingSphere();
    }
    g.rotateX(Math.PI / 2);
    g.translate(0, y + depth, 0);
    // World-planar UV agar tekstur relief topografi menempel presisi di seluruh pulau
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    const w = INDONESIA_GEO.bounds.slabW;
    const d = INDONESIA_GEO.bounds.slabD;
    const hw = w * 0.5;
    const hd = d * 0.5;
    for (let i = 0; i < pos.count; i++) {
      const u = (pos.getX(i) + hw) / w;
      const v = 1 - (pos.getZ(i) + hd) / d;
      uv.setXY(i, u, v);
    }
    uv.needsUpdate = true;
    return new THREE.Mesh(g, mat);
  }

  function makeLeafBlade(len, wid, mat) {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.quadraticCurveTo(wid * 0.65, len * 0.35, 0, len);
    s.quadraticCurveTo(-wid * 0.65, len * 0.35, 0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return new THREE.Mesh(g, mat);
  }

  function buildTerrainTexture(baseHex, highHex, contourRgba) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, baseHex);
    grad.addColorStop(0.55, highHex);
    grad.addColorStop(1, baseHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    // Tekstur relief hillshade organik & kontur ketinggian halus
    for (let i = 0; i < 140; i++) {
      const x = ((i * 97) % 512);
      const y = ((i * 53) % 256);
      const r = 10 + (i % 18);
      const g = ctx.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = contourRgba;
    ctx.lineWidth = 1;
    for (let y = 14; y < 256; y += 16) {
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 16) {
        const yy = y + Math.sin(x * 0.045 + y * 0.12) * 3.5;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function drawPolyUV(ctx, ptsUV, w, h) {
    if (!ptsUV || ptsUV.length < 3) return;
    ctx.beginPath();
    ctx.moveTo(ptsUV[0][0] * w, ptsUV[0][1] * h);
    for (let i = 1; i < ptsUV.length; i++) ctx.lineTo(ptsUV[i][0] * w, ptsUV[i][1] * h);
    ctx.closePath();
  }

  function buildBathymetryTexture() {
    const c = document.createElement('canvas');
    const W = 1024, H = 512;
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    // Laut dalam pelagis Wallacea & Samudra Hindia/Pasifik
    const deepGrad = ctx.createLinearGradient(0, 0, 0, H);
    deepGrad.addColorStop(0, '#071d3a');
    deepGrad.addColorStop(0.5, '#071a33');
    deepGrad.addColorStop(1, '#041226');
    ctx.fillStyle = deepGrad;
    ctx.fillRect(0, 0, W, H);

    // Palung Jawa & Cekungan Laut Banda (laut sangat dalam)
    [INDONESIA_GEO.javaTrenchUV, INDONESIA_GEO.bandaBasinUV].forEach(poly => {
      ctx.save();
      drawPolyUV(ctx, poly, W, H);
      ctx.fillStyle = 'rgba(2, 10, 24, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(2, 10, 24, 0.45)';
      ctx.lineWidth = 18;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    });

    // Paparan Sunda & Paparan Sahul (laut dangkal <200m sesuai kontur geografi nyata)
    [INDONESIA_GEO.sundaShelfUV, INDONESIA_GEO.sahulShelfUV].forEach(poly => {
      ctx.save();
      drawPolyUV(ctx, poly, W, H);
      ctx.strokeStyle = 'rgba(14, 116, 178, 0.26)';
      ctx.lineWidth = 28;
      ctx.lineJoin = 'round';
      ctx.stroke();

      drawPolyUV(ctx, poly, W, H);
      ctx.fillStyle = '#0d4e7d';
      ctx.fill();

      drawPolyUV(ctx, poly, W, H);
      ctx.strokeStyle = 'rgba(21, 112, 166, 0.75)';
      ctx.lineWidth = 10;
      ctx.stroke();

      // Kontur batas paparan benua (-200 m)
      drawPolyUV(ctx, poly, W, H);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.restore();
    });

    // Gratikul koordinat geografis tiap 5 derajat & garis Khatulistiwa 0°
    const b = INDONESIA_GEO.bounds;
    const scale = 0.1125;
    const lonCtr = 118.5, latCtr = -2.35;
    const toPx = (lon, lat) => {
      const x = (lon - lonCtr) * scale;
      const z = -(lat - latCtr) * scale;
      return [((x + b.slabW * 0.5) / b.slabW) * W, ((z + b.slabD * 0.5) / b.slabD) * H];
    };
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
    ctx.lineWidth = 1;
    for (let lon = 95; lon <= 140; lon += 5) {
      const [px] = toPx(lon, 0);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
    }
    for (let lat = -10; lat <= 5; lat += 5) {
      const [, py] = toPx(118.5, lat);
      ctx.save();
      if (lat === 0) {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.24)';
        ctx.setLineDash([8, 6]);
      }
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke();
      ctx.restore();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /* =======================================================================
     1. TINGKAT GEN, JENIS & EKOSISTEM 3D (FOTOGRAMETRI NYATA POLY HAVEN CC0)
     ======================================================================= */
  const vTingkat = createViewer({
    stage: 'stage-tingkat',
    toolbar: 'tb-tingkat',
    challenge: 'chal-tingkat',
    partList: 'parts-tingkat',
    inspector: 'insp-tingkat',
    badge: '🌿 Atlas Fotogrametri 3D · Tingkat Gen (Kiri), Jenis (Tengah), Ekosistem (Kanan)',
    cam: { pos: [0, 1.85, 5.25], target: [0, -0.05, 0] }
  });

  const gltfLoader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  gltfLoader.setDRACOLoader(dracoLoader);
  const gltfCache = new Map();
  const MAX_CONCURRENT = 4;
  let activeLoads = 0;
  const loadQueue = [];
  function pumpQueue() {
    while (activeLoads < MAX_CONCURRENT && loadQueue.length) {
      const task = loadQueue.shift();
      activeLoads++;
      task().finally(() => {
        activeLoads--;
        pumpQueue();
      });
    }
  }
  function loadGltfOnce(url, attempt) {
    const reqUrl = attempt > 0 ? `${url}${url.includes('?') ? '&' : '?'}r=${attempt}` : url;
    return new Promise((resolve, reject) => {
      gltfLoader.load(reqUrl, (gltf) => resolve(gltf.scene), undefined, reject);
    });
  }
  function loadGltf(url) {
    if (!gltfCache.has(url)) {
      gltfCache.set(url, new Promise((resolve, reject) => {
        const delays = [350, 900];
        const runAttempt = (attempt) => {
          loadQueue.push(() => loadGltfOnce(url, attempt).then(resolve).catch((err) => {
            if (attempt < delays.length) {
              return new Promise((res) => setTimeout(res, delays[attempt])).then(() => runAttempt(attempt + 1));
            }
            reject(err);
          }));
          pumpQueue();
        };
        runAttempt(0);
      }));
    }
    return gltfCache.get(url);
  }

  function fitModel(root, targetSize, nodeName = null) {
    const grp = new THREE.Group();
    const holder = new THREE.Group();
    const src = nodeName ? (root.getObjectByName(nodeName) || root) : root;
    const model = src.clone(true);
    if (nodeName) model.position.set(0, 0, 0);
    model.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          if (m.transparent || m.alphaTest > 0 || m.alphaMap) {
            m.transparent = false;
            m.alphaTest = 0.35;
            m.depthWrite = true;
          }
          m.needsUpdate = true;
        });
      }
    });
    holder.add(model);
    grp.add(holder);
    grp.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(holder);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 1e-4);
    holder.scale.setScalar(targetSize / maxDim);
    grp.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(holder);
    const ctr2 = new THREE.Vector3();
    box2.getCenter(ctr2);
    holder.position.x -= ctr2.x;
    holder.position.z -= ctr2.z;
    holder.position.y -= box2.min.y;
    return grp;
  }

  function buildBiomeCapTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#2d3b24'; // Dasar humus hutan hujan lembap
    ctx.fillRect(0, 0, 512, 512);
    // Zona sabana pasir kering (kanan-belakang)
    const sav = ctx.createRadialGradient(405, 130, 30, 390, 140, 260);
    sav.addColorStop(0, '#a48252');
    sav.addColorStop(0.55, '#866941');
    sav.addColorStop(1, 'transparent');
    ctx.fillStyle = sav; ctx.fillRect(0, 0, 512, 512);
    // Tekstur bintik tanah & lumut organik
    for (let i = 0; i < 420; i++) {
      const x = (i * 137) % 512;
      const y = (i * 89) % 512;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(85,120,55,0.22)' : (i % 2 === 0 ? 'rgba(20,16,10,0.20)' : 'rgba(180,150,100,0.16)');
      ctx.beginPath(); ctx.arc(x, y, 2 + (i % 6), 0, Math.PI * 2); ctx.fill();
    }
    // Pantai berpasir & laut dangkal biru jernih (depan)
    const sea = ctx.createRadialGradient(256, 540, 30, 256, 460, 260);
    sea.addColorStop(0, '#0284c7');
    sea.addColorStop(0.58, '#0ea5e9');
    sea.addColorStop(0.74, '#cfb484');
    sea.addColorStop(0.92, 'rgba(194,168,120,0.35)');
    sea.addColorStop(1, 'transparent');
    ctx.fillStyle = sea; ctx.fillRect(0, 180, 512, 332);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function recolorAppleSkin(origTex, mode) {
    const img = origTex && origTex.image;
    if (!img) return origTex;
    const w = img.width || 512, h = img.height || 512;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const im = ctx.getImageData(0, 0, w, h);
    const d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const lum = (r * 0.299 + g * 0.587 + b * 0.114);
      // Pertahankan tangkai kayu gelap (biru/hijau rendah & gelap kecokelatan)
      if (lum < 78 && r > b && g < r * 0.85 && (max - min) < 55) continue;
      if (mode === 'green') {
        const boost = Math.max(0, (r - g) * 0.55);
        d[i] = Math.min(255, Math.round(g * 0.82 + lum * 0.14));
        d[i + 1] = Math.min(255, Math.round(r * 0.78 + g * 0.28 + boost * 0.35 + 14));
        d[i + 2] = Math.min(255, Math.round(b * 0.72 + g * 0.12));
      } else if (mode === 'gold') {
        d[i] = Math.min(255, Math.round(r * 0.88 + g * 0.22 + 26));
        d[i + 1] = Math.min(255, Math.round(r * 0.66 + g * 0.42 + 18));
        d[i + 2] = Math.min(255, Math.round(b * 0.65 + 4));
      }
    }
    ctx.putImageData(im, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = origTex.flipY;
    tex.wrapS = origTex.wrapS;
    tex.wrapT = origTex.wrapT;
    tex.needsUpdate = true;
    return tex;
  }

  function makeMuseumPedestal(x, radius, capColor, rimColor) {
    const grp = new THREE.Group();
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 1.06, 0.16, 40),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.25 })
    );
    plinth.position.set(x, -0.58, 0);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.99, 0.016, 10, 48),
      new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.35, metalness: 0.55 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, -0.50, 0);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.97, radius * 0.97, 0.014, 40),
      new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.88, metalness: 0.03 })
    );
    cap.position.set(x, -0.498, 0);
    plinth.receiveShadow = true;
    cap.receiveShadow = true;
    grp.add(plinth, rim, cap);
    return grp;
  }

  const biodivBase = '../../assets/models3d/biodiv/';
  const scanIds = [
    'food_apple_01',
    'flower_gazania',
    'dandelion_01',
    'flower_ursinia',
    'rock_moss_set_01',
    'fern_02',
    'calathea_orbifolia_01',
    'lambis_shell',
    'wild_rooibos_bush'
  ];

  Promise.all(scanIds.map(id => loadGltf(`${biodivBase}${id}/${id}_1k.gltf`))).then(([
    appleRaw, gazaniaRaw, dandelionRaw, ursiniaRaw,
    rockMossRaw, fernRaw, calatheaRaw, lambisRaw, rooibosRaw
  ]) => {
    // 1. TINGKAT GEN (3 Kultivar Apel Malus domestica dari scan fotogrametri nyata)
    const genGrp = new THREE.Group();
    genGrp.add(makeMuseumPedestal(-1.78, 0.82, 0x3b2a1e, 0xd4a373));

    const appleRed = fitModel(appleRaw, 0.56);
    appleRed.position.set(-2.05, -0.492, 0.14);
    appleRed.rotation.y = 0.4;

    const appleGreen = fitModel(appleRaw, 0.52);
    appleGreen.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.material = obj.material.clone();
        if (obj.material.map) obj.material.map = recolorAppleSkin(obj.material.map, 'green');
        obj.material.needsUpdate = true;
      }
    });
    appleGreen.position.set(-1.50, -0.492, 0.17);
    appleGreen.rotation.set(0.08, 2.1, -0.06);

    const appleGold = fitModel(appleRaw, 0.54);
    appleGold.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.material = obj.material.clone();
        if (obj.material.map) obj.material.map = recolorAppleSkin(obj.material.map, 'gold');
        obj.material.needsUpdate = true;
      }
    });
    appleGold.position.set(-1.77, -0.492, -0.22);
    appleGold.rotation.set(-0.05, -1.35, 0.07);
    genGrp.add(appleRed, appleGreen, appleGold);

    // 2. TINGKAT JENIS (3 Spesies berbeda dalam Famili Asteraceae — ekstrak hero individu)
    const jenisGrp = new THREE.Group();
    jenisGrp.add(makeMuseumPedestal(0, 0.84, 0x262018, 0x4ade80));

    const spGazania = fitModel(gazaniaRaw, 0.68, 'flower_gazania_h_LOD0');
    spGazania.position.set(-0.36, -0.492, 0.16);
    spGazania.rotation.y = 0.45;

    const spDandelion = fitModel(dandelionRaw, 0.78, 'dandelion_01_a_LOD0');
    spDandelion.position.set(0.02, -0.492, -0.22);
    spDandelion.rotation.y = -0.25;

    const spUrsinia = fitModel(ursiniaRaw, 0.82, 'flower_ursinia_a_LOD0');
    spUrsinia.position.set(0.36, -0.492, 0.18);
    spUrsinia.rotation.y = -0.55;
    jenisGrp.add(spGazania, spDandelion, spUrsinia);

    // 3. TINGKAT EKOSISTEM (Hutan Hujan Tropis + Pesisir Laut Dangkal + Sabana Kering)
    const ekoGrp = new THREE.Group();
    ekoGrp.add(makeMuseumPedestal(1.78, 0.88, 0x253022, 0x38bdf8));

    // Lapisan tekstur bioma natural menyatu (lumut hutan + pasir sabana + laut pesisir jernih)
    const biomeDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.85, 0.015, 40),
      new THREE.MeshStandardMaterial({ map: buildBiomeCapTexture(), roughness: 0.88, metalness: 0.04 })
    );
    biomeDisc.position.set(1.78, -0.490, 0);
    biomeDisc.receiveShadow = true;
    const coastalWater = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.84, 0.030, 32, 1, false, -Math.PI * 0.28, Math.PI * 0.56),
      new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.10, metalness: 0.05, transparent: true, opacity: 0.65 })
    );
    coastalWater.position.set(1.78, -0.478, 0);
    ekoGrp.add(biomeDisc, coastalWater);

    const scRockMoss = fitModel(rockMossRaw, 0.62, 'rock_moss_set_01_rock04');
    scRockMoss.position.set(1.42, -0.492, -0.20);
    scRockMoss.rotation.y = 0.6;

    const scCalathea = fitModel(calatheaRaw, 0.72, 'calathea_orbifolia_01_a');
    scCalathea.position.set(1.36, -0.482, 0.12);
    scCalathea.rotation.y = 0.4;

    const scFern = fitModel(fernRaw, 0.70, 'fern_02_b');
    scFern.position.set(1.72, -0.482, -0.34);
    scFern.rotation.y = -0.3;

    const scRooibos = fitModel(rooibosRaw, 0.74, 'wild_rooibos_bush_a');
    scRooibos.position.set(2.16, -0.492, -0.14);
    scRooibos.rotation.y = 0.9;

    const scLambis = fitModel(lambisRaw, 0.46, 'lambis_shell');
    scLambis.position.set(1.84, -0.468, 0.36);
    scLambis.rotation.set(0.06, -0.55, 0.08);
    ekoGrp.add(scRockMoss, scCalathea, scFern, scRooibos, scLambis);

    vTingkat.registerPart({
      id: 'tingkat-gen', mesh: genGrp, nameId: 'Keanekaragaman Tingkat Gen', nameLatin: 'Diversitas genetica (Malus domestica)',
      layer: 'Variasi Intraspesies (1 Spesies)', color: '#facc15', explodeVec: [-0.7, 0.3, 0.3], detachVec: [-1.7, 0.8, 0.4], pinAnchor: [-1.78, 0.36, 0.12],
      structure: 'Variasi warna kulit, rasa, dan ukuran antar-kultivar dalam 1 spesies sama (Apel Malus domestica: Merah Fuji, Hijau Malang, dan Kuning Golden Delicious).',
      func: 'Memberi kelenturan genetik terhadap seleksi alam maupun pemuliaan tanaman.',
      clinical: '-'
    });
    vTingkat.registerPart({
      id: 'tingkat-jenis', mesh: jenisGrp, nameId: 'Keanekaragaman Tingkat Jenis', nameLatin: 'Diversitas specierum (Asteraceae)',
      layer: 'Variasi Antarspesies (Famili Asteraceae)', color: '#22c55e', explodeVec: [0, 0.75, 0], detachVec: [0, 1.45, 0.2], pinAnchor: [0, 0.42, 0.12],
      structure: 'Perbedaan morfologi bunga dan daun antarspesies berbeda dalam 1 famili Asteraceae: Gazania rigens, Taraxacum officinale (Dandelion), dan Ursinia anthemoides.',
      func: 'Menunjukkan kekayaan spesies yang menempati relung ekologi berbeda.',
      clinical: '-'
    });
    vTingkat.registerPart({
      id: 'tingkat-ekosistem', mesh: ekoGrp, nameId: 'Keanekaragaman Tingkat Ekosistem', nameLatin: 'Diversitas oecosystematum',
      layer: 'Interaksi Biotik & Abiotik', color: '#38bdf8', explodeVec: [0.7, 0.3, 0.3], detachVec: [1.7, 0.8, 0.4], pinAnchor: [1.78, 0.42, 0.12],
      structure: 'Interaksi komponen biotik dan abiotik khas pada 3 bioma berbeda: Hutan Hujan Tropis (Calathea, paku, batu berlumut), Pesisir Laut Dangkal (cangkang Lambis & perairan), serta Semak Sabana Kering.',
      func: 'Menghasilkan jasa ekosistem dan jaring-jaring makanan yang saling melengkapi.',
      clinical: '-'
    });
    vTingkat.finalize();
  }).catch((err) => {
    console.error('Gagal memuat model fotogrametri biodiv:', err);
  });

  /* =======================================================================
     2. GARIS WALLACE & WEBER 3D (GARIS PANTAI NATURAL EARTH + BATIMETRI NYATA)
     ======================================================================= */
  const vWallace = createViewer({
    stage: 'stage-wallace',
    toolbar: 'tb-wallace',
    challenge: 'chal-wallace',
    partList: 'parts-wallace',
    inspector: 'insp-wallace',
    badge: '🗺️ Peta Relief Nusantara 3D (Natural Earth) · Paparan Sunda, Wallacea & Sahul',
    cam: { pos: [0, 4.05, 4.75], target: [0, 0, 0.02] }
  });

  // Lempeng laut batimetri Nusantara (Paparan Sunda/Sahul dangkal vs Palung Jawa/Banda)
  const oceanSlab = new THREE.Mesh(
    new THREE.BoxGeometry(INDONESIA_GEO.bounds.slabW, 0.08, INDONESIA_GEO.bounds.slabD),
    new THREE.MeshStandardMaterial({ map: buildBathymetryTexture(), roughness: 0.42, metalness: 0.06 })
  );
  oceanSlab.position.y = -0.05;
  vWallace.modelRoot.add(oceanSlab);

  // Konteks daratan tetangga (Malaysia, Brunei, PNG, Timor-Leste, Filipina Selatan, Australia Utara)
  const ctxMat = new THREE.MeshStandardMaterial({
    map: buildTerrainTexture('#1e293b', '#334155', 'rgba(148, 163, 184, 0.14)'),
    roughness: 0.88,
    metalness: 0.02
  });
  const ctxGrp = new THREE.Group();
  INDONESIA_GEO.context.forEach(pts => {
    const m = makeGeoIsland(pts, 0.032, ctxMat, -0.005);
    if (m) ctxGrp.add(m);
  });
  vWallace.modelRoot.add(ctxGrp);

  // 1. Zona Asiatis (Sumatra, Jawa, Bali, Kalimantan)
  const asiaGrp = new THREE.Group();
  const asiaMat = new THREE.MeshStandardMaterial({
    map: buildTerrainTexture('#276e3f', '#4ea865', 'rgba(187, 247, 208, 0.24)'),
    roughness: 0.78,
    metalness: 0.04
  });
  INDONESIA_GEO.asiatis.forEach(pts => {
    const m = makeGeoIsland(pts, 0.068, asiaMat);
    if (m) asiaGrp.add(m);
  });

  // 2. Zona Peralihan / Wallacea (Sulawesi, NTB/NTT, Maluku)
  const wallGrp = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    map: buildTerrainTexture('#b86214', '#f59e0b', 'rgba(254, 240, 138, 0.24)'),
    roughness: 0.78,
    metalness: 0.04
  });
  INDONESIA_GEO.peralihan.forEach(pts => {
    const m = makeGeoIsland(pts, 0.072, wallMat);
    if (m) wallGrp.add(m);
  });

  // 3. Zona Australis (Papua, Kep. Aru, Biak, Waigeo)
  const ausGrp = new THREE.Group();
  const ausMat = new THREE.MeshStandardMaterial({
    map: buildTerrainTexture('#0f766e', '#2dd4bf', 'rgba(204, 251, 241, 0.30)'),
    roughness: 0.78,
    metalness: 0.04
  });
  INDONESIA_GEO.australis.forEach(pts => {
    const m = makeGeoIsland(pts, 0.076, ausMat);
    if (m) ausGrp.add(m);
  });

  // 4. Garis Wallace (Selat Makassar -> Selat Lombok) & 5. Garis Weber (Laut Maluku -> Laut Banda)
  const lineWal = new THREE.Mesh(
    makeTube(INDONESIA_GEO.wallaceLine, 0.020, 32, 10),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.75, roughness: 0.3 })
  );
  const lineWeb = new THREE.Mesh(
    makeTube(INDONESIA_GEO.weberLine, 0.020, 32, 10),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xea580c, emissiveIntensity: 0.75, roughness: 0.3 })
  );

  vWallace.registerPart({
    id: 'asiatis', mesh: asiaGrp, nameId: 'Zona Asiatis (Paparan Sunda)', nameLatin: 'Regio Orientalis',
    layer: 'Sumatra · Jawa · Kalimantan · Bali', color: '#2e7d32', explodeVec: [-0.85, 0.2, 0], detachVec: [-1.8, 0.7, 0.2], pinAnchor: [-1.35, 0.14, -0.55],
    structure: 'Wilayah Indonesia Barat di atas Paparan Sunda dangkal (biru terang) yang dahulu terhubung ke benua Asia.',
    func: 'Dihuni gajah, harimau, badak, orangutan, dan berbagai primata.',
    clinical: '-'
  });
  vWallace.registerPart({
    id: 'peralihan', mesh: wallGrp, nameId: 'Zona Peralihan (Wallacea)', nameLatin: 'Regio Wallacea',
    layer: 'Sulawesi · Nusa Tenggara · Maluku', color: '#f59e0b', explodeVec: [0, 0.75, 0], detachVec: [0, 1.35, 0.2], pinAnchor: [0.30, 0.14, -0.52],
    structure: 'Kepulauan palung laut dalam (biru gelap) yang terisolasi sejak jutaan tahun lalu.',
    func: 'Kaya fauna endemik unik: Anoa, Babirusa, Tarsius, Maleo, dan Komodo.',
    clinical: '-'
  });
  vWallace.registerPart({
    id: 'australis', mesh: ausGrp, nameId: 'Zona Australis (Paparan Sahul)', nameLatin: 'Regio Australis',
    layer: 'Papua & Kepulauan Aru', color: '#14b8a6', explodeVec: [0.85, 0.2, 0], detachVec: [1.85, 0.7, 0.2], pinAnchor: [1.95, 0.14, -0.35],
    structure: 'Wilayah Timur di atas Paparan Sahul yang pernah terhubung ke benua Australia.',
    func: 'Didominasi marsupialia (kanguru pohon, kuskus), cenderawasih, dan kasuari.',
    clinical: '-'
  });
  vWallace.registerPart({
    id: 'garis-wallace', mesh: lineWal, nameId: 'Garis Wallace (Batas Barat)', nameLatin: 'Linea Wallacea',
    layer: 'Selat Makassar – Lombok', color: '#38bdf8', explodeVec: [0, 0.55, 0.4], detachVec: [-1.1, 1.2, 0.6], pinAnchor: [-0.30, 0.18, 0.88],
    structure: 'Batas biogeografi palung laut dalam pemisah fauna Asiatis dan Peralihan.',
    func: 'Menandai batas timur sebaran sebagian besar mamalia besar Asia.',
    clinical: '-'
  });
  vWallace.registerPart({
    id: 'garis-weber', mesh: lineWeb, nameId: 'Garis Weber (Keseimbangan 50:50)', nameLatin: 'Linea Weberi',
    layer: 'Laut Maluku – Laut Banda', color: '#facc15', explodeVec: [0, 0.55, -0.4], detachVec: [1.1, 1.2, 0.6], pinAnchor: [1.45, 0.18, 0.85],
    structure: 'Garis keseimbangan rasio 50%:50% fauna Asia–Australia di sebelah timur Sulawesi.',
    func: 'Memisahkan zona dominasi Peralihan dan Australis.',
    clinical: '-'
  });
  vWallace.finalize();

  /* =======================================================================
     3. KUNCI DETERMINASI DIKOTOM 3D (FOTOGRAMETRI NYATA + MAKRO BOTANI)
     ======================================================================= */
  const vDet = createViewer({
    stage: 'stage-det',
    dissectable: false,
    badge: '🔍 Lab Identifikasi Spesimen 3D · Telusuri Kunci Dikotom A vs B',
    cam: { pos: [0.35, 1.05, 3.05], target: [0, 0.05, 0] }
  });

  function buildWoodBarkTex(baseHex, streakHex) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 === 0 ? streakHex : 'rgba(25,14,8,0.28)';
      ctx.fillRect((i * 37) % 256, (i * 19) % 256, 2 + (i % 4), 18 + (i % 34));
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  function buildMushroomCapTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#5a321e'); g.addColorStop(0.45, '#8c5332'); g.addColorStop(1, '#c99e74');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i++) {
      const x = (i * 73) % 512, y = (i * 41) % 512;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(245,232,210,0.22)' : 'rgba(65,32,16,0.26)';
      ctx.beginPath(); ctx.ellipse(x, y, 3 + (i % 7), 1.5 + (i % 3), 0, 0, Math.PI * 2); ctx.fill();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const detTurn = new THREE.Group();
  detTurn.add(makeMuseumPedestal(0, 0.88, 0x262018, 0xd4a373));
  vDet.modelRoot.add(detTurn);

  const specGrp = {
    paku: new THREE.Group(),
    pinus: new THREE.Group(),
    jagung: new THREE.Group(),
    mawar: new THREE.Group(),
    jamur: new THREE.Group()
  };
  Object.values(specGrp).forEach((g) => { g.visible = false; detTurn.add(g); });

  // B. Pinus merkusi (Gymnospermae: ranting berkayu + 2 strobilus sisik Fibonacci + 48 jarum daun)
  (function buildPinusMacro() {
    const barkTex = buildWoodBarkTex('#5c3c24', 'rgba(130,90,55,0.35)');
    const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.88, metalness: 0.02 });
    const mainBranch = new THREE.Mesh(makeTube([[0, -0.49, 0], [-0.05, -0.05, 0.02], [-0.14, 0.42, 0.04], [-0.18, 0.68, 0.02]], 0.048, 20, 10), barkMat);
    const sideBranch = new THREE.Mesh(makeTube([[-0.05, -0.02, 0.02], [0.16, 0.24, 0.06], [0.28, 0.44, 0.04]], 0.032, 14, 8), barkMat);
    specGrp.pinus.add(mainBranch, sideBranch);

    const coneScaleMat = new THREE.MeshStandardMaterial({ map: buildWoodBarkTex('#6e4427', 'rgba(180,130,85,0.42)'), roughness: 0.78, metalness: 0.04 });
    const coneScaleGeo = new THREE.BoxGeometry(0.085, 0.022, 0.115);
    coneScaleGeo.translate(0, 0, 0.048);
    function addPineCone(pos, rot, scaleFactor) {
      const cone = new THREE.Group();
      const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.46, 10), coneScaleMat);
      axis.position.y = 0.22;
      cone.add(axis);
      const golden = 2.3999632;
      for (let i = 0; i < 46; i++) {
        const u = i / 45;
        const angle = i * golden;
        const rad = (0.04 + Math.sin(Math.pow(u, 0.72) * Math.PI) * 0.13) * 0.85;
        const scMesh = new THREE.Mesh(coneScaleGeo, coneScaleMat);
        scMesh.position.set(Math.cos(angle) * rad * 0.55, 0.03 + u * 0.40, Math.sin(angle) * rad * 0.55);
        scMesh.rotation.y = -angle + Math.PI * 0.5;
        scMesh.rotation.x = -0.58 + u * 0.35;
        scMesh.scale.setScalar(0.58 + Math.sin(u * Math.PI) * 0.52);
        cone.add(scMesh);
      }
      cone.position.copy(pos); cone.rotation.set(...rot); cone.scale.setScalar(scaleFactor);
      specGrp.pinus.add(cone);
    }
    addPineCone(new THREE.Vector3(0.18, 0.14, 0.12), [0.28, 0.2, -0.55], 1.15);
    addPineCone(new THREE.Vector3(-0.22, 0.28, -0.10), [-0.25, 1.4, 0.48], 0.92);

    const needleMat = new THREE.MeshStandardMaterial({ color: 0x2c662e, roughness: 0.58, metalness: 0.03 });
    const sheathMat = new THREE.MeshStandardMaterial({ color: 0x7c5334, roughness: 0.86 });
    const needleGeo = new THREE.CylinderGeometry(0.003, 0.007, 0.46, 5);
    needleGeo.translate(0, 0.23, 0);
    for (let f = 0; f < 16; f++) {
      const a = f * 2.3999632;
      const y = -0.18 + f * 0.052;
      const bx = -0.03 - (f / 16) * 0.13;
      const fasc = new THREE.Group();
      fasc.position.set(bx, y, 0.02);
      const sheath = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.05, 6), sheathMat);
      fasc.add(sheath);
      for (let n = 0; n < 3; n++) {
        const nd = new THREE.Mesh(needleGeo, needleMat);
        nd.rotation.z = (n - 1) * 0.16;
        nd.rotation.x = ((n % 2) - 0.5) * 0.14;
        fasc.add(nd);
      }
      fasc.rotation.y = a;
      fasc.rotation.z = 0.72 + (f % 3) * 0.12;
      specGrp.pinus.add(fasc);
    }
  })();

  // Load local photogrammetry scans for Tab 3 specimens (paku, jagung/monokotil, mawar/dikotil, jamur log)
  Promise.all([
    loadGltf(`${biodivBase}fern_02/fern_02_1k.gltf`),
    loadGltf(`${biodivBase}grass_medium_02/grass_medium_02_1k.gltf`),
    loadGltf(`${biodivBase}periwinkle_plant/periwinkle_plant_1k.gltf`),
    loadGltf(`${biodivBase}tree_stump_01/tree_stump_01_1k.gltf`)
  ]).then(([fernRaw, grassRaw, periRaw, stumpRaw]) => {
    const pakuMod = fitModel(fernRaw, 1.38, 'fern_02_b');
    pakuMod.position.set(0, -0.492, 0);
    specGrp.paku.add(pakuMod);

    const monoMain = fitModel(grassRaw, 1.36, 'grass_medium_02_e');
    monoMain.position.set(-0.08, -0.492, 0.04);
    const monoSub = fitModel(grassRaw, 0.94, 'grass_medium_02_d');
    monoSub.position.set(0.18, -0.492, -0.10);
    monoSub.rotation.y = 1.3;
    specGrp.jagung.add(monoMain, monoSub);

    const dikoMain = fitModel(periRaw, 1.30, 'periwinkle_plant_01_LOD0');
    dikoMain.position.set(-0.06, -0.492, 0.04);
    const dikoSub = fitModel(periRaw, 1.04, 'periwinkle_plant_02_LOD0');
    dikoSub.position.set(0.18, -0.492, -0.08);
    dikoSub.rotation.y = 1.6;
    specGrp.mawar.add(dikoMain, dikoSub);

    // E. Basidiomycota (3 Jamur berdaging lengkap tudung bersisik, 48 bilah insang, cincin & volva di atas tunggul kayu asli)
    const logBase = fitModel(stumpRaw, 1.12, 'tree_stump_01');
    logBase.scale.y = 0.52;
    logBase.position.set(0, -0.492, 0);
    specGrp.jamur.add(logBase);

    const capMat = new THREE.MeshStandardMaterial({ map: buildMushroomCapTex(), roughness: 0.72, metalness: 0.02 });
    const gillMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.85, side: THREE.DoubleSide });
    const stipeMat = new THREE.MeshStandardMaterial({ color: 0xefe7d6, roughness: 0.78 });
    const capProf = [
      new THREE.Vector2(0.001, 0.24), new THREE.Vector2(0.07, 0.23),
      new THREE.Vector2(0.16, 0.18), new THREE.Vector2(0.25, 0.09),
      new THREE.Vector2(0.32, 0.01), new THREE.Vector2(0.30, -0.01),
      new THREE.Vector2(0.06, 0.02), new THREE.Vector2(0.001, 0.02)
    ];
    const capGeo = new THREE.LatheGeometry(capProf, 32);
    const gillGeo = new THREE.PlaneGeometry(0.26, 0.055);
    gillGeo.translate(0.16, 0.018, 0);

    function addMacroMushroom(x, y, z, scale, tiltZ) {
      const m = new THREE.Group();
      const stipe = new THREE.Mesh(makeTube([[0, 0, 0], [0.02, 0.26, 0.01], [0, 0.56, 0]], 0.044, 16, 12), stipeMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 10), stipeMat);
      bulb.scale.set(1, 0.75, 1); bulb.position.y = 0.02;
      const ring = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.048, 18, 1, true), gillMat);
      ring.position.set(0.012, 0.36, 0.005);
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 0.54;
      const gills = new THREE.Group();
      gills.position.y = 0.54;
      for (let g = 0; g < 48; g++) {
        const gl = new THREE.Mesh(gillGeo, gillMat);
        gl.rotation.y = (g / 48) * Math.PI * 2;
        gills.add(gl);
      }
      m.add(stipe, bulb, ring, cap, gills);
      m.position.set(x, y, z); m.rotation.z = tiltZ; m.scale.setScalar(scale);
      specGrp.jamur.add(m);
    }
    addMacroMushroom(-0.04, -0.34, 0.02, 1.12, 0.06);
    addMacroMushroom(0.22, -0.36, 0.14, 0.76, -0.22);
    addMacroMushroom(-0.24, -0.38, -0.10, 0.58, 0.24);

    refreshDetUI();
  }).catch((err) => {
    console.error('Gagal memuat spesimen determinasi:', err);
  });

  const KEY_NODES = {
    '1': { q: '1. Klorofil & dinding sel:', aTxt: '1a. Berklorofil, autotrof, dinding selulosa → (2)', aNext: '2', bTxt: '1b. Tidak berklorofil, dinding zat kitin → Kingdom Fungi (Basidiomycota)', bRes: 'Kingdom Fungi (Divisi Basidiomycota — Jamur)' },
    '2': { q: '2. Alat perkembangbiakan:', aTxt: '2a. Berspora, daun muda menggulung → Divisi Pteridophyta', aRes: 'Divisi Pteridophyta (Tumbuhan Paku)', bTxt: '2b. Menghasilkan biji (Spermatophyta) → (3)', bNext: '3' },
    '3': { q: '3. Letak bakal biji:', aTxt: '3a. Biji terbuka pada sisik strobilus → Gymnospermae', aRes: 'Subdivisi Gymnospermae (Tumbuhan Biji Terbuka — Pinus)', bTxt: '3b. Biji terlindung di dalam bakal buah (bunga) → (4)', bNext: '4' },
    '4': { q: '4. Jumlah kotiledon, tulang daun & kelipatan bunga:', aTxt: '4a. Daun pita bertulang sejajar, akar serabut → Kelas Monocotyledonae', aRes: 'Angiospermae — Kelas Monocotyledonae (Poaceae / Monokotil)', bTxt: '4b. Daun menyirip berhadapan, mahkota kelipatan 5 → Kelas Dicotyledonae', bRes: 'Angiospermae — Kelas Dicotyledonae (Tapak Dara / Dikotil)' }
  };

  let curSpec = 'paku', curNode = '1', trail = ['1'];
  const detSpecSel = document.getElementById('det-spec'), btnDetA = document.getElementById('btn-det-a'), btnDetB = document.getElementById('btn-det-b');

  function refreshDetUI(resultMsg) {
    Object.keys(specGrp).forEach((k) => { specGrp[k].visible = (k === curSpec); });
    const nd = KEY_NODES[curNode];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('det-q', nd.q); set('det-trail', trail.join(' → '));
    set('det-result', resultMsg || 'Telusuri pilihan A atau B sesuai ciri spesimen 3D');
    if (btnDetA) btnDetA.textContent = nd.aTxt;
    if (btnDetB) btnDetB.textContent = nd.bTxt;
  }
  function stepDet(choice) {
    const nd = KEY_NODES[curNode];
    const next = choice === 'a' ? nd.aNext : nd.bNext, res = choice === 'a' ? nd.aRes : nd.bRes;
    if (next) { curNode = next; trail.push(choice === 'a' ? nd.q.split('.')[0] + 'a' : nd.q.split('.')[0] + 'b', next); refreshDetUI(); }
    else if (res) { trail.push(choice === 'a' ? curNode + 'a' : curNode + 'b'); refreshDetUI('✅ TERIDENTIFIKASI: ' + res); }
  }
  if (detSpecSel) detSpecSel.addEventListener('change', () => { curSpec = detSpecSel.value; curNode = '1'; trail = ['1']; refreshDetUI(); });
  if (btnDetA) btnDetA.addEventListener('click', () => stepDet('a'));
  if (btnDetB) btnDetB.addEventListener('click', () => stepDet('b'));
  document.getElementById('btn-det-reset')?.addEventListener('click', () => { curNode = '1'; trail = ['1']; refreshDetUI(); });
  refreshDetUI();

  vDet.onFrame((t) => { detTurn.rotation.y = t * 0.35; });

  /* =======================================================================
     4. KONSERVASI IN-SITU VS EX-SITU & FRAGMENTASI HABITAT 3D (FOTOGRAMETRI)
     ======================================================================= */
  const vKons = createViewer({
    stage: 'stage-kons',
    dissectable: false,
    badge: '🌳 Simulasi Fotogrametri Konservasi In-Situ (Koridor Satwa) vs Ex-Situ (Kebun Raya)',
    cam: { pos: [0, 2.45, 4.95], target: [0, -0.05, 0] }
  });

  function buildForestFloorTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#362d20'; ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 650; i++) {
      const x = (i * 113) % 512, y = (i * 71) % 512;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(66,102,44,0.28)' : (i % 2 === 0 ? 'rgba(30,22,14,0.32)' : 'rgba(122,96,60,0.20)');
      ctx.beginPath(); ctx.arc(x, y, 3 + (i % 9), 0, Math.PI * 2); ctx.fill();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function buildAsphaltTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#252c38'; ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect((i * 53) % 256, (i * 97) % 512, 2, 2);
    }
    ctx.fillStyle = '#eab308';
    ctx.fillRect(22, 0, 5, 512);
    ctx.fillRect(229, 0, 5, 512);
    ctx.fillStyle = '#f8fafc';
    for (let y = 16; y < 512; y += 64) ctx.fillRect(124, y, 8, 34);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function buildBotanicalPlazaTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(71,85,105,0.32)'; ctx.lineWidth = 2;
    for (let x = 0; x <= 512; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
    for (let y = 0; y <= 512; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
    // Jalur pejalan kaki utama Kebun Raya di tengah
    ctx.fillStyle = '#e7dec8'; ctx.fillRect(192, 0, 128, 512);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
    ctx.strokeRect(192, 0, 128, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const inSituGrp = new THREE.Group();
  const exSituGrp = new THREE.Group();
  exSituGrp.visible = false;
  vKons.modelRoot.add(inSituGrp, exSituGrp);

  // --- DIORAMA IN-SITU ---
  const strataMat = new THREE.MeshStandardMaterial({ color: 0x4b3626, roughness: 0.92 });
  const floorMat = new THREE.MeshStandardMaterial({ map: buildForestFloorTex(), roughness: 0.90 });
  const roadMat = new THREE.MeshStandardMaterial({ map: buildAsphaltTex(), roughness: 0.82 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72 });

  const blockL = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.17, 2.08), strataMat); blockL.position.set(-1.40, -0.52, 0);
  const topL = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.03, 2.08), floorMat); topL.position.set(-1.40, -0.42, 0);
  const blockR = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.17, 2.08), strataMat); blockR.position.set(1.40, -0.52, 0);
  const topR = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.03, 2.08), floorMat); topR.position.set(1.40, -0.42, 0);
  const roadMesh = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 2.08), roadMat); roadMesh.position.set(0, -0.52, 0);
  const curbL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.08), curbMat); curbL.position.set(-0.44, -0.435, 0);
  const curbR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.08), curbMat); curbR.position.set(0.44, -0.435, 0);
  [topL, topR, roadMesh].forEach(m => { m.receiveShadow = true; });
  inSituGrp.add(blockL, topL, blockR, topR, roadMesh, curbL, curbR);

  // Jembatan Koridor Satwa bervegetasi nyata di atas jalan raya
  const corridorBridge = new THREE.Group();
  const bridgeShape = new THREE.Shape();
  bridgeShape.moveTo(-0.56, -0.41);
  bridgeShape.quadraticCurveTo(0, -0.10, 0.56, -0.41);
  bridgeShape.lineTo(0.56, -0.32);
  bridgeShape.quadraticCurveTo(0, -0.02, -0.56, -0.32);
  bridgeShape.closePath();
  const archGeo = new THREE.ExtrudeGeometry(bridgeShape, { depth: 0.52, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 });
  archGeo.translate(0, 0, -0.26);
  const archDeck = new THREE.Mesh(archGeo, curbMat);
  const soilArchGeo = new THREE.ExtrudeGeometry(bridgeShape, { depth: 0.44, bevelEnabled: false });
  soilArchGeo.translate(0, 0.018, -0.22);
  const soilArch = new THREE.Mesh(soilArchGeo, floorMat);
  corridorBridge.add(archDeck, soilArch);
  inSituGrp.add(corridorBridge);

  // --- DIORAMA EX-SITU (KEBUN RAYA & RUMAH KACA KONSERVASI) ---
  const plazaBase = new THREE.Mesh(new THREE.BoxGeometry(4.56, 0.14, 2.12), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 }));
  plazaBase.position.set(0, -0.51, 0);
  const plazaTop = new THREE.Mesh(new THREE.BoxGeometry(4.56, 0.03, 2.12), new THREE.MeshStandardMaterial({ map: buildBotanicalPlazaTex(), roughness: 0.76 }));
  plazaTop.position.set(0, -0.425, 0); plazaTop.receiveShadow = true;
  exSituGrp.add(plazaBase, plazaTop);

  // Rangka Rumah Kaca Botani Kebun Raya (terbuka di depan agar spesimen jelas)
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.75 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.08, transparent: true, opacity: 0.16, side: THREE.DoubleSide });
  [-0.92, -0.32, 0.28, 0.88].forEach((zPos) => {
    const ribPts = [[-2.18, -0.41, zPos], [-2.12, 0.48, zPos], [-1.35, 0.92, zPos], [0, 1.08, zPos], [1.35, 0.92, zPos], [2.12, 0.48, zPos], [2.18, -0.41, zPos]];
    exSituGrp.add(new THREE.Mesh(makeTube(ribPts, 0.022, 24, 8), steelMat));
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(4.32, 1.45), glassMat);
  backWall.position.set(0, 0.32, -0.92);
  exSituGrp.add(backWall);

  const forestSlots = [];
  const slotCoords = [
    [-1.92, -0.58], [-1.04, 0.56], [-1.90, 0.52], [-1.10, -0.54], [-1.48, 0.04],
    [1.92, -0.56], [1.04, 0.56], [1.90, 0.52], [1.10, -0.54], [1.48, 0.04]
  ];

  Promise.all([
    loadGltf(`${biodivBase}shrub_02/shrub_02_1k.gltf`),
    loadGltf(`${biodivBase}shrub_03/shrub_03_1k.gltf`),
    loadGltf(`${biodivBase}shrub_04/shrub_04_1k.gltf`),
    loadGltf(`${biodivBase}fern_02/fern_02_1k.gltf`),
    loadGltf(`${biodivBase}calathea_orbifolia_01/calathea_orbifolia_01_1k.gltf`),
    loadGltf(`${biodivBase}grass_medium_02/grass_medium_02_1k.gltf`),
    loadGltf(`${biodivBase}tree_stump_01/tree_stump_01_1k.gltf`),
    loadGltf(`${biodivBase}rock_moss_set_01/rock_moss_set_01_1k.gltf`),
    loadGltf(`${biodivBase}planter_box_01/planter_box_01_1k.gltf`),
    loadGltf(`${biodivBase}potted_plant_02/potted_plant_02_1k.gltf`),
    loadGltf(`${biodivBase}potted_plant_04/potted_plant_04_1k.gltf`),
    loadGltf(`${biodivBase}periwinkle_plant/periwinkle_plant_1k.gltf`)
  ]).then(([
    sh2Raw, sh3Raw, sh4Raw, fernRaw, calRaw, grassRaw,
    stumpRaw, rockRaw, boxRaw, pot2Raw, pot4Raw, periRaw
  ]) => {
    const vegBuilders = [
      () => fitModel(sh2Raw, 0.92, 'shrub_02_a'),
      () => fitModel(sh2Raw, 0.86, 'shrub_02_c'),
      () => fitModel(calRaw, 0.66, 'calathea_orbifolia_01_a'),
      () => fitModel(fernRaw, 0.66, 'fern_02_b'),
      () => fitModel(sh3Raw, 0.72, 'shrub_03_a')
    ];

    slotCoords.forEach(([tx, tz], i) => {
      const tree = vegBuilders[i % vegBuilders.length]();
      tree.position.set(tx, -0.405, tz);
      tree.rotation.y = (i * 1.1) % (Math.PI * 2);
      const stump = fitModel(stumpRaw, 0.44, 'tree_stump_01');
      stump.position.set(tx, -0.405, tz);
      stump.rotation.y = (i * 1.7) % (Math.PI * 2);
      stump.visible = false;
      inSituGrp.add(tree, stump);
      forestSlots.push({ tree, stump });
    });

    // Batu berlumut permanen di kedua sisi hutan & vegetasi nyata di atas jembatan koridor satwa
    const rkL = fitModel(rockRaw, 0.50, 'rock_moss_set_01_rock04');
    rkL.position.set(-1.35, -0.405, 0.42);
    const rkR = fitModel(rockRaw, 0.46, 'rock_moss_set_01_rock05');
    rkR.position.set(1.38, -0.405, -0.44);
    inSituGrp.add(rkL, rkR);

    const brFernL = fitModel(fernRaw, 0.40, 'fern_02_b'); brFernL.position.set(-0.22, -0.14, 0.04);
    const brShrubC = fitModel(sh3Raw, 0.44, 'shrub_03_a'); brShrubC.position.set(0.02, -0.11, -0.04);
    const brGrassR = fitModel(grassRaw, 0.36, 'grass_medium_02_e'); brGrassR.position.set(0.24, -0.15, 0.05);
    corridorBridge.add(brFernL, brShrubC, brGrassR);

    // Isi Diorama Ex-Situ: 2 Planter Box + tanaman koleksi + 4 Pot Konservasi + 2 taman batu
    [[-1.36, -0.18], [1.36, -0.18]].forEach(([px, pz], idx) => {
      const box = fitModel(boxRaw, 1.04, 'planter_box_01');
      box.position.set(px, -0.41, pz);
      const colPlant1 = fitModel(idx === 0 ? calRaw : periRaw, 0.58, idx === 0 ? 'calathea_orbifolia_01_a' : 'periwinkle_plant_01_LOD0');
      colPlant1.position.set(px - 0.16, -0.06, pz);
      const colPlant2 = fitModel(fernRaw, 0.52, 'fern_02_b');
      colPlant2.position.set(px + 0.18, -0.06, pz);
      exSituGrp.add(box, colPlant1, colPlant2);
    });

    const p2L = fitModel(pot2Raw, 0.78); p2L.position.set(-0.56, -0.41, 0.44);
    const p2R = fitModel(pot2Raw, 0.78); p2R.position.set(0.56, -0.41, -0.46);
    p2R.rotation.y = 1.4;
    const p4L = fitModel(pot4Raw, 0.44); p4L.position.set(-0.54, -0.41, -0.42);
    const p4R = fitModel(pot4Raw, 0.44); p4R.position.set(0.54, -0.41, 0.46);
    const exRk = fitModel(rockRaw, 0.50, 'rock_moss_set_01_rock04'); exRk.position.set(-1.55, -0.41, 0.52);
    const exSh = fitModel(sh3Raw, 0.62, 'shrub_03_a'); exSh.position.set(1.52, -0.41, 0.54);
    exSituGrp.add(p2L, p2R, p4L, p4R, exRk, exSh);

    updateKonsUI();
  }).catch((err) => {
    console.error('Gagal memuat diorama konservasi:', err);
  });

  let fragPct = 20, konsMode = 'insitu';
  const kFragSl = document.getElementById('k-frag'), kFragOut = document.getElementById('o-frag');
  function updateKonsUI() {
    inSituGrp.visible = (konsMode === 'insitu');
    exSituGrp.visible = (konsMode === 'exsitu');
    const keepCount = Math.max(1, Math.round((1 - fragPct / 100) * forestSlots.length));
    forestSlots.forEach((s, i) => {
      const alive = i < keepCount;
      s.tree.visible = alive;
      s.stump.visible = !alive;
    });
    const hasCorr = konsMode === 'insitu' && fragPct < 75;
    corridorBridge.visible = hasCorr;
    const H = Math.max(0.65, (3.45 - (fragPct / 90) * 2.55 + (hasCorr ? 0.35 : 0))).toFixed(2);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rk-h', H + (Number(H) > 2.5 ? ' (Tinggi)' : (Number(H) > 1.5 ? ' (Sedang)' : ' (Kritis)')));
    set('rk-stat', Number(H) > 2.4 ? 'Populasi Sehat & Terhubung' : (Number(H) > 1.5 ? 'Terisolasi / Rawan Inbreeding' : 'Risiko Kepunahan Lokal Tinggi!'));
    set('rk-aksi', konsMode === 'insitu'
      ? (hasCorr ? 'Koridor Hijau aktif menghubungkan fragmen hutan asli (Taman Nasional).' : 'Fragmentasi terlalu ekstrem — koridor terputus!')
      : 'Penyelamatan plasma nutfah di Kebun Raya/Rumah Kaca Konservasi Ex-Situ.');
  }
  if (kFragSl) kFragSl.addEventListener('input', () => { fragPct = Number(kFragSl.value); if (kFragOut) kFragOut.textContent = fragPct + '%'; updateKonsUI(); });
  document.querySelectorAll('[data-kons]').forEach((b) => {
    b.addEventListener('click', () => {
      konsMode = b.getAttribute('data-kons');
      document.querySelectorAll('[data-kons]').forEach((x) => x.classList.toggle('primary', x === b));
      updateKonsUI();
    });
  });
  updateKonsUI();
});
