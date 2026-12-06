# Inventaris Sumber Aset 3D, Tekstur & Lisensi

Seluruh aset di bawah ini tersimpan secara lokal di dalam repositori untuk menjamin kecepatan muat dan keandalan penggunaan di ruang kelas.

---

## 1. Model Anatomi Manusia 3D (`BodyParts3D`)

- **Sumber**: [BodyParts3D / Anatomography](https://lifesciencedb.jp/bp3d/) — Database Center for Life Science (DBCLS), The University of Tokyo
- **Lisensi**: Creative Commons Attribution-ShareAlike 2.1 Japan (**CC BY-SA 2.1 JP**)
- **Lokasi**: `labbiologi/assets/models/<topik>/`

| Berkas | Topik Lab Biologi | Deskripsi Anatomi |
| --- | --- | --- |
| `heart.glb` | `sistem-sirkulasi` | Jantung manusia & pangkal pembuluh besar |
| `lungs.glb`, `larynx.glb` | `sistem-pernapasan` | Paru-paru, percabangan bronkus, trakea & laring |
| `skeleton.glb` | `sistem-gerak` | Rangka aksial & apendikular manusia |
| `brain.glb`, `eye.glb`, `ear.glb` | `sistem-koordinasi` | Otak (serebrum/serebelum/batang otak), bola mata & telinga |
| `stomach.glb`, `liver.glb`, `pancreas.glb`, `intestines.glb` | `sistem-pencernaan` | Lambung, hati, pankreas & saluran usus |
| `kidneys.glb`, `skin.glb` | `sistem-ekskresi` | Sepasang ginjal + pembuluh renal & struktur anatomi kulit |
| `reproductive.glb`, `bladder.glb`, `prostate.glb` | `reproduksi-imun` | Sistem reproduksi edukatif, kandung kemih & prostat |

---

## 2. Scan Fotogrametri Botani, Fungi & Satwa (`Poly Haven`)

- **Sumber**: [Poly Haven 3D Models](https://polyhaven.com/models)
- **Lisensi**: **CC0 1.0 Universal (Public Domain)**
- **Lokasi**: `labbiologi/assets/models3d/biodiv/<nama_model>/<nama_model>_1k.gltf`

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
- **Lokasi**: `labbiologi/assets/models3d/earth/`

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
