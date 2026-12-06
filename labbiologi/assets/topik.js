/* Katalog Topik Lab Biologi SMA — Kurikulum Merdeka (BSKAP 046/H/KR/2025) */
window.KELOMPOK = {
  mik: 'Mikroorganisme & Ekologi',
  sel: 'Biologi Sel & Tumbuhan',
  ana: 'Anatomi & Fisiologi',
  koo: 'Koordinasi & Imunitas',
  gen: 'Metabolisme & Genetika',
  evo: 'Evolusi & Bioteknologi'
};

window.TOPIK = [
  /* ===================== KELAS X · FASE E ===================== */
  {
    id: 'virus',
    kelas: 'X',
    kelompok: 'mik',
    judul: 'Virus & Peranannya',
    ringkas: 'Bedah 3D bakteriofag & virus bersampul, siklus litik vs lisogenik, serta mekanisme vaksin.',
    status: 'tersedia',
    url: 'materi/virus/',
    lab: ['Bakteriofag T4 3D', 'Virus SARS-CoV-2 3D', 'Siklus Litik & Lisogenik', 'Vaksin & Pencegahan', 'Uji Pemahaman']
  },
  {
    id: 'bakteri-jamur',
    kelas: 'X',
    kelompok: 'mik',
    judul: 'Bakteri & Jamur',
    ringkas: 'Struktur sel prokariotik lepas-pasang, pewarnaan Gram, anatomi hifa, dan mikroskop virtual.',
    status: 'tersedia',
    url: 'materi/bakteri-jamur/',
    lab: ['Sel Prokariotik 3D', 'Pewarnaan Gram', 'Anatomi Jamur & Hifa', 'Mikroskop Virtual', 'Uji Pemahaman']
  },
  {
    id: 'keanekaragaman',
    kelas: 'X',
    kelompok: 'mik',
    judul: 'Keanekaragaman Hayati',
    ringkas: 'Tingkat gen–jenis–ekosistem, persebaran Wallace–Weber, kunci determinasi, dan konservasi.',
    status: 'tersedia',
    url: 'materi/keanekaragaman/',
    lab: ['Gen, Jenis, Ekosistem', 'Garis Wallace & Weber', 'Kunci Determinasi 3D', 'Konservasi Hayati', 'Uji Pemahaman']
  },
  {
    id: 'ekosistem',
    kelas: 'X',
    kelompok: 'mik',
    judul: 'Ekosistem & Perubahan Iklim',
    ringkas: 'Piramida ekologi 3D, daur biogeokimia karbon–nitrogen, eutrofikasi, dan krisis iklim.',
    status: 'tersedia',
    url: 'materi/ekosistem/',
    lab: ['Piramida Ekologi 3D', 'Daur Biogeokimia 3D', 'Dampak Pencemaran', 'Jejak Karbon & Iklim', 'Uji Pemahaman']
  },

  /* ===================== KELAS XI · FASE F ===================== */
  {
    id: 'sistem-sirkulasi',
    kelas: 'XI',
    kelompok: 'ana',
    judul: 'Sistem Sirkulasi',
    ringkas: 'Bedah jantung 3D lepas-pasang, siklus sistol–diastol & EKG, pembuluh darah, dan uji ABO/Rh.',
    status: 'tersedia',
    url: 'materi/sistem-sirkulasi/',
    lab: ['Anatomi Jantung 3D', 'Siklus & EKG', 'Pembuluh & Aterosklerosis', 'Darah & Uji ABO/Rh', 'Uji Pemahaman']
  },
  {
    id: 'sel-transpor',
    kelas: 'XI',
    kelompok: 'sel',
    judul: 'Sel & Transpor Membran',
    ringkas: 'Bedah organel sel hewan & tumbuhan 3D lepas-pasang, fosfolipid bilayer, osmosis, dan pompa ion.',
    status: 'tersedia',
    url: 'materi/sel-transpor/',
    lab: ['Sel Hewan 3D', 'Sel Tumbuhan 3D', 'Membran Bilayer 3D', 'Difusi, Osmosis & Aktif', 'Uji Pemahaman']
  },
  {
    id: 'jaringan-tumbuhan',
    kelas: 'XI',
    kelompok: 'sel',
    judul: 'Anatomi & Jaringan Tumbuhan',
    ringkas: 'Penampang 3D akar, batang, daun–stomata, serta organ bunga lepas-pasang.',
    status: 'tersedia',
    url: 'materi/jaringan-tumbuhan/',
    lab: ['Akar Dikotil & Monokotil', 'Batang & Berkas Angkut', 'Daun & Stomata 3D', 'Anatomi Bunga 3D', 'Uji Pemahaman']
  },
  {
    id: 'sistem-gerak',
    kelas: 'XI',
    kelompok: 'ana',
    judul: 'Sistem Gerak Manusia',
    ringkas: 'Rangka manusia 3D lepas-pasang, penampang tulang, 6 tipe sendi, dan kontraksi sarkomer otot.',
    status: 'tersedia',
    url: 'materi/sistem-gerak/',
    lab: ['Rangka Manusia 3D', 'Struktur Tulang 3D', '6 Jenis Sendi 3D', 'Kontraksi Sarkomer', 'Uji Pemahaman']
  },
  {
    id: 'sistem-pencernaan',
    kelas: 'XI',
    kelompok: 'ana',
    judul: 'Sistem Pencernaan',
    ringkas: 'Traktus digestivus 3D lepas-pasang, vili usus halus, kelenjar hati–pankreas, dan uji zat makanan.',
    status: 'tersedia',
    url: 'materi/sistem-pencernaan/',
    lab: ['Organ Pencernaan 3D', 'Lambung & Vili Usus', 'Hati & Pankreas 3D', 'Uji Zat Makanan', 'Uji Pemahaman']
  },
  {
    id: 'sistem-pernapasan',
    kelas: 'XI',
    kelompok: 'ana',
    judul: 'Sistem Pernapasan',
    ringkas: 'Paru-paru & trakeobronkial 3D lepas-pasang, pertukaran gas alveolus, dan spirometer virtual.',
    status: 'tersedia',
    url: 'materi/sistem-pernapasan/',
    lab: ['Anatomi Paru 3D', 'Alveolus & Difusi O₂/CO₂', 'Mekanisme Napas 3D', 'Spirometer Kapasitas', 'Uji Pemahaman']
  },
  {
    id: 'sistem-ekskresi',
    kelas: 'XI',
    kelompok: 'ana',
    judul: 'Sistem Ekskresi',
    ringkas: 'Potongan koronal ginjal 3D lepas-pasang, nefron filtrasi–augmentasi, kulit, dan hati.',
    status: 'tersedia',
    url: 'materi/sistem-ekskresi/',
    lab: ['Anatomi Ginjal 3D', 'Nefron & Pembentukan Urin', 'Anatomi Kulit 3D', 'Hati & Paru Ekskresi', 'Uji Pemahaman']
  },
  {
    id: 'sistem-koordinasi',
    kelas: 'XI',
    kelompok: 'koo',
    judul: 'Sistem Koordinasi & Indra',
    ringkas: 'Otak manusia 3D lepas-pasang, impuls neuron–sinapsis, anatomi mata–telinga, dan endokrin.',
    status: 'tersedia',
    url: 'materi/sistem-koordinasi/',
    lab: ['Otak Manusia 3D', 'Neuron & Sinapsis 3D', 'Mata & Telinga 3D', 'Kelenjar Endokrin', 'Uji Pemahaman']
  },
  {
    id: 'reproduksi-imun',
    kelas: 'XI',
    kelompok: 'koo',
    judul: 'Reproduksi & Sistem Imun',
    ringkas: 'Anatomi reproduksi 3D edukatif, siklus menstruasi, serta respon imun humoral dan seluler.',
    status: 'tersedia',
    url: 'materi/reproduksi-imun/',
    lab: ['Organ Reproduksi 3D', 'Siklus & Embriogenesis', 'Makrofag & Antibodi 3D', 'Vaksin & Imunitas', 'Uji Pemahaman']
  },

  /* ===================== KELAS XII · FASE F ===================== */
  {
    id: 'metabolisme',
    kelas: 'XII',
    kelompok: 'gen',
    judul: 'Enzim & Metabolisme Sel',
    ringkas: 'Kompleks enzim–substrat 3D, respirasi seluler mitokondria, fotosintesis kloroplas, dan fermentasi.',
    status: 'tersedia',
    url: 'materi/metabolisme/',
    lab: ['Enzim & Inhibitor 3D', 'Mitokondria & Siklus Krebs', 'Kloroplas & Reaksi Terang', 'Fermentasi Anaerob', 'Uji Pemahaman']
  },
  {
    id: 'genetika-dna',
    kelas: 'XII',
    kelompok: 'gen',
    judul: 'Materi Genetik & Sintesis Protein',
    ringkas: 'Kromosom & histon 3D, DNA double helix lepas-pasang basa N, replikasi, dan translasi ribosom.',
    status: 'tersedia',
    url: 'materi/genetika-dna/',
    lab: ['Kromosom & Histon 3D', 'DNA Double Helix 3D', 'Replikasi DNA 3D', 'Transkripsi & Translasi', 'Uji Pemahaman']
  },
  {
    id: 'pembelahan-sel',
    kelas: 'XII',
    kelompok: 'gen',
    judul: 'Pembelahan Sel',
    ringkas: 'Animasi 3D mitosis PMAT, meiosis I–II, pindah silang kromosom homolog, dan gametogenesis.',
    status: 'tersedia',
    url: 'materi/pembelahan-sel/',
    lab: ['Mitosis PMAT 3D', 'Meiosis I & II 3D', 'Crossing Over 3D', 'Gametogenesis', 'Uji Pemahaman']
  },
  {
    id: 'hereditas',
    kelas: 'XII',
    kelompok: 'gen',
    judul: 'Pola Pewarisan Sifat',
    ringkas: 'Persilangan Mendel I & II, penyimpangan semu, pautan seks, dan analisis peta silsilah manusia.',
    status: 'tersedia',
    url: 'materi/hereditas/',
    lab: ['Hukum Mendel I & II', 'Penyimpangan Semu', 'Pautan & Pindah Silang', 'Pedigree Manusia', 'Uji Pemahaman']
  },
  {
    id: 'evolusi-biotek',
    kelas: 'XII',
    kelompok: 'evo',
    judul: 'Mutasi, Evolusi & Bioteknologi',
    ringkas: 'Mutasi kromosom 3D, homologi organ vertebrata, rekayasa plasmid bakteri, serta simulasi PCR.',
    status: 'tersedia',
    url: 'materi/evolusi-biotek/',
    lab: ['Mutasi Gen & Kromosom', 'Homologi & Seleksi Alam', 'Rekayasa Plasmid 3D', 'PCR & Elektroforesis', 'Uji Pemahaman']
  }
];
