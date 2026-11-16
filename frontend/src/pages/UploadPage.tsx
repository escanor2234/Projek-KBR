import { useEffect, useMemo, useState } from "react";
import { Check, FileUp, LoaderCircle, Play, Save, ShieldCheck, TriangleAlert } from "lucide-react";
import { MarkdownReport } from "../components/output/MarkdownReport";

type Profile = { id: string; label: string; degree: string; roles: string[] };

type Mapping = {
  courseId: string;
  courseName: string;
  elementId: string | null;
  software?: string;
  elementLabel: string;
  score: number;
  field: string;
  page: number | null;
  quote: string;
  status: "Accepted" | "Rejected" | "PendingReview";
};

type Analysis = {
  analysisId: string;
  file: string;
  pages: number;
  courses: number;
  adapter: string;
  sample?: { code: string; name: string; sks: number; page: number }[];
};

const ROLE_LABEL: Record<string, string> = {
  "15-1252.00": "Software Developers",
  "15-1211.00": "Computer Systems Analysts",
  "15-1242.00": "Database Administrators",
  "15-1212.00": "Information Security Analysts",
  "15-2051.00": "Data Scientists",
  "15-2051.01": "Business Intelligence Analysts",
  "15-1244.00": "Network and Computer Systems Administrators",
  "15-2041.00": "Statisticians",
};

export function UploadPage() {
  const api = (import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [profileId, setProfileId] = useState("ProfilInformatika2024");
  const [role, setRole] = useState("15-1252.00");
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [courses, setCourses] = useState<unknown[]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [editText, setEditText] = useState("");
  const [mappings, setMappings] = useState<Mapping[]>([]);
  const [result, setResult] = useState<{ verdict: string; metrics: Record<string, number | null> } | null>(null);
  const [report, setReport] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [onlyPending, setOnlyPending] = useState(true);

  useEffect(() => {
    fetch(`${api}/api/profiles`)
      .then((r) => r.json())
      .then((data: Profile[]) => {
        setProfiles(data);
        const first = data.find((p) => p.id === profileId) ?? data[0];
        if (first) {
          setProfileId(first.id);
          setRole(first.roles[0]);
        }
      })
      .catch(() => setError("Backend belum berjalan. Jalankan: python -m backend.app"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const profile = profiles.find((p) => p.id === profileId);
  const counts = useMemo(() => {
    return mappings.reduce(
      (acc, m) => {
        acc[m.status] += 1;
        return acc;
      },
      { Accepted: 0, Rejected: 0, PendingReview: 0 },
    );
  }, [mappings]);

  const visible = useMemo(() => {
    const list = onlyPending
      ? mappings.filter((m) => m.status !== "Accepted")
      : mappings;
    return list.slice(0, 40);
  }, [mappings, onlyPending]);

  async function upload() {
    if (!file) {
      setError("Pilih berkas PDF terlebih dahulu.");
      return;
    }
    setBusy(true);
    setError("");
    setAnalysis(null);
    setMappings([]);
    setResult(null);
    setReport("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("profile", profileId);
      form.append("degree", profile?.degree ?? "DegreeS1");
      const res = await fetch(`${api}/api/analyses`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Unggah gagal.");
      setAnalysis(data);
      const full = await fetch(`${api}/api/analyses/${data.analysisId}`).then((r) => r.json());
      setCourses(full.courses ?? []);
      setEditText(JSON.stringify(full.courses ?? [], null, 2));
      setEditOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unggah gagal.");
    } finally {
      setBusy(false);
    }
  }

  async function saveExtraction() {
    if (!analysis) return;
    setBusy(true);
    setError("");
    try {
      const parsed = JSON.parse(editText);
      if (!Array.isArray(parsed)) throw new Error("JSON harus berupa array mata kuliah.");
      const res = await fetch(`${api}/api/analyses/${analysis.analysisId}/extraction`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courses: parsed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal menyimpan koreksi.");
      setCourses(parsed);
      setMappings([]);
      setReport("");
      setResult(null);
      setEditOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "JSON tidak valid.");
    } finally {
      setBusy(false);
    }
  }

  async function suggestMappings() {    if (!analysis) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${api}/api/analyses/${analysis.analysisId}/suggest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Usulan pemetaan gagal.");
      setMappings(data.mappings ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Usulan pemetaan gagal.");
    } finally {
      setBusy(false);
    }
  }

  async function saveMappings(): Promise<boolean> {
    if (!analysis) return false;
    const res = await fetch(`${api}/api/analyses/${analysis.analysisId}/mappings`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mappings }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Gagal menyimpan pemetaan.");
      return false;
    }
    return true;
  }

  async function run() {
    if (!analysis) return;
    setBusy(true);
    setError("");
    try {
      if (mappings.length > 0 && !(await saveMappings())) return;
      const res = await fetch(`${api}/api/analyses/${analysis.analysisId}/runs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roles: [role] }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Evaluasi gagal.");
      setResult(data.runs?.[0] ?? null);
      const rep = await fetch(`${api}/api/analyses/${analysis.analysisId}/report?role=${role}`);
      setReport(await rep.text());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Evaluasi gagal.");
    } finally {
      setBusy(false);
    }
  }

  function setStatus(index: number, status: Mapping["status"]) {
    setMappings((prev) => prev.map((m, i) => (i === index ? { ...m, status } : m)));
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-semibold tracking-[0.18em] text-blue uppercase">Analisis PDF</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">
          Unggah draft kurikulum
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
          Ekstrak mata kuliah dan CPMK, validasi pemetaan ke elemen O*NET, lalu jalankan
          aturan SWRL untuk menetapkan status cakupan dan verdict per peran.
        </p>

        {error ? (
          <div className="mt-6 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        ) : null}

        <section className="card-surface mt-8 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-navy">
              Program studi
              <select
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                value={profileId}
                onChange={(e) => {
                  setProfileId(e.target.value);
                  const p = profiles.find((x) => x.id === e.target.value);
                  if (p) setRole(p.roles[0]);
                }}
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-semibold text-navy">
              Peran target
              <select
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                {(profile?.roles ?? [role]).map((r) => (
                  <option key={r} value={r}>{ROLE_LABEL[r] ?? r}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-canvas px-4 py-4 text-sm text-slate-600">
            <FileUp className="size-5 text-blue" />
            <span>{file ? file.name : "Pilih PDF kurikulum atau RPS (berbasis teks)"}</span>
            <input
              type="file"
              accept="application/pdf"
              className="sr-only"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={upload}
              disabled={busy || !file}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-navy px-5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <FileUp className="size-4" />}
              Ekstrak PDF
            </button>
            <button
              type="button"
              onClick={suggestMappings}
              disabled={busy || !analysis}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-navy disabled:opacity-50"
            >
              Usulkan pemetaan
            </button>
            <button
              type="button"
              onClick={run}
              disabled={busy || !analysis}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-navy px-5 text-sm font-semibold text-navy disabled:opacity-50"
            >
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Play className="size-4" />}
              Jalankan evaluasi
            </button>
          </div>
        </section>

        {analysis ? (
          <section className="card-surface mt-6 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-navy">Hasil ekstraksi</h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                {analysis.courses} mata kuliah · {analysis.pages} halaman · {analysis.adapter}
              </span>
            </div>
            <ul className="mt-4 divide-y divide-slate-100 text-sm">
              {(analysis.sample ?? []).map((c) => (
                <li key={c.code} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span className="font-medium text-slate-700">{c.name}</span>
                  <span className="text-xs text-muted">{c.code} · {c.sks} SKS · hlm {c.page}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => {
                  setEditOpen((value) => !value);
                  setEditText(JSON.stringify(courses, null, 2));
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-navy"
              >
                {editOpen ? "Tutup koreksi" : "Koreksi ekstraksi"}
              </button>
              {editOpen ? (
                <div className="mt-3">
                  <textarea
                    className="h-56 w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    spellCheck={false}
                  />
                  <button
                    type="button"
                    onClick={saveExtraction}
                    disabled={busy}
                    className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-semibold text-white"
                  >
                    <Save className="size-3.5" /> Simpan koreksi
                  </button>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {mappings.length > 0 ? (
          <section className="card-surface mt-6 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-navy">Validasi pemetaan</h2>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">Accepted {counts.Accepted}</span>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">Pending {counts.PendingReview}</span>
                <label className="flex items-center gap-1.5 text-slate-600">
                  <input
                    type="checkbox"
                    checked={onlyPending}
                    onChange={(e) => setOnlyPending(e.target.checked)}
                  />
                  hanya belum diterima
                </label>
              </div>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-muted uppercase">
                  <tr>
                    <th className="py-2">Mata kuliah / bukti</th>
                    <th className="py-2">Elemen</th>
                    <th className="py-2 text-right">Skor</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visible.map((m, i) => {
                    const index = mappings.indexOf(m);
                    return (
                      <tr key={`${m.courseId}-${m.elementId}-${m.software}-${i}`} className="align-top">
                        <td className="py-2 pr-3">
                          <p className="font-medium text-slate-700">{m.courseName}</p>
                          <p className="mt-0.5 line-clamp-2 text-[0.6875rem] text-muted">
                            {m.field} · hlm {m.page ?? "—"} · “{m.quote.slice(0, 120)}”
                          </p>
                        </td>
                        <td className="py-2 pr-3 text-slate-700">{m.elementLabel}</td>
                        <td className="py-2 pr-3 text-right font-mono">{m.score.toFixed(2)}</td>
                        <td className="py-2">
                          <select
                            className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                            value={m.status}
                            onChange={(e) => setStatus(index, e.target.value as Mapping["status"])}
                          >
                            <option value="Accepted">Accepted</option>
                            <option value="PendingReview">PendingReview</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={saveMappings}
                disabled={busy}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-navy"
              >
                <Save className="size-3.5" /> Simpan validasi
              </button>
              <p className="flex items-center gap-1.5 text-xs text-muted">
                <Check className="size-3.5" />
                Hanya pemetaan Accepted yang dihitung sebagai bukti.
              </p>
            </div>
          </section>
        ) : null}

        {result ? (
          <section className="mt-6 grid gap-3 sm:grid-cols-5">
            <div className="card-surface p-4 sm:col-span-1">
              <p className="text-xs text-muted">Verdict</p>
              <p className="mt-1 font-display text-lg font-bold text-navy">{result.verdict}</p>
            </div>
            {Object.entries(result.metrics).slice(0, 4).map(([key, value]) => (
              <div key={key} className="card-surface p-4">
                <p className="text-xs uppercase text-muted">{key}</p>
                <p className="mt-1 font-display text-lg font-bold text-navy">
                  {value === null ? "—" : Number(value).toFixed(2)}
                </p>
              </div>
            ))}
          </section>
        ) : null}

        {report ? (
          <section className="card-surface mt-6 p-5 sm:p-7">
            <MarkdownReport markdown={report} />
          </section>
        ) : null}

        <p className="mt-6 flex items-start gap-2 text-xs text-muted">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
          Verdict bersifat relatif terhadap peran target. Pemetaan yang belum divalidasi
          tidak dihitung sebagai bukti cakupan.
        </p>
      </div>
    </div>
  );
}
