import {
  AlertTriangle,
  ClipboardPaste,
  Info,
  Plus,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type {
  CourseInput,
  Occupation,
  ValidationErrors,
} from "../../types/evaluation";
import { apiConfigured } from "../../lib/evaluation/apiClient";
import { MAX_COURSES, hasAnyErrors } from "../../lib/validation";
import { Button } from "../ui/Button";
import { Alert, Badge } from "../ui/Feedback";
import { TextField } from "../ui/Field";
import { OccupationPicker } from "./OccupationPicker";
import { CourseCard } from "./CourseCard";

interface ApplicationFormProps {
  occupationValue: string;
  occupation: Occupation | undefined;
  programName: string;
  courses: CourseInput[];
  errors: ValidationErrors;
  warnings: string[];
  attempted: boolean;
  loading: boolean;
  onOccupationChange: (value: string) => void;
  onProgramNameChange: (value: string) => void;
  onCourseChange: (id: string, patch: Partial<CourseInput>) => void;
  onAddCourse: () => void;
  onRemoveCourse: (id: string) => void;
  onSubmit: () => void;
  onReset: () => void;
  onLoadExample: () => void;
}

export function ApplicationForm({
  occupationValue,
  occupation,
  programName,
  courses,
  errors,
  warnings,
  attempted,
  loading,
  onOccupationChange,
  onProgramNameChange,
  onCourseChange,
  onAddCourse,
  onRemoveCourse,
  onSubmit,
  onReset,
  onLoadExample,
}: ApplicationFormProps) {
  const showErrorSummary = attempted && hasAnyErrors(errors);
  const courseErrorCount = Object.values(errors.courseErrors).reduce(
    (count, item) => count + Object.keys(item).length,
    0,
  );

  return (
    <form
      id="evaluation-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="space-y-6"
    >
      {showErrorSummary ? (
        <Alert tone="error" title="Periksa kembali input Anda">
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {errors.occupation ? <li>{errors.occupation}</li> : null}
            {errors.programName ? <li>{errors.programName}</li> : null}
            {errors.courses ? <li>{errors.courses}</li> : null}
            {courseErrorCount > 0 ? (
              <li>
                {courseErrorCount} kolom mata kuliah belum valid. Periksa nama dan
                SKS pada setiap kartu mata kuliah.
              </li>
            ) : null}
          </ul>
        </Alert>
      ) : null}

      {warnings.length > 0 ? (
        <Alert tone="warning" title="Catatan kualitas data">
          <ul className="mt-1 list-disc space-y-1 pl-4">
            {warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </Alert>
      ) : null}

      <section
        className="card-surface p-5 sm:p-6"
        aria-labelledby="occupation-section-title"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy text-xs font-bold text-white">
              01
            </span>
            <div>
              <h2
                id="occupation-section-title"
                className="font-display text-lg font-bold text-navy"
              >
                Profil pekerjaan target
              </h2>
              <p className="mt-0.5 text-xs leading-5 text-muted">
                Pilih pekerjaan IT yang menjadi acuan kebutuhan kompetensi.
              </p>
            </div>
          </div>
          <Badge tone="yellow">Wajib</Badge>
        </div>

        <div className="mt-5">
          <OccupationPicker
            value={occupationValue}
            selected={occupation}
            error={errors.occupation}
            onChange={onOccupationChange}
          />
        </div>
      </section>

      <section
        className="card-surface p-5 sm:p-6"
        aria-labelledby="curriculum-section-title"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy text-xs font-bold text-white">
              02
            </span>
            <div>
              <h2
                id="curriculum-section-title"
                className="font-display text-lg font-bold text-navy"
              >
                Data kurikulum
              </h2>
              <p className="mt-0.5 text-xs leading-5 text-muted">
                Masukkan mata kuliah dan bukti pembelajaran yang tersedia.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={onLoadExample}
            icon={<ClipboardPaste className="size-3.5" aria-hidden="true" />}
          >
            Isi contoh
          </Button>
        </div>

        <div className="mt-5">
          <TextField
            id="program-name"
            label="Nama kurikulum atau program studi"
            required
            value={programName}
            error={errors.programName}
            onChange={(event) => onProgramNameChange(event.target.value)}
            placeholder="Contoh: Program Studi Informatika"
            hint="Nama ini akan muncul pada laporan evaluasi."
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-5">
          <div>
            <p className="text-sm font-semibold text-navy">Mata kuliah</p>
            <p className="text-xs text-muted">
              {courses.length} dari maksimal {MAX_COURSES} mata kuliah
            </p>
          </div>
          <Badge tone="slate">
            Wajib: nama mata kuliah dan SKS
          </Badge>
        </div>

        {errors.courses ? (
          <p className="mt-2 text-xs font-medium text-red-600">{errors.courses}</p>
        ) : null}

        <div className="mt-4 space-y-4">
          {courses.map((course, index) => (
            <CourseCard
              key={course.id}
              course={course}
              index={index}
              errors={errors.courseErrors[course.id]}
              onChange={onCourseChange}
              onRemove={onRemoveCourse}
              canRemove={courses.length > 1}
            />
          ))}
        </div>

        <div className="mt-4">
          <Button
            variant="secondary"
            onClick={onAddCourse}
            disabled={courses.length >= MAX_COURSES || loading}
            icon={<Plus className="size-4" aria-hidden="true" />}
          >
            Tambah mata kuliah
          </Button>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-canvas px-4 py-3">
          <Info className="mt-0.5 size-4 shrink-0 text-blue" aria-hidden="true" />
          <p className="text-xs leading-6 text-slate-600">
            Isi CPL, CPMK, RPS, materi, dan asesmen semaksimal mungkin. Tanpa
            komponen bukti, sistem hanya dapat menandai hasil sebagai{" "}
            <code className="rounded bg-white px-1 py-0.5 font-mono text-[0.7rem] text-navy">
              INSUFFICIENT_EVIDENCE
            </code>{" "}
            dan tidak menghitung WCR.
          </p>
        </div>
      </section>

      <section className="card-surface p-5 sm:p-6" aria-labelledby="action-title">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2
              id="action-title"
              className="font-display text-lg font-bold text-navy"
            >
              Jalankan evaluasi
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              {apiConfigured
                ? "Data akan dikirim ke API backend yang dikonfigurasi."
                : "Mode demo lokal: pemrosesan berjalan di browser dan laporan ditandai DEMO."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="ghost"
              size="md"
              onClick={onReset}
              disabled={loading}
              icon={<RotateCcw className="size-4" aria-hidden="true" />}
            >
              Reset
            </Button>
            <Button
              type="submit"
              size="lg"
              loading={loading}
              icon={<Sparkles className="size-4.5" aria-hidden="true" />}
            >
              {loading ? "Memproses…" : "Hasilkan Laporan Evaluasi"}
            </Button>
          </div>
        </div>
        {!apiConfigured ? (
          <p className="mt-4 flex items-start gap-1.5 border-t border-slate-100 pt-4 text-[0.6875rem] leading-5 text-muted">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-500" aria-hidden="true" />
            Tidak ada API yang dikonfigurasi. Hasil demo bukan keluaran backend dan
            tidak boleh dianggap sebagai bukti pemrosesan server.
          </p>
        ) : null}
      </section>
    </form>
  );
}
