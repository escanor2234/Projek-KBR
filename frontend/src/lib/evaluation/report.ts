import type {
  CatalogSourceMeta,
  CompetencyAssessment,
  CoverageStatus,
  EvaluationResult,
  InferenceRule,
} from "../../types/evaluation";
import { catalogMeta, getSourceMeta } from "../catalog";
import { EVIDENCE_FIELDS, fieldLabel } from "./coverage";

const STATUS_LABELS: Record<CoverageStatus, string> = {
  NOT_COVERED: "Tidak tercakup",
  PARTIAL: "Tercakup sebagian",
  COVERED: "Tercakup",
  INSUFFICIENT_EVIDENCE: "Bukti tidak cukup",
  NEEDS_REVIEW: "Perlu tinjauan",
};

const RULE_LABELS: Record<InferenceRule, string> = {
  R1: "Tidak tercakup (NOT_COVERED, C_i = 0)",
  R2: "Tercakup sebagian (PARTIAL)",
  R3: "Tercakup (COVERED)",
  R4: "Bukti tidak cukup (INSUFFICIENT_EVIDENCE)",
  R5: "Konflik bukti (NEEDS_REVIEW)",
};

const TYPE_LABELS: Record<string, string> = {
  knowledge: "Knowledge",
  skill: "Skill",
};

const number2 = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const number4 = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 4,
  maximumFractionDigits: 4,
});

function pct(value: number | null): string {
  return value === null ? "Tidak dapat dihitung" : `${number2.format(value)}%`;
}

function score(value: number | null): string {
  return value === null ? "—" : number2.format(value);
}

function weight(value: number | null): string {
  return value === null ? "—" : `${number2.format(value * 100)}%`;
}

function contribution(value: number): string {
  return number4.format(value);
}

function cell(value: string): string {
  return value
    .replace(/\r?\n/g, " ")
    .replace(/\|/g, "\\|")
    .replace(/\s+/g, " ")
    .trim();
}

function inline(value: string): string {
  return value.replace(/\r?\n/g, " ").replace(/\s+/g, " ").trim();
}

function dateLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function sourceLabel(meta: CatalogSourceMeta): string {
  return `${meta.label} ${meta.version}`;
}

function weightMethod(result: EvaluationResult): string {
  if (result.occupation.source === "ONET") {
    return "Importance O*NET dinormalisasi per pekerjaan: w_i = IM_i / Σ IM.";
  }
  return "Kebijakan ESCO: essential = 1,0 dan optional = 0,6, lalu dinormalisasi per pekerjaan. Importance O*NET tidak tersedia untuk profil ini.";
}

function evidenceSummary(assessment: CompetencyAssessment): string {
  if (assessment.evidence.length === 0) return "—";
  const byCourse = new Map<string, Set<string>>();
  for (const match of assessment.evidence) {
    const label =
      match.strength === "negated"
        ? `${fieldLabel(match.field)} (negasi)`
        : match.strength === "partial"
          ? `${fieldLabel(match.field)} (sebagian)`
          : fieldLabel(match.field);
    const fields = byCourse.get(match.courseName) ?? new Set<string>();
    fields.add(label);
    byCourse.set(match.courseName, fields);
  }
  const parts = [...byCourse.entries()].map(
    ([course, fields]) => `${course}: ${[...fields].join(", ")}`,
  );
  if (parts.length <= 3) return parts.join("; ");
  return `${parts.slice(0, 3).join("; ")}; +${parts.length - 3} mata kuliah lain`;
}

function missingFieldsText(assessment: CompetencyAssessment): string {
  const present = new Set(assessment.evidence.map((item) => item.field));
  const missing = EVIDENCE_FIELDS.filter((field) => !present.has(field));
  return missing.map((field) => fieldLabel(field)).join(", ") || "—";
}

function courseFieldValue(value: string): string {
  const text = inline(value);
  return text ? text : "—";
}

function requirementImportance(assessment: CompetencyAssessment): string {
  const { requirement, weightBasis } = assessment;
  if (weightBasis === "ESCO_POLICY") {
    return requirement.relation ?? "—";
  }
  return requirement.importance === null
    ? "Tidak tersedia"
    : number2.format(requirement.importance);
}

function ruleCompetencyList(
  assessments: CompetencyAssessment[],
  rule: InferenceRule,
): string {
  const items = assessments.filter((item) => item.rule === rule);
  if (items.length === 0) return "—";
  const labels = items.slice(0, 6).map((item) => inline(item.requirement.label));
  const suffix =
    items.length > 6 ? `; +${items.length - 6} kompetensi lain` : "";
  return `${labels.join("; ")}${suffix}`;
}

function sectionHeaderBlock(result: EvaluationResult): string {
  return [
    `> **Kurikulum/program studi:** ${inline(result.curriculum.programName)}`,
    `> **Pekerjaan target:** ${inline(result.occupation.title)}`,
    `> **Sumber pemrosesan:** ${result.engine === "demo" ? "Demo engine lokal di browser (bukan API backend)" : "API backend"}`,
    `> **Dihasilkan:** ${dateLabel(result.generatedAt)}`,
    `> **Status validasi pemetaan:** ${result.mappingValidation}`,
  ].join("\n");
}

function summarySection(result: EvaluationResult): string {
  const { metrics } = result;
  return [
    "## 1. Ringkasan Evaluasi",
    "",
    "| Metrik | Nilai | Catatan |",
    "|---|---|---|",
    `| Weighted Coverage Rate (WCR) | **${pct(metrics.wcr)}** | Bobot kebutuhan yang tercakup menurut rubrik; dihitung hanya atas kompetensi yang dapat dinilai. |`,
    `| Coverage rate tanpa bobot | ${pct(metrics.coverageRate)} | Kompetensi dengan C_i ≥ 0,50 dibagi kompetensi yang dapat dinilai. |`,
    `| Competency coverage count | ${metrics.coverageCount} dari ${metrics.assessedCount} dinilai | Kompetensi dengan C_i > 0. |`,
    `| Evidence completeness | ${pct(metrics.evidenceCompleteness)} | Proporsi seluruh kebutuhan kompetensi yang memiliki dasar penilaian. |`,
    `| Confidence | ${pct(metrics.confidence)} | Estimasi heuristik dari kelengkapan bukti, sumber bobot, dan status validasi pemetaan. |`,
    `| Kompetensi kebutuhan | ${metrics.requirementCount} | Total kebutuhan kompetensi pada profil pekerjaan. |`,
    "",
    "WCR menunjukkan seberapa besar kebutuhan kompetensi berbobot dari pekerjaan target yang telah dicakup kurikulum menurut rubrik sistem. WCR **bukan probabilitas diterima kerja** dan **bukan bukti bahwa lulusan pasti kompeten**. Data yang tidak tersedia dibedakan dari kompetensi yang tidak tercakup.",
    "",
  ].join("\n");
}

function occupationSection(result: EvaluationResult): string {
  const meta = getSourceMeta(result.occupation.source);
  const lines = [
    "## 2. Profil Pekerjaan Target",
    "",
    "| Atribut | Nilai |",
    "|---|---|",
    `| Nama pekerjaan | ${cell(result.occupation.title)} |`,
    `| ID pekerjaan | ${cell(result.occupation.id)} |`,
    `| Sumber | ${cell(sourceLabel(meta))} |`,
    `| Kode grup | ${cell(result.occupation.groupCode)} |`,
    `| Job Zone | ${cell(result.occupation.jobZone ?? "Tidak tersedia")} |`,
    `| Jumlah kebutuhan kompetensi | ${result.occupation.requirements.length} |`,
    `| Metode bobot | ${cell(weightMethod(result))} |`,
    "",
    `**Deskripsi:** ${inline(result.occupation.description)}`,
    "",
  ];
  const excluded = meta.excludedOccupations ?? [];
  if (excluded.length > 0) {
    lines.push(
      `> Catatan katalog: ${excluded
        .map((item) => `${item.title} (${item.id})`)
        .join(", ")} tidak disertakan karena tidak memiliki data Importance/Level pada file O*NET yang digunakan.`,
      "",
    );
  }
  return lines.join("\n");
}

function wcrSection(result: EvaluationResult): string {
  const { metrics } = result;
  const lines = [
    "## 3. Perhitungan Weighted Coverage Rate",
    "",
    "`WCR = (Σ w_i × C_i) / (Σ w_i) × 100%`",
    "",
    `- Σ w_i × C_i = ${number4.format(metrics.weightedCoverageSum)}`,
    `- Σ w_i yang dapat dinilai = ${number4.format(metrics.assessedWeight)}`,
    `- WCR = **${pct(metrics.wcr)}**`,
    "",
  ];
  if (metrics.wcr === null) {
    lines.push(
      "WCR tidak dapat dihitung karena tidak ada kompetensi yang memiliki bobot sekaligus bukti yang dapat dinilai.",
      "",
    );
  } else {
    lines.push(
      `Penyebut WCR hanya mencakup kompetensi yang dapat dinilai (Σ w_i = ${number4.format(metrics.assessedWeight)} dari total bobot ${number4.format(metrics.totalWeight)}). Kompetensi berstatus INSUFFICIENT_EVIDENCE, NEEDS_REVIEW, atau tanpa bobot tidak dimasukkan ke penyebut dan dilaporkan terpisah agar tidak menimbulkan kepastian palsu.`,
      "",
    );
  }
  lines.push(
    "Angka ini bukan probabilitas kesiapan kerja. Ambang interpretasi kualitatif belum ditetapkan dan harus divalidasi oleh pakar.",
    "",
  );
  return lines.join("\n");
}

function competencyTableSection(result: EvaluationResult): string {
  const rows = result.assessments.map((assessment, index) => {
    const { requirement, weight: w, coverage, status } = assessment;
    const weightedContribution =
      w !== null && coverage !== null ? w * coverage : null;
    return `| ${index + 1} | ${cell(requirement.label)} | ${TYPE_LABELS[requirement.type] ?? requirement.type} | ${cell(requirementImportance(assessment))} | ${score(requirement.level)} | ${weight(w)} | ${STATUS_LABELS[status]} (${status}) | ${score(coverage)} | ${weightedContribution === null ? "—" : contribution(weightedContribution)} | ${cell(evidenceSummary(assessment))} | ${assessment.mappingValidation} |`;
  });

  return [
    "## 4. Bobot dan Status per Kompetensi",
    "",
    "| No | Kompetensi | Tipe | Importance / Relasi | Level | Bobot (w_i) | Status | C_i | w_i × C_i | Bukti | Validasi |",
    "|--:|---|---|---|--:|--:|---|--:|--:|---|---|",
    ...rows,
    "",
    "Catatan: skor C_i mengikuti rubrik 0,00 / 0,25 / 0,50 / 0,75. Demo engine tidak memberikan skor 1,00 secara otomatis karena kedalaman terhadap target Level memerlukan validasi pakar.",
    "",
  ].join("\n");
}

function gapsSection(result: EvaluationResult): string {
  const gaps = result.metrics.criticalGaps;
  const lines = [
    "## 5. Kesenjangan Kritis",
    "",
    "Kriteria demo: kompetensi memiliki bobot, C_i < 0,50, dan diurutkan berdasarkan kontribusi gap `w_i × (1 − C_i)`.",
    "",
  ];
  if (gaps.length === 0) {
    lines.push(
      "Tidak ada kesenjangan kritis yang dapat dihitung dari data saat ini. Status ini tidak berarti kurikulum telah memenuhi seluruh kebutuhan; periksa bagian 6 untuk kompetensi yang belum dapat dinilai.",
      "",
    );
    return lines.join("\n");
  }
  lines.push(
    "| Peringkat | Kompetensi | Bobot | C_i | Kontribusi gap | Status |",
    "|--:|---|--:|--:|--:|---|",
    ...gaps.map((assessment, index) => {
      const gapContribution =
        (assessment.weight ?? 0) * (1 - (assessment.coverage ?? 0));
      return `| ${index + 1} | ${cell(assessment.requirement.label)} | ${weight(assessment.weight)} | ${score(assessment.coverage)} | ${contribution(gapContribution)} | ${STATUS_LABELS[assessment.status]} (${assessment.status}) |`;
    }),
    "",
  );
  return lines.join("\n");
}

function unassessableSection(result: EvaluationResult): string {
  const lines = ["## 6. Kompetensi Belum Dapat Dinilai", ""];
  const unassessable = result.metrics.unassessable;
  lines.push("### 6.1 Bukti tidak cukup atau perlu tinjauan", "");
  if (unassessable.length === 0) {
    lines.push("Tidak ada kompetensi pada kategori ini.", "");
  } else {
    lines.push(
      "| Kompetensi | Status | Bukti yang belum tersedia | Alasan |",
      "|---|---|---|---|",
      ...unassessable.map(
        (assessment) =>
          `| ${cell(assessment.requirement.label)} | ${STATUS_LABELS[assessment.status]} (${assessment.status}) | ${cell(missingFieldsText(assessment))} | ${cell(assessment.reason)} |`,
      ),
      "",
    );
  }

  lines.push("### 6.2 Bobot tidak tersedia", "");
  if (result.metrics.missingWeight.length === 0) {
    lines.push("Semua kebutuhan kompetensi memiliki bobot yang dapat dihitung.", "");
  } else {
    lines.push(
      "| Kompetensi | Alasan |",
      "|---|---|",
      ...result.metrics.missingWeight.map(
        (assessment) =>
          `| ${cell(assessment.requirement.label)} | Importance tidak tersedia; tidak diberi bobot 0 dan tidak dihitung dalam WCR. |`,
      ),
      "",
    );
  }
  return lines.join("\n");
}

function curriculumSection(result: EvaluationResult): string {
  const lines = ["## 7. Bukti Kurikulum per Mata Kuliah", ""];
  result.curriculum.courses.forEach((course, index) => {
    lines.push(
      `### 7.${index + 1} ${inline(course.name) || "Mata kuliah tanpa nama"} — ${course.sks || "—"} SKS`,
      "",
      `- **CPL:** ${courseFieldValue(course.cpl)}`,
      `- **CPMK:** ${courseFieldValue(course.cpmk)}`,
      `- **RPS:** ${courseFieldValue(course.rps)}`,
      `- **Materi/topik:** ${courseFieldValue(course.materials)}`,
      `- **Bentuk pembelajaran/asesmen:** ${courseFieldValue(course.assessment)}`,
      "",
    );
  });
  return lines.join("\n");
}

function recommendationsSection(result: EvaluationResult): string {
  const lines = ["## 8. Rekomendasi Perbaikan", ""];
  if (result.recommendations.length === 0) {
    lines.push(
      "Tidak ada rekomendasi berbasis gap yang dapat dihasilkan dari data saat ini. Validasi pakar tetap diperlukan.",
      "",
    );
    return lines.join("\n");
  }
  result.recommendations.forEach((recommendation) => {
    lines.push(
      `${recommendation.priority}. ${recommendation.text}`,
      `   - Kompetensi terkait: ${inline(recommendation.competencyLabel)}`,
      "",
    );
  });
  return lines.join("\n");
}

function companionMetricsSection(result: EvaluationResult): string {
  const { metrics } = result;
  return [
    "## 9. Metrik Pendamping",
    "",
    "| Metrik | Nilai | Definisi |",
    "|---|---|---|",
    `| Coverage count | ${metrics.coverageCount} dari ${metrics.assessedCount} | Jumlah kompetensi yang dapat dinilai dan memiliki C_i > 0. |`,
    `| Coverage rate tanpa bobot | ${pct(metrics.coverageRate)} | Proporsi kompetensi dapat dinilai dengan C_i ≥ 0,50. |`,
    `| Evidence completeness | ${pct(metrics.evidenceCompleteness)} | Proporsi seluruh kebutuhan kompetensi yang dapat dinilai dari bukti kurikulum. |`,
    `| Assessed weight | ${number4.format(metrics.assessedWeight)} | Total bobot yang masuk ke penyebut WCR. |`,
    `| Total weight | ${number4.format(metrics.totalWeight)} | Total bobot seluruh kompetensi yang memiliki bobot. |`,
    `| Unassessable competencies | ${metrics.unassessable.length} | Kompetensi dengan INSUFFICIENT_EVIDENCE atau NEEDS_REVIEW. |`,
    `| Missing weights | ${metrics.missingWeight.length} | Kompetensi tanpa nilai Importance/bobot. |`,
    `| Confidence | ${pct(metrics.confidence)} | Heuristik kualitas data dan validasi; bukan ambang interpretasi WCR. |`,
    "",
  ].join("\n");
}

function rulesSection(result: EvaluationResult): string {
  const rules = Object.entries(RULE_LABELS) as [InferenceRule, string][];
  return [
    "## 10. Aturan Inferensi yang Dipicu",
    "",
    "| Aturan | Jumlah | Kompetensi |",
    "|---|---:|---|",
    ...rules.map(
      ([rule, description]) =>
        `| **${rule}** — ${description} | ${result.metrics.rulesTriggered[rule]} | ${cell(ruleCompetencyList(result.assessments, rule))} |`,
    ),
    "",
    "**R6 — Validasi pemetaan:** seluruh pemetaan occupation–competency pada katalog berstatus `UNVERIFIED`. Pemetaan belum divalidasi pakar dan tidak boleh diperlakukan sebagai fakta pasti.",
    "",
  ].join("\n");
}

function provenanceSection(result: EvaluationResult): string {
  const meta = getSourceMeta(result.occupation.source);
  const allSources = [
    getSourceMeta("ONET"),
    getSourceMeta("ESCO"),
  ];
  const warnings =
    result.warnings.length > 0
      ? result.warnings.map((warning) => `- ${warning}`).join("\n")
      : "- Tidak ada peringatan tambahan.";

  return [
    "## 11. Sumber, Versi, dan Catatan Validasi",
    "",
    "### 11.1 Sumber data",
    "",
    ...allSources.map(
      (source) =>
        `- **${source.label} ${source.version}** — ${source.url}\n  - Cakupan ekstraksi: ${inline(source.extractionScope)}\n  - Lisensi/atribusi: ${source.licenses.join(" ")}`,
    ),
    `- Sumber profil yang dievaluasi: **${sourceLabel(meta)}**`,
    "",
    "### 11.2 Provenance katalog",
    "",
    `- Katalog dibangun pada: ${dateLabel(catalogMeta.generatedAt)}`,
    `- File sumber dan hash SHA-256 tercatat pada \`src/data/catalog-meta.json\`.`,
    "- Profil ESCO dan O*NET tidak digabung pada level kompetensi; crosswalk hanya tersedia pada level grup ISCO sehingga tidak digunakan untuk menyatakan kesetaraan kompetensi.",
    "",
    "### 11.3 Catatan validasi dan keterbatasan",
    "",
    `- Status validasi pemetaan: **${result.mappingValidation}**.`,
    "- Rubrik C_i adalah usulan desain, bukan standar resmi ESCO/O*NET, dan perlu divalidasi dosen/pakar.",
    "- Pencocokan bukti memakai kata kunci dan glosarium bilingual sederhana; kemiripan semantik hanya menghasilkan kandidat, bukan keputusan final.",
    "- Skor 1,00 tidak diberikan otomatis karena kedalaman terhadap target Level belum diverifikasi.",
    "- Bobot pekerjaan berbeda dari intensitas SKS. SKS tidak digunakan sebagai bukti langsung kompetensi.",
    "- WCR bukan probabilitas diterima kerja dan bukan jaminan kompetensi lulusan.",
    result.engine === "demo"
      ? "- Hasil ini dihasilkan oleh **demo engine lokal di browser**, bukan oleh API backend. Tidak ada klaim bahwa pemrosesan backend telah berhasil."
      : "- Hasil ini dihasilkan oleh **API backend** yang dikonfigurasi melalui `VITE_API_BASE_URL`.",
    "",
    "### 11.4 Peringatan",
    "",
    warnings,
    "",
    "### 11.5 Referensi resmi",
    "",
    "- ESCO Classification: https://esco.ec.europa.eu/en/classification",
    "- ESCO Downloads: https://esco.ec.europa.eu/en/use-esco/download",
    "- O*NET Database: https://www.onetcenter.org/database.html",
    "- O*NET Crosswalks: https://www.onetcenter.org/crosswalks.html",
    "",
  ].join("\n");
}

export function buildReport(result: EvaluationResult): string {
  return [
    "# Laporan Evaluasi Kurikulum",
    "",
    sectionHeaderBlock(result),
    "",
    "---",
    "",
    summarySection(result),
    occupationSection(result),
    wcrSection(result),
    competencyTableSection(result),
    gapsSection(result),
    unassessableSection(result),
    curriculumSection(result),
    recommendationsSection(result),
    companionMetricsSection(result),
    rulesSection(result),
    provenanceSection(result),
    "---",
    "",
    "*Laporan dihasilkan oleh Knowledge-Based Curriculum. Setiap skor perlu ditinjau bersama bukti sumber dan divalidasi oleh pakar sebelum digunakan untuk keputusan akademik.*",
    "",
  ].join("\n");
}

