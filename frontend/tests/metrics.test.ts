import { describe, expect, it } from "vitest";
import type {
  CompetencyAssessment,
  CourseInput,
} from "../src/types/evaluation";
import { computeMetrics } from "../src/lib/evaluation/metrics";

function assessment(
  id: string,
  weight: number | null,
  coverage: number | null,
  status: CompetencyAssessment["status"] = "COVERED",
): CompetencyAssessment {
  return {
    requirement: {
      id,
      label: id,
      type: "skill",
      importance: 4,
      level: 4,
    },
    weight,
    weightBasis: weight === null ? "MISSING" : "IMPORTANCE",
    coverage,
    status,
    rule:
      status === "NOT_COVERED"
        ? "R1"
        : status === "INSUFFICIENT_EVIDENCE"
          ? "R4"
          : status === "NEEDS_REVIEW"
            ? "R5"
            : status === "PARTIAL"
              ? "R2"
              : "R3",
    evidence: [],
    reason: "",
    mappingValidation: "UNVERIFIED",
  };
}

const course: CourseInput = {
  id: "c1",
  name: "Pemrograman",
  sks: "3",
  cpl: "Mampu memprogram.",
  cpmk: "CPMK",
  rps: "RPS",
  materials: "Materi",
  assessment: "Praktikum",
};

describe("computeMetrics", () => {
  it("computes WCR with the documented weighted formula", () => {
    const metrics = computeMetrics(
      [
        assessment("a", 0.5, 0.75),
        assessment("b", 0.3, 0.5, "PARTIAL"),
        assessment("c", 0.2, 0, "NOT_COVERED"),
      ],
      [course],
      "ONET",
    );
    expect(metrics.wcr).toBeCloseTo(52.5, 6);
    expect(metrics.assessedWeight).toBeCloseTo(1, 6);
    expect(metrics.coverageRate).toBeCloseTo((2 / 3) * 100, 6);
    expect(metrics.coverageCount).toBe(2);
    expect(metrics.evidenceCompleteness).toBeCloseTo(100, 6);
    expect(metrics.criticalGaps).toHaveLength(1);
    expect(metrics.criticalGaps[0].requirement.id).toBe("c");
  });

  it("excludes unassessable and missing-weight competencies from the WCR denominator", () => {
    const metrics = computeMetrics(
      [
        assessment("a", 0.5, 0.75),
        assessment("b", 0.5, null, "INSUFFICIENT_EVIDENCE"),
        assessment("c", null, 0.5, "PARTIAL"),
      ],
      [course],
      "ONET",
    );
    expect(metrics.wcr).toBeCloseTo(75, 6);
    expect(metrics.assessedWeight).toBeCloseTo(0.5, 6);
    expect(metrics.unassessable).toHaveLength(1);
    expect(metrics.missingWeight).toHaveLength(1);
    expect(metrics.assessedCount).toBe(2);
    expect(metrics.evidenceCompleteness).toBeCloseTo((2 / 3) * 100, 6);
  });

  it("returns no WCR when nothing can be scored and keeps confidence low without evidence", () => {
    const metrics = computeMetrics(
      [
        assessment("a", 0.5, null, "INSUFFICIENT_EVIDENCE"),
        assessment("b", 0.5, null, "INSUFFICIENT_EVIDENCE"),
      ],
      [
        {
          ...course,
          cpl: "",
          cpmk: "",
          rps: "",
          materials: "",
          assessment: "",
        },
      ],
      "ONET",
    );
    expect(metrics.wcr).toBeNull();
    expect(metrics.coverageRate).toBeNull();
    expect(metrics.confidence).toBe(0);
    expect(metrics.evidenceCompleteness).toBe(0);
  });
});
