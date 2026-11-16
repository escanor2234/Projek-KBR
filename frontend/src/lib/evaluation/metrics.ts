import type {
  CompetencyAssessment,
  CourseInput,
  EvaluationMetrics,
  InferenceRule,
  OccupationSource,
} from "../../types/evaluation";
import { hasAnyCurriculumEvidence } from "./coverage";

const RULES: InferenceRule[] = ["R1", "R2", "R3", "R4", "R5"];

function curriculumRichness(courses: CourseInput[]): number {
  if (courses.length === 0) return 0;
  const fields = ["cpl", "cpmk", "rps", "materials", "assessment"] as const;
  const total = courses.reduce((sum, course) => {
    const filled = fields.filter((field) => course[field].trim().length > 0);
    return sum + filled.length / fields.length;
  }, 0);
  return total / courses.length;
}

export function computeMetrics(
  assessments: CompetencyAssessment[],
  courses: CourseInput[],
  source: OccupationSource,
): EvaluationMetrics {
  const requirementCount = assessments.length;
  const assessed = assessments.filter((item) => item.coverage !== null);
  const scorable = assessments.filter(
    (item) => item.coverage !== null && item.weight !== null,
  );
  const assessedWeight = scorable.reduce(
    (sum, item) => sum + (item.weight ?? 0),
    0,
  );
  const weightedCoverageSum = scorable.reduce(
    (sum, item) => sum + (item.weight ?? 0) * (item.coverage ?? 0),
    0,
  );
  const totalWeight = assessments.reduce(
    (sum, item) => sum + (item.weight ?? 0),
    0,
  );
  const wcr =
    assessedWeight > 0
      ? (weightedCoverageSum / assessedWeight) * 100
      : null;

  const coverageCount = assessed.filter(
    (item) => (item.coverage ?? 0) > 0,
  ).length;
  const coveredEnough = assessed.filter(
    (item) => (item.coverage ?? 0) >= 0.5,
  ).length;
  const coverageRate =
    assessed.length > 0 ? (coveredEnough / assessed.length) * 100 : null;

  const evidenceCompleteness =
    requirementCount > 0 ? (assessed.length / requirementCount) * 100 : null;

  const criticalGaps = assessments
    .filter(
      (item) =>
        item.weight !== null &&
        item.coverage !== null &&
        item.coverage < 0.5,
    )
    .sort((a, b) => {
      const gapA = (a.weight ?? 0) * (1 - (a.coverage ?? 0));
      const gapB = (b.weight ?? 0) * (1 - (b.coverage ?? 0));
      if (gapB !== gapA) return gapB - gapA;
      return (
        (b.requirement.importance ?? 0) - (a.requirement.importance ?? 0)
      );
    });

  const unassessable = assessments.filter((item) => item.coverage === null);
  const missingWeight = assessments.filter((item) => item.weight === null);

  const rulesTriggered = RULES.reduce(
    (counts, rule) => {
      counts[rule] = assessments.filter((item) => item.rule === rule).length;
      return counts;
    },
    {} as Record<InferenceRule, number>,
  );

  const hasEvidence = hasAnyCurriculumEvidence(courses);
  const richness = curriculumRichness(courses);
  const sourceFactor = source === "ONET" ? 1 : 0.85;
  const mappingFactor = 0.8;
  const confidence = hasEvidence
    ? richness * sourceFactor * mappingFactor * 100
    : 0;

  return {
    wcr,
    weightedCoverageSum,
    assessedWeight,
    totalWeight,
    coverageRate,
    coverageCount,
    assessedCount: assessed.length,
    requirementCount,
    evidenceCompleteness,
    confidence,
    criticalGaps,
    unassessable,
    missingWeight,
    rulesTriggered,
  };
}
