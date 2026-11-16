import { describe, expect, it } from "vitest";
import type {
  CourseInput,
  EvaluationRequest,
  Occupation,
} from "../src/types/evaluation";
import { runLocalEvaluation } from "../src/lib/evaluation/localEngine";

const occupation: Occupation = {
  id: "15-1252.00",
  source: "ONET",
  title: "Software Developers",
  description: "Mengembangkan perangkat lunak.",
  groupCode: "15-1252",
  jobZone: "4",
  technologies: [],
  requirements: [
    {
      id: "2.B.3.a",
      label: "Programming",
      type: "skill",
      importance: 4.5,
      level: 5,
    },
    {
      id: "2.B.4.a",
      label: "Systems Analysis",
      type: "skill",
      importance: 3.5,
      level: 4,
    },
  ],
};

const courses: CourseInput[] = [
  {
    id: "c1",
    name: "Pemrograman",
    sks: "3",
    cpl: "Mampu menerapkan pemrograman.",
    cpmk: "Mampu menulis dan menguji program.",
    rps: "Pemrograman dasar dan praktikum.",
    materials: "Pemrograman, debugging, struktur data.",
    assessment: "Praktikum laboratorium dan proyek.",
  },
];

const request: EvaluationRequest = {
  occupationId: occupation.id,
  occupationSource: "ONET",
  curriculum: { programName: "Program Studi Informatika", courses },
};

describe("local evaluation and report", () => {
  it("produces a complete Markdown report with all required sections", () => {
    const response = runLocalEvaluation(request, occupation);
    const markdown = response.reportMarkdown;

    expect(response.meta.engine).toBe("demo");
    expect(response.meta.result?.metrics.wcr).not.toBeNull();

    expect(markdown).toContain("# Laporan Evaluasi Kurikulum");
    for (const section of [
      "## 1. Ringkasan Evaluasi",
      "## 2. Profil Pekerjaan Target",
      "## 3. Perhitungan Weighted Coverage Rate",
      "## 4. Bobot dan Status per Kompetensi",
      "## 5. Kesenjangan Kritis",
      "## 6. Kompetensi Belum Dapat Dinilai",
      "## 7. Bukti Kurikulum per Mata Kuliah",
      "## 8. Rekomendasi Perbaikan",
      "## 9. Metrik Pendamping",
      "## 10. Aturan Inferensi yang Dipicu",
      "## 11. Sumber, Versi, dan Catatan Validasi",
    ]) {
      expect(markdown).toContain(section);
    }

    expect(markdown).toContain("| No | Kompetensi | Tipe |");
    expect(markdown).toContain("| Peringkat |");
    expect(markdown).toContain("Software Developers");
    expect(markdown).toContain("15-1252.00");
    expect(markdown).toContain("WCR =");
    expect(markdown).toContain("UNVERIFIED");
    expect(markdown).toContain("Demo engine lokal");
    expect(markdown).toContain("Pemrograman");
    expect(markdown).toContain("Programming");
    expect(markdown).toContain("Systems Analysis");
    expect(markdown).toContain("R6");
  });

  it("marks all competencies as insufficient when only names and SKS are provided", () => {
    const response = runLocalEvaluation(
      {
        ...request,
        curriculum: {
          programName: "Program Studi Informatika",
          courses: [
            {
              id: "c1",
              name: "Pemrograman",
              sks: "3",
              cpl: "",
              cpmk: "",
              rps: "",
              materials: "",
              assessment: "",
            },
          ],
        },
      },
      occupation,
    );
    expect(response.meta.result?.metrics.wcr).toBeNull();
    expect(response.reportMarkdown).toContain("INSUFFICIENT_EVIDENCE");
    expect(response.reportMarkdown).toContain(
      "WCR tidak dapat dihitung karena tidak ada kompetensi",
    );
  });

  it("escapes table pipes from user-provided course names", () => {
    const response = runLocalEvaluation(
      {
        ...request,
        curriculum: {
          programName: "Informatika | Test",
          courses: [{ ...courses[0], name: "Basis | Data" }],
        },
      },
      occupation,
    );
    expect(response.reportMarkdown).toContain("Basis \\| Data");
  });
});
