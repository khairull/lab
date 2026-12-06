# Dokumentasi Arsitektur Teknis (`labfisika` & `labbiologi`)

Dokumen ini merangkum arsitektur kode statis untuk kedua aplikasi agar kontributor dapat memelihara modul yang ada atau menambahkan topik baru secara konsisten.

---

## 1. Struktur Direktori

```text
lab/
├── README.md
├── .gitignore
├── docs/
│   ├── ARSITEKTUR.md
│   └── SUMBER-ASET.md
├── labfisika/
│   ├── index.html                  # Dashboard Lab Fisika (15 topik)
│   ├── assets/
│   │   ├── lab3d-engine.js         # Engine WebGL Three.js r128
│   │   ├── lab3d-studio.css        # Gaya studio 2 kolom + mode TV
│   │   ├── lab3d-studio.js         # Kontrol UI, tab, & fullscreen
│   │   ├── momentum.css            # Gaya dashboard katalog
│   │   └── scenes3d/*.js           # Skrip adegan 3D per topik fisika
│   └── materi/<topik>/index.html   # Halaman interaktif per topik
└── labbiologi/
    ├── index.html                  # Dashboard Lab Biologi (18 topik)
    ├── jalankan-lokal.bat          # Pintasan HTTP server lokal Windows
    ├── assets/
    │   ├── topik.js                # Katalog master 18 topik + status
    │   ├── bio3d-engine.js         # Engine WebGL Three.js r168 (PBR + bedah)
    │   ├── bio3d-studio.js         # Navigasi sidebar, tab, fullscreen, modal CP/TP
    │   ├── bio3d-studio.css        # Desain responsif studio + overlay pin 3D
    │   ├── bio-quiz.js             # Mesin kuis HOTS berstimulus (PG & B/S)
    │   ├── momentum.css            # Gaya dashboard katalog
    │   ├── models/<topik>/*.glb    # 16 model organ anatomi BodyParts3D
    │   ├── models3d/
    │   │   ├── biodiv/             # 19 scan fotogrametri Poly Haven 1K glTF
    │   │   ├── earth/              # Tekstur Bumi 2K NASA Blue Marble
    │   │   └── fauna/              # BarramundiFish.glb & Fox.glb (Khronos)
    │   └── scenes3d/
    │       ├── indonesia-geo.js    # Poligon geografis Nusantara (Natural Earth 1:50m)
    │       └── <topik>.js          # Adegan 3D masing-masing dari 18 topik
    └── materi/<topik>/index.html   # Halaman modul 5 tab (4 lab 3D + Uji Pemahaman)
```

---

## 2. Arsitektur `labbiologi/assets/bio3d-engine.js`

Setiap modul Biologi mengimpor `three` (r168) melalui `<script type="importmap">` dan mendaftarkan inisialisasi di dalam:

```js
Bio3D.ready(function ({ THREE, createViewer, makeOrganicMaterial, makeOrganicBlob, makeTube }) {
  // Inisialisasi viewer dan adegan 3D
});
```

### API Utama Viewer (`createViewer(config)`)

- **`stage`**: ID elemen DOM kontainer WebGL (mis. `'stage-kromo'`).
- **`dissectable`**: `true` (default) mengaktifkan mode bedah lepas-pasang, `Eksplosi`, `X-Ray`, `Iris` (*clipping plane*), serta pin penunjuk 2D–3D SVG. Set `false` untuk simulasi murni.
- **`cam`**: `{ pos: [x, y, z], target: [tx, ty, tz] }` untuk sudut awal `OrbitControls`.
- **`registerPart(spec)`**: Mendaftarkan grup/mesh agar dapat diklik, diisolasi, dieksplosi, atau diinspeksi:
  - `id`, `mesh` (atau `group`), `nameId` (atau `name`), `nameLatin`, `layer`, `color`, `explodeVec`, `detachVec`, `pinAnchor`, `structure`/`desc`, `func`, `clinical`.
- **`finalize()`**: Menghitung pin penunjuk, menyinkronkan daftar bagian (`partList`), dan merender frame perdana.
- **`onFrame((t, viewer) => { ... })`**: *Hook* animasi per frame. **Catatan penting**: argumen kedua adalah objek `viewer`, **bukan `dt`**. Selalu hitung selisih waktu antarframe menggunakan variabel lokal:
  ```js
  let lastT = null;
  viewer.onFrame((t) => {
    const dt = lastT === null ? 0 : Math.min(0.05, Math.max(0, t - lastT));
    lastT = t;
    // Gunakan dt untuk timer atau pergerakan stabil
  });
  ```

### Preset Material Organik (`makeOrganicMaterial(presetName, overrides)`)

`bio3d-engine.js` menghasilkan tekstur prosedural albedo, normal map, dan roughness map secara *on-the-fly* pada kanvas. Preset yang tersedia dan terverifikasi meliputi:

`myocardium`, `artery`, `vein`, `valve`, `membrane`, `cytoplasm`, `cellulose`, `chloroplast`, `nucleus`, `nucleolus`, `mitochondria`, `er`, `golgi`, `vacuole`, `lysosome`, `centriole`, `ribosome`, `bloodRed`, `bloodWhite`, `platelet`, `bone`, `spongyBone`, `cartilage`, `muscle`, `skin`, `brain`, `nerve`, `eyeLens`, `iris`, `sclera`, `antibody`, `xylem`, `phloem`, `petal`, `pollen`, `capsid`, `peptidoglycan`, `chitin`.

*(Nama preset yang tidak dikenal akan jatuh ke preset bawaan `myocardium` berwarna merah tua; untuk warna khusus bersih tanpa corak merah, gunakan preset netral seperti `sclera` / `antibody` atau `THREE.MeshStandardMaterial` / `THREE.MeshPhysicalMaterial` secara langsung).*

### Helper Geometri Organik

- **`makeOrganicBlob(rx, ry, rz, detail, seed, noiseAmt)`**: Mengembalikan **`THREE.BufferGeometry`** (bukan `THREE.Mesh`), sehingga harus dibungkus dengan `new THREE.Mesh(makeOrganicBlob(...), material)`.
- **`makeTube(points, radius, tubularSegs, radialSegs, closed)`**: Membuat `THREE.TubeGeometry` halus sepanjang kurva `CatmullRomCurve3`.

---

## 3. Konvensi Aset 3D Eksternal (glTF / GLB)

1. **Paket Multi-Spesimen Poly Haven (`*.gltf`)**:
   - Beberapa berkas Poly Haven berisi beberapa variasi spesimen dan node-nya dapat membawa transformasi `.scale` bawaan Blender.
   - Bungkus node hasil `.clone(true)` di dalam grup perantara (`holder = new THREE.Group()`), reset posisi node hanya bila mengekstrak node spesifik, lalu ukur & skalakan `holder` agar proporsi asli tetap akurat dan dasar model tepat menyentuh `y = 0`.
   - Untuk material dedaunan/bunga berkanal alfa (`BLEND`/`MASK`), ubah menjadi `transparent: false, alphaTest: 0.35, depthWrite: true` agar urutan kedalaman (*depth sorting*) di WebGL tidak berkedip.
2. **Model `SkinnedMesh` (`Fox.glb`)**:
   - Gunakan `SkeletonUtils.clone(src)` dari `'three/addons/utils/SkeletonUtils.js'` agar tulang animasi tidak rusak saat diduplikasi.
3. **Sinkronisasi `registerPart` + `finalize()` dengan Pemuatan Asinkron**:
   - Untuk tab dengan `dissectable: true` yang memuat aset `.gltf`/`.glb` asinkron, pastikan pemanggilan `viewer.registerPart(...)` dan `viewer.finalize()` dijalankan **di dalam callback `.then(...)`** setelah seluruh mesh anak terpasang agar *raycasting*, *X-Ray*, dan *clipping plane* bekerja pada seluruh mesh.

---

## 4. Mesin Kuis & Dashboard

- **`labbiologi/assets/bio-quiz.js`**: Dipanggil lewat `initBioQuiz({ title, stim, quiz })`. Mendukung tipe soal `pg` (pilihan ganda 4 opsi) dan `bs` (pernyataan Benar/Salah majemuk), lengkap dengan pengelompokan level kognitif (`C3`, `C4`, `C5`) dan kartu pembahasan.
- **`labbiologi/assets/topik.js`**: Sumber kebenaran tunggal (*single source of truth*) katalog 18 topik pada dashboard `labbiologi/index.html`.
