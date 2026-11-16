const STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "in",
  "into",
  "is",
  "it",
  "of",
  "on",
  "or",
  "that",
  "the",
  "their",
  "to",
  "using",
  "with",
  "dan",
  "atau",
  "di",
  "ke",
  "dari",
  "pada",
  "untuk",
  "yang",
  "dengan",
  "serta",
  "ini",
  "itu",
  "adalah",
  "secara",
  "dalam",
  "sebagai",
  "akan",
  "dapat",
  "juga",
  "agar",
  "oleh",
  "berbagai",
  "melalui",
]);

const GENERIC_TOKENS = new Set([
  "ability",
  "abilities",
  "basic",
  "competence",
  "competences",
  "concept",
  "concepts",
  "general",
  "knowledge",
  "method",
  "methods",
  "practice",
  "practices",
  "principle",
  "principles",
  "process",
  "processes",
  "skill",
  "skills",
  "technique",
  "techniques",
  "work",
  "working",
  "kemampuan",
  "keterampilan",
  "pengetahuan",
  "dasar",
  "umum",
  "konsep",
  "prinsip",
  "metode",
  "praktik",
  "proses",
  "teknik",
  "kerja",
]);

/**
 * Small bilingual glossary for common IT / O*NET terms. This is a demo
 * heuristic, not a validated translation layer. It only helps keyword
 * candidates; it never proves coverage on its own.
 */
const BILINGUAL: Record<string, string[]> = {
  accounting: ["akuntansi"],
  active: ["aktif"],
  administration: ["administrasi"],
  anthropology: ["antropologi"],
  archeology: ["arkeologi"],
  art: ["seni"],
  arts: ["seni"],
  analysis: ["analisis", "menganalisis"],
  analyze: ["analisis", "menganalisis"],
  assessment: ["asesmen", "penilaian"],
  biology: ["biologi"],
  building: ["bangunan"],
  chemistry: ["kimia"],
  clerical: ["kearsipan", "administrasi"],
  communication: ["komunikasi"],
  complex: ["kompleks"],
  comprehension: ["pemahaman"],
  computer: ["komputer", "komputasi"],
  concept: ["konsep"],
  construction: ["konstruksi"],
  control: ["kendali", "pengendalian"],
  coordination: ["koordinasi", "mengoordinasikan"],
  counseling: ["konseling"],
  critical: ["kritis"],
  customer: ["pelanggan"],
  database: ["basis", "pangkalan", "basisdata"],
  decision: ["keputusan"],
  dentistry: ["gigi"],
  design: ["desain", "perancangan", "rancangan"],
  economics: ["ekonomi"],
  education: ["pendidikan"],
  electronics: ["elektronika"],
  engineering: ["rekayasa", "teknik"],
  english: ["inggris"],
  equipment: ["peralatan"],
  evaluation: ["evaluasi"],
  financial: ["keuangan"],
  fine: ["seni"],
  food: ["pangan", "makanan"],
  foreign: ["asing"],
  geography: ["geografi"],
  government: ["pemerintahan"],
  history: ["sejarah"],
  human: ["manusia"],
  information: ["informasi"],
  installation: ["instalasi", "pemasangan"],
  instructing: ["pengajaran", "mengajar"],
  judgment: ["pertimbangan", "penilaian"],
  language: ["bahasa"],
  law: ["hukum"],
  learning: ["pembelajaran", "belajar"],
  listening: ["mendengarkan", "menyimak"],
  maintenance: ["perawatan", "pemeliharaan"],
  management: ["manajemen", "pengelolaan"],
  marketing: ["pemasaran"],
  material: ["material"],
  mathematics: ["matematika"],
  math: ["matematika"],
  mechanical: ["mekanik", "mekanikal"],
  media: ["media"],
  medicine: ["kedokteran"],
  monitoring: ["pemantauan", "memantau"],
  negotiation: ["negosiasi"],
  network: ["jaringan"],
  operation: ["operasi", "pengoperasian"],
  operations: ["operasi", "pengoperasian"],
  orientation: ["orientasi"],
  perceptiveness: ["kepekaan"],
  personnel: ["personel", "kepegawaian"],
  persuasion: ["persuasi"],
  philosophy: ["filsafat"],
  physics: ["fisika"],
  problem: ["masalah", "permasalahan"],
  processing: ["pengolahan"],
  production: ["produksi"],
  programming: ["pemrograman", "program", "koding", "coding"],
  psychology: ["psikologi"],
  public: ["publik"],
  quality: ["mutu", "kualitas"],
  reading: ["membaca", "bacaan"],
  repairing: ["perbaikan", "memperbaiki"],
  resource: ["sumber"],
  resources: ["sumber"],
  sales: ["penjualan"],
  science: ["sains", "ilmu"],
  security: ["keamanan"],
  service: ["layanan", "pelayanan"],
  social: ["sosial"],
  sociology: ["sosiologi"],
  software: ["perangkat", "piranti", "lunak"],
  solving: ["pemecahan", "penyelesaian", "memecahkan"],
  speaking: ["berbicara"],
  strategy: ["strategi"],
  system: ["sistem"],
  technology: ["teknologi"],
  telecommunications: ["telekomunikasi"],
  theology: ["teologi"],
  therapy: ["terapi"],
  thinking: ["berpikir", "pemikiran"],
  time: ["waktu"],
  training: ["pelatihan"],
  transportation: ["transportasi"],
  troubleshooting: ["penelusuran", "masalah"],
};

const INVERSE = new Map<string, string[]>();
for (const [english, translations] of Object.entries(BILINGUAL)) {
  for (const translation of translations) {
    for (const token of translation.split(/\s+/)) {
      const key = token.trim();
      if (!key) continue;
      const bucket = INVERSE.get(key) ?? [];
      bucket.push(english);
      INVERSE.set(key, bucket);
    }
  }
}

export function normalizeText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function singularize(token: string): string {
  if (
    token.length > 4 &&
    token.endsWith("s") &&
    !/(ss|us|is|as|os|ics)$/.test(token)
  ) {
    return token.slice(0, -1);
  }
  return token;
}

function baseTokens(value: string): string[] {
  return normalizeText(value)
    .split(/\s+/)
    .filter(Boolean)
    .map(singularize)
    .filter((token) => token.length > 2)
    .filter((token) => !STOPWORDS.has(token))
    .filter((token) => !GENERIC_TOKENS.has(token));
}

function expandToken(token: string): string[] {
  const expanded = new Set([token]);
  for (const translation of BILINGUAL[token] ?? []) {
    for (const part of baseTokens(translation)) {
      expanded.add(part);
    }
  }
  for (const english of INVERSE.get(token) ?? []) {
    expanded.add(english);
  }
  return [...expanded];
}

export function labelTokenSets(label: string) {
  const tokens = baseTokens(label);
  const expanded = new Set<string>();
  for (const token of tokens) {
    for (const candidate of expandToken(token)) {
      expanded.add(candidate);
    }
  }
  return { tokens, expanded };
}

export function evidenceTokenSet(text: string): Set<string> {
  const expanded = new Set<string>();
  for (const token of baseTokens(text)) {
    for (const candidate of expandToken(token)) {
      expanded.add(candidate);
    }
  }
  return expanded;
}

export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?;])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

const NEGATION_PATTERNS = [
  /\btidak\b/,
  /\bbelum\b/,
  /\bbukan\b/,
  /\btanpa\b/,
  /\bkurang\b/,
  /\bnever\b/,
  /\bnot\b/,
  /\bwithout\b/,
  /\bno\b/,
];

export function hasNegation(text: string): boolean {
  const normalized = normalizeText(text);
  return NEGATION_PATTERNS.some((pattern) => pattern.test(normalized));
}

const PRACTICE_PATTERN =
  /\b(praktikum|laboratorium|lab|proyek|project|tugas|studi kasus|case study|implementasi|hands on|workshop|portofolio|demo|presentasi)\b/;

export function hasPracticeSignal(text: string): boolean {
  return PRACTICE_PATTERN.test(normalizeText(text));
}
