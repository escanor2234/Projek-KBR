import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ChevronRight,
  FlaskConical,
  Layers3,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { findOccupation, catalogStats } from "../lib/catalog";
import { apiConfigured } from "../lib/evaluation/apiClient";
import { createCourse, createInitialCourses, validateForm } from "../lib/validation";
import type {
  CourseInput,
  ValidationErrors,
  ValidationOutcome,
} from "../types/evaluation";
import { useEvaluation } from "../hooks/useEvaluation";
import { ApplicationForm } from "../components/app/ApplicationForm";
import { parseOccupationKey } from "../lib/occupationKey";
import { ResultPanel } from "../components/output/ResultPanel";
import { Alert, Badge } from "../components/ui/Feedback";

const emptyValidation: ValidationOutcome = {
  errors: { courseErrors: {} },
  warnings: [],
  valid: false,
};

const exampleCourses: Omit<CourseInput, "id">[] = [
  {
    name: "Algoritma dan Pemrograman",
    sks: "3",
    cpl: "Mampu merancang algoritma dan mengimplementasikan program yang benar, efisien, dan teruji.",
    cpmk: "Mahasiswa mampu menerapkan pemrograman, struktur data dasar, dan pemecahan masalah kompleks.",
    rps: "Pengantar algoritma, tipe data, kontrol alur, fungsi, struktur data, analisis kompleksitas, praktikum mingguan.",
    materials:
      "Algoritma, pemrograman, struktur data, debugging, kompleksitas, computational thinking.",
    assessment:
      "Praktikum laboratorium, tugas pemrograman, proyek kecil, dan ujian tertulis.",
  },
  {
    name: "Basis Data",
    sks: "3",
    cpl: "Mampu merancang dan mengelola basis data relasional yang aman dan efisien.",
    cpmk: "Mampu menulis SQL, melakukan normalisasi, dan mengoptimasi query.",
    rps: "Model relasional, normalisasi, SQL, transaksi, indeks, optimasi query, dan praktikum basis data.",
    materials:
      "Basis data, database design, SQL, normalisasi, optimasi query, keamanan data.",
    assessment:
      "Praktikum laboratorium, proyek basis data, studi kasus, dan ujian.",
  },
  {
    name: "Rekayasa Perangkat Lunak",
    sks: "3",
    cpl: "Mampu merancang, membangun, dan menguji perangkat lunak secara kolaboratif.",
    cpmk: "Mampu menerapkan analisis sistem, desain perangkat lunak, pengujian, dan manajemen proyek.",
    rps: "SDLC, analisis kebutuhan, desain, pengujian perangkat lunak, manajemen proyek, kerja tim, dan proyek.",
    materials:
      "Software design, systems analysis, software testing, project management, quality assurance, teamwork.",
    assessment:
      "Proyek kelompok, presentasi, peer review, dan ujian tertulis.",
  },
  {
    name: "Keamanan Informasi",
    sks: "2",
    cpl: "Mampu menerapkan prinsip keamanan informasi dan jaringan.",
    cpmk: "Mampu menganalisis risiko keamanan, keamanan jaringan, dan kontrol akses.",
    rps: "Kriptografi dasar, keamanan jaringan, manajemen risiko, kontrol akses, dan studi kasus.",
    materials:
      "Security, network security, risk analysis, access control, incident response.",
    assessment: "Studi kasus, laboratorium keamanan, dan ujian.",
  },
];

function makeExampleCourses(): CourseInput[] {
  return exampleCourses.map((course) => ({ ...createCourse(), ...course }));
}

export function ApplicationPage() {
  const [occupationValue, setOccupationValue] = useState("");
  const [programName, setProgramName] = useState("");
  const [courses, setCourses] = useState<CourseInput[]>(createInitialCourses);
  const [validation, setValidation] =
    useState<ValidationOutcome>(emptyValidation);
  const [attempted, setAttempted] = useState(false);
  const { status, response, error, generate, clear } = useEvaluation();

  const occupation = useMemo(() => {
    const parsed = parseOccupationKey(occupationValue);
    return parsed ? findOccupation(parsed.id, parsed.source) : undefined;
  }, [occupationValue]);

  const stats = catalogStats();

  function revalidate(
    nextOccupation: string,
    nextProgram: string,
    nextCourses: CourseInput[],
  ) {
    if (attempted) {
      setValidation(validateForm(nextOccupation, nextProgram, nextCourses));
    }
  }

  function handleOccupationChange(value: string) {
    setOccupationValue(value);
    revalidate(value, programName, courses);
  }

  function handleProgramNameChange(value: string) {
    setProgramName(value);
    revalidate(occupationValue, value, courses);
  }

  function scrollToOutput() {
    window.requestAnimationFrame(() => {
      document
        .getElementById("output")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  async function handleSubmit() {
    const outcome = validateForm(occupationValue, programName, courses);
    setValidation(outcome);
    setAttempted(true);
    if (!outcome.valid || !occupation) {
      window.requestAnimationFrame(() => {
        const firstInvalid = document.querySelector<HTMLElement>(
          '[aria-invalid="true"]',
        );
        firstInvalid?.focus();
      });
      return;
    }

    const request = {
      occupationId: occupation.id,
      occupationSource: occupation.source,
      curriculum: {
        programName: programName.trim(),
        courses: courses.map((course) => ({
          ...course,
          name: course.name.trim(),
          sks: course.sks.trim(),
          cpl: course.cpl.trim(),
          cpmk: course.cpmk.trim(),
          rps: course.rps.trim(),
          materials: course.materials.trim(),
          assessment: course.assessment.trim(),
        })),
      },
    };

    const result = await generate(request, occupation);
    if (result) scrollToOutput();
  }

  function handleReset() {
    const hasData =
      occupationValue ||
      programName.trim() ||
      courses.some(
        (course) =>
          course.name.trim() ||
          course.sks.trim() ||
          course.cpl.trim() ||
          course.cpmk.trim() ||
          course.rps.trim() ||
          course.materials.trim() ||
          course.assessment.trim(),
      );
    if (hasData && !window.confirm("Hapus semua input dan hasil evaluasi?")) {
      return;
    }
    setOccupationValue("");
    setProgramName("");
    setCourses(createInitialCourses());
    setAttempted(false);
    setValidation(emptyValidation);
    clear();
  }

  function handleLoadExample() {
    const hasData =
      programName.trim() ||
      courses.some((course) => course.name.trim() || course.sks.trim());
    if (hasData && !window.confirm("Ganti input saat ini dengan data contoh?")) {
      return;
    }
    if (!occupationValue) {
      setOccupationValue("ONET|15-1252.00");
    }
    setProgramName("Program Studi Informatika (contoh)");
    setCourses(makeExampleCourses());
    setAttempted(false);
    setValidation(emptyValidation);
    clear();
  }

  function addCourse() {
    const next = [...courses, createCourse()];
    setCourses(next);
    revalidate(occupationValue, programName, next);
  }

  function removeCourse(id: string) {
    if (courses.length <= 1) return;
    const next = courses.filter((course) => course.id !== id);
    setCourses(next);
    revalidate(occupationValue, programName, next);
  }

  function changeCourse(id: string, patch: Partial<CourseInput>) {
    const next = courses.map((course) =>
      course.id === id ? { ...course, ...patch } : course,
    );
    setCourses(next);
    revalidate(occupationValue, programName, next);
  }

  return (
    <div className="pb-16 sm:pb-20">
      <div className="container-page pt-6 sm:pt-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted">
          <Link to="/" className="transition hover:text-navy">
            Beranda
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <span className="font-medium text-navy" aria-current="page">
            Aplikasi
          </span>
        </nav>

        <header className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-navy"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Kembali ke beranda
            </Link>
            <p className="eyebrow mt-5 flex">
              <span className="inline-block size-2 rounded-full bg-accent" />
              Ruang Kerja Evaluasi
            </p>
            <h1 className="mt-3 font-display text-3xl leading-tight font-extrabold tracking-tight text-navy sm:text-4xl">
              Evaluasi kurikulum berbasis pengetahuan
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
              Pilih pekerjaan IT, masukkan bukti pembelajaran dari kurikulum, lalu
              hasilkan laporan yang memuat bobot kompetensi, status cakupan, WCR,
              kesenjangan kritis, dan rekomendasi. Sistem mengevaluasi kurikulum —
              bukan kemampuan individu mahasiswa.
            </p>
            {!apiConfigured ? (
              <Alert tone="info" className="mt-5" title="Mode demo lokal aktif">
                Tidak ada API backend yang dikonfigurasi. Pemrosesan berjalan di
                browser memakai demo engine deterministik dan seluruh hasil
                ditandai sebagai DEMO. Untuk memakai backend, set{" "}
                <code className="font-mono text-[0.7rem]">
                  VITE_API_BASE_URL
                </code>{" "}
                sebelum build.
              </Alert>
            ) : null}
          </div>

          <aside className="card-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-navy">Ringkasan sistem</p>
              <Badge tone={apiConfigured ? "green" : "amber"}>
                {apiConfigured ? "API" : "DEMO"}
              </Badge>
            </div>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Layers3 className="mt-0.5 size-4 shrink-0 text-blue" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-navy">Katalog pekerjaan</dt>
                  <dd className="text-muted">
                    {stats.total} profil IT ({stats.onet} O*NET, {stats.esco} ESCO)
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <FlaskConical className="mt-0.5 size-4 shrink-0 text-blue" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-navy">Metode</dt>
                  <dd className="text-muted">
                    Bobot Importance/ESCO, rubrik C_i, aturan R1–R6, WCR
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-blue" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-navy">Validasi</dt>
                  <dd className="text-muted">
                    Pemetaan UNVERIFIED; hasil perlu tinjauan pakar
                  </dd>
                </div>
              </div>
            </dl>
            <div className="mt-4 rounded-xl border border-slate-200 bg-canvas px-3 py-2.5 text-[0.6875rem] leading-5 text-muted">
              Tips: gunakan tombol <strong className="font-semibold text-navy">Isi contoh</strong>{" "}
              untuk melihat alur lengkap dengan data kurikulum ilustratif.
            </div>
          </aside>
        </header>

        <div className="mt-8 grid gap-6">
          <ApplicationForm
            occupationValue={occupationValue}
            occupation={occupation}
            programName={programName}
            courses={courses}
            errors={validation.errors as ValidationErrors}
            warnings={validation.warnings}
            attempted={attempted}
            loading={status === "loading"}
            onOccupationChange={handleOccupationChange}
            onProgramNameChange={handleProgramNameChange}
            onCourseChange={changeCourse}
            onAddCourse={addCourse}
            onRemoveCourse={removeCourse}
            onSubmit={handleSubmit}
            onReset={handleReset}
            onLoadExample={handleLoadExample}
          />

          <ResultPanel
            status={status}
            response={response}
            error={error}
            onRegenerate={handleSubmit}
            onClear={clear}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <p className="text-xs text-muted">
              Butuh penjelasan alur? Lihat bagian cara kerja di beranda.
            </p>
            <Link
              to="/#how-it-works"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy transition hover:text-blue"
            >
              <Sparkles className="size-3.5" aria-hidden="true" />
              Cara kerja sistem
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
