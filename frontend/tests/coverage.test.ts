import { describe, expect, it } from "vitest";
import type {
  CompetencyRequirement,
  CourseInput,
  WeightedRequirement,
} from "../src/types/evaluation";
import {
  assessRequirement,
  hasAnyCurriculumEvidence,
} from "../src/lib/evaluation/coverage";

function requirement(
  label: string,
  overrides: Partial<CompetencyRequirement> = {},
): CompetencyRequirement {
  return {
    id: label,
    label,
    type: "skill",
    importance: 4,
    level: 4,
    ...overrides,
  };
}

function weighted(
  label: string,
  overrides: Partial<CompetencyRequirement> = {},
): WeightedRequirement {
  return {
    requirement: requirement(label, overrides),
    baseValue: 4,
    weight: 1,
    basis: "IMPORTANCE",
  };
}

function course(overrides: Partial<CourseInput> = {}): CourseInput {
  return {
    id: overrides.id ?? "c1",
    name: overrides.name ?? "Mata Kuliah",
    sks: overrides.sks ?? "3",
    cpl: overrides.cpl ?? "",
    cpmk: overrides.cpmk ?? "",
    rps: overrides.rps ?? "",
    materials: overrides.materials ?? "",
    assessment: overrides.assessment ?? "",
  };
}

describe("coverage inference", () => {
  it("R4: marks insufficient evidence when curriculum has no evidence text", () => {
    const courses = [course({ name: "Pemrograman", sks: "3" })];
    expect(hasAnyCurriculumEvidence(courses)).toBe(false);
    const assessment = assessRequirement(
      weighted("Programming"),
      courses,
      false,
    );
    expect(assessment.status).toBe("INSUFFICIENT_EVIDENCE");
    expect(assessment.rule).toBe("R4");
    expect(assessment.coverage).toBeNull();
  });

  it("R1: marks not covered when evidence exists but does not match", () => {
    const courses = [
      course({ cpl: "Mampu bekerja dalam tim dan berkomunikasi." }),
    ];
    const assessment = assessRequirement(
      weighted("Database Design"),
      courses,
      true,
    );
    expect(assessment.status).toBe("NOT_COVERED");
    expect(assessment.rule).toBe("R1");
    expect(assessment.coverage).toBe(0);
  });

  it("R2: gives a limited score when only material mentions the topic", () => {
    const courses = [
      course({ materials: "Perancangan basis data relasional." }),
    ];
    const assessment = assessRequirement(
      weighted("Database Design"),
      courses,
      true,
    );
    expect(assessment.status).toBe("PARTIAL");
    expect(assessment.rule).toBe("R2");
    expect(assessment.coverage).toBe(0.25);
  });

  it("R3: awards 0.75 when concept, material, and assessment are present", () => {
    const courses = [
      course({
        name: "Algoritma dan Pemrograman",
        cpl: "Mampu menerapkan pemrograman untuk menyelesaikan masalah.",
        cpmk: "Mahasiswa mampu menulis program dan menguji program.",
        materials: "Pemrograman dasar, struktur data, debugging.",
        assessment: "Praktikum laboratorium dan tugas pemrograman.",
      }),
    ];
    const assessment = assessRequirement(
      weighted("Programming"),
      courses,
      true,
    );
    expect(assessment.status).toBe("COVERED");
    expect(assessment.rule).toBe("R3");
    expect(assessment.coverage).toBe(0.75);
    expect(assessment.reason).toContain("0,75");
  });

  it("R5: flags negated evidence for expert review without scoring", () => {
    const courses = [
      course({
        materials: "Mata kuliah ini tidak mencakup pemrograman.",
        cpl: "Mampu menerapkan pemrograman.",
      }),
    ];
    const assessment = assessRequirement(
      weighted("Programming"),
      courses,
      true,
    );
    expect(assessment.status).toBe("NEEDS_REVIEW");
    expect(assessment.rule).toBe("R5");
    expect(assessment.coverage).toBeNull();
  });

  it("matches Indonesian evidence against English competency labels", () => {
    const courses = [
      course({
        cpl: "Mampu berpikir kritis dalam menganalisis masalah.",
        materials: "Berpikir kritis dan penalaran.",
      }),
    ];
    const assessment = assessRequirement(
      weighted("Critical Thinking"),
      courses,
      true,
    );
    expect(assessment.status).toBe("PARTIAL");
    expect(assessment.coverage).toBe(0.5);
    expect(assessment.evidence.length).toBeGreaterThan(0);
  });

  it("treats partial token overlap as a candidate, not proof", () => {
    const courses = [
      course({ materials: "Pemecahan masalah dalam proyek perangkat lunak." }),
    ];
    const assessment = assessRequirement(
      weighted("Complex Problem Solving"),
      courses,
      true,
    );
    expect(assessment.status).toBe("PARTIAL");
    expect(assessment.coverage).toBe(0.25);
    expect(
      assessment.evidence.some((item) => item.strength === "partial"),
    ).toBe(true);
    expect(assessment.reason).toContain("kandidat cocok sebagian");
  });
});
