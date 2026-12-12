/* =========================================================================
   LAB IPA 3D — LAPISAN BUMI (Kelas VIII · Bumi & Antariksa)
   1. Atlas Bedah Lapisan Bumi 3D (NASA 2K + Tekstur Foto Magma/Inti + Bor Putar)
   2. Penampang Litosfer, Astenosfer & Pergerakan Lempeng Tektonik 3D Realistik
   3. Simulasi Gelombang Gempa P & S Menembus Belahan Bumi 3D NASA 2K
   ========================================================================= */
import { IPA3D } from '../ipa3d-engine.js?v=5';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

IPA3D.ready(function ({ THREE, createViewer, makeMaterial, makeRealisticSteam }) {
  const texE = '../../assets/textures/earth/';
  const texP = '../../assets/textures/planets/';
  const texG = '../../assets/textures/geology/';
  const modG = '../../assets/models/geology/';

  const texLoader = new THREE.TextureLoader();
  function loadGeoTex(url, isSRGB = true, repeatX = 1, repeatY = 1, onReady = null) {
    const tex = new THREE.Texture();
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;

    const delays = [400, 1000];
    const tryLoad = (attempt) => {
      const reqUrl = attempt > 0 ? `${url}?r=${attempt}` : url;
      texLoader.load(
        reqUrl,
        (loaded) => {
          tex.image = loaded.image;
          tex.needsUpdate = true;
          if (onReady) onReady(tex);
        },
        undefined,
        () => {
          if (attempt < delays.length) setTimeout(() => tryLoad(attempt + 1), delays[attempt]);
        }
      );
    };
    tryLoad(0);
    return tex;
  }

  function applyOceanRoughness(targetMat) {
    loadGeoTex(texE + 'earth_specular_2048.jpg', false, 1, 1, (specTex) => {
      const img = specTex.image;
      const c = document.createElement('canvas');
      c.width = 512; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 512, 256);
      const im = ctx.getImageData(0, 0, 512, 256);
      for (let i = 0; i < im.data.length; i += 4) {
        const inv = Math.round(230 - im.data[i] * 0.62);
        im.data[i] = im.data[i + 1] = im.data[i + 2] = inv;
      }
      ctx.putImageData(im, 0, 0);
      const roughTex = new THREE.CanvasTexture(c);
      roughTex.needsUpdate = true;
      targetMat.roughnessMap = roughTex;
      targetMat.roughness = 0.95;
      targetMat.needsUpdate = true;
    });
  }

  const gltfLoader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  gltfLoader.setDRACOLoader(dracoLoader);

  /* =======================================================================
     1. ATLAS BEDAH LAPISAN BUMI 3D (NASA 2K + REAL IMAGE + BOR PUTAR)
     ======================================================================= */
  const vLap = createViewer({
    stage: 'stage-lapisan',
    toolbar: 'tb-lapisan',
    challenge: 'chal-lapisan',
    partList: 'parts-lapisan',
    inspector: 'insp-lapisan',
    badge: '🌍 Bedah Interior Bumi 3D (NASA 2K) · Bor 6.380 km',
    cam: { pos: [2.45, 1.50, 5.05], target: [0, -0.06, 0] }
  });

  // Latar belakang Bima Sakti kosmik (non-part, tidak ikut meledak/lepas)
  const skyMat = new THREE.MeshBasicMaterial({
    map: loadGeoTex(texP + '2k_stars_milky_way.jpg', true, 1, 1),
    side: THREE.BackSide,
    color: 0x64748b,
    depthWrite: false
  });
  vLap.modelRoot.add(new THREE.Mesh(new THREE.SphereGeometry(18, 32, 24), skyMat));

  // Potongan bola 3/4 membuka tepat ke arah kamera (+X, +Z)
  const phiStart = Math.PI * 1.02, phiLen = Math.PI * 1.50;

  function addCutCaps(grp, rInner, rOuter, mat) {
    const capGeo = new THREE.RingGeometry(rInner, rOuter, 44, 1, -Math.PI / 2, Math.PI);
    const c1 = new THREE.Mesh(capGeo, mat);
    c1.rotation.y = phiStart + Math.PI;
    const c2 = new THREE.Mesh(capGeo, mat);
    c2.rotation.y = phiStart + phiLen + Math.PI;
    grp.add(c1, c2);
  }

  // --- A. KERAK BUMI (NASA 2K + Ketebalan Batuan Basalt + Awan + Atmosfer) ---
  const kerakGrp = new THREE.Group();
  let kerakOuterMat;
  const kEarthMap = loadGeoTex(texE + 'earth_atmos_2048.jpg', true, 1, 1, () => {
    if (kerakOuterMat) kerakOuterMat.needsUpdate = true;
  });
  const kEarthNorm = loadGeoTex(texE + 'earth_normal_2048.jpg', false, 1, 1, () => {
    if (kerakOuterMat) kerakOuterMat.needsUpdate = true;
  });
  kerakOuterMat = new THREE.MeshStandardMaterial({
    map: kEarthMap,
    normalMap: kEarthNorm,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughness: 0.72,
    metalness: 0.04,
    side: THREE.FrontSide
  });
  applyOceanRoughness(kerakOuterMat);

  const kerakOuterMesh = new THREE.Mesh(new THREE.SphereGeometry(1.76, 56, 40, phiStart, phiLen), kerakOuterMat);

  const basaltDiff = loadGeoTex(texG + 'cliff_basalt_diff.jpg', true, 4, 4);
  const basaltNor = loadGeoTex(texG + 'cliff_basalt_nor.jpg', false, 4, 4);
  const kerakCutMat = new THREE.MeshStandardMaterial({
    map: basaltDiff,
    normalMap: basaltNor,
    normalScale: new THREE.Vector2(0.95, 0.95),
    color: 0x9ca3af,
    roughness: 0.88,
    side: THREE.DoubleSide
  });
  const kerakInnerMesh = new THREE.Mesh(new THREE.SphereGeometry(1.64, 48, 32, phiStart, phiLen), kerakCutMat);
  addCutCaps(kerakGrp, 1.64, 1.76, kerakCutMat);

  const cloudMat = new THREE.MeshStandardMaterial({
    map: loadGeoTex(texE + 'earth_clouds_1024.png', true, 1, 1),
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    roughness: 0.9
  });
  const cloudHalo = new THREE.Mesh(new THREE.SphereGeometry(1.785, 44, 30, phiStart, phiLen), cloudMat);
  const atmoHalo = new THREE.Mesh(
    new THREE.SphereGeometry(1.835, 40, 28, phiStart, phiLen),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide
    })
  );
  kerakGrp.add(kerakOuterMesh, kerakInnerMesh, cloudHalo, atmoHalo);

  // --- B. MANTEL BUMI (Tekstur NASA Venus + Normal Basalt Merah-Jingga Silikat) ---
  const mantelVenusTex = loadGeoTex(texP + '2k_venus_surface.jpg', true, 2, 2);
  const mantelNorTex = loadGeoTex(texG + 'cliff_basalt_nor.jpg', false, 3, 3);
  const mantelMat = new THREE.MeshStandardMaterial({
    map: mantelVenusTex,
    normalMap: mantelNorTex,
    normalScale: new THREE.Vector2(0.75, 0.75),
    color: 0xe04819,
    emissive: 0x991b1b,
    emissiveMap: mantelVenusTex,
    emissiveIntensity: 0.65,
    roughness: 0.62,
    side: THREE.DoubleSide
  });
  const mantelGrp = new THREE.Group();
  mantelGrp.add(
    new THREE.Mesh(new THREE.SphereGeometry(1.635, 46, 32, phiStart, phiLen), mantelMat),
    new THREE.Mesh(new THREE.SphereGeometry(0.96, 36, 24, phiStart, phiLen), mantelMat)
  );
  addCutCaps(mantelGrp, 0.96, 1.635, mantelMat);

  // --- C. INTI LUAR CAIR (Tekstur Konveksi Solar 2K Oranye Menyala) ---
  const outerSunTex = loadGeoTex(texP + '2k_sun.jpg', true, 2, 2);
  const intiLuarMat = new THREE.MeshStandardMaterial({
    map: outerSunTex,
    color: 0xffa030,
    emissive: 0xf97316,
    emissiveMap: outerSunTex,
    emissiveIntensity: 0.90,
    roughness: 0.42,
    side: THREE.DoubleSide
  });
  const intiLuarGrp = new THREE.Group();
  intiLuarGrp.add(
    new THREE.Mesh(new THREE.SphereGeometry(0.955, 38, 28, phiStart, phiLen), intiLuarMat),
    new THREE.Mesh(new THREE.SphereGeometry(0.47, 30, 20, phiStart, phiLen), intiLuarMat)
  );
  addCutCaps(intiLuarGrp, 0.47, 0.955, intiLuarMat);

  // --- D. INTI DALAM PADAT (Bola Besi-Nikel Pijar Putih-Emas 2K + Halo) ---
  const innerSunTex = loadGeoTex(texP + '2k_sun.jpg', true, 1, 1);
  const intiDalamMat = new THREE.MeshStandardMaterial({
    map: innerSunTex,
    color: 0xfff5b8,
    emissive: 0xfde047,
    emissiveMap: innerSunTex,
    emissiveIntensity: 1.12,
    metalness: 0.35,
    roughness: 0.25
  });
  const intiDalamGrp = new THREE.Group();
  const intiDalamMesh = new THREE.Mesh(new THREE.SphereGeometry(0.46, 34, 24), intiDalamMat);
  const intiHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 24, 18),
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide
    })
  );
  intiDalamGrp.add(intiDalamMesh, intiHalo);

  // --- E. PROBE BOR PUTAR GEOTERMAL 3D ---
  const drillGrp = new THREE.Group();
  const rodMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.030, 1.92, 16),
    makeMaterial('steelPolished')
  );
  rodMesh.position.y = 1.12;
  const coneTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.064, 0.16, 16),
    makeMaterial('chromeMirror')
  );
  coneTip.rotation.x = Math.PI;
  coneTip.position.y = 0.08;

  const helixPts = [];
  for (let i = 0; i <= 44; i++) {
    const f = i / 44;
    const ang = f * Math.PI * 9;
    helixPts.push(new THREE.Vector3(Math.cos(ang) * 0.048, 0.14 + f * 0.58, Math.sin(ang) * 0.048));
  }
  const augerMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 64, 0.011, 8, false),
    makeMaterial('chromeMirror')
  );

  const depthRingMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.15,
    roughness: 0.2
  });
  const depthRing = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.015, 10, 24), depthRingMat);
  depthRing.rotation.x = Math.PI / 2;
  depthRing.position.y = 0.15;
  const tipBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), depthRingMat);
  tipBeacon.position.y = 0.03;

  drillGrp.add(rodMesh, coneTip, augerMesh, depthRing, tipBeacon);
  drillGrp.position.set(0, 1.76, 0);
  vLap.modelRoot.add(drillGrp);

  vLap.registerPart({
    id: 'kerak', mesh: kerakGrp, nameId: 'Kerak Bumi (Litosfer Atas)', nameLatin: 'Crusta Terrae',
    layer: 'Lapisan Terluar (5–70 km)', color: '#3b82f6', explodeVec: [-0.7, 0.5, -0.5], detachVec: [-1.8, 0.9, -0.6],
    pinAnchor: [-1.15, 0.85, 0.95],
    structure: 'Lapisan batuan padat paling tipis (5–10 km di bawah samudra, ~30–70 km di bawah benua).',
    func: 'Tempat tinggal makhluk hidup serta tersusun atas lempeng-lempeng tektonik pembentuk benua dan samudra.',
    clinical: 'Gempa tektonik dangkal dan letusan gunung api terjadi di zona retakan kerak Bumi.'
  });
  vLap.registerPart({
    id: 'mantel', mesh: mantelGrp, nameId: 'Mantel Bumi (Selubung)', nameLatin: 'Mantellum',
    layer: 'Lapisan Tertebal (~2.900 km)', color: '#dc2626', explodeVec: [-0.35, 0.2, 0.3], detachVec: [1.85, 0.4, -0.4],
    pinAnchor: [0.25, 1.05, 1.1],
    structure: 'Lapisan paling tebal tersusun atas batuan silikat kaya besi dan magnesium yang sangat panas dan plastis (astenosfer).',
    func: 'Menghasilkan arus konveksi panas yang menggerakkan lempeng-lempeng kerak Bumi di atasnya.',
    clinical: 'Sumber utama magma gunung berapi di permukaan Bumi.'
  });
  vLap.registerPart({
    id: 'inti-luar', mesh: intiLuarGrp, nameId: 'Inti Luar (Cair)', nameLatin: 'Nucleus externus',
    layer: 'Logam Cair (~2.200 km)', color: '#f97316', explodeVec: [0.45, -0.25, 0.55], detachVec: [1.65, -0.75, 0.6],
    pinAnchor: [0.55, 0.45, 0.72],
    structure: 'Lapisan logam besi (Fe) dan nikel (Ni) berwujud CAIR pada suhu ~4.000–5.000 °C.',
    func: 'Aliran arus konveksi besi cairnya menghasilkan medan magnet Bumi (geodinamo) yang melindungi Bumi dari radiasi matahari.',
    clinical: 'Menghalangi rambatan gelombang gempa transversal (gelombang S).'
  });
  vLap.registerPart({
    id: 'inti-dalam', mesh: intiDalamGrp, nameId: 'Inti Dalam (Padat)', nameLatin: 'Nucleus internus',
    layer: 'Pusat Bumi (~1.250 km)', color: '#facc15', explodeVec: [0.75, -0.45, 0.75], detachVec: [-1.55, -1.05, 0.8],
    pinAnchor: [0, 0, 0.45],
    structure: 'Bola besi–nikel berwujud PADAT meskipun suhunya paling ekstrem (>5.200 °C).',
    func: 'Tetap padat akibat tekanan gravitasi luar biasa besar dari seluruh lapisan Bumi di atasnya.',
    clinical: '-'
  });
  vLap.selectPart('inti-dalam', false);
  vLap.finalize();

  const slBor = document.getElementById('lb-bor');
  function updateBor() {
    const km = slBor ? Number(slBor.value) : 0;
    const rNorm = 1.76 * (1 - km / 6380);
    drillGrp.position.y = rNorm;

    let lap = 'Kerak Bumi', wuj = 'Padat · ~25–400 °C', hex = 0x38bdf8;
    if (km > 70 && km <= 2900) {
      lap = 'Mantel Bumi'; wuj = 'Semi-padat · 1.000–3.700 °C'; hex = 0xf97316;
    } else if (km > 2900 && km <= 5100) {
      lap = 'Inti Luar'; wuj = 'CAIR (Fe–Ni) · ~4.500 °C'; hex = 0xef4444;
    } else if (km > 5100) {
      lap = 'Inti Dalam'; wuj = 'PADAT (Fe–Ni) · >5.200 °C'; hex = 0xfde047;
    }
    depthRingMat.color.setHex(hex);
    depthRingMat.emissive.setHex(hex);

    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('o-lbbor', km.toLocaleString('id-ID') + ' km');
    set('rlb-lap', lap); set('rlb-wuj', wuj);
  }
  slBor?.addEventListener('input', updateBor);
  updateBor();

  vLap.onFrame((tNow) => {
    cloudHalo.rotation.y = tNow * 0.035;
    drillGrp.rotation.y = tNow * 2.4;
    intiHalo.scale.setScalar(1 + Math.sin(tNow * 2.5) * 0.04);
  });

  /* =======================================================================
     2. TEKTONIK LEMPENG 3D REALISTIK (TEKSTUR BATUAN/STRATA + GLB GUNUNG API)
     ======================================================================= */
  const vTek = createViewer({
    stage: 'stage-tektonik',
    dissectable: false,
    badge: '🌋 Litosfer & Pergerakan Lempeng Tektonik 3D (Tekstur Foto & Gunung Api GLB)',
    cam: { pos: [0.35, 2.05, 5.25], target: [0, 0.15, 0] }
  });

  // Astenosfer magma mengalir + arus konveksi 3D
  const astenoTex = loadGeoTex(texP + '2k_venus_surface.jpg', true, 2, 1);
  const astenoEmissiveTex = loadGeoTex(texP + '2k_sun.jpg', true, 2, 1);
  const astenoMat = new THREE.MeshStandardMaterial({
    map: astenoTex,
    color: 0xea580c,
    emissive: 0xdc2626,
    emissiveMap: astenoEmissiveTex,
    emissiveIntensity: 0.78,
    roughness: 0.55
  });
  const astenoGrp = new THREE.Group();
  const astenoMesh = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.02, 2.7), astenoMat);
  astenoMesh.position.y = -0.82;
  astenoMesh.receiveShadow = true;
  astenoGrp.add(astenoMesh);

  // Bola konveksi panas di astenosfer
  const convMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf97316, emissiveIntensity: 1.15 });
  const convCells = [];
  for (let i = 0; i < 8; i++) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), convMat);
    astenoGrp.add(orb);
    convCells.push({ mesh: orb, side: i < 4 ? -1 : 1, ph: (i % 4) / 4 });
  }
  vTek.modelRoot.add(astenoGrp);

  // Lempeng Samudra (kiri): Basalt fotografi gelap + lapisan air samudra transparan
  const plateLGrp = new THREE.Group();
  const oceanRockMat = new THREE.MeshStandardMaterial({
    map: loadGeoTex(texG + 'cliff_basalt_diff.jpg', true, 3, 1.5),
    normalMap: loadGeoTex(texG + 'cliff_basalt_nor.jpg', false, 3, 1.5),
    normalScale: new THREE.Vector2(1.0, 1.0),
    color: 0x9ca3af,
    roughness: 0.86
  });
  const oceanRock = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.36, 2.5), oceanRockMat);
  oceanRock.castShadow = true;
  oceanRock.receiveShadow = true;
  const oceanWater = new THREE.Mesh(
    new THREE.BoxGeometry(2.43, 0.14, 2.48),
    new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.56,
      roughness: 0.08,
      clearcoat: 0.75,
      depthWrite: false
    })
  );
  oceanWater.position.y = 0.25;
  plateLGrp.add(oceanRock, oceanWater);
  plateLGrp.position.set(-1.3, -0.10, 0);

  // Lempeng Benua (kanan): Dinding strata batuan sedimen + permukaan medan darat fotografi
  const plateRGrp = new THREE.Group();
  const strataSideMat = new THREE.MeshStandardMaterial({
    map: loadGeoTex(texG + 'strata_rock_diff.jpg', true, 2.5, 1),
    normalMap: loadGeoTex(texG + 'strata_rock_nor.jpg', false, 2.5, 1),
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.85
  });
  const terrainTopMat = new THREE.MeshStandardMaterial({
    map: loadGeoTex(texG + 'terrain_grass_diff.jpg', true, 2, 2),
    normalMap: loadGeoTex(texG + 'terrain_grass_nor.jpg', false, 2, 2),
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughness: 0.88
  });
  const contCrust = new THREE.Mesh(
    new THREE.BoxGeometry(2.45, 0.58, 2.5),
    [strataSideMat, strataSideMat, terrainTopMat, strataSideMat, strataSideMat, strataSideMat]
  );
  contCrust.castShadow = true;
  contCrust.receiveShadow = true;
  plateRGrp.add(contCrust);
  plateRGrp.position.set(1.25, 0.02, 0);

  // Gunung Api Stratovolkano 3D Nyata (.glb) + saluran magma + percikan abu vulkanik
  const volcanoHolder = new THREE.Group();
  volcanoHolder.position.set(0.22, 0.28, 0);
  plateRGrp.add(volcanoHolder);

  gltfLoader.load(modG + 'erupting_volcano.glb', (gltf) => {
    const sc = gltf.scene;
    sc.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    const bx = new THREE.Box3().setFromObject(sc);
    const sz = bx.getSize(new THREE.Vector3());
    const scale = 1.35 / Math.max(sz.x, sz.y, sz.z, 1e-4);
    sc.scale.setScalar(scale);
    sc.updateMatrixWorld(true);
    const bx2 = new THREE.Box3().setFromObject(sc);
    const ctr = bx2.getCenter(new THREE.Vector3());
    sc.position.x -= ctr.x;
    sc.position.z -= ctr.z;
    sc.position.y -= bx2.min.y;
    volcanoHolder.add(sc);
  });

  const magmaPipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.05, -0.58, 0),
    new THREE.Vector3(-0.35, -0.25, 0),
    new THREE.Vector3(0.18, 0.12, 0),
    new THREE.Vector3(0.22, 0.55, 0)
  ]);
  const magmaPipe = new THREE.Mesh(
    new THREE.TubeGeometry(magmaPipeCurve, 24, 0.055, 8, false),
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.25 })
  );
  plateRGrp.add(magmaPipe);

  const ashPlumeObj = makeRealisticSteam({
    count: 14,
    radius: 0.28,
    height: 1.25,
    tint: 0x94a3b8,
    opacity: 0.56,
    puffSize: 0.36,
    speed: 0.58
  });
  ashPlumeObj.group.position.set(0, 0.92, 0);
  volcanoHolder.add(ashPlumeObj.group);

  const embers = [];
  const emberMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf97316, emissiveIntensity: 1.6 });
  for (let i = 0; i < 10; i++) {
    const em = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), emberMat);
    volcanoHolder.add(em);
    embers.push({ mesh: em, ph: i / 10, ang: i * 1.9 });
  }

  // Pematang Tengah Samudra (mode Divergen)
  const ridgeGrp = new THREE.Group();
  const lavaFissure = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.42, 2.46),
    new THREE.MeshStandardMaterial({
      map: loadGeoTex(texP + '2k_sun.jpg', true, 1, 2),
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.2
    })
  );
  lavaFissure.position.y = -0.18;
  [-0.22, 0.22].forEach((rx, idx) => {
    const flank = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 2.46), oceanRockMat);
    flank.position.set(rx, -0.14, 0);
    flank.rotation.z = idx === 0 ? 0.35 : -0.35;
    ridgeGrp.add(flank);
  });
  ridgeGrp.add(lavaFissure);
  ridgeGrp.visible = false;

  // Zona Patahan / Sesar Transform (mode Transform)
  const faultGrp = new THREE.Group();
  const faultSeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.60, 2.52),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xef4444, emissiveIntensity: 1.15, transparent: true, opacity: 0.78 })
  );
  faultSeam.position.y = 0.02;
  const faultRingMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
  const faultRing1 = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.24, 32), faultRingMat);
  faultRing1.rotation.x = -Math.PI / 2;
  faultRing1.position.y = 0.33;
  const faultRing2 = faultRing1.clone();
  faultGrp.add(faultSeam, faultRing1, faultRing2);
  faultGrp.visible = false;

  vTek.modelRoot.add(plateLGrp, plateRGrp, ridgeGrp, faultGrp);

  const zoneAnchor = new THREE.Group();
  zoneAnchor.position.set(0, 1.15, 0.1);
  vTek.modelRoot.add(zoneAnchor);

  vTek.addFloatingLabel('Lempeng Samudra', plateLGrp, 0.55);
  vTek.addFloatingLabel('Lempeng Benua', plateRGrp, -0.05);
  vTek.addFloatingLabel('Astenosfer (Magma)', astenoMesh, -0.25);
  const zoneLabel = vTek.addFloatingLabel('Zona Subduksi & Gunung Api', zoneAnchor, 0.2);

  let tekMode = 'konvergen';
  document.querySelectorAll('#tk-mode button').forEach((b) => b.addEventListener('click', () => {
    tekMode = b.getAttribute('data-t');
    document.querySelectorAll('#tk-mode button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    const st = document.getElementById('tk-status');
    if (tekMode === 'konvergen') {
      zoneLabel.setText('Zona Subduksi & Gunung Api');
      if (st) st.textContent = 'Konvergen: Lempeng samudra (kiri) menunjam ke bawah lempeng benua (subduksi), membentuk palung laut & gunung api!';
    } else if (tekMode === 'divergen') {
      zoneLabel.setText('Pemekaran Tengah Samudra');
      if (st) st.textContent = 'Divergen: Dua lempeng bergerak saling menjauh, magma naik mengisi celah membentuk pematang tengah samudra!';
    } else {
      zoneLabel.setText('Sesar Geser (Transform)');
      if (st) st.textContent = 'Transform: Dua lempeng bergeser mendatar berlawanan arah menimbulkan patahan (sesar) rawan gempa!';
    }
  }));

  vTek.onFrame((tNow) => {
    astenoTex.offset.x = (tNow * 0.04) % 1;
    astenoEmissiveTex.offset.x = (tNow * 0.03) % 1;
    convCells.forEach((cc) => {
      const p = (tNow * 0.22 + cc.ph) % 1;
      const a = p * Math.PI * 2;
      const cx = cc.side * 1.25 + Math.cos(a) * 0.85 * cc.side;
      const cy = -0.82 + Math.sin(a) * 0.28;
      cc.mesh.position.set(cx, cy, 1.38);
    });

    const s = (Math.sin(tNow * 1.4) + 1) * 0.5;
    if (tekMode === 'konvergen') {
      plateLGrp.position.set(-1.32 + s * 0.44, -0.08 - s * 0.26, 0);
      plateLGrp.rotation.z = -s * 0.22;
      plateRGrp.position.set(1.26 - s * 0.14, 0.02, 0);
      volcanoHolder.visible = magmaPipe.visible = true;
      ridgeGrp.visible = faultGrp.visible = false;
      ashPlumeObj.group.visible = true;
      ashPlumeObj.update(tNow);
      embers.forEach((em) => {
        const ep = (tNow * 0.72 + em.ph) % 1;
        em.mesh.visible = true;
        em.mesh.position.set(
          Math.cos(em.ang + ep * 3) * (0.04 + ep * 0.16),
          0.95 + ep * 0.62,
          Math.sin(em.ang + ep * 3) * (0.04 + ep * 0.16)
        );
      });
    } else if (tekMode === 'divergen') {
      plateLGrp.rotation.z = 0;
      plateLGrp.position.set(-1.18 - s * 0.50, -0.02, 0);
      plateRGrp.position.set(1.18 + s * 0.50, 0.02, 0);
      volcanoHolder.visible = magmaPipe.visible = faultGrp.visible = false;
      ridgeGrp.visible = true;
      ridgeGrp.scale.y = 0.75 + s * 0.45;
      ashPlumeObj.group.visible = false;
      embers.forEach((em) => { em.mesh.visible = false; });
    } else {
      plateLGrp.rotation.z = 0;
      plateLGrp.position.set(-1.24, -0.02, -0.45 + s * 0.90);
      plateRGrp.position.set(1.24, 0.02, 0.45 - s * 0.90);
      volcanoHolder.visible = magmaPipe.visible = ridgeGrp.visible = false;
      faultGrp.visible = true;
      ashPlumeObj.group.visible = false;
      const w1 = (tNow * 0.9) % 1;
      const w2 = (tNow * 0.9 + 0.5) % 1;
      faultRing1.scale.setScalar(0.5 + w1 * 2.8);
      faultRing2.scale.setScalar(0.5 + w2 * 2.8);
      embers.forEach((em) => { em.mesh.visible = false; });
    }
  });

  /* =======================================================================
     3. GELOMBANG GEMPA P & S 3D MENEMBUS BELAHAN BUMI NASA 2K
     ======================================================================= */
  const vSeis = createViewer({
    stage: 'stage-seismik',
    dissectable: false,
    badge: '📡 Penampang Gelombang Gempa P (Biru) & S (Merah) pada Belahan Bumi 3D',
    cam: { pos: [0.25, 0.16, 5.7], target: [0, 0.08, 0] }
  });

  // Belahan belakang Bumi 3D NASA 2K (z <= 0) sehingga saat diputar tampak bola Bumi utuh!
  let seisEarthMat;
  seisEarthMat = new THREE.MeshStandardMaterial({
    map: loadGeoTex(texE + 'earth_atmos_2048.jpg', true, 1, 1, () => { if (seisEarthMat) seisEarthMat.needsUpdate = true; }),
    normalMap: loadGeoTex(texE + 'earth_normal_2048.jpg', false, 1, 1, () => { if (seisEarthMat) seisEarthMat.needsUpdate = true; }),
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughness: 0.72,
    side: THREE.FrontSide
  });
  applyOceanRoughness(seisEarthMat);
  const seisBackSphere = new THREE.Mesh(new THREE.SphereGeometry(1.76, 56, 40, Math.PI, Math.PI), seisEarthMat);
  const seisCloudHemi = new THREE.Mesh(
    new THREE.SphereGeometry(1.785, 44, 30, Math.PI, Math.PI),
    new THREE.MeshStandardMaterial({
      map: loadGeoTex(texE + 'earth_clouds_1024.png', true, 1, 1),
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    })
  );
  vSeis.modelRoot.add(seisBackSphere, seisCloudHemi);

  // Penampang ekuatorial depan (z = 0.01..0.016) dengan tekstur fotografi tiap lapisan
  const sCrust = new THREE.Mesh(
    new THREE.RingGeometry(1.62, 1.76, 64),
    new THREE.MeshStandardMaterial({
      map: loadGeoTex(texG + 'cliff_basalt_diff.jpg', true, 3, 3),
      normalMap: loadGeoTex(texG + 'cliff_basalt_nor.jpg', false, 3, 3),
      color: 0x60a5fa,
      roughness: 0.85,
      side: THREE.DoubleSide
    })
  );
  sCrust.position.z = 0.010;

  const sMantleTex = loadGeoTex(texP + '2k_venus_surface.jpg', true, 2, 2);
  const sMantle = new THREE.Mesh(
    new THREE.RingGeometry(0.96, 1.62, 64),
    new THREE.MeshStandardMaterial({
      map: sMantleTex,
      normalMap: loadGeoTex(texG + 'cliff_basalt_nor.jpg', false, 2, 2),
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveMap: sMantleTex,
      emissiveIntensity: 0.55,
      roughness: 0.65,
      side: THREE.DoubleSide
    })
  );
  sMantle.position.z = 0.012;

  const sOuterTex = loadGeoTex(texP + '2k_sun.jpg', true, 2, 2);
  const sOuter = new THREE.Mesh(
    new THREE.RingGeometry(0.46, 0.96, 64),
    new THREE.MeshStandardMaterial({
      map: sOuterTex,
      color: 0xfb923c,
      emissive: 0xea580c,
      emissiveMap: sOuterTex,
      emissiveIntensity: 0.78,
      roughness: 0.45,
      side: THREE.DoubleSide
    })
  );
  sOuter.position.z = 0.014;

  const sInnerTex = loadGeoTex(texP + '2k_sun.jpg', true, 1, 1);
  const sInner = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 48),
    new THREE.MeshStandardMaterial({
      map: sInnerTex,
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveMap: sInnerTex,
      emissiveIntensity: 0.98,
      metalness: 0.3,
      roughness: 0.25,
      side: THREE.DoubleSide
    })
  );
  sInner.position.z = 0.016;

  // Busur Zona Bayangan S (103°–180° di kiri & kanan dasar Bumi)
  const shadowZoneMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide
  });
  const shadowArc = new THREE.Mesh(
    new THREE.RingGeometry(1.78, 1.84, 48, 1, (193 * Math.PI) / 180, (154 * Math.PI) / 180),
    shadowZoneMat
  );
  shadowArc.position.z = 0.022;
  vSeis.modelRoot.add(sCrust, sMantle, sOuter, sInner, shadowArc);

  // Beacon Episentrum & Stasiun Seismograf Miniatur
  const epiAnchor = new THREE.Group();
  epiAnchor.position.set(0, 1.76, 0.04);
  const epiDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4 })
  );
  const epiPulseMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const epiPulse = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.15, 28), epiPulseMat);
  epiAnchor.add(epiDot, epiPulse);
  vSeis.modelRoot.add(epiAnchor);

  const stMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 });
  [55, -65, 150].forEach((deg) => {
    const rad = (deg * Math.PI) / 180;
    const stBox = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.11, 10), stMat);
    stBox.position.set(Math.sin(rad) * 1.81, Math.cos(rad) * 1.81, 0.03);
    stBox.rotation.z = -rad;
    vSeis.modelRoot.add(stBox);
  });

  const coreAnchor = new THREE.Group();
  coreAnchor.position.set(0, -0.58, 0.05);
  const shadowAnchor = new THREE.Group();
  shadowAnchor.position.set(0, -1.78, 0.04);
  vSeis.modelRoot.add(coreAnchor, shadowAnchor);

  vSeis.addFloatingLabel('Episentrum Gempa', epiAnchor, -0.26);
  vSeis.addFloatingLabel('Inti Luar Cair (Blokir S)', coreAnchor, -0.08);
  vSeis.addFloatingLabel('Zona Bayangan S (103°–180°)', shadowAnchor, -0.06);

  // Lintasan lengkung fisik Gelombang P (menembus padat & cair) dan S (terhenti di Inti Luar r=0.96)
  const pMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.25 });
  const sMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.25 });
  const pGuideMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 });
  const sGuideMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.30 });

  const pWaves = [], sWaves = [];
  const pConfigs = [
    { exitDeg: -50,  midR: 1.12, midDeg: -25 },
    { exitDeg: 50,   midR: 1.12, midDeg: 25 },
    { exitDeg: -85,  midR: 1.02, midDeg: -45 },
    { exitDeg: 85,   midR: 1.02, midDeg: 45 },
    { exitDeg: -142, core: true, sign: -1 },
    { exitDeg: 142,  core: true, sign: 1 },
    { exitDeg: -168, core: true, sign: -1, deep: true },
    { exitDeg: 168,  core: true, sign: 1, deep: true }
  ];

  const ptAt = (r, deg, z = 0.045) => {
    const a = (deg * Math.PI) / 180;
    return new THREE.Vector3(Math.sin(a) * r, Math.cos(a) * r, z);
  };

  pConfigs.forEach((cfg) => {
    let curve;
    if (!cfg.core) {
      curve = new THREE.QuadraticBezierCurve3(
        ptAt(1.74, 0, 0.045),
        ptAt(cfg.midR, cfg.midDeg, 0.045),
        ptAt(1.74, cfg.exitDeg, 0.045)
      );
    } else {
      const sgn = cfg.sign;
      const rCore = cfg.deep ? 0.25 : 0.62;
      curve = new THREE.CatmullRomCurve3([
        ptAt(1.74, 0, 0.045),
        ptAt(0.96, sgn * (cfg.deep ? 18 : 34), 0.045),
        ptAt(rCore, sgn * 90, 0.045),
        ptAt(0.96, sgn * (cfg.deep ? 150 : 124), 0.045),
        ptAt(1.74, cfg.exitDeg, 0.045)
      ]);
    }
    vSeis.modelRoot.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.013, 6, false), pGuideMat));
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), pMat);
    vSeis.modelRoot.add(ball);
    pWaves.push({ mesh: ball, curve });
  });

  const sConfigs = [
    { exitDeg: -48, midR: 1.18, midDeg: -24, blocked: false },
    { exitDeg: 48,  midR: 1.18, midDeg: 24,  blocked: false },
    { exitDeg: -92, midR: 1.00, midDeg: -48, blocked: false },
    { exitDeg: 92,  midR: 1.00, midDeg: 48,  blocked: false },
    { stopDeg: -14, midR: 1.32, midDeg: -6,  blocked: true },
    { stopDeg: 14,  midR: 1.32, midDeg: 6,   blocked: true },
    { stopDeg: -36, midR: 1.24, midDeg: -16, blocked: true },
    { stopDeg: 36,  midR: 1.24, midDeg: 16,  blocked: true }
  ];

  sConfigs.forEach((cfg) => {
    let curve, flash = null;
    if (!cfg.blocked) {
      curve = new THREE.QuadraticBezierCurve3(
        ptAt(1.74, 0, 0.06),
        ptAt(cfg.midR, cfg.midDeg, 0.06),
        ptAt(1.74, cfg.exitDeg, 0.06)
      );
    } else {
      const stopPt = ptAt(0.96, cfg.stopDeg, 0.06);
      curve = new THREE.QuadraticBezierCurve3(
        ptAt(1.74, 0, 0.06),
        ptAt(cfg.midR, cfg.midDeg, 0.06),
        stopPt
      );
      const flashMat = new THREE.MeshBasicMaterial({ color: 0xfca5a5, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
      flash = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.11, 20), flashMat);
      flash.position.copy(stopPt);
      flash.position.z = 0.07;
      vSeis.modelRoot.add(flash);
    }
    vSeis.modelRoot.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.013, 6, false), sGuideMat));
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), sMat);
    vSeis.modelRoot.add(ball);
    sWaves.push({ mesh: ball, curve, blocked: cfg.blocked, flash });
  });

  let quakeProg = 0, quakeOn = true;
  document.getElementById('sm-fire')?.addEventListener('click', () => { quakeProg = 0; quakeOn = true; });

  let lastSt2 = null;
  vSeis.onFrame((tNow) => {
    if (lastSt2 === null) lastSt2 = tNow;
    const dt = Math.min(0.05, Math.max(0.001, tNow - lastSt2));
    lastSt2 = tNow;
    const ep = (tNow * 1.1) % 1;
    epiPulse.scale.setScalar(0.8 + ep * 2.2);
    epiPulseMat.opacity = 0.85 * (1 - ep);

    if (!quakeOn) return;
    quakeProg = (quakeProg + dt * 0.28) % 1;

    // Gelombang P melaju lebih cepat dibanding S (~1.65x) menembus seluruh lapisan
    const pT = Math.min(1, quakeProg * 1.18);
    pWaves.forEach((pw) => {
      pw.mesh.position.copy(pw.curve.getPointAt(pT));
    });

    // Gelombang S bergerak ~0.62x lebih lambat dan sinar dalam berhenti di batas Inti Luar cair!
    const sRaw = quakeProg * 0.82;
    sWaves.forEach((sw) => {
      const sT = Math.min(1, sRaw);
      sw.mesh.position.copy(sw.curve.getPointAt(sT));
      if (sw.blocked && sw.flash) {
        const hit = sRaw >= 0.72;
        sw.flash.material.opacity = hit ? Math.max(0, 0.9 - (sRaw - 0.72) * 3.0) : 0;
        sw.flash.scale.setScalar(hit ? 1 + (sRaw - 0.72) * 4.5 : 0.5);
        sw.mesh.visible = sRaw < 0.92;
      } else {
        sw.mesh.visible = true;
      }
    });
  });
});
