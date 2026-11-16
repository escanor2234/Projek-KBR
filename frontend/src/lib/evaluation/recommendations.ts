import type {
  CompetencyAssessment,
  CourseInput,
  EvaluationMetrics,
  Recommendation,
} from "../../types/evaluation";
import { EVIDENCE_FIELDS, fieldLabel, hasAnyCurriculumEvidence } from "./coverage";

function missingEvidenceFields(assessment: CompetencyAssessment): string {
  const present = new Set(assessment.evidence.map((item) => item.field));
  return EVIDENCE_FIELDS.filter((field) => !present.has(field))
    .map((field) => fieldLabel(field))
    .join(", ");
}

export function buildRecommendations(
  metrics: EvaluationMetrics,
  courses: CourseInput[],
  assessments: CompetencyAssessment[],
): Recommendation[] {
  const recommendations: Recommendation[] = [];
  const globalEvidence = hasAnyCurriculumEvidence(courses);
  const seen = new Set<string>();

  for (const gap of metrics.criticalGaps) {
    if (seen.has(gap.requirement.id)) continue;
    seen.add(gap.requirement.id);
    const missing = missingEvidenceFields(gap);
    if (gap.status === "NOT_COVERED") {
      recommendations.push({
        competencyId: gap.requirement.id,
        competencyLabel: gap.requirement.label,
        priority: recommendations.length + 1,
        text: `Tambahkan bukti pembelajaran eksplisit untuk **${gap.requirement.label}** pada CPL/CPMK, RPS/materi, dan asesmen/praktik. Saat ini tidak ditemukan bukti relevan yang dapat ditelusuri (R1).`,
      });
    } else {
      recommendations.push({
        competencyId: gap.requirement.id,
        competencyLabel: gap.requirement.label,
        priority: recommendations.length + 1,
        text: `Lengkapi cakupan **${gap.requirement.label}** pada komponen yang belum memiliki bukti (${missing || "CPL/CPMK, RPS/materi, dan asesmen"}). Kandidat bukti saat ini baru mencakup sebagian aspek (R2).`,
      });
    }
    if (recommendations.length >= 10) break;
  }

  if (!globalEvidence) {
    recommendations.unshift({
      competencyId: "curriculum-evidence",
      competencyLabel: "Data kurikulum",
      priority: 0,
      text: "Lengkapi data CPL/CPMK, RPS, materi/topik, dan bentuk asesmen untuk setiap mata kuliah. Tanpa data tersebut, sistem tidak dapat menilai cakupan kompetensi dan hanya menandainya sebagai INSUFFICIENT_EVIDENCE (R4).",
    });
  }

  const reviewItems = assessments.filter(
    (item) => item.status === "NEEDS_REVIEW",
  );
  for (const item of reviewItems.slice(0, 5)) {
    if (seen.has(item.requirement.id)) continue;
    seen.add(item.requirement.id);
    recommendations.push({
      competencyId: item.requirement.id,
      competencyLabel: item.requirement.label,
      priority: recommendations.length + 1,
      text: `Tinjau bukti yang saling bertentangan atau mengandung negasi untuk **${item.requirement.label}**. Konflik bukti ditandai NEEDS_REVIEW (R5) dan tidak dihitung dalam WCR sampai divalidasi.`,
    });
  }

  if (metrics.missingWeight.length > 0) {
    recommendations.push({
      competencyId: "missing-weight",
      competencyLabel: "Bobot kompetensi",
      priority: recommendations.length + 1,
      text: `${metrics.missingWeight.length} kompetensi tidak memiliki nilai Importance. Lengkapi bobot dari sumber resmi atau mintakan penilaian pakar; kompetensi tersebut tidak diberi bobot 0 dan tidak dihitung dalam WCR.`,
    });
  }

  return recommendations.map((item, index) => ({
    ...item,
    priority: index + 1,
  }));
}
