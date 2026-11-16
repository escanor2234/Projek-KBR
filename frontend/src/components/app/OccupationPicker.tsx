import { BadgeInfo, Database, Layers3, ShieldAlert } from "lucide-react";
import { occupationsBySource, getSourceMeta } from "../../lib/catalog";
import { occupationKey } from "../../lib/occupationKey";
import type { Occupation, OccupationSource } from "../../types/evaluation";
import { Badge } from "../ui/Feedback";
import { SelectField } from "../ui/Field";

export function OccupationPicker({
  value,
  selected,
  error,
  onChange,
}: {
  value: string;
  selected: Occupation | undefined;
  error?: string;
  onChange: (key: string) => void;
}) {
  return (
    <div>
      <SelectField
        id="occupation"
        label="Pekerjaan target"
        required
        value={value}
        error={error}
        onChange={(event) => onChange(event.target.value)}
        hint="Pilih satu pekerjaan IT. Profil ESCO dan O*NET disajikan terpisah agar tidak menggabungkan konsep yang belum tervalidasi."
      >
        <option value="">Pilih pekerjaan IT…</option>
        {(["ONET", "ESCO"] as OccupationSource[]).map((source) => {
          const meta = getSourceMeta(source);
          return (
            <optgroup
              key={source}
              label={`${meta.label} ${meta.version} — ${meta.label === "O*NET" ? "Importance tersedia" : "relasi essential/optional"}`}
            >
              {occupationsBySource(source).map((occupation) => (
                <option key={occupationKey(occupation)} value={occupationKey(occupation)}>
                  {occupation.title} ({occupation.id})
                </option>
              ))}
            </optgroup>
          );
        })}
      </SelectField>

      {selected ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-canvas p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={selected.source === "ONET" ? "navy" : "blue"}>
              {selected.source === "ONET" ? "O*NET" : "ESCO"}
            </Badge>
            <span className="font-mono text-[0.6875rem] text-muted">
              {selected.id}
            </span>
            {selected.jobZone ? (
              <Badge tone="slate">Job Zone {selected.jobZone}</Badge>
            ) : (
              <Badge tone="slate">ISCO {selected.groupCode}</Badge>
            )}
          </div>

          <h3 className="mt-3 font-display text-base font-bold text-navy">
            {selected.title}
          </h3>
          <p className="mt-2 line-clamp-4 text-xs leading-6 text-slate-600">
            {selected.description}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
              <p className="flex items-center gap-1.5 text-[0.625rem] font-semibold tracking-wide text-muted uppercase">
                <Layers3 className="size-3.5" aria-hidden="true" />
                Kompetensi
              </p>
              <p className="mt-1 font-display text-sm font-bold text-navy">
                {selected.requirements.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
              <p className="flex items-center gap-1.5 text-[0.625rem] font-semibold tracking-wide text-muted uppercase">
                <Database className="size-3.5" aria-hidden="true" />
                {selected.source === "ONET" ? "Hot tech" : "Essential"}
              </p>
              <p className="mt-1 font-display text-sm font-bold text-navy">
                {selected.source === "ONET"
                  ? selected.technologies.filter((item) => item.hot).length
                  : selected.requirements.filter(
                      (item) => item.relation === "essential",
                    ).length}
              </p>
            </div>
            <div className="col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 sm:col-span-1">
              <p className="flex items-center gap-1.5 text-[0.625rem] font-semibold tracking-wide text-muted uppercase">
                <BadgeInfo className="size-3.5" aria-hidden="true" />
                Dasar bobot
              </p>
              <p className="mt-1 text-[0.6875rem] leading-4 font-semibold text-navy">
                {selected.source === "ONET"
                  ? "Importance dinormalisasi"
                  : "Essential 1,0 · Optional 0,6"}
              </p>
            </div>
          </div>

          <p className="mt-3 flex items-start gap-1.5 text-[0.6875rem] leading-5 text-muted">
            <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Pemetaan occupation–competency berstatus UNVERIFIED dan belum
            divalidasi pakar.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-3 text-xs leading-6 text-muted">
          <BadgeInfo className="mt-1 size-4 shrink-0 text-blue" aria-hidden="true" />
          Pilih pekerjaan untuk melihat ID sumber, jumlah kompetensi, dan dasar
          pembobotan yang akan dipakai.
        </div>
      )}
    </div>
  );
}
