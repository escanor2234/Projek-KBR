import { Trash2 } from "lucide-react";
import type { CourseInput } from "../../types/evaluation";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Feedback";
import { TextAreaField, TextField } from "../ui/Field";

interface CourseCardProps {
  course: CourseInput;
  index: number;
  errors?: { name?: string; sks?: string };
  onChange: (id: string, patch: Partial<CourseInput>) => void;
  onRemove: (id: string) => void;
  canRemove: boolean;
}

export function CourseCard({
  course,
  index,
  errors,
  onChange,
  onRemove,
  canRemove,
}: CourseCardProps) {
  const baseId = `course-${course.id}`;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-navy/5 font-display text-xs font-bold text-navy">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <p className="text-sm font-semibold text-navy">
              {course.name.trim() || `Mata kuliah ${index + 1}`}
            </p>
            <p className="text-[0.6875rem] text-muted">
              {course.sks ? `${course.sks} SKS` : "SKS belum diisi"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="slate">Bukti pembelajaran</Badge>
          <Button
            variant="danger"
            size="sm"
            onClick={() => onRemove(course.id)}
            disabled={!canRemove}
            icon={<Trash2 className="size-3.5" aria-hidden="true" />}
            aria-label={`Hapus mata kuliah ${index + 1}`}
          >
            Hapus
          </Button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_8.5rem]">
        <TextField
          id={`${baseId}-name`}
          label="Nama mata kuliah"
          required
          value={course.name}
          error={errors?.name}
          onChange={(event) => onChange(course.id, { name: event.target.value })}
          placeholder="Contoh: Basis Data"
          hint="Nama mata kuliah saja bukan bukti cakupan; isi komponen bukti di bawah."
        />
        <TextField
          id={`${baseId}-sks`}
          label="SKS"
          required
          value={course.sks}
          error={errors?.sks}
          inputMode="numeric"
          onChange={(event) => onChange(course.id, { sks: event.target.value })}
          placeholder="3"
          hint="Intensitas, bukan bukti langsung."
        />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <TextAreaField
          id={`${baseId}-cpl`}
          label="CPL"
          value={course.cpl}
          onChange={(event) => onChange(course.id, { cpl: event.target.value })}
          placeholder="Capaian Pembelajaran Lulusan yang relevan…"
          hint="Keterkaitan eksplisit menaikkan keyakinan cakupan."
          rows={3}
        />
        <TextAreaField
          id={`${baseId}-cpmk`}
          label="CPMK"
          value={course.cpmk}
          onChange={(event) => onChange(course.id, { cpmk: event.target.value })}
          placeholder="Capaian Pembelajaran Mata Kuliah…"
          hint="Nyatakan kompetensi yang diuji atau dilatih."
          rows={3}
        />
      </div>

      <div className="mt-4 grid gap-4">
        <TextAreaField
          id={`${baseId}-rps`}
          label="RPS"
          value={course.rps}
          onChange={(event) => onChange(course.id, { rps: event.target.value })}
          placeholder="Ringkasan rencana pembelajaran, topik mingguan, metode…"
          hint="RPS membantu menunjukkan kedalaman dan konteks pembelajaran."
          rows={3}
        />
        <TextAreaField
          id={`${baseId}-materials`}
          label="Materi atau topik pembelajaran"
          value={course.materials}
          onChange={(event) =>
            onChange(course.id, { materials: event.target.value })
          }
          placeholder="Contoh: normalisasi basis data, SQL, optimasi query…"
          hint="Sebutkan topik yang benar-benar diajarkan, bukan hanya judul mata kuliah."
          rows={3}
        />
        <TextAreaField
          id={`${baseId}-assessment`}
          label="Bentuk pembelajaran atau asesmen"
          value={course.assessment}
          onChange={(event) =>
            onChange(course.id, { assessment: event.target.value })
          }
          placeholder="Contoh: praktikum laboratorium, proyek kelompok, ujian tertulis…"
          hint="Praktikum, proyek, atau asesmen memberi sinyal penerapan kompetensi."
          rows={2}
        />
      </div>
    </article>
  );
}
