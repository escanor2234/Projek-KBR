import { describe, expect, it } from "vitest";
import type { CourseInput } from "../src/types/evaluation";
import { validateForm } from "../src/lib/validation";

const course: CourseInput = {
  id: "c1",
  name: "Basis Data",
  sks: "3",
  cpl: "",
  cpmk: "",
  rps: "",
  materials: "",
  assessment: "",
};

describe("validateForm", () => {
  it("requires occupation, program name, course name, and SKS", () => {
    const outcome = validateForm("", "", [
      { ...course, name: "", sks: "" },
    ]);
    expect(outcome.valid).toBe(false);
    expect(outcome.errors.occupation).toBeTruthy();
    expect(outcome.errors.programName).toBeTruthy();
    expect(outcome.errors.courseErrors.c1.name).toBeTruthy();
    expect(outcome.errors.courseErrors.c1.sks).toBeTruthy();
  });

  it("rejects non-integer, zero, and excessive SKS", () => {
    expect(
      validateForm("ONET|15-1252.00", "Informatika", [
        { ...course, sks: "3.5" },
      ]).errors.courseErrors.c1.sks,
    ).toBeTruthy();
    expect(
      validateForm("ONET|15-1252.00", "Informatika", [
        { ...course, sks: "0" },
      ]).errors.courseErrors.c1.sks,
    ).toBeTruthy();
    expect(
      validateForm("ONET|15-1252.00", "Informatika", [
        { ...course, sks: "25" },
      ]).errors.courseErrors.c1.sks,
    ).toBeTruthy();
  });

  it("accepts valid names and SKS while warning about missing evidence", () => {
    const outcome = validateForm("ONET|15-1252.00", "Informatika", [course]);
    expect(outcome.valid).toBe(true);
    expect(outcome.warnings.join(" ")).toContain("INSUFFICIENT_EVIDENCE");
  });

  it("warns about duplicate course names without blocking submission", () => {
    const outcome = validateForm("ONET|15-1252.00", "Informatika", [
      course,
      { ...course, id: "c2" },
    ]);
    expect(outcome.valid).toBe(true);
    expect(outcome.warnings.join(" ")).toContain("nama mata kuliah yang sama");
  });

  it("requires at least one course", () => {
    const outcome = validateForm("ONET|15-1252.00", "Informatika", []);
    expect(outcome.valid).toBe(false);
    expect(outcome.errors.courses).toBeTruthy();
  });
});
