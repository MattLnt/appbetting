/* ============================================================
   Données Coupe du Monde FIFA 2026
   Horaires précalculés en HEURE LOCALE du stade.
   Source : calendrier officiel v17 (10/04/2026), publié en heure
   de l'Est (ET, UTC-4). Décalages appliqués par ville :
   ET (côte Est) · ET-1 (Houston, Dallas, Kansas City)
   ET-2 (Guadalajara, Mexico, Monterrey — pas d'heure d'été au Mexique)
   ET-3 (Vancouver, Seattle, Baie de SF, Los Angeles)
   Les matchs à 00:00 ET basculent sur la veille en heure locale.
   ============================================================ */

export type Zone = "O" | "C" | "E";
export type Phase = "G" | "S" | "H" | "Q" | "D" | "B" | "F";

export interface Venue {
  k: string;
  name: string;
  zone: Zone;
  utc: string; // décalage UTC pendant le tournoi
}

export interface Match {
  n: number;
  date: string;  // date LOCALE "M-D"
  time: string;  // heure LOCALE du stade "HH:MM"
  et: string;    // heure de l'Est (référence diffusion)
  venue: string;
  home: string;  // code équipe ou placeholder (2A, V74, 3·ABCDF, P101)
  away: string;
  phase: Phase;
  group?: string;
}

export const VENUES: Venue[] = [
  { k: "VAN", name: "Vancouver",               zone: "O", utc: "UTC-7" },
  { k: "SEA", name: "Seattle",                 zone: "O", utc: "UTC-7" },
  { k: "SFO", name: "Région de la Baie de SF", zone: "O", utc: "UTC-7" },
  { k: "LAX", name: "Los Angeles",             zone: "O", utc: "UTC-7" },
  { k: "GDL", name: "Guadalajara",             zone: "C", utc: "UTC-6" },
  { k: "MEX", name: "Mexico",                  zone: "C", utc: "UTC-6" },
  { k: "MTY", name: "Monterrey",               zone: "C", utc: "UTC-6" },
  { k: "HOU", name: "Houston",                 zone: "C", utc: "UTC-5" },
  { k: "DAL", name: "Dallas",                  zone: "C", utc: "UTC-5" },
  { k: "KCY", name: "Kansas City",             zone: "C", utc: "UTC-5" },
  { k: "ATL", name: "Atlanta",                 zone: "E", utc: "UTC-4" },
  { k: "MIA", name: "Miami",                   zone: "E", utc: "UTC-4" },
  { k: "TOR", name: "Toronto",                 zone: "E", utc: "UTC-4" },
  { k: "BOS", name: "Boston",                  zone: "E", utc: "UTC-4" },
  { k: "PHI", name: "Philadelphie",            zone: "E", utc: "UTC-4" },
  { k: "NYC", name: "New York New Jersey",     zone: "E", utc: "UTC-4" },
];

export const ZONES: Record<Zone, { label: string; cssVar: string }> = {
  O: { label: "Zone Ouest",  cssVar: "var(--ouest)" },
  C: { label: "Zone Centre", cssVar: "var(--centre)" },
  E: { label: "Zone Est",    cssVar: "var(--est)" },
};

const G = (n: number, date: string, time: string, et: string, venue: string, home: string, away: string, group: string): Match =>
  ({ n, date, time, et, venue, home, away, phase: "G", group });
const K = (n: number, date: string, time: string, et: string, venue: string, home: string, away: string, phase: Phase): Match =>
  ({ n, date, time, et, venue, home, away, phase });

export const MATCHES: Match[] = [
  /* ---------- Phase de groupes (heure locale) ---------- */
  G(1,  "6-11", "13:00", "15:00", "MEX", "MEX", "RSA", "A"),
  G(2,  "6-11", "20:00", "22:00", "GDL", "KOR", "CZE", "A"),
  G(3,  "6-12", "15:00", "15:00", "TOR", "CAN", "BIH", "B"),
  G(4,  "6-12", "18:00", "21:00", "LAX", "USA", "PAR", "D"),
  G(6,  "6-12", "21:00", "00:00 (13/06)", "VAN", "AUS", "TUR", "D"),
  G(5,  "6-13", "21:00", "21:00", "BOS", "HAI", "SCO", "C"),
  G(7,  "6-13", "18:00", "18:00", "NYC", "BRA", "MAR", "C"),
  G(8,  "6-13", "12:00", "15:00", "SFO", "QAT", "SUI", "B"),
  G(9,  "6-14", "19:00", "19:00", "PHI", "CIV", "ECU", "E"),
  G(10, "6-14", "12:00", "13:00", "HOU", "GER", "CUW", "E"),
  G(11, "6-14", "15:00", "16:00", "DAL", "NED", "JPN", "F"),
  G(12, "6-14", "20:00", "22:00", "MTY", "SWE", "TUN", "F"),
  G(13, "6-15", "18:00", "18:00", "MIA", "KSA", "URU", "H"),
  G(14, "6-15", "12:00", "12:00", "ATL", "ESP", "CPV", "H"),
  G(15, "6-15", "18:00", "21:00", "LAX", "IRN", "NZL", "G"),
  G(16, "6-15", "12:00", "15:00", "SEA", "BEL", "EGY", "G"),
  G(17, "6-16", "15:00", "15:00", "NYC", "FRA", "SEN", "I"),
  G(18, "6-16", "18:00", "18:00", "BOS", "IRQ", "NOR", "I"),
  G(19, "6-16", "20:00", "21:00", "KCY", "ARG", "ALG", "J"),
  G(20, "6-16", "21:00", "00:00 (17/06)", "SFO", "AUT", "JOR", "J"),
  G(21, "6-17", "19:00", "19:00", "TOR", "GHA", "PAN", "L"),
  G(22, "6-17", "15:00", "16:00", "DAL", "ENG", "CRO", "L"),
  G(23, "6-17", "12:00", "13:00", "HOU", "POR", "COD", "K"),
  G(24, "6-17", "20:00", "22:00", "MEX", "UZB", "COL", "K"),
  G(25, "6-18", "12:00", "12:00", "ATL", "CZE", "RSA", "A"),
  G(26, "6-18", "12:00", "15:00", "LAX", "SUI", "BIH", "B"),
  G(27, "6-18", "15:00", "18:00", "VAN", "CAN", "QAT", "B"),
  G(28, "6-18", "19:00", "21:00", "GDL", "MEX", "KOR", "A"),
  G(29, "6-19", "20:30", "20:30", "PHI", "BRA", "HAI", "C"),
  G(30, "6-19", "18:00", "18:00", "BOS", "SCO", "MAR", "C"),
  G(31, "6-19", "20:00", "23:00", "SFO", "TUR", "PAR", "D"),
  G(32, "6-19", "12:00", "15:00", "SEA", "USA", "AUS", "D"),
  G(33, "6-20", "16:00", "16:00", "TOR", "GER", "CIV", "E"),
  G(34, "6-20", "19:00", "20:00", "KCY", "ECU", "CUW", "E"),
  G(35, "6-20", "12:00", "13:00", "HOU", "NED", "SWE", "F"),
  G(36, "6-20", "22:00", "00:00 (21/06)", "MTY", "TUN", "JPN", "F"),
  G(37, "6-21", "18:00", "18:00", "MIA", "URU", "CPV", "H"),
  G(38, "6-21", "12:00", "12:00", "ATL", "ESP", "KSA", "H"),
  G(39, "6-21", "12:00", "15:00", "LAX", "BEL", "IRN", "G"),
  G(40, "6-21", "18:00", "21:00", "VAN", "NZL", "EGY", "G"),
  G(41, "6-22", "20:00", "20:00", "NYC", "NOR", "SEN", "I"),
  G(42, "6-22", "17:00", "17:00", "PHI", "FRA", "IRQ", "I"),
  G(43, "6-22", "12:00", "13:00", "DAL", "ARG", "AUT", "J"),
  G(44, "6-22", "20:00", "23:00", "SFO", "JOR", "ALG", "J"),
  G(45, "6-23", "16:00", "16:00", "BOS", "ENG", "GHA", "L"),
  G(46, "6-23", "19:00", "19:00", "TOR", "PAN", "CRO", "L"),
  G(47, "6-23", "12:00", "13:00", "HOU", "POR", "UZB", "K"),
  G(48, "6-23", "20:00", "22:00", "GDL", "COL", "COD", "K"),
  G(49, "6-24", "18:00", "18:00", "MIA", "SCO", "BRA", "C"),
  G(50, "6-24", "18:00", "18:00", "ATL", "MAR", "HAI", "C"),
  G(51, "6-24", "12:00", "15:00", "VAN", "SUI", "CAN", "B"),
  G(52, "6-24", "12:00", "15:00", "SEA", "BIH", "QAT", "B"),
  G(53, "6-24", "19:00", "21:00", "MEX", "CZE", "MEX", "A"),
  G(54, "6-24", "19:00", "21:00", "MTY", "RSA", "KOR", "A"),
  G(55, "6-25", "16:00", "16:00", "PHI", "CUW", "CIV", "E"),
  G(56, "6-25", "16:00", "16:00", "NYC", "ECU", "GER", "E"),
  G(57, "6-25", "18:00", "19:00", "DAL", "JPN", "SWE", "F"),
  G(58, "6-25", "18:00", "19:00", "KCY", "TUN", "NED", "F"),
  G(59, "6-25", "19:00", "22:00", "LAX", "TUR", "USA", "D"),
  G(60, "6-25", "19:00", "22:00", "SFO", "PAR", "AUS", "D"),
  G(61, "6-26", "15:00", "15:00", "BOS", "NOR", "FRA", "I"),
  G(62, "6-26", "15:00", "15:00", "TOR", "SEN", "IRQ", "I"),
  G(63, "6-26", "20:00", "23:00", "SEA", "EGY", "IRN", "G"),
  G(64, "6-26", "20:00", "23:00", "VAN", "NZL", "BEL", "G"),
  G(65, "6-26", "19:00", "20:00", "HOU", "CPV", "KSA", "H"),
  G(66, "6-26", "18:00", "20:00", "GDL", "URU", "ESP", "H"),
  G(67, "6-27", "17:00", "17:00", "NYC", "PAN", "ENG", "L"),
  G(68, "6-27", "17:00", "17:00", "PHI", "CRO", "GHA", "L"),
  G(69, "6-27", "21:00", "22:00", "KCY", "ALG", "AUT", "J"),
  G(70, "6-27", "21:00", "22:00", "DAL", "JOR", "ARG", "J"),
  G(71, "6-27", "19:30", "19:30", "MIA", "COL", "POR", "K"),
  G(72, "6-27", "19:30", "19:30", "ATL", "COD", "UZB", "K"),

  /* ---------- Seizièmes de finale ---------- */
  K(73, "6-28", "12:00", "15:00", "LAX", "2A", "2B", "S"),
  K(74, "6-28", "16:30", "16:30", "BOS", "1E", "3·ABCDF", "S"),
  K(75, "6-29", "19:00", "21:00", "MTY", "1F", "2C", "S"),
  K(76, "6-29", "12:00", "13:00", "HOU", "1C", "2F", "S"),
  K(77, "6-29", "17:00", "17:00", "NYC", "1I", "3·CDFGH", "S"),
  K(78, "6-30", "12:00", "13:00", "DAL", "2E", "2I", "S"),
  K(79, "6-30", "19:00", "21:00", "MEX", "1A", "3·CEFHI", "S"),
  K(80, "6-30", "12:00", "12:00", "ATL", "1L", "3·EHIJK", "S"),
  K(81, "6-30", "17:00", "20:00", "SFO", "1D", "3·BEFIJ", "S"),
  K(82, "7-1",  "13:00", "16:00", "SEA", "1G", "3·AEHIJ", "S"),
  K(83, "7-1",  "19:00", "19:00", "TOR", "2K", "2L", "S"),
  K(84, "7-1",  "12:00", "15:00", "LAX", "1H", "2J", "S"),
  K(85, "7-2",  "20:00", "23:00", "VAN", "1B", "3·EFGIJ", "S"),
  K(86, "7-2",  "18:00", "18:00", "MIA", "1J", "2H", "S"),
  K(87, "7-2",  "20:30", "21:30", "KCY", "1K", "3·DEIJL", "S"),
  K(88, "7-3",  "13:00", "14:00", "DAL", "2D", "2G", "S"),

  /* ---------- Huitièmes de finale ---------- */
  K(89, "7-4", "17:00", "17:00", "PHI", "V74", "V77", "H"),
  K(90, "7-4", "12:00", "13:00", "HOU", "V73", "V75", "H"),
  K(91, "7-5", "16:00", "16:00", "NYC", "V76", "V78", "H"),
  K(92, "7-5", "18:00", "20:00", "MEX", "V79", "V80", "H"),
  K(93, "7-6", "14:00", "15:00", "DAL", "V83", "V84", "H"),
  K(94, "7-6", "17:00", "20:00", "SEA", "V81", "V82", "H"),
  K(95, "7-7", "12:00", "12:00", "ATL", "V86", "V88", "H"),
  K(96, "7-7", "13:00", "16:00", "VAN", "V85", "V87", "H"),

  /* ---------- Quarts de finale ---------- */
  K(97,  "7-9",  "16:00", "16:00", "BOS", "V89", "V90", "Q"),
  K(98,  "7-10", "12:00", "15:00", "LAX", "V93", "V94", "Q"),
  K(99,  "7-11", "17:00", "17:00", "MIA", "V91", "V92", "Q"),
  K(100, "7-11", "20:00", "21:00", "KCY", "V95", "V96", "Q"),

  /* ---------- Demi-finales / Finales ---------- */
  K(101, "7-14", "14:00", "15:00", "DAL", "V97", "V98",  "D"),
  K(102, "7-15", "15:00", "15:00", "ATL", "V99", "V100", "D"),
  K(103, "7-18", "17:00", "17:00", "MIA", "P101", "P102", "B"),
  K(104, "7-19", "15:00", "15:00", "NYC", "V101", "V102", "F"),
];

export const GROUP_TEAMS: Record<string, string[]> = {
  A: ["Mexique (MEX)", "Afrique du Sud (RSA)", "Rép. de Corée (KOR)", "Tchéquie (CZE)"],
  B: ["Canada (CAN)", "Bosnie-Herzégovine (BIH)", "Qatar (QAT)", "Suisse (SUI)"],
  C: ["Brésil (BRA)", "Maroc (MAR)", "Haïti (HAI)", "Écosse (SCO)"],
  D: ["États-Unis (USA)", "Paraguay (PAR)", "Australie (AUS)", "Turquie (TUR)"],
  E: ["Allemagne (GER)", "Curaçao (CUW)", "Côte d'Ivoire (CIV)", "Équateur (ECU)"],
  F: ["Pays-Bas (NED)", "Japon (JPN)", "Suède (SWE)", "Tunisie (TUN)"],
  G: ["Belgique (BEL)", "Égypte (EGY)", "RI Iran (IRN)", "Nouvelle-Zélande (NZL)"],
  H: ["Espagne (ESP)", "Cap-Vert (CPV)", "Arabie saoudite (KSA)", "Uruguay (URU)"],
  I: ["France (FRA)", "Sénégal (SEN)", "Irak (IRQ)", "Norvège (NOR)"],
  J: ["Argentine (ARG)", "Algérie (ALG)", "Autriche (AUT)", "Jordanie (JOR)"],
  K: ["Portugal (POR)", "RD Congo (COD)", "Ouzbékistan (UZB)", "Colombie (COL)"],
  L: ["Angleterre (ENG)", "Croatie (CRO)", "Ghana (GHA)", "Panamá (PAN)"],
};

export const NAME_BY_CODE: Record<string, string> = {};
export const GROUP_CODES: Record<string, string[]> = {};
for (const [g, list] of Object.entries(GROUP_TEAMS)) {
  GROUP_CODES[g] = [];
  for (const s of list) {
    const m = s.match(/^(.*)\s\((\w+)\)$/);
    if (m) {
      NAME_BY_CODE[m[2]] = m[1];
      GROUP_CODES[g].push(m[2]);
    }
  }
}

export const LITE_GROUPS = new Set(["C", "E", "H"]); // fonds clairs → texte foncé
export const PHASE_LITE = new Set<Phase>(["H", "D"]);
export const PHASE_COLOR: Record<Exclude<Phase, "G">, string> = {
  S: "var(--ph-r32)", H: "var(--ph-r16)", Q: "var(--ph-qf)",
  D: "var(--ph-sf)", B: "#b0732a", F: "var(--ph-fin)",
};

export const PHASES = [
  { id: "G",  label: "Phase de groupes",    from: "6-11", to: "6-27", c: "var(--ph-groupes)", rest: false },
  { id: "S",  label: "Seizièmes de finale", from: "6-28", to: "7-3",  c: "var(--ph-r32)",     rest: false },
  { id: "H",  label: "Huitièmes de finale", from: "7-4",  to: "7-7",  c: "var(--ph-r16)",     rest: false },
  { id: "R1", label: "Repos",               from: "7-8",  to: "7-8",  c: "",                  rest: true  },
  { id: "Q",  label: "Quarts de finale",    from: "7-9",  to: "7-11", c: "var(--ph-qf)",      rest: false },
  { id: "R2", label: "Repos",               from: "7-12", to: "7-13", c: "",                  rest: true  },
  { id: "D",  label: "Demi-finales",        from: "7-14", to: "7-15", c: "var(--ph-sf)",      rest: false },
  { id: "R3", label: "Repos",               from: "7-16", to: "7-17", c: "",                  rest: true  },
  { id: "F",  label: "Finales",             from: "7-18", to: "7-19", c: "var(--ph-fin)",     rest: false },
];

export const REST_DAYS = new Set(["7-8", "7-12", "7-13", "7-16", "7-17"]);

const DOW = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const MOIS: Record<number, string> = { 6: "Juin", 7: "Juil" };

export interface DayCol { key: string; dow: string; day: number; month: string }
export const DATES: DayCol[] = (() => {
  const out: DayCol[] = [];
  let d = new Date(Date.UTC(2026, 5, 11));
  const end = new Date(Date.UTC(2026, 6, 19));
  while (d <= end) {
    out.push({
      key: `${d.getUTCMonth() + 1}-${d.getUTCDate()}`,
      dow: DOW[d.getUTCDay()],
      day: d.getUTCDate(),
      month: MOIS[d.getUTCMonth() + 1],
    });
    d = new Date(d.getTime() + 86400000);
  }
  return out;
})();

export const COL_OF: Record<string, number> = {};
DATES.forEach((d, i) => { COL_OF[d.key] = i + 2; }); // colonne CSS (1 = villes)