# Inventaris Sumber Aset 3D, Tekstur & Lisensi

Seluruh aset di bawah ini tersimpan secara lokal di dalam repositori untuk menjamin kecepatan muat dan keandalan penggunaan di ruang kelas.

---

## 1. Model Anatomi Manusia 3D (`BodyParts3D`)

- **Sumber**: [BodyParts3D / Anatomography](https://lifesciencedb.jp/bp3d/) — Database Center for Life Science (DBCLS), The University of Tokyo
- **Lisensi**: Creative Commons Attribution-ShareAlike 2.1 Japan (**CC BY-SA 2.1 JP**)
- **Lokasi**: `labbiologi/assets/models/<topik>/`, `labipa/assets/models/pencernaan/`, dan `labipa/assets/models/organisasi/`

| Berkas | Topik Lab Biologi | Topik Lab IPA SMP | Deskripsi Anatomi |
| --- | --- | --- | --- |
| `heart.glb` | `sistem-sirkulasi` | `sel` (Organisasi Kehidupan) | Jantung manusia & pangkal pembuluh besar |
| `lungs.glb`, `larynx.glb` | `sistem-pernapasan` | `sel` (Organisasi Kehidupan) | Paru-paru, percabangan bronkus, trakea & laring |
| `skeleton.glb` | `sistem-gerak` | — | Rangka aksial & apendikular manusia |
| `brain.glb`, `eye.glb`, `ear.glb` | `sistem-koordinasi` | — | Otak (serebrum/serebelum/batang otak), bola mata & telinga |
| `stomach.glb`, `liver.glb`, `pancreas.glb`, `intestines.glb` | `sistem-pencernaan` | `pencernaan`, `sel` | Lambung, hati, pankreas & saluran usus |
| `kidneys.glb`, `skin.glb` | `sistem-ekskresi` | `sel` (`kidneys.glb`) | Sepasang ginjal + pembuluh renal & struktur anatomi kulit |
| `reproductive.glb`, `bladder.glb`, `prostate.glb` | `reproduksi-imun` | — | Sistem reproduksi edukatif, kandung kemih & prostat |

---

## 2. Scan Fotogrametri Botani, Fungi & Satwa (`Poly Haven`)

- **Sumber**: [Poly Haven 3D Models](https://polyhaven.com/models)
- **Lisensi**: **CC0 1.0 Universal (Public Domain)**
- **Lokasi**: `labbiologi/assets/models3d/biodiv/<nama_model>/<nama_model>_1k.gltf` serta `6` paket di `labipa/assets/models/biodiv/` (`fern_02`, `grass_medium_02`, `rock_moss_set_01`, `shrub_03`, `street_rat`, `tree_stump_01` untuk topik `ekosistem`)

| ID Model | Digunakan Pada Topik | Peran dalam Adegan 3D |
| --- | --- | --- |
| `food_apple_01` | `keanekaragaman` | Tab 1 (Tingkat Gen: 3 kultivar warna berbeda) |
| `flower_gazania`, `dandelion_01`, `flower_ursinia` | `keanekaragaman` | Tab 1 (Tingkat Jenis: 3 spesies dalam Famili Asteraceae) |
| `rock_moss_set_01`, `fern_02`, `calathea_orbifolia_01`, `lambis_shell`, `wild_rooibos_bush` | `keanekaragaman`, `ekosistem` | Tab 1 & Bioma Ekosistem (batu berlumut, paku, semak, cangkang pesisir) |
| `grass_medium_02` | `keanekaragaman`, `ekosistem` | Tab 3 (Monokotil kunci determinasi) & vegetasi piramida/daur |
| `periwinkle_plant` | `keanekaragaman`, `hereditas` | Tab 3 (Dikotil kunci determinasi) & Tab 2 (Kriptomeri / Komplementer) |
| `shrub_02`, `shrub_03`, `shrub_04` | `keanekaragaman`, `ekosistem` | Tab 4 (Hutan hujan konservasi In-Situ & vegetasi darat) |
| `tree_stump_01` | `keanekaragaman`, `evolusi-biotek` | Tab 3/4 (tunggul jamur & tebang hutan) serta Tab 2 (kulit pohon *Biston betularia*) |
| `planter_box_01`, `potted_plant_02`, `potted_plant_04` | `keanekaragaman` | Tab 4 (Rumah kaca Kebun Raya konservasi Ex-Situ) |
| `street_rat` | `ekosistem` | Tab 1 Piramida Ekologi (konsumen primer herbivora/omnivora) |

---

## 3. Model Fauna glTF (`Khronos Group glTF Sample Assets`)

- **Sumber**: [KhronosGroup/glTF-Sample-Assets](https://github.com/KhronosGroup/glTF-Sample-Assets)
- **Lisensi**: Open Sample Assets / CC0
- **Lokasi**: `labbiologi/assets/models3d/fauna/`

| Berkas | Topik Lab Biologi | Kegunaan |
| --- | --- | --- |
| `BarramundiFish.glb` | `ekosistem` | Simulasi renang ikan di zona biogeokimia & eutrofikasi akuatik |
| `Fox.glb` | `keanekaragaman`, `ekosistem` | Satwa *SkinnedMesh* pada jembatan koridor hutan & konsumen puncak trofik |

---

## 4. Tekstur Planet Bumi (`NASA Visible Earth`)

- **Sumber**: [NASA Visible Earth — Blue Marble Next Generation](https://visibleearth.nasa.gov/) (via Three.js textures)
- **Lisensi**: **Public Domain**
- **Lokasi**: `labbiologi/assets/models3d/earth/` & `labipa/assets/textures/earth/` (dipakai di `gerhana`, `lapisan-bumi`, dan `tata-surya`)

| Berkas | Topik Lab Biologi | Kegunaan |
| --- | --- | --- |
| `earth_atmos_2048.jpg` | `ekosistem` | Tekstur permukaan Bumi siang pada simulasi Jejak Karbon & Pemanasan Global |
| `earth_normal_2048.jpg` | `ekosistem` | Peta relief topografi pegunungan/benua |
| `earth_specular_2048.jpg` | `ekosistem` | Peta pantulan/kekasaran laut vs daratan (diinversi pada kanvas menjadi `roughnessMap`) |
| `earth_clouds_1024.png` | `ekosistem` | Lapisan awan atmosfer dinamis di atas permukaan Bumi |

---

## 5. Data Geospasial Nusantara (`Natural Earth`)

- **Sumber**: [Natural Earth 1:50m Vectors](https://www.naturalearthdata.com/)
- **Lisensi**: **Public Domain**
- **Berkas**: `labbiologi/assets/scenes3d/indonesia-geo.js`
- **Cakupan**: Poligon garis pantai aktual Kepulauan Indonesia yang dipetakan ke koordinat 3D dan dibagi menjadi Zona Asiatis / Paparan Sunda (46 poligon), Zona Peralihan / Wallacea (55 poligon), Zona Australis / Paparan Sahul (16 poligon), serta wilayah konteks sekitar (20 poligon), lengkap dengan garis Wallace dan garis Weber pada Tab 2 [`keanekaragaman`](../labbiologi/materi/keanekaragaman/).

---

## 6. Tekstur Planet & Bima Sakti 2K (`Solar System Scope`)

- **Sumber**: [Solar System Scope Textures](https://www.solarsystemscope.com/textures/)
- **Lisensi**: Creative Commons Attribution 4.0 International (**CC BY 4.0**)
- **Lokasi**: `labipa/assets/textures/planets/` (`11` berkas untuk topik [`tata-surya`](../labipa/materi/tata-surya/) & [`gerhana`](../labipa/materi/gerhana/))

| Berkas | Objek Astronomi |
| --- | --- |
| `2k_sun.jpg` | Fotosfer Matahari |
| `2k_mercury.jpg`, `2k_venus_surface.jpg`, `2k_mars.jpg` | Planet kebumian (Merkurius, Venus, Mars) |
| `2k_moon.jpg` | Permukaan Bulan |
| `2k_jupiter.jpg`, `2k_saturn.jpg`, `2k_saturn_ring_alpha.png`, `2k_uranus.jpg`, `2k_neptune.jpg` | Planet raksasa & cincin Saturnus |
| `2k_stars_milky_way.jpg` | Latar langit Bima Sakti (*skybox*) |

---

## 7. Tekstur PBR Permukaan Lab & Geologi (`Poly Haven`)

- **Sumber**: [Poly Haven Textures](https://polyhaven.com/textures)
- **Lisensi**: **CC0 1.0 Universal (Public Domain)**
- **Lokasi**: `labipa/assets/textures/lab/` & `labipa/assets/textures/geology/` (`12` pasangan diffuse + normal = `24` berkas `.jpg`)

| Pasangan Berkas (`*_diff.jpg`, `*_nor.jpg`) | Lokasi | Penggunaan di Lab IPA |
| --- | --- | --- |
| `wood_bench`, `wood_oak`, `carpet`, `ice_frost` | `textures/lab/` | Lintasan gesek (`gerak-gaya`) & meja praktikum |
| `metal_brushed`, `cast_iron`, `sand_quartz`, `porcelain` | `textures/lab/` | Alat logam, kalorimeter, kertas saring, cawan porselen (`suhu-kalor`, `campuran`, `listrik`, `asam-basa`) |
| `organic_tissue` | `textures/lab/` | Lapisan jaringan biologis (`sel`, `pencernaan`) |
| `cliff_basalt`, `strata_rock`, `terrain_grass` | `textures/geology/` | Relief kerak bumi, batuan, dan lempeng tektonik (`lapisan-bumi`) |

---

## 8. Model 3D PBR Terkompresi Draco/WebP (`.glb`) Lab IPA

- **Lokasi**: `labipa/assets/models/{ekosistem,geology,lab,sel}/` (`42` berkas terkompresi Draco + WebP)

| Kategori | Jumlah | Daftar Berkas | Topik Pengguna |
| --- | :---: | --- | --- |
| **Ekosistem (`ekosistem/`)** | 8 | `brown_bolete_mushroom.glb`, `flying_bald_eagle.glb`, `grass_medium_02.glb`, `green_grasshopper.glb`, `reticulated_python.glb`, `rice_plant.glb`, `street_rat.glb`, `tree_stump_01.glb` | [`ekosistem`](../labipa/materi/ekosistem/) |
| **Geologi (`geology/`)** | 1 | `erupting_volcano.glb` | [`lapisan-bumi`](../labipa/materi/lapisan-bumi/) |
| **Peralatan Lab (`lab/`)** | 23 | `aa_battery.glb`, `aluminum_can.glb`, `bunsen_burner.glb`, `burette_stand.glb`, `campfire_logs.glb`, `clear_glass.glb`, `coil_spring.glb`, `digital_multimeter.glb`, `erlenmeyer_flask.glb`, `evaporating_dish.glb`, `glass_test_tube.glb`, `horseshoe_magnet.glb`, `hotplate_stirrer.glb`, `ice_cube.glb`, `lab_funnel.glb`, `lab_thermometer.glb`, `liebig_condenser.glb`, `light_bulb.glb`, `round_bottom_flask.glb`, `test_tube_rack.glb`, `tripod_stand.glb`, `wooden_crate.glb`, `wooden_toy_car.glb` | `gerak-gaya`, `suhu-kalor`, `listrik`, `zat-wujud`, `campuran`, `asam-basa` |
| **Sel & Organel (`sel/`)** | 10 | `cell_nucleus.glb`, `centriole.glb`, `chloroplast.glb`, `epithelial_cell.glb`, `golgi_apparatus.glb`, `human_cell.glb`, `lysosome.glb`, `mitochondria.glb`, `rough_er.glb`, `small_intestine_villi.glb` | [`sel`](../labipa/materi/sel/), [`pencernaan`](../labipa/materi/pencernaan/) |
