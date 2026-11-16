import type {
  CompetencyAssessment,
  CompetencyRequirement,
  CourseInput,
  EvidenceField,
  EvidenceMatch,
  MatchStrength,
  WeightedRequirement,
} from "../../types/evaluation";
import {
  evidenceTokenSet,
  hasNegation,
  hasPracticeSignal,
  labelTokenSets,
  splitSentences,
} from "./text";

const FIELD_LABELS: Record<EvidenceField, string> = {
  cpl: "CPL",
  cpmk: "CPMK",
  rps: "RPS",
  materials: "Materi/topik",
  assessment: "Asesmen",
};

export const EVIDENCE_FIELDS: EvidenceField[] = [
  "cpl",
  "cpmk",
  "rps",
  "materials",
  "assessment",
];

export function fieldLabel(field: EvidenceField): string {
  return FIELD_LABELS[field];
}

export function courseFieldText(
  course: CourseInput,
  field: EvidenceField,
): string {
  return course[field]?.trim() ?? "";
}

export function hasAnyCurriculumEvidence(courses: CourseInput[]): boolean {
  return courses.some((course) =>
    EVIDENCE_FIELDS.some((field) => courseFieldText(course, field).length > 0),
  );
}

function excerpt(sentence: string): string {
  const compact = sentence.replace(/\s+/g, " ").trim();
  if (compact.length <= 220) return compact;
  return `${compact.slice(0, 217)}...`;
}

export function findEvidenceMatches(
  requirement: CompetencyRequirement,
  courses: CourseInput[],
): EvidenceMatch[] {
  const { tokens: requiredTokens, expanded } = labelTokenSets(
    requirement.label,
  );
  if (requiredTokens.length === 0 || expanded.size === 0) {
    return [];
  }

  const matches: EvidenceMatch[] = [];
  for (const course of courses) {
    for (const field of EVIDENCE_FIELDS) {
      const text = courseFieldText(course, field);
      if (!text) continue;

      let fieldHasFull = false;
      let fieldHasPartial = false;
      let fieldHasNegated = false;
      let excerptText = "";

      for (const sentence of splitSentences(text)) {
        const evidenceTokens = evidenceTokenSet(sentence);
        let hits = 0;
        for (const token of requiredTokens) {
          if (expanded.has(token) && evidenceTokens.has(token)) {
            hits += 1;
          }
        }
        const ratio = hits / requiredTokens.length;
        const full = ratio >= 1;
        const partial = !full && requiredTokens.length >= 2 && ratio >= 0.6;
        if (!full && !partial) continue;

        if (hasNegation(sentence)) {
          fieldHasNegated = true;
          if (!excerptText) excerptText = excerpt(sentence);
          continue;
        }
        if (full) {
          fieldHasFull = true;
          if (!excerptText) excerptText = excerpt(sentence);
        } else {
          fieldHasPartial = true;
          if (!excerptText) excerptText = excerpt(sentence);
        }
      }

      let strength: MatchStrength | null = null;
      if (fieldHasNegated) strength = "negated";
      else if (fieldHasFull) strength = "full";
      else if (fieldHasPartial) strength = "partial";
      if (!strength) continue;

      matches.push({
        courseId: course.id,
        courseName: course.name.trim() || "Mata kuliah tanpa nama",
        field,
        excerpt: excerptText || excerpt(text),
        strength,
      });
    }
  }
  return matches;
}

function uniqueFields(matches: EvidenceMatch[]): EvidenceField[] {
  return [...new Set(matches.map((match) => match.field))];
}

function uniqueCourseNames(matches: EvidenceMatch[]): string[] {
  return [...new Set(matches.map((match) => match.courseName))];
}

function fieldList(fields: EvidenceField[]): string {
  return fields.map((field) => FIELD_LABELS[field]).join(", ");
}

function buildPositiveAssessment(
  weighted: WeightedRequirement,
  matches: EvidenceMatch[],
  curriculumHasEvidence: boolean,
): CompetencyAssessment {
  const base = {
    requirement: weighted.requirement,
    weight: weighted.weight,
    weightBasis: weighted.basis,
    mappingValidation: "UNVERIFIED" as const,
    evidence: matches,
  };

  if (!curriculumHasEvidence) {
    return {
      ...base,
      coverage: null,
      status: "INSUFFICIENT_EVIDENCE",
      rule: "R4",
      reason:
        "Data kurikulum tidak memuat CPL/CPMK/RPS/materi/asesmen yang dapat dinilai. Kompetensi ini tidak otomatis dianggap tidak diajarkan.",
    };
  }

  const negated = matches.filter((match) => match.strength === "negated");
  if (negated.length > 0) {
    const courses = uniqueCourseNames(negated).join(", ");
    return {
      ...base,
      coverage: null,
      status: "NEEDS_REVIEW",
      rule: "R5",
      reason: `Ditemukan penyebutan dengan negasi/pertentangan pada ${courses}. Konflik bukti harus ditinjau ahli sebelum dinilai.`,
    };
  }

  if (matches.length === 0) {
    return {
      ...base,
      coverage: 0,
      status: "NOT_COVERED",
      rule: "R1",
      reason:
        "Tidak ditemukan CPL/CPMK, RPS, materi, atau bukti asesmen yang relevan pada data kurikulum.",
    };
  }

  const fullMatches = matches.filter((match) => match.strength === "full");
  if (fullMatches.length === 0) {
    const fields = uniqueFields(matches);
    return {
      ...base,
      coverage: 0.25,
      status: "PARTIAL",
      rule: "R2",
      reason: `Hanya ditemukan kandidat cocok sebagian pada ${fieldList(fields)}. Kandidat kata kunci belum cukup menjadi bukti cakupan dan perlu validasi pakar.`,
    };
  }

  const fields = uniqueFields(fullMatches);
  const hasConcept = fields.includes("cpl") || fields.includes("cpmk");
  const hasMaterial = fields.includes("rps") || fields.includes("materials");
  const hasAssessment = fields.includes("assessment");
  const hasPractice = fullMatches.some((match) =>
    hasPracticeSignal(match.excerpt),
  );
  const courses = uniqueCourseNames(fullMatches).join(", ");

  let coverage: number;
  let status: CompetencyAssessment["status"] = "PARTIAL";
  let rule: CompetencyAssessment["rule"] = "R2";
  let reason: string;

  if (hasConcept && hasMaterial && (hasAssessment || hasPractice)) {
    coverage = 0.75;
    status = "COVERED";
    rule = "R3";
    reason = `Bukti ditemukan pada ${fieldList(fields)} (${courses}). Skor dibatasi 0,75 karena kedalaman terhadap target Level belum diverifikasi pakar; skor 1,00 tidak diberikan otomatis.`;
  } else if ((hasConcept && hasMaterial) || (hasConcept && hasAssessment)) {
    coverage = 0.5;
    reason = `Bukti ditemukan pada ${fieldList(fields)} (${courses}), tetapi aspek penting seperti asesmen/praktik atau keterkaitan materi belum lengkap.`;
  } else if (hasMaterial || hasAssessment) {
    coverage = 0.25;
    reason = `Bukti baru menyebut topik pada ${fieldList(fields)} (${courses}) tanpa keterkaitan eksplisit ke CPL/CPMK.`;
  } else {
    coverage = 0.25;
    reason = `Bukti hanya ditemukan pada ${fieldList(fields)} (${courses}) tanpa dukungan materi/RPS yang memadai.`;
  }

  return { ...base, coverage, status, rule, reason };
}

export function assessRequirement(
  weighted: WeightedRequirement,
  courses: CourseInput[],
  curriculumHasEvidence: boolean,
): CompetencyAssessment {
  const matches = findEvidenceMatches(weighted.requirement, courses);
  const assessment = buildPositiveAssessment(
    weighted,
    matches,
    curriculumHasEvidence,
  );

  if (weighted.weight === null) {
    return {
      ...assessment,
      weight: null,
      weightBasis: "MISSING",
    };
  }
  return assessment;
}

export function buildAssessments(
  weighted: WeightedRequirement[],
  courses: CourseInput[],
  curriculumHasEvidence: boolean,
): CompetencyAssessment[] {
  return weighted.map((item) =>
    assessRequirement(item, courses, curriculumHasEvidence),
  );
}
