/* =========================================================================
   Data Unsur Periodik Kunci SMA (IUPAC Ar, Jari-jari, Keelektronegatifan, CPK)
   ========================================================================= */
export const CPK = {
  H:  '#f8fafc', He: '#d9ffff', Li: '#cc80ff', Be: '#c2ff00', B:  '#ffb5b5',
  C:  '#334155', N:  '#2563eb', O:  '#dc2626', F:  '#22c55e', Ne: '#b3e3f5',
  Na: '#8b5cf6', Mg: '#16a34a', Al: '#94a3b8', Si: '#f0c8a0', P:  '#f97316',
  S:  '#eab308', Cl: '#16a34a', Ar: '#80d1e3', K:  '#7e22ce', Ca: '#15803d',
  Ti: '#9ca3af', Cr: '#8a99c7', Mn: '#9c7ac7', Fe: '#c2410c', Co: '#f090a0',
  Ni: '#50d050', Cu: '#d97706', Zn: '#64748b', Br: '#991b1b', Kr: '#5cb8d1',
  Ag: '#cbd5e1', I:  '#7e22ce', Xe: '#06b6d4', Cs: '#57178f', Ba: '#00c900',
  Pt: '#cbd5e1', Au: '#facc15', Hg: '#b8b8d0', Pb: '#575961', U:  '#008fff'
};

export const ELEMENTS = [
  { z: 1,  sym: 'H',  name: 'Hidrogen',    ar: 1.008,  group: 1,  period: 1, cat: 'nonlogam',  en: 2.20, radius: 0.25, cpk: CPK.H },
  { z: 2,  sym: 'He', name: 'Helium',      ar: 4.003,  group: 18, period: 1, cat: 'gas-mulia', en: null, radius: 0.28, cpk: CPK.He },
  { z: 3,  sym: 'Li', name: 'Litium',      ar: 6.941,  group: 1,  period: 2, cat: 'alkali',    en: 0.98, radius: 0.42, cpk: CPK.Li },
  { z: 4,  sym: 'Be', name: 'Berilium',    ar: 9.012,  group: 2,  period: 2, cat: 'alkali-t',  en: 1.57, radius: 0.36, cpk: CPK.Be },
  { z: 5,  sym: 'B',  name: 'Boron',       ar: 10.81,  group: 13, period: 2, cat: 'metaloid',  en: 2.04, radius: 0.35, cpk: CPK.B },
  { z: 6,  sym: 'C',  name: 'Karbon',      ar: 12.011, group: 14, period: 2, cat: 'nonlogam',  en: 2.55, radius: 0.36, cpk: CPK.C },
  { z: 7,  sym: 'N',  name: 'Nitrogen',    ar: 14.007, group: 15, period: 2, cat: 'nonlogam',  en: 3.04, radius: 0.35, cpk: CPK.N },
  { z: 8,  sym: 'O',  name: 'Oksigen',     ar: 15.999, group: 16, period: 2, cat: 'nonlogam',  en: 3.44, radius: 0.34, cpk: CPK.O },
  { z: 9,  sym: 'F',  name: 'Fluorin',     ar: 18.998, group: 17, period: 2, cat: 'halogen',   en: 3.98, radius: 0.32, cpk: CPK.F },
  { z: 10, sym: 'Ne', name: 'Neon',        ar: 20.180, group: 18, period: 2, cat: 'gas-mulia', en: null, radius: 0.33, cpk: CPK.Ne },
  { z: 11, sym: 'Na', name: 'Natrium',     ar: 22.990, group: 1,  period: 3, cat: 'alkali',    en: 0.93, radius: 0.44, cpk: CPK.Na },
  { z: 12, sym: 'Mg', name: 'Magnesium',   ar: 24.305, group: 2,  period: 3, cat: 'alkali-t',  en: 1.31, radius: 0.42, cpk: CPK.Mg },
  { z: 13, sym: 'Al', name: 'Aluminium',   ar: 26.982, group: 13, period: 3, cat: 'logam',     en: 1.61, radius: 0.41, cpk: CPK.Al },
  { z: 14, sym: 'Si', name: 'Silikon',     ar: 28.085, group: 14, period: 3, cat: 'metaloid',  en: 1.90, radius: 0.40, cpk: CPK.Si },
  { z: 15, sym: 'P',  name: 'Fosforus',    ar: 30.974, group: 15, period: 3, cat: 'nonlogam',  en: 2.19, radius: 0.41, cpk: CPK.P },
  { z: 16, sym: 'S',  name: 'Belerang',    ar: 32.06,  group: 16, period: 3, cat: 'nonlogam',  en: 2.58, radius: 0.41, cpk: CPK.S },
  { z: 17, sym: 'Cl', name: 'Klorin',      ar: 35.45,  group: 17, period: 3, cat: 'halogen',   en: 3.16, radius: 0.40, cpk: CPK.Cl },
  { z: 18, sym: 'Ar', name: 'Argon',       ar: 39.948, group: 18, period: 3, cat: 'gas-mulia', en: null, radius: 0.39, cpk: CPK.Ar },
  { z: 19, sym: 'K',  name: 'Kalium',      ar: 39.098, group: 1,  period: 4, cat: 'alkali',    en: 0.82, radius: 0.48, cpk: CPK.K },
  { z: 20, sym: 'Ca', name: 'Kalsium',     ar: 40.078, group: 2,  period: 4, cat: 'alkali-t',  en: 1.00, radius: 0.46, cpk: CPK.Ca },
  { z: 22, sym: 'Ti', name: 'Titanium',    ar: 47.867, group: 4,  period: 4, cat: 'transisi',  en: 1.54, radius: 0.44, cpk: CPK.Ti },
  { z: 24, sym: 'Cr', name: 'Kromium',     ar: 51.996, group: 6,  period: 4, cat: 'transisi',  en: 1.66, radius: 0.43, cpk: CPK.Cr },
  { z: 25, sym: 'Mn', name: 'Mangan',      ar: 54.938, group: 7,  period: 4, cat: 'transisi',  en: 1.55, radius: 0.43, cpk: CPK.Mn },
  { z: 26, sym: 'Fe', name: 'Besi',        ar: 55.845, group: 8,  period: 4, cat: 'transisi',  en: 1.83, radius: 0.43, cpk: CPK.Fe },
  { z: 27, sym: 'Co', name: 'Kobalt',      ar: 58.933, group: 9,  period: 4, cat: 'transisi',  en: 1.88, radius: 0.42, cpk: CPK.Co },
  { z: 28, sym: 'Ni', name: 'Nikel',       ar: 58.693, group: 10, period: 4, cat: 'transisi',  en: 1.91, radius: 0.42, cpk: CPK.Ni },
  { z: 29, sym: 'Cu', name: 'Tembaga',     ar: 63.546, group: 11, period: 4, cat: 'transisi',  en: 1.90, radius: 0.42, cpk: CPK.Cu },
  { z: 30, sym: 'Zn', name: 'Seng',        ar: 65.38,  group: 12, period: 4, cat: 'transisi',  en: 1.65, radius: 0.42, cpk: CPK.Zn },
  { z: 35, sym: 'Br', name: 'Bromin',      ar: 79.904, group: 17, period: 4, cat: 'halogen',   en: 2.96, radius: 0.43, cpk: CPK.Br },
  { z: 36, sym: 'Kr', name: 'Kripton',     ar: 83.798, group: 18, period: 4, cat: 'gas-mulia', en: 3.00, radius: 0.42, cpk: CPK.Kr },
  { z: 47, sym: 'Ag', name: 'Perak',       ar: 107.87, group: 11, period: 5, cat: 'transisi',  en: 1.93, radius: 0.45, cpk: CPK.Ag },
  { z: 53, sym: 'I',  name: 'Iodin',       ar: 126.90, group: 17, period: 5, cat: 'halogen',   en: 2.66, radius: 0.46, cpk: CPK.I },
  { z: 54, sym: 'Xe', name: 'Xenon',       ar: 131.29, group: 18, period: 5, cat: 'gas-mulia', en: 2.60, radius: 0.45, cpk: CPK.Xe },
  { z: 55, sym: 'Cs', name: 'Sesium',      ar: 132.91, group: 1,  period: 6, cat: 'alkali',    en: 0.79, radius: 0.52, cpk: CPK.Cs },
  { z: 56, sym: 'Ba', name: 'Barium',      ar: 137.33, group: 2,  period: 6, cat: 'alkali-t',  en: 0.89, radius: 0.50, cpk: CPK.Ba },
  { z: 78, sym: 'Pt', name: 'Platina',     ar: 195.08, group: 10, period: 6, cat: 'transisi',  en: 2.28, radius: 0.45, cpk: CPK.Pt },
  { z: 79, sym: 'Au', name: 'Emas',        ar: 196.97, group: 11, period: 6, cat: 'transisi',  en: 2.54, radius: 0.45, cpk: CPK.Au },
  { z: 80, sym: 'Hg', name: 'Raksa',       ar: 200.59, group: 12, period: 6, cat: 'transisi',  en: 2.00, radius: 0.46, cpk: CPK.Hg },
  { z: 82, sym: 'Pb', name: 'Timbal',      ar: 207.2,  group: 14, period: 6, cat: 'logam',     en: 2.33, radius: 0.48, cpk: CPK.Pb },
  { z: 92, sym: 'U',  name: 'Uranium',     ar: 238.03, group: 3,  period: 7, cat: 'aktinida',  en: 1.38, radius: 0.50, cpk: CPK.U }
];

export const ELEMENT_BY_SYMBOL = Object.fromEntries(ELEMENTS.map((e) => [e.sym, e]));
