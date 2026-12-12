# Lab Sains Virtual Interaktif — Fisika, Biologi, Kimia & IPA SMP 3D

Koleksi laboratorium virtual interaktif berbasis web dan **WebGL 3D (Three.js)** untuk jenjang **SMP/MTs Kelas VII–IX (Fase D)** serta **SMA/MA Kelas X, XI, dan XII (Fase E & Fase F)**, disusun selaras dengan **Kurikulum Merdeka (Permendikdasmen No. 13 Tahun 2025 & Keputusan Kepala BSKAP Kemendikdasmen No. 046/H/KR/2025)**. Dirancang agar nyaman digunakan di **TV kelas (mode layar penuh)**, laptop, tablet, maupun ponsel tanpa memerlukan proses build atau server backend.

---

## Portal Utama & Tautan Live

| Layanan | URL Live | Direktori | Cakupan |
| --- | --- | --- | --- |
| **Portal Lab Sains 3D** | https://lab.elkhair.my.id | [`portal/`](portal/) | Portal terpadu & pencari 51 topik lintas lab SMA |
| **Lab Fisika Interaktif** | https://labfisika.elkhair.my.id | [`labfisika/`](labfisika/) | 15 topik · Kelas X–XII |
| **Lab Biologi 3D** | https://labbiologi.elkhair.my.id | [`labbiologi/`](labbiologi/) | 18 topik · 70 lab 3D aktif |
| **Lab Kimia 3D** | https://labkimia.elkhair.my.id | [`labkimia/`](labkimia/) | 18 topik · 72 adegan 3D · 180 soal HOTS |
| **Lab IPA SMP 3D** | https://labipa.elkhair.my.id | [`labipa/`](labipa/) | 12 topik · Kelas VII–IX · 36 adegan 3D · 96 soal HOTS |

---

## Fitur Utama

- **Eksplorasi 3D Real-Time 360°**: Putar, zoom, dan inspeksi struktur fisis, anatomi manusia, botani, mikroorganisme, tata surya 2K, maupun molekul biologi & kimia.
- **Bedah Lepas-Pasang (*Dissectable*), X-Ray & Bidang Iris (*Clipping Plane*)**: Pisahkan bagian organ/sel (`Eksplosi`), lepaskan komponen tertentu, atau iris melintang untuk mengamati bagian dalam (tersedia di topik anatomi & seluler Lab Biologi, topik sel/pencernaan/hierarki kehidupan/lapisan bumi Lab IPA SMP, dan model 3D Lab Fisika).
- **Simulasi Parameter, Fotogrametri & Kalkulator Ilmiah Langsung**: Uji hukum fisika, rangkaian listrik seri–paralel, titrasi netralisasi asam–basa, diorama sawah fotogrametri berpopulasi dinamis, perjalanan bolus peristaltik pencernaan, tata surya 2K & gerhana NASA, enzim–suhu–pH, seleksi alam *Biston betularia*, kesetimbangan Hardy–Weinberg, persilangan genetika & NPS, PCR $2^n$, hingga elektroforesis gel agarosa.
- **Evaluasi HOTS Berstimulus (C3–C5)**: Setiap topik dilengkapi bank soal berstimulus (Pilihan Ganda & Benar–Salah Kompleks) lengkap dengan rekap per level kognitif dan pembahasan.
- **Tanpa Build Step (*Zero-Build Static Web*)**: Cukup dilayani oleh HTTP server statis apa pun.

---

## Katalog Topik

### 1. Lab Fisika Interaktif (`labfisika/` — 15 Topik)

| Kelas | Topik | Direktori |
| :---: | --- | --- |
| **X** | Besaran & Pengukuran | [`labfisika/materi/pengukuran/`](labfisika/materi/pengukuran/) |
| **X** | Energi Terbarukan | [`labfisika/materi/energi-terbarukan/`](labfisika/materi/energi-terbarukan/) |
| **X** | Pemanasan Global | [`labfisika/materi/pemanasan-global/`](labfisika/materi/pemanasan-global/) |
| **XI** | Kinematika | [`labfisika/materi/kinematika/`](labfisika/materi/kinematika/) |
| **XI** | Dinamika & Hukum Newton | [`labfisika/materi/dinamika/`](labfisika/materi/dinamika/) |
| **XI** | Usaha, Energi & Momentum | [`labfisika/materi/usaha-energi/`](labfisika/materi/usaha-energi/) |
| **XI** | Dinamika Rotasi & Kesetimbangan | [`labfisika/materi/rotasi/`](labfisika/materi/rotasi/) |
| **XI** | Fluida 3D | [`labfisika/materi/fluida/`](labfisika/materi/fluida/) |
| **XI** | Suhu, Kalor & Termodinamika | [`labfisika/materi/suhu-kalor/`](labfisika/materi/suhu-kalor/) |
| **XI** | Gelombang & Bunyi | [`labfisika/materi/gelombang/`](labfisika/materi/gelombang/) |
| **XII** | Listrik Statis | [`labfisika/materi/listrik-statis/`](labfisika/materi/listrik-statis/) |
| **XII** | Listrik Dinamis | [`labfisika/materi/listrik-dinamis/`](labfisika/materi/listrik-dinamis/) |
| **XII** | Kemagnetan & Induksi Elektromagnetik | [`labfisika/materi/magnet/`](labfisika/materi/magnet/) |
| **XII** | Optika Geometri | [`labfisika/materi/optik/`](labfisika/materi/optik/) |
| **XII** | Fisika Modern | [`labfisika/materi/fisika-modern/`](labfisika/materi/fisika-modern/) |

### 2. Lab Biologi 3D (`labbiologi/` — 18 Topik · 70 Lab 3D Aktif)

| Kelas | Topik | Sub-Lab Interaktif | Direktori |
| :---: | --- | --- | --- |
| **X** | Virus & Peranannya | Bakteriofag T4 3D, SARS-CoV-2 3D, Siklus Litik & Lisogenik, Vaksin & Pencegahan | [`labbiologi/materi/virus/`](labbiologi/materi/virus/) |
| **X** | Bakteri & Jamur | Sel Prokariotik 3D, Pewarnaan Gram, Anatomi Jamur & Hifa, Mikroskop Virtual | [`labbiologi/materi/bakteri-jamur/`](labbiologi/materi/bakteri-jamur/) |
| **X** | Keanekaragaman Hayati | Gen–Jenis–Ekosistem Fotogrametri, Peta Wallace–Weber Nusantara, Kunci Determinasi 3D, Konservasi In-Situ & Ex-Situ | [`labbiologi/materi/keanekaragaman/`](labbiologi/materi/keanekaragaman/) |
| **X** | Ekosistem & Perubahan Iklim | Piramida Ekologi 3D, Daur Biogeokimia Karbon–Nitrogen, Dampak Pencemaran & Eutrofikasi, Jejak Karbon Bumi 3D | [`labbiologi/materi/ekosistem/`](labbiologi/materi/ekosistem/) |
| **XI** | Sel & Transpor Membran | Sel Hewan 3D, Sel Tumbuhan 3D, Membran Bilayer 3D, Difusi, Osmosis & Transpor Aktif | [`labbiologi/materi/sel-transpor/`](labbiologi/materi/sel-transpor/) |
| **XI** | Anatomi & Jaringan Tumbuhan | Akar Dikotil & Monokotil, Batang & Berkas Angkut, Daun & Stomata 3D, Anatomi Bunga 3D | [`labbiologi/materi/jaringan-tumbuhan/`](labbiologi/materi/jaringan-tumbuhan/) |
| **XI** | Sistem Gerak Manusia | Rangka Manusia 3D, Struktur Tulang 3D, 6 Jenis Sendi 3D, Kontraksi Sarkomer | [`labbiologi/materi/sistem-gerak/`](labbiologi/materi/sistem-gerak/) |
| **XI** | Sistem Sirkulasi | Anatomi Jantung 3D, Siklus & EKG, Pembuluh & Aterosklerosis, Darah & Uji ABO/Rh | [`labbiologi/materi/sistem-sirkulasi/`](labbiologi/materi/sistem-sirkulasi/) |
| **XI** | Sistem Pencernaan | Organ Pencernaan 3D, Lambung & Vili Usus, Hati & Pankreas 3D, Uji Zat Makanan | [`labbiologi/materi/sistem-pencernaan/`](labbiologi/materi/sistem-pencernaan/) |
| **XI** | Sistem Pernapasan | Anatomi Paru 3D, Alveolus & Difusi O₂/CO₂, Mekanisme Napas 3D, Spirometer Kapasitas | [`labbiologi/materi/sistem-pernapasan/`](labbiologi/materi/sistem-pernapasan/) |
| **XI** | Sistem Ekskresi | Anatomi Ginjal 3D, Nefron & Pembentukan Urin, Anatomi Kulit 3D, Hati & Paru Ekskresi | [`labbiologi/materi/sistem-ekskresi/`](labbiologi/materi/sistem-ekskresi/) |
| **XI** | Sistem Koordinasi & Indra | Otak Manusia 3D, Neuron & Sinapsis 3D, Mata & Telinga 3D, Kelenjar Endokrin | [`labbiologi/materi/sistem-koordinasi/`](labbiologi/materi/sistem-koordinasi/) |
| **XI** | Reproduksi & Sistem Imun | Organ Reproduksi 3D, Siklus & Embriogenesis, Makrofag & Antibodi 3D, Vaksin & Imunitas | [`labbiologi/materi/reproduksi-imun/`](labbiologi/materi/reproduksi-imun/) |
| **XII** | Enzim & Metabolisme Sel | Enzim & Inhibitor 3D, Mitokondria & Siklus Krebs, Kloroplas & Reaksi Terang, Fermentasi Anaerob | [`labbiologi/materi/metabolisme/`](labbiologi/materi/metabolisme/) |
| **XII** | Materi Genetik & Sintesis Protein | Kromosom & Histon 3D, DNA Double Helix 3D, Replikasi DNA 3D, Transkripsi & Translasi | [`labbiologi/materi/genetika-dna/`](labbiologi/materi/genetika-dna/) |
| **XII** | Pembelahan Sel | Mitosis PMAT 3D, Meiosis I & II 3D, Crossing Over 3D, Gametogenesis | [`labbiologi/materi/pembelahan-sel/`](labbiologi/materi/pembelahan-sel/) |
| **XII** | Pola Pewarisan Sifat | Hukum Mendel I & II, Penyimpangan Semu (Atavisme/Kriptomeri/Epistasis/Polimeri/Komplementer), Pautan Seks & NPS, Pedigree Manusia | [`labbiologi/materi/hereditas/`](labbiologi/materi/hereditas/) |
| **XII** | Mutasi, Evolusi & Bioteknologi | Mutasi Gen & Kromosom, Homologi Vertebrata & *Biston betularia*, Rekayasa Plasmid 3D, PCR & Elektroforesis | [`labbiologi/materi/evolusi-biotek/`](labbiologi/materi/evolusi-biotek/) |

### 3. Lab Kimia 3D (`labkimia/` — 18 Topik · 72 Adegan 3D Aktif)

| Kelas | Topik | Sub-Lab Interaktif | Direktori |
| :---: | --- | --- | --- |
| **X** | Hakikat Kimia, K3 Lab & Kimia Hijau | Alat Gelas & K3 Lab 3D, Simbol Bahaya GHS, 12 Prinsip Kimia Hijau, Siklus Karbon Bersih | [`labkimia/materi/kimia-hijau/`](labkimia/materi/kimia-hijau/) |
| **X** | Struktur Atom & Sistem Periodik | Model Atom 3D, Orbital s–p–d 3D, Konfigurasi & Kuantum, Tabel Periodik 3D | [`labkimia/materi/struktur-atom/`](labkimia/materi/struktur-atom/) |
| **X** | Ikatan Kimia, VSEPR & Gaya Antarmolekul | Kisi Kristal NaCl 3D, Kovalen & Logam 3D, Geometri VSEPR 3D, Gaya Antarmolekul | [`labkimia/materi/ikatan-molekul/`](labkimia/materi/ikatan-molekul/) |
| **X** | Hukum Dasar Kimia & Stoikiometri | Hukum Lavoisier & Proust, Penyetaraan Reaksi 3D, Mol & Pereaksi Pembatas, Rumus Empiris & Molekul | [`labkimia/materi/stoikiometri/`](labkimia/materi/stoikiometri/) |
| **X** | Larutan Elektrolit & Konsep Redoks | Uji Daya Hantar 3D, Ionisasi Larutan 3D, Biloks & Transfer e⁻, Penyetaraan Redoks | [`labkimia/materi/redoks-elektrolit/`](labkimia/materi/redoks-elektrolit/) |
| **XI** | Hidrokarbon & Minyak Bumi | Hibridisasi Karbon 3D, Alkana–Alkena–Alkuna, Distilasi Minyak Bumi 3D, Bilangan Oktan & Emisi | [`labkimia/materi/hidrokarbon/`](labkimia/materi/hidrokarbon/) |
| **XI** | Termokimia & Perubahan Entalpi | Eksoterm vs Endoterm, Kalorimeter 3D, Diagram Hukum Hess, Energi Ikatan & Kalor | [`labkimia/materi/termokimia/`](labkimia/materi/termokimia/) |
| **XI** | Laju Reaksi & Teori Tumbukan | Tumbukan Efektif 3D, 4 Faktor Laju Reaksi, Energi Aktivasi & Katalis, Orde & Hukum Laju | [`labkimia/materi/laju-reaksi/`](labkimia/materi/laju-reaksi/) |
| **XI** | Kesetimbangan Kimia & Le Chatelier | Kesetimbangan Dinamis 3D, Asas Le Chatelier, Kalkulator Kc & Kp, Proses Haber–Bosch | [`labkimia/materi/kesetimbangan/`](labkimia/materi/kesetimbangan/) |
| **XI** | Larutan Asam–Basa & Titrasi | Teori Asam–Basa 3D, Indikator & Skala pH 3D, Titrasi Asam–Basa 3D, Kekuatan Asam (Ka/Kb) | [`labkimia/materi/asam-basa/`](labkimia/materi/asam-basa/) |
| **XI** | Hidrolisis Garam & Larutan Penyangga | Uji 4 Jenis Garam 3D, Mekanisme Hidrolisis, Kerja Buffer Asam/Basa, Buffer Darah H₂CO₃/HCO₃⁻ | [`labkimia/materi/penyangga-hidrolisis/`](labkimia/materi/penyangga-hidrolisis/) |
| **XI** | Kelarutan & Hasil Kali Kelarutan (Ksp) | Pelarutan Jenuh 3D, Prediksi Qsp vs Ksp, Efek Ion Senama & pH, Pengendapan Bertingkat | [`labkimia/materi/kelarutan-ksp/`](labkimia/materi/kelarutan-ksp/) |
| **XII** | Sifat Koligatif Larutan | Tekanan Uap Jenuh 3D, Titik Didih & Titik Beku, Osmosis Membran 3D, Diagram Fase & Faktor i | [`labkimia/materi/sifat-koligatif/`](labkimia/materi/sifat-koligatif/) |
| **XII** | Elektrokimia: Sel Volta, Elektrolisis & Korosi | Sel Volta Daniell 3D, Deret Volta & E° Sel, Elektrolisis & Faraday, Korosi & Proteksi Katodik | [`labkimia/materi/elektrokimia/`](labkimia/materi/elektrokimia/) |
| **XII** | Kimia Unsur & Senyawa Kompleks | Uji Nyala Alkali 3D, Halogen & Gas Mulia, Periode 3 & Transisi 4, Geometri Ion Kompleks 3D | [`labkimia/materi/kimia-unsur/`](labkimia/materi/kimia-unsur/) |
| **XII** | Senyawa Karbon & Gugus Fungsi | Atlas 7 Gugus Fungsi 3D, Isomer Struktur & Optis, Uji Tollens & Esterifikasi, Aplikasi Senyawa Organik | [`labkimia/materi/senyawa-karbon/`](labkimia/materi/senyawa-karbon/) |
| **XII** | Benzena & Turunannya | Resonansi Elektron π 3D, Tata Nama o–m–p 3D, Substitusi Elektrofilik, Turunan Benzena Penting | [`labkimia/materi/benzena/`](labkimia/materi/benzena/) |
| **XII** | Polimer & Biomolekul | Polimerisasi 3D, Plastik & Daur Ulang, Karbohidrat–Protein–Lipid, Uji Benedict & Biuret | [`labkimia/materi/makromolekul/`](labkimia/materi/makromolekul/) |

### 4. Lab IPA SMP 3D (`labipa/` — 12 Topik · 36 Adegan 3D Aktif · 96 Soal HOTS)

| Kelas | Kelompok | Topik | Sub-Lab Interaktif | Direktori |
| :---: | :---: | --- | --- | --- |
| **VII** | Fisika | Gerak dan Gaya | Lintasan Gesek 3D, Bidang Miring 3D, Hukum Newton I–III | [`labipa/materi/gerak-gaya/`](labipa/materi/gerak-gaya/) |
| **VII** | Fisika | Suhu dan Kalor | Konduksi 3D, Konveksi Air 3D, Radiasi & Kalor | [`labipa/materi/suhu-kalor/`](labipa/materi/suhu-kalor/) |
| **VII** | Kimia | Zat dan Wujudnya | Partikel 3D, Kurva Pemanasan, Fisika vs Kimia 3D | [`labipa/materi/zat-wujud/`](labipa/materi/zat-wujud/) |
| **VII** | Biologi | Ekosistem & Rantai Makanan | Diorama Sawah 3D, Piramida Energi 3D, Jaring Makanan 3D | [`labipa/materi/ekosistem/`](labipa/materi/ekosistem/) |
| **VII** | Bumi & Antariksa | Tata Surya | Orbit Tata Surya 3D, Inspektor Planet 3D, Musim Bumi 3D | [`labipa/materi/tata-surya/`](labipa/materi/tata-surya/) |
| **VII** | Bumi & Antariksa | Gerhana dan Fase Bulan | Simulasi Gerhana 3D, Bedah Umbra 3D, Fase & Pasang Surut | [`labipa/materi/gerhana/`](labipa/materi/gerhana/) |
| **VIII** | Kimia | Campuran dan Pemisahan | 4 Metode Pemisahan, Alat Distilasi 3D, Efek Tyndall 3D | [`labipa/materi/campuran/`](labipa/materi/campuran/) |
| **VIII** | Biologi | Sel Hewan & Sel Tumbuhan | Sel Hewan 3D, Sel Tumbuhan 3D, Organisasi Kehidupan (4 Sistem Organ) | [`labipa/materi/sel/`](labipa/materi/sel/) |
| **VIII** | Biologi | Sistem Pencernaan | Bedah Organ 3D, Perjalanan Makanan & Peristaltik, Vili & Enzim 3D | [`labipa/materi/pencernaan/`](labipa/materi/pencernaan/) |
| **VIII** | Bumi & Antariksa | Lapisan Bumi | Bedah Lapisan 3D, Tektonik Lempeng, Gelombang P & S | [`labipa/materi/lapisan-bumi/`](labipa/materi/lapisan-bumi/) |
| **IX** | Fisika | Rangkaian Listrik Sederhana | Seri & Paralel 3D, Hukum Ohm 3D, Bedah Bohlam & Baterai | [`labipa/materi/listrik/`](labipa/materi/listrik/) |
| **IX** | Kimia | Asam, Basa, dan Indikator | Uji Indikator 3D, Skala pH & Ion 3D, Titrasi Netralisasi | [`labipa/materi/asam-basa/`](labipa/materi/asam-basa/) |

---

## Cara Menjalankan Secara Lokal

> **Penting**: Jangan membuka `index.html` langsung lewat protokol `file://` karena browser memblokir pemuatan ES Module (`<script type="module">`) dan file `.gltf`/`.glb` akibat kebijakan CORS. Selalu jalankan lewat HTTP server lokal.

### Opsi 1 — Skrip Cepat Windows (`labbiologi`)
Jalankan berkas batch [`labbiologi/jalankan-lokal.bat`](labbiologi/jalankan-lokal.bat).

### Opsi 2 — Python HTTP Server (Lintas Platform)
```bash
# Menjalankan Lab Biologi
python -m http.server 8765 --directory labbiologi

# Menjalankan Lab Fisika
python -m http.server 8766 --directory labfisika

# Menjalankan Lab Kimia
python -m http.server 8767 --directory labkimia

# Menjalankan Lab IPA SMP
python -m http.server 8768 --directory labipa
```
Kemudian buka `http://localhost:8765`, `http://localhost:8766`, `http://localhost:8767`, atau `http://localhost:8768` di browser modern (Chrome, Edge, Firefox, Safari).

### Deployment Statis
Karena seluruh aplikasi bersifat statis (HTML/CSS/JS + aset `.glb`/`.gltf`/tekstur), folder `labfisika/`, `labbiologi/`, `labkimia/`, dan `labipa/` dapat langsung di-host di **GitHub Pages**, **Netlify**, **Cloudflare Pages**, **Nginx/Apache**, atau **cPanel** tanpa langkah kompilasi.

---

## Teknologi & Pustaka Eksternal

| Pustaka / Layanan | Versi / Kegunaan | Lisensi | Sumber |
| --- | --- | --- | --- |
| **Three.js** | `r168` (`labbiologi`, `labkimia`, & `labipa` ES Module + `OrbitControls`, `GLTFLoader`, `DRACOLoader`, `RoomEnvironment`, `SkeletonUtils`) & `r128` (`labfisika`) | MIT License | https://threejs.org / jsDelivr & cdnjs CDN |
| **Google Draco Decoder** | `1.5.7` — dekompresi geometri `.glb` terkompresi Draco (`labbiologi`, `labkimia`, `labipa`) | Apache-2.0 | https://www.gstatic.com/draco/versioned/decoders/1.5.7/ |
| **Google Fonts** | Tipografi UI & rumus: `Inter`, `Space Grotesk`, `JetBrains Mono` | SIL Open Font License 1.1 | https://fonts.google.com |

---

## Sumber Data, Model 3D, Tekstur & Atribusi Lisensi

Seluruh model 3D nyata, tekstur planet, dan data geospasial disimpan secara lokal di `labbiologi/assets/models/`, `labbiologi/assets/models3d/`, `labkimia/assets/`, dan `labipa/assets/` agar cepat dimuat dan tangguh saat dipakai di kelas:

1. **Acuan Kurikulum Nasional**
   - **Kurikulum Merdeka — Keputusan Kepala BSKAP Kemendikdasmen No. 046/H/KR/2025** (Capaian & Tujuan Pembelajaran IPA SMP Fase D serta Fisika, Biologi & Kimia SMA/MA Fase E & Fase F).
2. **Model Anatomi Manusia 3D (`BodyParts3D`)**
   - **Sumber**: **BodyParts3D / Anatomography**, Database Center for Life Science (DBCLS), The University of Tokyo — https://lifesciencedb.jp/bp3d/
   - **Lisensi**: **Creative Commons Attribution-ShareAlike 2.1 Japan (CC BY-SA 2.1 JP)**
   - **Lab Biologi (`16` berkas `.glb` di `labbiologi/assets/models/`)**: `heart.glb`, `lungs.glb`, `larynx.glb`, `brain.glb`, `eye.glb`, `ear.glb`, `skeleton.glb`, `stomach.glb`, `liver.glb`, `pancreas.glb`, `intestines.glb`, `kidneys.glb`, `skin.glb`, `bladder.glb`, `prostate.glb`, `reproductive.glb`.
   - **Lab IPA SMP (`8` berkas `.glb` di `labipa/assets/models/pencernaan/` & `labipa/assets/models/organisasi/`)**: `stomach.glb`, `liver.glb`, `pancreas.glb`, `intestines.glb`, `heart.glb`, `lungs.glb`, `larynx.glb`, `kidneys.glb`.
3. **Aset Fotogrametri Botani, Ekologi & Satwa (`Poly Haven`)**
   - **Sumber**: **Poly Haven** — https://polyhaven.com/models
   - **Lisensi**: **CC0 1.0 Universal (Public Domain)**
   - **Lab Biologi (`19` paket `.gltf` 1K di `labbiologi/assets/models3d/biodiv/`)**: `food_apple_01`, `flower_gazania`, `dandelion_01`, `flower_ursinia`, `periwinkle_plant`, `fern_02`, `calathea_orbifolia_01`, `grass_medium_02`, `lambis_shell`, `rock_moss_set_01`, `shrub_02`, `shrub_03`, `shrub_04`, `street_rat`, `tree_stump_01`, `wild_rooibos_bush`, `planter_box_01`, `potted_plant_02`, `potted_plant_04`.
   - **Lab IPA SMP (`6` paket `.gltf` 1K di `labipa/assets/models/biodiv/`)**: `fern_02`, `grass_medium_02`, `rock_moss_set_01`, `shrub_03`, `street_rat`, `tree_stump_01`.
4. **Model Fauna 3D Animasi & Rigged (`labbiologi/assets/models3d/fauna/`)**
   - **Sumber**: **Khronos Group glTF Sample Assets** — https://github.com/KhronosGroup/glTF-Sample-Assets
   - **Model**: `BarramundiFish.glb` (ikan air tawar/ekosistem akuatik) & `Fox.glb` (*SkinnedMesh* berkerangka 26 tulang untuk simulasi koridor satwa/piramida trofik).
5. **Tekstur Planet Bumi 2K (`labbiologi/assets/models3d/earth/`, `labkimia/assets/models3d/earth/`, & `labipa/assets/textures/earth/`)**
   - **Sumber**: **NASA Visible Earth — Blue Marble Next Generation** (didistribusikan bersama contoh Three.js, Public Domain)
   - **Berkas**: `earth_atmos_2048.jpg`, `earth_normal_2048.jpg`, `earth_specular_2048.jpg`, `earth_clouds_1024.png`.
6. **Tekstur Planet & Bima Sakti 2K (`labipa/assets/textures/planets/`)**
   - **Sumber**: **Solar System Scope** — https://www.solarsystemscope.com/textures/
   - **Lisensi**: **Creative Commons Attribution 4.0 International (CC BY 4.0)**
   - **Berkas (`11` tekstur 2K)**: `2k_sun.jpg`, `2k_mercury.jpg`, `2k_venus_surface.jpg`, `2k_moon.jpg`, `2k_mars.jpg`, `2k_jupiter.jpg`, `2k_saturn.jpg`, `2k_saturn_ring_alpha.png`, `2k_uranus.jpg`, `2k_neptune.jpg`, `2k_stars_milky_way.jpg`.
7. **HDRI Studio, Tekstur PBR & Model Lab (`labkimia/` & `labipa/`)**
   - **Sumber**: **Poly Haven** — https://polyhaven.com (**CC0 1.0 Universal**)
   - **Lab Kimia (`labkimia/assets/textures/` & `labkimia/assets/models3d/polyhaven/`)**: HDRI studio `studio_small_09` (`studio_lab.hdr`), tekstur PBR 1K `granite_tile` (`bench/`), `wood_table_001` (`wood/`), `metal_plate` (`metal/`), serta model fotogrametri glTF 1K `lightbulb_01` dan `plastic_thermos`.
   - **Lab IPA SMP (`24` berkas tekstur PBR `.jpg` diffuse + normal di `labipa/assets/textures/lab/` & `labipa/assets/textures/geology/`)**: pasangan tekstur untuk `wood_bench`, `wood_oak`, `carpet`, `ice_frost`, `metal_brushed`, `cast_iron`, `sand_quartz`, `porcelain`, `organic_tissue`, `cliff_basalt`, `strata_rock`, dan `terrain_grass`.
8. **Model 3D PBR Terkompresi Draco/WebP Lab IPA (`42` berkas `.glb` di `labipa/assets/models/`)**
   - Model peralatan laboratorium nyata (`23` berkas di `labipa/assets/models/lab/`), ekosistem sawah (`8` berkas di `labipa/assets/models/ekosistem/`), struktur sel & organel (`10` berkas di `labipa/assets/models/sel/`), dan vulkanisme (`erupting_volcano.glb` di `labipa/assets/models/geology/`) untuk mendukung pembelajaran berbasis visual 3D nyata.
9. **Data Vektor Kepulauan Nusantara (`labbiologi/assets/scenes3d/indonesia-geo.js`)**
   - **Sumber**: **Natural Earth 1:50m Cultural/Physical Vectors** — https://www.naturalearthdata.com/ (**Public Domain**) untuk relief 3D Paparan Sunda, Zona Peralihan (Wallacea), dan Paparan Sahul lengkap dengan garis Wallace & Weber.
10. **Model & Tekstur Prosedural Three.js**
    - Seluruh aparatus eksperimen fisika, struktur seluler/organel, kromosom G-band, heliks DNA nukleotida ekstrusi, busto ayam jantan (*Atavisme*), rangka homologi 4 vertebrata, ngengat *Biston betularia*, serta perangkat PCR/elektroforesis/plasmid dibangun secara prosedural dengan `THREE.LatheGeometry`, `ExtrudeGeometry`, `TubeGeometry`, dan *procedural canvas PBR textures* (albedo, normal, bump, roughness).

---

## Dokumentasi Teknis Lanjutan

- [**docs/ARSITEKTUR.md**](docs/ARSITEKTUR.md) — Penjelasan struktur kode, API engine `Bio3D`, `IPA3D`, & `Lab3D`, preset material organik, serta konvensi teknis pengembangan modul baru.
- [**docs/SUMBER-ASET.md**](docs/SUMBER-ASET.md) — Inventaris rinci seluruh berkas aset 3D, tekstur, sumber, lisensi, dan topik penggunaannya.
