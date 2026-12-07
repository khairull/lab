/* =========================================================================
   LAB KIMIA X — Adegan 3D Struktur Atom & Sistem Periodik
   4 Lab Interaktif:
   1. Evolusi Model Atom 3D (Dalton, Thomson, Rutherford, Bohr + Emisi Foton, Kuantum)
   2. Bentuk Orbital Atom 3D (1s, 2s, 2p, 3d lengkap dengan fasa +/−)
   3. Konfigurasi Elektron 3D (Z = 1–36, Aufbau, Hund, Anomali Cr & Cu)
   4. Tabel Periodik Batang 3D (Z = 1–36, Jari-Jari, IE, EN, Logam)
   ========================================================================= */
import { ELEMENTS } from './periodic-data.js';

Chem3D.ready(function ({ THREE, createViewer, makeChemMaterial, makeShowcasePedestal }) {

  /* =======================================================================
     TAB 1: EVOLUSI MODEL ATOM 3D
     ======================================================================= */
  const vM = createViewer({
    stage: 'stage-model',
    dissectable: false,
    cam: { pos: [0, 1.8, 5.8], target: [0, 0, 0] },
    badge: '⚛️ Evolusi Model Atom 3D · Bandingkan 5 era teori atom'
  });

  if (vM) {
    vM.modelRoot.add(makeShowcasePedestal(2.6));
    const mGroup = new THREE.Group();
    vM.modelRoot.add(mGroup);

    const MODEL_INFO = {
      dalton: {
        inti: 'Atom adalah bola pejal terkecil yang tidak dapat dibagi lagi',
        exp: 'Hukum Kekekalan Massa (Lavoisier) & Perbandingan Tetap (Proust)',
        lemah: 'Tidak dapat menjelaskan sifat kelistrikan materi dan adanya partikel subatomik'
      },
      thomson: {
        inti: 'Bola bermuatan positif seragam dengan elektron tersebar merata',
        exp: 'Tabung sinar katode (penemuan elektron bermuatan negatif)',
        lemah: 'Gagal menjelaskan partikel α yang terpantul balik pada percobaan lempeng emas'
      },
      rutherford: {
        inti: 'Muatan positif terpusat di inti sangat kecil; atom sebagian besar ruang hampa',
        exp: 'Hamburan partikel α pada lempeng emas tipis (Geiger–Marsden)',
        lemah: 'Menurut fisika klasik elektron mengorbit seharusnya kehilangan energi dan jatuh ke inti'
      },
      bohr: {
        inti: 'Elektron mengorbit inti pada kulit-kulit energi terkuantisasi (n = 1, 2, 3...)',
        exp: 'Spektrum garis emisi diskret atom Hidrogen (deret Balmer, Lyman)',
        lemah: 'Hanya akurat untuk atom/ion berelektron tunggal (H, He⁺) dan gagal pada efek Zeeman'
      },
      kuantum: {
        inti: 'Elektron bersifat gelombang–partikel berada dalam orbital kebolehjadian 3D',
        exp: 'Difraksi elektron (Davisson–Germer) & persamaan gelombang Schrödinger',
        lemah: 'Model standar fisika-kimia modern hingga saat ini'
      }
    };

    let curModel = 'bohr';
    let alphaParticles = [];
    let bohrElectrons = [];
    let photonWave = null;
    let photonTimer = 0;

    function buildModelAtom(key) {
      curModel = key;
      while (mGroup.children.length) mGroup.remove(mGroup.children[0]);
      alphaParticles = [];
      bohrElectrons = [];
      photonWave = null;
      photonTimer = 0;

      const d = MODEL_INFO[key];
      document.getElementById('rma-inti').textContent = d.inti;
      document.getElementById('rma-exp').textContent = d.exp;
      document.getElementById('rma-lemah').textContent = d.lemah;
      document.getElementById('ma-bohr-ctrl').style.display = key === 'bohr' ? 'flex' : 'none';

      if (key === 'dalton') {
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(1.55, 36, 28),
          new THREE.MeshPhysicalMaterial({ color: 0x6d28d9, roughness: 0.32, metalness: 0.12, clearcoat: 0.65 })
        );
        mGroup.add(sphere);
      } else if (key === 'thomson') {
        const dough = new THREE.Mesh(
          new THREE.SphereGeometry(1.55, 36, 28),
          new THREE.MeshPhysicalMaterial({ color: 0xf43f5e, roughness: 0.25, transparent: true, opacity: 0.58, clearcoat: 0.6 })
        );
        mGroup.add(dough);
        const eMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55 });
        const eGeo = new THREE.SphereGeometry(0.14, 16, 12);
        const pts = [[0.9,0.7,0.5],[-0.9,0.6,0.7],[0.4,-1.0,0.8],[-0.6,-0.8,-0.9],[0.8,-0.4,-0.9],[-0.2,1.1,-0.7],[1.2,0.1,-0.2],[-1.1,-0.1,0.3],[0,0.2,1.25],[0,-0.3,-1.25]];
        pts.forEach((p) => {
          const e = new THREE.Mesh(eGeo, eMat);
          e.position.set(...p);
          mGroup.add(e);
        });
      } else if (key === 'rutherford') {
        // Inti emas kecil + berkas sinar alfa
        const nuc = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 24, 18),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.6 })
        );
        const foil = new THREE.Mesh(
          new THREE.RingGeometry(0.26, 2.1, 36),
          new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.12, side: THREE.DoubleSide })
        );
        mGroup.add(nuc, foil);

        const aMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.7 });
        for (let i = 0; i < 14; i++) {
          const y = -1.6 + (i / 13) * 3.2;
          const z = ((i % 3) - 1) * 0.35;
          const p = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), aMat);
          const deflect = Math.abs(y) < 0.28 && Math.abs(z) < 0.25 ? (i % 2 === 0 ? 1 : -1) : 0;
          p.userData = { x: -3.2 + (i * 0.45), baseY: y, z, deflect };
          mGroup.add(p);
          alphaParticles.push(p);
        }
      } else if (key === 'bohr') {
        const nuc = new THREE.Mesh(
          new THREE.SphereGeometry(0.26, 24, 18),
          new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.45 })
        );
        mGroup.add(nuc);
        const radii = [0.85, 1.5, 2.2];
        radii.forEach((r, idx) => {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(r, 0.02, 10, 64),
            new THREE.MeshBasicMaterial({ color: idx === 1 ? 0xa78bfa : 0x64748b, transparent: true, opacity: 0.7 })
          );
          ring.rotation.x = Math.PI / 2;
          mGroup.add(ring);
        });
        const el = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 16, 12),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.9 })
        );
        el.userData = { r: 1.5, ang: 0 };
        mGroup.add(el);
        bohrElectrons.push(el);

        photonWave = new THREE.Mesh(
          new THREE.TorusGeometry(0.25, 0.04, 12, 32),
          new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9 })
        );
        photonWave.visible = false;
        mGroup.add(photonWave);
      } else {
        // Mekanika kuantum: inti + 220 titik awan probabilitas
        const nuc = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 20, 16),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.7 })
        );
        mGroup.add(nuc);
        const ptGeo = new THREE.SphereGeometry(0.045, 8, 8);
        const ptMat = new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.68 });
        for (let i = 0; i < 220; i++) {
          const u = Math.random(), v = Math.random();
          const theta = u * 2 * Math.PI;
          const phi = Math.acos(2 * v - 1);
          const r = Math.pow(Math.random(), 0.7) * 2.1;
          const pt = new THREE.Mesh(ptGeo, ptMat);
          pt.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi));
          mGroup.add(pt);
        }
      }
    }

    document.getElementById('ma-sel').addEventListener('change', (e) => buildModelAtom(e.target.value));
    document.getElementById('ma-emisi').addEventListener('click', () => {
      if (curModel !== 'bohr') return;
      photonTimer = 1.8;
    });

    buildModelAtom('bohr');

    let lastT = null;
    vM.onFrame((t) => {
      const dt = lastT === null ? 0 : Math.min(0.05, t - lastT);
      lastT = t;

      if (curModel === 'thomson' || curModel === 'kuantum') {
        mGroup.rotation.y = t * 0.35;
      } else if (curModel === 'rutherford') {
        alphaParticles.forEach((p) => {
          p.userData.x += dt * 2.4;
          if (p.userData.x > 3.2) p.userData.x = -3.2;
          let py = p.userData.baseY;
          let px = p.userData.x;
          if (p.userData.deflect !== 0 && px > -0.3) {
            const d = px + 0.3;
            py += p.userData.deflect * d * 1.35;
            if (d < 0.7) px = -0.3 - d * 0.4; // pantulan balik dekat inti
          }
          p.position.set(px, py, p.userData.z);
        });
      } else if (curModel === 'bohr' && bohrElectrons.length) {
        const el = bohrElectrons[0];
        let r = 1.5;
        if (photonTimer > 0) {
          photonTimer = Math.max(0, photonTimer - dt);
          if (photonTimer > 0.9) {
            r = 2.2; // tereksitasi ke n=3
            photonWave.visible = false;
          } else {
            r = 1.5; // turun ke n=2 & memancarkan foton merah 656 nm
            const prog = 1 - photonTimer / 0.9;
            photonWave.visible = true;
            photonWave.position.set(el.position.x + prog * 1.8, prog * 0.7, el.position.z);
            photonWave.scale.setScalar(1 + prog * 1.4);
          }
        } else if (photonWave) {
          photonWave.visible = false;
        }
        el.userData.ang += dt * (2.6 / r);
        el.position.set(Math.cos(el.userData.ang) * r, 0, Math.sin(el.userData.ang) * r);
      }
    });
    vM.finalize();
  }

  /* =======================================================================
     TAB 2: BENTUK ORBITAL ATOM 3D (s, p, d)
     ======================================================================= */
  const vOrb = createViewer({
    stage: 'stage-orbital',
    dissectable: false,
    cam: { pos: [3.2, 2.4, 4.4], target: [0, 0, 0] },
    badge: '🫧 Orbital Atom 3D · Warna ungu (+), amber (−) menunjukkan fasa gelombang'
  });

  if (vOrb) {
    vOrb.modelRoot.add(makeShowcasePedestal(2.3));
    const orbGroup = new THREE.Group();
    vOrb.modelRoot.add(orbGroup);

    const ORB_DB = {
      '1s':     { nl: 'n = 1, l = 0, m = 0', bentuk: 'Bola Simetris (Sferis)', node: '0 bidang simpul', kap: '1 orbital (maks. 2 e⁻)' },
      '2s':     { nl: 'n = 2, l = 0, m = 0', bentuk: 'Bola Berlapis (Sferis)', node: '1 simpul radial', kap: '1 orbital (maks. 2 e⁻)' },
      '2px':    { nl: 'n = 2, l = 1, m = −1', bentuk: 'Dumbbell Sepanjang Sumbu X', node: '1 bidang simpul (YZ)', kap: '3 orbital p (maks. 6 e⁻)' },
      '2py':    { nl: 'n = 2, l = 1, m = 0', bentuk: 'Dumbbell Sepanjang Sumbu Y', node: '1 bidang simpul (XZ)', kap: '3 orbital p (maks. 6 e⁻)' },
      '2pz':    { nl: 'n = 2, l = 1, m = +1', bentuk: 'Dumbbell Sepanjang Sumbu Z', node: '1 bidang simpul (XY)', kap: '3 orbital p (maks. 6 e⁻)' },
      '3dxy':   { nl: 'n = 3, l = 2, m = −2', bentuk: '4 Cuping di Antara Sumbu X & Y', node: '2 bidang simpul (XZ, YZ)', kap: '5 orbital d (maks. 10 e⁻)' },
      '3dxz':   { nl: 'n = 3, l = 2, m = −1', bentuk: '4 Cuping di Antara Sumbu X & Z', node: '2 bidang simpul (XY, YZ)', kap: '5 orbital d (maks. 10 e⁻)' },
      '3dyz':   { nl: 'n = 3, l = 2, m = +1', bentuk: '4 Cuping di Antara Sumbu Y & Z', node: '2 bidang simpul (XY, XZ)', kap: '5 orbital d (maks. 10 e⁻)' },
      '3dx2y2': { nl: 'n = 3, l = 2, m = +2', bentuk: '4 Cuping Tepat di Sumbu X & Y', node: '2 bidang simpul diagonal', kap: '5 orbital d (maks. 10 e⁻)' },
      '3dz2':   { nl: 'n = 3, l = 2, m = 0', bentuk: 'Cuping Z + Cincin Torus XY', node: '2 kerucut simpul', kap: '5 orbital d (maks. 10 e⁻)' }
    };

    const matPlus = new THREE.MeshPhysicalMaterial({ color: 0x7c3aed, roughness: 0.22, clearcoat: 0.72, transparent: true, opacity: 0.86 });
    const matMinus = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, roughness: 0.22, clearcoat: 0.72, transparent: true, opacity: 0.86 });

    function makeLobe(dir, len, wid, mat) {
      const g = new THREE.SphereGeometry(1, 24, 18);
      g.scale(wid, len, wid);
      const m = new THREE.Mesh(g, mat);
      const d = new THREE.Vector3(...dir).normalize();
      m.position.copy(d).multiplyScalar(len * 0.92);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      return m;
    }

    function buildOrbital(key) {
      while (orbGroup.children.length) orbGroup.remove(orbGroup.children[0]);
      const d = ORB_DB[key];
      document.getElementById('rorb-nl').textContent = d.nl;
      document.getElementById('rorb-bentuk').textContent = d.bentuk;
      document.getElementById('rorb-node').textContent = d.node;
      document.getElementById('rorb-kap').textContent = d.kap;

      // Sumbu X, Y, Z tipis
      const axLen = 2.4;
      const axes = [
        [[1,0,0], 0xef4444],
        [[0,1,0], 0x22c55e],
        [[0,0,1], 0x38bdf8]
      ];
      axes.forEach(([dir, col]) => {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, axLen * 2, 8), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55 }));
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir));
        orbGroup.add(cyl);
      });

      if (key === '1s') {
        orbGroup.add(new THREE.Mesh(new THREE.SphereGeometry(1.15, 32, 24), matPlus));
      } else if (key === '2s') {
        orbGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 18), matMinus));
        orbGroup.add(new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.42, roughness: 0.2, depthWrite: false })));
      } else if (key === '2px' || key === '2py' || key === '2pz') {
        const v = key === '2px' ? [1,0,0] : key === '2py' ? [0,1,0] : [0,0,1];
        orbGroup.add(makeLobe(v, 0.95, 0.62, matPlus), makeLobe([-v[0], -v[1], -v[2]], 0.95, 0.62, matMinus));
      } else if (key === '3dxy' || key === '3dxz' || key === '3dyz') {
        const dirs = key === '3dxy' ? [[1,1,0],[-1,-1,0],[-1,1,0],[1,-1,0]]
                   : key === '3dxz' ? [[1,0,1],[-1,0,-1],[-1,0,1],[1,0,-1]]
                   : [[0,1,1],[0,-1,-1],[0,-1,1],[0,1,-1]];
        dirs.forEach((dir, idx) => orbGroup.add(makeLobe(dir, 0.88, 0.46, idx < 2 ? matPlus : matMinus)));
      } else if (key === '3dx2y2') {
        [[1,0,0],[-1,0,0]].forEach((dir) => orbGroup.add(makeLobe(dir, 0.92, 0.48, matPlus)));
        [[0,1,0],[0,-1,0]].forEach((dir) => orbGroup.add(makeLobe(dir, 0.92, 0.48, matMinus)));
      } else if (key === '3dz2') {
        orbGroup.add(makeLobe([0,0,1], 1.02, 0.52, matPlus), makeLobe([0,0,-1], 1.02, 0.52, matPlus));
        const torus = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.24, 18, 40), matMinus);
        orbGroup.add(torus);
      }
    }

    document.getElementById('orb-sel').addEventListener('change', (e) => buildOrbital(e.target.value));
    buildOrbital('2pz');
    vOrb.onFrame((t) => { orbGroup.rotation.y = t * 0.35; });
    vOrb.finalize();
  }

  /* =======================================================================
     TAB 3: KONFIGURASI ELEKTRON & BILANGAN KUANTUM (Z = 1–36)
     ======================================================================= */
  const vKf = createViewer({
    stage: 'stage-konfig',
    dissectable: false,
    cam: { pos: [0, 2.8, 6.2], target: [0, 0, 0] },
    badge: '🔢 Model Kulit Atom 3D (Z = 1–36) · Elektron valensi disorot amber'
  });

  if (vKf) {
    vKf.modelRoot.add(makeShowcasePedestal(2.7));
    const kfGroup = new THREE.Group();
    vKf.modelRoot.add(kfGroup);

    const SYM36 = [
      '', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne',
      'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar',
      'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn',
      'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'
    ];
    const NAME36 = {
      1:'Hidrogen',2:'Helium',3:'Litium',4:'Berilium',5:'Boron',6:'Karbon',7:'Nitrogen',8:'Oksigen',9:'Fluorin',10:'Neon',
      11:'Natrium',12:'Magnesium',13:'Aluminium',14:'Silikon',15:'Fosforus',16:'Belerang',17:'Klorin',18:'Argon',
      19:'Kalium',20:'Kalsium',21:'Skandium',22:'Titanium',23:'Vanadium',24:'Kromium',25:'Mangan',26:'Besi',27:'Kobalt',28:'Nikel',29:'Tembaga',30:'Seng',
      31:'Galium',32:'Germanium',33:'Arsen',34:'Selenium',35:'Bromin',36:'Kripton'
    };
    const SUP = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹' };
    const toSup = (n) => String(n).split('').map((c) => SUP[c] || c).join('');

    function computeConfig(z) {
      const order = [
        ['1s', 1, 0, 2], ['2s', 2, 0, 2], ['2p', 2, 1, 6],
        ['3s', 3, 0, 2], ['3p', 3, 1, 6], ['4s', 4, 0, 2],
        ['3d', 3, 2, 10], ['4p', 4, 1, 6]
      ];
      let rem = z;
      const occ = {};
      let lastSub = null;
      for (const [name, n, l, cap] of order) {
        if (rem <= 0) break;
        const put = Math.min(rem, cap);
        occ[name] = put;
        rem -= put;
        lastSub = { name, n, l, count: put };
      }
      let note = 'Mengikuti urutan energi Aufbau (n + l terendah lebih dulu) dan kaidah Hund.';
      if (z === 24) {
        occ['4s'] = 1; occ['3d'] = 5;
        lastSub = { name: '3d', n: 3, l: 2, count: 5 };
        note = 'Pengecualian kestabilan setengah penuh: [Ar] 4s¹ 3d⁵ lebih stabil daripada 4s² 3d⁴.';
      } else if (z === 29) {
        occ['4s'] = 1; occ['3d'] = 10;
        lastSub = { name: '3d', n: 3, l: 2, count: 10 };
        note = 'Pengecualian kestabilan penuh: [Ar] 4s¹ 3d¹⁰ lebih stabil daripada 4s² 3d⁹.';
      }

      const shells = [
        (occ['1s'] || 0),
        (occ['2s'] || 0) + (occ['2p'] || 0),
        (occ['3s'] || 0) + (occ['3p'] || 0) + (occ['3d'] || 0),
        (occ['4s'] || 0) + (occ['4p'] || 0)
      ].filter((x) => x > 0);

      // Subshell string
      let subStr = '';
      if (z > 18) {
        subStr = '[Ar] ' + ['4s', '3d', '4p'].filter((k) => occ[k]).map((k) => k + toSup(occ[k])).join(' ');
      } else if (z > 10) {
        subStr = '[Ne] ' + ['3s', '3p'].filter((k) => occ[k]).map((k) => k + toSup(occ[k])).join(' ');
      } else {
        subStr = order.filter(([k]) => occ[k]).map(([k]) => k + toSup(occ[k])).join(' ');
      }

      // 4 quantum numbers of last electron
      const n = lastSub.n, l = lastSub.l, orbCount = 2 * l + 1;
      const idx = (lastSub.count - 1) % orbCount;
      const m = -l + idx;
      const s = lastSub.count <= orbCount ? '+½' : '−½';

      // Group & Period
      const period = shells.length;
      let gol = '', val = shells[shells.length - 1], blok = 's';
      if (z === 2) { gol = 'VIIIA (18)'; val = 2; blok = 's'; }
      else if (occ['4p']) { const v = occ['4s'] + occ['4p']; gol = ['', 'IA','IIA','IIIA','IVA','VA','VIA','VIIA','VIIIA'][v] + ` (${v + 10})`; val = v; blok = 'p'; }
      else if (occ['3d'] && occ['3d'] < 10) {
        const tot = occ['4s'] + occ['3d'];
        const mapB = { 3:'IIIB (3)',4:'IVB (4)',5:'VB (5)',6:'VIB (6)',7:'VIIB (7)',8:'VIIIB (8)',9:'VIIIB (9)',10:'VIIIB (10)',11:'IB (11)' };
        gol = mapB[tot] || 'IIIB'; val = tot; blok = 'd';
      } else if (z === 30) { gol = 'IIB (12)'; val = 2; blok = 'd'; }
      else if (occ['3p']) { const v = occ['3s'] + occ['3p']; gol = ['','IA','IIA','IIIA','IVA','VA','VIA','VIIA','VIIIA'][v] + ` (${v + 10})`; val = v; blok = 'p'; }
      else if (occ['2p']) { const v = occ['2s'] + occ['2p']; gol = ['','IA','IIA','IIIA','IVA','VA','VIA','VIIA','VIIIA'][v] + ` (${v + 10})`; val = v; blok = 'p'; }
      else { gol = val === 1 ? 'IA (1)' : 'IIA (2)'; blok = 's'; }

      return { shells, subStr, n, l, m, s, period, gol, val, blok, note };
    }

    let shellMeshes = [];

    function renderAtomConfig(z) {
      while (kfGroup.children.length) kfGroup.remove(kfGroup.children[0]);
      shellMeshes = [];

      const cfg = computeConfig(z);
      document.getElementById('o-kfz').textContent = `${z} — ${SYM36[z]} (${NAME36[z]})`;
      document.getElementById('rkf-sub').textContent = cfg.subStr;
      document.getElementById('rkf-kulit').textContent = cfg.shells.join(' · ');
      document.getElementById('rkf-val').textContent = `${cfg.val} (Blok ${cfg.blok})`;
      document.getElementById('rkf-spu').textContent = `Gol. ${cfg.gol} · Periode ${cfg.period}`;
      document.getElementById('rkf-kuantum').textContent = `n=${cfg.n}, l=${cfg.l}, m=${cfg.m > 0 ? '+' + cfg.m : cfg.m}, s=${cfg.s}`;
      document.getElementById('rkf-note').innerHTML = `<small>Catatan Aturan Aufbau &amp; Kestabilan</small>${cfg.note}`;

      const nuc = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 22, 18),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.45 })
      );
      kfGroup.add(nuc);

      const eCoreMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65 });
      const eValMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.9 });
      const eGeo = new THREE.SphereGeometry(0.08, 12, 10);

      cfg.shells.forEach((cnt, sIdx) => {
        const r = 0.72 + sIdx * 0.56;
        const isOuter = sIdx === cfg.shells.length - 1;
        const sGrp = new THREE.Group();
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(r, 0.016, 8, 56),
          new THREE.MeshBasicMaterial({ color: isOuter ? 0xf59e0b : 0x64748b, transparent: true, opacity: isOuter ? 0.75 : 0.45 })
        );
        ring.rotation.x = Math.PI / 2;
        sGrp.add(ring);

        for (let i = 0; i < cnt; i++) {
          const ang = (i / cnt) * Math.PI * 2;
          const e = new THREE.Mesh(eGeo, isOuter ? eValMat : eCoreMat);
          e.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
          sGrp.add(e);
        }
        sGrp.userData = { speed: (sIdx % 2 === 0 ? 1 : -1) * (1.2 / (sIdx + 1)) };
        kfGroup.add(sGrp);
        shellMeshes.push(sGrp);
      });
    }

    document.getElementById('kf-z').addEventListener('input', (e) => renderAtomConfig(Number(e.target.value)));
    renderAtomConfig(24);
    vKf.onFrame((t) => {
      shellMeshes.forEach((sg) => { sg.rotation.y = t * sg.userData.speed; });
    });
    vKf.finalize();
  }

  /* =======================================================================
     TAB 4: TABEL PERIODIK BATANG 3D (Z = 1–36)
     ======================================================================= */
  const vSpu = createViewer({
    stage: 'stage-spu',
    dissectable: false,
    cam: { pos: [0, 5.2, 8.2], target: [0, 0.7, 0] },
    badge: '📊 Peta Batang 3D SPU (Periode 1–4) · Amati tren periode & golongan'
  });

  if (vSpu) {
    // Data properti (radius pm, IE kJ/mol, EN Pauling, metal 0..1) untuk Z = 1..36
    const SPU_DATA = [
      { z:1,  sym:'H',  name:'Hidrogen',   g:1,  p:1, kat:'Nonlogam',      rad:53,  ie:1312, en:2.20, met:0.05 },
      { z:2,  sym:'He', name:'Helium',     g:18, p:1, kat:'Gas Mulia',     rad:31,  ie:2372, en:0.00, met:0.00 },
      { z:3,  sym:'Li', name:'Litium',     g:1,  p:2, kat:'Logam Alkali',  rad:152, ie:520,  en:0.98, met:0.88 },
      { z:4,  sym:'Be', name:'Berilium',   g:2,  p:2, kat:'Alkali Tanah',  rad:112, ie:900,  en:1.57, met:0.75 },
      { z:5,  sym:'B',  name:'Boron',      g:13, p:2, kat:'Metaloid',      rad:85,  ie:801,  en:2.04, met:0.42 },
      { z:6,  sym:'C',  name:'Karbon',     g:14, p:2, kat:'Nonlogam',      rad:77,  ie:1086, en:2.55, met:0.20 },
      { z:7,  sym:'N',  name:'Nitrogen',   g:15, p:2, kat:'Nonlogam',      rad:70,  ie:1402, en:3.04, met:0.10 },
      { z:8,  sym:'O',  name:'Oksigen',    g:16, p:2, kat:'Nonlogam',      rad:66,  ie:1314, en:3.44, met:0.06 },
      { z:9,  sym:'F',  name:'Fluorin',    g:17, p:2, kat:'Halogen',       rad:64,  ie:1681, en:3.98, met:0.02 },
      { z:10, sym:'Ne', name:'Neon',       g:18, p:2, kat:'Gas Mulia',     rad:38,  ie:2081, en:0.00, met:0.00 },
      { z:11, sym:'Na', name:'Natrium',    g:1,  p:3, kat:'Logam Alkali',  rad:186, ie:496,  en:0.93, met:0.92 },
      { z:12, sym:'Mg', name:'Magnesium',  g:2,  p:3, kat:'Alkali Tanah',  rad:160, ie:738,  en:1.31, met:0.82 },
      { z:13, sym:'Al', name:'Aluminium',  g:13, p:3, kat:'Logam',         rad:143, ie:578,  en:1.61, met:0.76 },
      { z:14, sym:'Si', name:'Silikon',    g:14, p:3, kat:'Metaloid',      rad:118, ie:786,  en:1.90, met:0.45 },
      { z:15, sym:'P',  name:'Fosforus',   g:15, p:3, kat:'Nonlogam',      rad:110, ie:1012, en:2.19, met:0.18 },
      { z:16, sym:'S',  name:'Belerang',   g:16, p:3, kat:'Nonlogam',      rad:103, ie:1000, en:2.58, met:0.12 },
      { z:17, sym:'Cl', name:'Klorin',     g:17, p:3, kat:'Halogen',       rad:99,  ie:1251, en:3.16, met:0.05 },
      { z:18, sym:'Ar', name:'Argon',      g:18, p:3, kat:'Gas Mulia',     rad:71,  ie:1521, en:0.00, met:0.00 },
      { z:19, sym:'K',  name:'Kalium',     g:1,  p:4, kat:'Logam Alkali',  rad:227, ie:419,  en:0.82, met:0.96 },
      { z:20, sym:'Ca', name:'Kalsium',    g:2,  p:4, kat:'Alkali Tanah',  rad:197, ie:590,  en:1.00, met:0.88 },
      { z:21, sym:'Sc', name:'Skandium',   g:3,  p:4, kat:'Transisi',      rad:162, ie:633,  en:1.36, met:0.84 },
      { z:22, sym:'Ti', name:'Titanium',   g:4,  p:4, kat:'Transisi',      rad:147, ie:659,  en:1.54, met:0.82 },
      { z:23, sym:'V',  name:'Vanadium',   g:5,  p:4, kat:'Transisi',      rad:134, ie:651,  en:1.63, met:0.80 },
      { z:24, sym:'Cr', name:'Kromium',    g:6,  p:4, kat:'Transisi',      rad:128, ie:653,  en:1.66, met:0.79 },
      { z:25, sym:'Mn', name:'Mangan',     g:7,  p:4, kat:'Transisi',      rad:127, ie:717,  en:1.55, met:0.78 },
      { z:26, sym:'Fe', name:'Besi',       g:8,  p:4, kat:'Transisi',      rad:126, ie:762,  en:1.83, met:0.78 },
      { z:27, sym:'Co', name:'Kobalt',     g:9,  p:4, kat:'Transisi',      rad:125, ie:760,  en:1.88, met:0.77 },
      { z:28, sym:'Ni', name:'Nikel',      g:10, p:4, kat:'Transisi',      rad:124, ie:737,  en:1.91, met:0.77 },
      { z:29, sym:'Cu', name:'Tembaga',    g:11, p:4, kat:'Transisi',      rad:128, ie:745,  en:1.90, met:0.79 },
      { z:30, sym:'Zn', name:'Seng',       g:12, p:4, kat:'Transisi',      rad:134, ie:906,  en:1.65, met:0.76 },
      { z:31, sym:'Ga', name:'Galium',     g:13, p:4, kat:'Logam',         rad:135, ie:579,  en:1.81, met:0.72 },
      { z:32, sym:'Ge', name:'Germanium',  g:14, p:4, kat:'Metaloid',      rad:122, ie:762,  en:2.01, met:0.48 },
      { z:33, sym:'As', name:'Arsen',      g:15, p:4, kat:'Metaloid',      rad:121, ie:947,  en:2.18, met:0.32 },
      { z:34, sym:'Se', name:'Selenium',   g:16, p:4, kat:'Nonlogam',      rad:116, ie:941,  en:2.55, met:0.18 },
      { z:35, sym:'Br', name:'Bromin',     g:17, p:4, kat:'Halogen',       rad:114, ie:1140, en:2.96, met:0.08 },
      { z:36, sym:'Kr', name:'Kripton',    g:18, p:4, kat:'Gas Mulia',     rad:88,  ie:1351, en:3.00, met:0.00 }
    ];

    const elSel = document.getElementById('spu-el');
    SPU_DATA.forEach((el) => {
      const opt = document.createElement('option');
      opt.value = String(el.z);
      opt.textContent = `${el.z} · ${el.sym} (${el.name})`;
      if (el.z === 11) opt.selected = true;
      elSel.appendChild(opt);
    });

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 0.16, 2.55),
      makeChemMaterial('metalIron', { color: 0x0f172a, repeatX: 4, repeatY: 1 })
    );
    board.position.y = -0.08;
    board.receiveShadow = true;
    vSpu.modelRoot.add(board);

    const bars = [];
    const barGeo = new THREE.BoxGeometry(0.36, 1, 0.36);
    SPU_DATA.forEach((el) => {
      const mat = new THREE.MeshPhysicalMaterial({ color: 0x7c3aed, roughness: 0.25, clearcoat: 0.65 });
      const m = new THREE.Mesh(barGeo, mat);
      const x = (el.g - 9.5) * 0.44;
      const z = (el.p - 2.5) * 0.48;
      m.position.set(x, 0.5, z);
      m.userData = { el, targetH: 1 };
      vSpu.modelRoot.add(m);
      bars.push(m);
    });

    let curProp = 'radius';
    let selZ = 11;

    const TREN_INFO = {
      radius: 'Dalam 1 periode (kiri→kanan), muatan inti efektif (Z_eff) naik menarik kulit elektron lebih kuat sehingga jari-jari mengecil. Dalam 1 golongan (atas→bawah), jumlah kulit bertambah sehingga jari-jari membesar.',
      ie:     'Energi Ionisasi meningkat dari kiri→kanan seiring makin kuatnya tarikan inti (puncak di Gas Mulia) dan menurun dari atas→bawah karena elektron terluar makin jauh dari inti.',
      en:     'Keelektronegatifan meningkat menuju kanan atas (puncak tertinggi di Fluorin = 3,98), sedangkan Gas Mulia tidak cenderung menarik elektron ikatan.',
      metal:  'Karakter logam paling kuat berada di kiri bawah (logam alkali seperti K) karena paling mudah melepas elektron valensi membentuk kation.'
    };

    function updateSpu() {
      const el = SPU_DATA.find((x) => x.z === selZ) || SPU_DATA[10];
      document.getElementById('rspu-nama').textContent = `${el.z} · ${el.name} (${el.sym})`;
      document.getElementById('rspu-gp').textContent = `Kolom ${el.g} · Periode ${el.p}`;
      document.getElementById('rspu-kat').textContent = el.kat;
      document.getElementById('rspu-tren').innerHTML = `<small>Penjelasan Tren</small>${TREN_INFO[curProp]}`;

      const valText = curProp === 'radius' ? `${el.rad} pm`
                    : curProp === 'ie' ? `${el.ie} kJ/mol`
                    : curProp === 'en' ? (el.en === 0 ? '0 (stabil)' : el.en.toFixed(2))
                    : `${Math.round(el.met * 100)}% (Indeks Logam)`;
      document.getElementById('rspu-val').textContent = valText;

      bars.forEach((b) => {
        const d = b.userData.el;
        let norm = 0.2;
        if (curProp === 'radius') norm = d.rad / 230;
        else if (curProp === 'ie') norm = d.ie / 2400;
        else if (curProp === 'en') norm = Math.max(0.05, d.en / 4.0);
        else norm = Math.max(0.06, d.met);

        b.userData.targetH = Math.max(0.14, norm * 2.4);
        const col = new THREE.Color().setHSL(0.72 - norm * 0.58, 0.78, 0.54);
        b.material.color.copy(col);
        if (d.z === selZ) {
          b.material.emissive.setHex(0xf59e0b);
          b.material.emissiveIntensity = 0.55;
        } else {
          b.material.emissive.setHex(0x000000);
          b.material.emissiveIntensity = 0;
        }
      });
    }

    document.getElementById('spu-sifat').addEventListener('change', (e) => { curProp = e.target.value; updateSpu(); });
    elSel.addEventListener('change', (e) => { selZ = Number(e.target.value); updateSpu(); });
    updateSpu();

    vSpu.onFrame(() => {
      bars.forEach((b) => {
        const th = b.userData.targetH;
        b.scale.y += (th - b.scale.y) * 0.14;
        b.position.y = b.scale.y * 0.5;
      });
    });
    vSpu.finalize();
  }
});
