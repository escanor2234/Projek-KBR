import type {
  EvaluationRequest,
  EvaluationResponse,
  EvaluationResult,
  Occupation,
} from "../../types/evaluation";
import {
  buildAssessments,
  hasAnyCurriculumEvidence,
} from "./coverage";
import { computeMetrics } from "./metrics";
import { buildRecommendations } from "./recommendations";
import { buildReport } from "./report";
import { buildWeights } from "./weights";

export function runLocalEvaluation(
  request: EvaluationRequest,
  occupation: Occupation,
): EvaluationResponse {
  const generatedAt = new Date().toISOString();
  const weighted = buildWeights(occupation.requirements, occupation.source);
  const hasEvidence = hasAnyCurriculumEvidence(request.curriculum.courses);
  const assessments = buildAssessments(
    weighted,
    request.curriculum.courses,
    hasEvidence,
  );
  const metrics = computeMetrics(
    assessments,
    request.curriculum.courses,
    occupation.source,
  );
  const recommendations = buildRecommendations(
    metrics,
    request.curriculum.courses,
    assessments,
  );

  const warnings: string[] = [
    "Pemetaan occupation-competency berasal dari katalog yang belum divalidasi pakar (UNVERIFIED).",
  ];
  if (!hasEvidence) {
    warnings.push(
      "Data kurikulum hanya memuat nama/SKS atau belum mengisi CPL, CPMK, RPS, materi, dan asesmen. Cakupan tidak dapat dinilai.",
    );
  }
  if (metrics.missingWeight.length > 0) {
    warnings.push(
      `${metrics.missingWeight.length} kompetensi tidak memiliki bobot dan dikeluarkan dari WCR tanpa diberi nilai 0.`,
    );
  }
  if (occupation.source === "ESCO") {
    warnings.push(
      "Bobot profil ESCO memakai kebijakan essential=1,0 dan optional=0,6, bukan nilai Importance O*NET.",
    );
  }

  const result: EvaluationResult = {
    occupation,
    curriculum: request.curriculum,
    assessments,
    metrics,
    recommendations,
    warnings,
    engine: "demo",
    generatedAt,
    mappingValidation: "UNVERIFIED",
  };

  return {
    reportMarkdown: buildReport(result),
    meta: {
      engine: "demo",
      generatedAt,
      warnings,
      result,
    },
  };
}
