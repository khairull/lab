/* Katalog Topik Lab Kimia SMA — Kurikulum Merdeka (Permendikdasmen 13/2025 & BSKAP 046/H/KR/2025) */
window.KELOMPOK = {
  das: 'Dasar & Kimia Hijau',
  str: 'Struktur Atom & Ikatan',
  fis: 'Kimia Fisik & Reaksi',
  lar: 'Larutan & Kesetimbangan Ion',
  ele: 'Elektrokimia & Unsur',
  org: 'Kimia Organik & Makromolekul'
};

window.TOPIK = [
  /* ===================== KELAS X · FASE E ===================== */
  {
    id: 'kimia-hijau',
    kelas: 'X',
    kelompok: 'das',
    judul: 'Hakikat Kimia, K3 Lab & Kimia Hijau',
    ringkas: 'Bedah alat gelas laboratorium 3D, simbol bahaya GHS, 12 prinsip Kimia Hijau, dan siklus karbon bersih.',
    status: 'tersedia',
    url: 'materi/kimia-hijau/',
    lab: ['Alat Gelas & K3 Lab 3D', 'Simbol Bahaya GHS', '12 Prinsip Kimia Hijau', 'Siklus Karbon Bersih', 'Uji Pemahaman']
  },
  {
    id: 'struktur-atom',
    kelas: 'X',
    kelompok: 'str',
    judul: 'Struktur Atom & Sistem Periodik',
    ringkas: 'Perkembangan model atom, bentuk orbital s–p–d 3D, konfigurasi elektron, dan tren sifat periodik unsur.',
    status: 'tersedia',
    url: 'materi/struktur-atom/',
    lab: ['Model Atom 3D', 'Orbital s, p, d 3D', 'Konfigurasi & Kuantum', 'Tabel Periodik 3D', 'Uji Pemahaman']
  },
  {
    id: 'ikatan-molekul',
    kelas: 'X',
    kelompok: 'str',
    judul: 'Ikatan Kimia, VSEPR & Gaya Antarmolekul',
    ringkas: 'Kisi kristal ionik NaCl lepas-pasang, ikatan kovalen & logam, geometri VSEPR, serta ikatan hidrogen.',
    status: 'tersedia',
    url: 'materi/ikatan-molekul/',
    lab: ['Kisi Kristal NaCl 3D', 'Kovalen & Logam 3D', 'Geometri VSEPR 3D', 'Gaya Antarmolekul', 'Uji Pemahaman']
  },
  {
    id: 'stoikiometri',
    kelas: 'X',
    kelompok: 'das',
    judul: 'Hukum Dasar Kimia & Stoikiometri',
    ringkas: 'Uji hukum Lavoisier–Proust di neraca tertutup 3D, penyetaraan reaksi, konsep mol, dan pereaksi pembatas.',
    status: 'tersedia',
    url: 'materi/stoikiometri/',
    lab: ['Hukum Lavoisier & Proust', 'Penyetaraan Reaksi 3D', 'Mol & Pereaksi Pembatas', 'Rumus Empiris & Molekul', 'Uji Pemahaman']
  },
  {
    id: 'redoks-elektrolit',
    kelas: 'X',
    kelompok: 'das',
    judul: 'Larutan Elektrolit & Konsep Redoks',
    ringkas: 'Uji daya hantar listrik larutan 3D, ionisasi kuat–lemah–nonelektrolit, bilangan oksidasi, dan transfer elektron.',
    status: 'tersedia',
    url: 'materi/redoks-elektrolit/',
    lab: ['Uji Daya Hantar 3D', 'Ionisasi Larutan 3D', 'Biloks & Transfer e⁻', 'Penyetaraan Redoks', 'Uji Pemahaman']
  },

  /* ===================== KELAS XI · FASE F ===================== */
  {
    id: 'hidrokarbon',
    kelas: 'XI',
    kelompok: 'org',
    judul: 'Hidrokarbon & Minyak Bumi',
    ringkas: 'Hibridisasi karbon sp³–sp²–sp, struktur 3D alkana–alkena–alkuna, menara distilasi bertingkat, dan oktan.',
    status: 'tersedia',
    url: 'materi/hidrokarbon/',
    lab: ['Hibridisasi Karbon 3D', 'Alkana, Alkena, Alkuna', 'Distilasi Minyak Bumi 3D', 'Bilangan Oktan & Emisi', 'Uji Pemahaman']
  },
  {
    id: 'termokimia',
    kelas: 'XI',
    kelompok: 'fis',
    judul: 'Termokimia & Perubahan Entalpi',
    ringkas: 'Reaksi eksoterm vs endoterm 3D, kalorimeter virtual, diagram siklus Hukum Hess, dan energi ikatan rata-rata.',
    status: 'tersedia',
    url: 'materi/termokimia/',
    lab: ['Eksoterm vs Endoterm', 'Kalorimeter 3D', 'Diagram Hukum Hess', 'Energi Ikatan & Kalor', 'Uji Pemahaman']
  },
  {
    id: 'laju-reaksi',
    kelas: 'XI',
    kelompok: 'fis',
    judul: 'Laju Reaksi & Teori Tumbukan',
    ringkas: 'Simulasi tumbukan efektif 3D, pengaruh luas permukaan, suhu, konsentrasi, katalis, dan penentuan orde reaksi.',
    status: 'tersedia',
    url: 'materi/laju-reaksi/',
    lab: ['Tumbukan Efektif 3D', '4 Faktor Laju Reaksi', 'Energi Aktivasi & Katalis', 'Orde & Hukum Laju', 'Uji Pemahaman']
  },
  {
    id: 'kesetimbangan',
    kelas: 'XI',
    kelompok: 'fis',
    judul: 'Kesetimbangan Kimia & Le Chatelier',
    ringkas: 'Kesetimbangan dinamis partikel 3D, pergeseran Asas Le Chatelier, perhitungan Kc–Kp, dan proses Haber–Bosch.',
    status: 'tersedia',
    url: 'materi/kesetimbangan/',
    lab: ['Kesetimbangan Dinamis 3D', 'Asas Le Chatelier', 'Kalkulator Kc & Kp', 'Proses Haber–Bosch', 'Uji Pemahaman']
  },
  {
    id: 'asam-basa',
    kelas: 'XI',
    kelompok: 'lar',
    judul: 'Larutan Asam–Basa & Titrasi',
    ringkas: 'Model 3D Arrhenius–Brønsted–Lewis, spektrum indikator pH, buret titrasi 3D kurva real-time, dan Ka/Kb.',
    status: 'tersedia',
    url: 'materi/asam-basa/',
    lab: ['Teori Asam–Basa 3D', 'Indikator & Skala pH 3D', 'Titrasi Asam–Basa 3D', 'Kekuatan Asam (Ka/Kb)', 'Uji Pemahaman']
  },
  {
    id: 'penyangga-hidrolisis',
    kelas: 'XI',
    kelompok: 'lar',
    judul: 'Hidrolisis Garam & Larutan Penyangga',
    ringkas: 'Uji pH 4 jenis garam 3D, mekanisme hidrolisis kation/anion, cara kerja buffer, dan sistem penyangga darah.',
    status: 'tersedia',
    url: 'materi/penyangga-hidrolisis/',
    lab: ['Uji 4 Jenis Garam 3D', 'Mekanisme Hidrolisis', 'Kerja Buffer Asam/Basa', 'Buffer Darah H₂CO₃/HCO₃⁻', 'Uji Pemahaman']
  },
  {
    id: 'kelarutan-ksp',
    kelas: 'XI',
    kelompok: 'lar',
    judul: 'Kelarutan & Hasil Kali Kelarutan (Ksp)',
    ringkas: 'Kesetimbangan pelarutan jenuh 3D, prediksi endapan Qsp vs Ksp, efek ion senama, dan pengendapan bertingkat.',
    status: 'tersedia',
    url: 'materi/kelarutan-ksp/',
    lab: ['Pelarutan Jenuh 3D', 'Prediksi Qsp vs Ksp', 'Efek Ion Senama & pH', 'Pengendapan Bertingkat', 'Uji Pemahaman']
  },

  /* ===================== KELAS XII · FASE F ===================== */
  {
    id: 'sifat-koligatif',
    kelas: 'XII',
    kelompok: 'lar',
    judul: 'Sifat Koligatif Larutan',
    ringkas: 'Penurunan tekanan uap 3D, kenaikan titik didih & penurunan titik beku, osmosis membran, serta diagram fase P–T.',
    status: 'tersedia',
    url: 'materi/sifat-koligatif/',
    lab: ['Tekanan Uap Jenuh 3D', 'Titik Didih & Titik Beku', 'Osmosis Membran 3D', 'Diagram Fase & Faktor i', 'Uji Pemahaman']
  },
  {
    id: 'elektrokimia',
    kelas: 'XII',
    kelompok: 'ele',
    judul: 'Elektrokimia: Sel Volta, Elektrolisis & Korosi',
    ringkas: 'Bedah Sel Volta Daniell 3D lepas-pasang, potensial sel E°, penyepuhan elektrolisis Hukum Faraday, dan proteksi korosi.',
    status: 'tersedia',
    url: 'materi/elektrokimia/',
    lab: ['Sel Volta Daniell 3D', 'Deret Volta & E° Sel', 'Elektrolisis & Faraday', 'Korosi & Proteksi Katodik', 'Uji Pemahaman']
  },
  {
    id: 'kimia-unsur',
    kelas: 'XII',
    kelompok: 'ele',
    judul: 'Kimia Unsur & Senyawa Kompleks',
    ringkas: 'Uji nyala logam alkali–alkali tanah 3D, tren halogen–gas mulia, unsur periode 3–4, dan geometri ion kompleks.',
    status: 'tersedia',
    url: 'materi/kimia-unsur/',
    lab: ['Uji Nyala Alkali 3D', 'Halogen & Gas Mulia', 'Periode 3 & Transisi 4', 'Geometri Ion Kompleks 3D', 'Uji Pemahaman']
  },
  {
    id: 'senyawa-karbon',
    kelas: 'XII',
    kelompok: 'org',
    judul: 'Senyawa Karbon & Gugus Fungsi',
    ringkas: 'Atlas 3D alkohol, eter, aldehida, keton, karboksilat, dan ester, isomer optis kiral, serta uji Tollens–Fehling.',
    status: 'tersedia',
    url: 'materi/senyawa-karbon/',
    lab: ['Atlas 7 Gugus Fungsi 3D', 'Isomer Struktur & Optis', 'Uji Tollens & Esterifikasi', 'Aplikasi Senyawa Organik', 'Uji Pemahaman']
  },
  {
    id: 'benzena',
    kelas: 'XII',
    kelompok: 'org',
    judul: 'Benzena & Turunannya',
    ringkas: 'Delokalisasi elektron pi 3D cincin aromatik, tata nama orto–meta–para, substitusi elektrofilik, dan kegunaannya.',
    status: 'tersedia',
    url: 'materi/benzena/',
    lab: ['Resonansi Elektron π 3D', 'Tata Nama o–m–p 3D', 'Substitusi Elektrofilik', 'Turunan Benzena Penting', 'Uji Pemahaman']
  },
  {
    id: 'makromolekul',
    kelas: 'XII',
    kelompok: 'org',
    judul: 'Polimer & Biomolekul',
    ringkas: 'Polimerisasi adisi & kondensasi 3D, daur ulang plastik, struktur karbohidrat–protein–lipid, dan uji kualitatif.',
    status: 'tersedia',
    url: 'materi/makromolekul/',
    lab: ['Polimerisasi 3D', 'Plastik & Daur Ulang', 'Karbohidrat, Protein, Lipid', 'Uji Benedict & Biuret', 'Uji Pemahaman']
  }
];
