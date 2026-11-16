import type {
  CourseInput,
  ValidationErrors,
  ValidationOutcome,
} from "../types/evaluation";

export const MAX_COURSES = 20;
export const MAX_SKS_PER_COURSE = 24;

export function createCourse(): CourseInput {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `course-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    name: "",
    sks: "",
    cpl: "",
    cpmk: "",
    rps: "",
    materials: "",
    assessment: "",
  };
}

export function createInitialCourses(): CourseInput[] {
  return [createCourse()];
}

export function parseSks(value: string): number | null {
  const trimmed = value.trim().replace(",", ".");
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

export function validateForm(
  occupationKey: string,
  programName: string,
  courses: CourseInput[],
): ValidationOutcome {
  const errors: ValidationErrors = { courseErrors: {} };
  const warnings: string[] = [];

  if (!occupationKey) {
    errors.occupation = "Pilih pekerjaan target terlebih dahulu.";
  }
  if (!programName.trim()) {
    errors.programName = "Nama kurikulum atau program studi wajib diisi.";
  }

  if (courses.length === 0) {
    errors.courses = "Tambahkan minimal satu mata kuliah.";
  } else if (courses.length > MAX_COURSES) {
    errors.courses = `Maksimal ${MAX_COURSES} mata kuliah per evaluasi.`;
  }

  const names = new Map<string, number>();
  for (const course of courses) {
    const courseErrors: { name?: string; sks?: string } = {};
    const name = course.name.trim();
    if (!name) {
      courseErrors.name = "Nama mata kuliah wajib diisi.";
    } else {
      const key = name.toLowerCase();
      names.set(key, (names.get(key) ?? 0) + 1);
    }

    const sks = parseSks(course.sks);
    if (sks === null) {
      courseErrors.sks = "SKS wajib diisi dengan angka.";
    } else if (!Number.isInteger(sks) || sks <= 0) {
      courseErrors.sks = "SKS harus bilangan bulat lebih dari 0.";
    } else if (sks > MAX_SKS_PER_COURSE) {
      courseErrors.sks = `SKS per mata kuliah maksimal ${MAX_SKS_PER_COURSE}.`;
    }

    if (Object.keys(courseErrors).length > 0) {
      errors.courseErrors[course.id] = courseErrors;
    }
  }

  const duplicates = [...names.entries()]
    .filter(([, count]) => count > 1)
    .map(([name]) => name);
  if (duplicates.length > 0) {
    warnings.push(
      `Ada nama mata kuliah yang sama (${duplicates.join(", ")}). Pastikan bukti tidak dihitung ganda.`,
    );
  }

  const hasEvidence = courses.some((course) =>
    (["cpl", "cpmk", "rps", "materials", "assessment"] as const).some(
      (field) => course[field].trim().length > 0,
    ),
  );
  if (!hasEvidence) {
    warnings.push(
      "Belum ada CPL/CPMK/RPS/materi/asesmen. Hasil akan berstatus INSUFFICIENT_EVIDENCE dan WCR tidak dapat dihitung.",
    );
  }

  const hasCourseErrors = Object.keys(errors.courseErrors).length > 0;
  return {
    errors,
    warnings,
    valid:
      !errors.occupation &&
      !errors.programName &&
      !errors.courses &&
      !hasCourseErrors,
  };
}

export function hasAnyErrors(errors: ValidationErrors): boolean {
  return Boolean(
    errors.occupation ||
      errors.programName ||
      errors.courses ||
      Object.keys(errors.courseErrors).length > 0,
  );
}
