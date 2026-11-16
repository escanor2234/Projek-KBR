import { useRef, useState } from "react";
import {
  Check,
  ClipboardCopy,
  Download,
  FileSearch,
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import type { EvaluationResponse } from "../../types/evaluation";
import { Button } from "../ui/Button";
import { Alert, Badge, Spinner } from "../ui/Feedback";
import { MarkdownReport } from "./MarkdownReport";

type PanelStatus = "idle" | "loading" | "success" | "error";

function slug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function reportFilename(response: EvaluationResponse): string {
  const result = response.meta.result;
  if (!result) return "laporan-evaluasi-kurikulum.md";
  const occupation = slug(result.occupation.title) || "pekerjaan";
  const program = slug(result.curriculum.programName) || "kurikulum";
  return `evaluasi-${program}-${occupation}.md`;
}

async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const successful = document.execCommand("copy");
  document.body.removeChild(textarea);
  if (!successful) throw new Error("Gagal menyalin laporan.");
}

function downloadMarkdown(markdown: string, filename: string): void {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function ResultPanel({
  status,
  response,
  error,
  onRegenerate,
  onClear,
}: {
  status: PanelStatus;
  response: EvaluationResponse | null;
  error: string | null;
  onRegenerate: () => void;
  onClear: () => void;
}) {
  const [feedback, setFeedback] = useState("");
  const timerRef = useRef<number | null>(null);

  function announce(message: string) {
    setFeedback(message);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setFeedback(""), 3500);
  }

  async function handleCopy() {
    if (!response) return;
    try {
      await copyText(response.reportMarkdown);
      announce("Laporan berhasil disalin ke clipboard.");
    } catch {
      announce("Gagal menyalin laporan. Silakan unduh sebagai Markdown.");
    }
  }

  function handleDownload() {
    if (!response) return;
    downloadMarkdown(response.reportMarkdown, reportFilename(response));
    announce("Laporan Markdown diunduh.");
  }

  const success = status === "success" && response !== null;

  return (
    <section
      id="output"
      aria-labelledby="output-title"
      className="card-surface min-w-0 scroll-mt-24 p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/25 text-[#7a5a12]">
            <FileSearch className="size-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="output-title"
              className="font-display text-lg font-bold text-navy"
            >
              Hasil evaluasi
            </h2>
            <p className="mt-0.5 text-xs leading-5 text-muted">
              Laporan Markdown dengan struktur sesuai dokumentasi proyek.
            </p>
          </div>
        </div>

        {success ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCopy}
              icon={<ClipboardCopy className="size-3.5" aria-hidden="true" />}
            >
              Salin
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownload}
              icon={<Download className="size-3.5" aria-hidden="true" />}
            >
              Unduh
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onRegenerate}
              icon={<RefreshCw className="size-3.5" aria-hidden="true" />}
            >
              Ulangi
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={onClear}
              icon={<Trash2 className="size-3.5" aria-hidden="true" />}
            >
              Hapus
            </Button>
          </div>
        ) : null}
      </div>

      <p aria-live="polite" className="sr-only">
        {feedback}
      </p>
      {feedback ? (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
          <Check className="size-4 shrink-0" aria-hidden="true" />
          {feedback}
        </div>
      ) : null}

      {status === "idle" ? (
        <div className="flex flex-col items-center justify-center px-4 py-16 text-center sm:py-20">
          <div className="flex size-14 items-center justify-center rounded-2xl border border-slate-200 bg-canvas text-navy">
            <FileSearch className="size-6" aria-hidden="true" />
          </div>
          <h3 className="mt-5 font-display text-base font-bold text-navy">
            Belum ada hasil evaluasi
          </h3>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted">
            Lengkapi profil pekerjaan dan data kurikulum, lalu jalankan evaluasi.
            Laporan akan muncul di sini tanpa mengubah struktur keluaran yang
            ditetapkan dokumentasi.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {["WCR berbobot", "Status per kompetensi", "Critical gaps", "Rekomendasi"].map(
              (item) => (
                <Badge key={item} tone="slate">
                  {item}
                </Badge>
              ),
            )}
          </div>
        </div>
      ) : null}

      {status === "loading" ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center px-4 py-16 text-center sm:py-20"
        >
          <LoaderCircle
            className="size-8 animate-spin text-blue"
            aria-hidden="true"
          />
          <h3 className="mt-5 font-display text-base font-bold text-navy">
            Menjalankan aturan inferensi
          </h3>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted">
            Menormalkan bobot, mencocokkan bukti kurikulum, menerapkan R1–R6, dan
            menghitung WCR. Mohon tunggu sebentar.
          </p>
          <div className="mt-4">
            <Spinner label="Memproses evaluasi…" />
          </div>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="py-8">
          <Alert tone="error" title="Evaluasi gagal diproses">
            {error ??
              "Terjadi kesalahan saat memproses evaluasi. Tidak ada laporan yang dihasilkan."}
          </Alert>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              onClick={onRegenerate}
              icon={<RefreshCw className="size-4" aria-hidden="true" />}
            >
              Coba lagi
            </Button>
            <p className="text-xs text-muted">
              Aplikasi tidak menampilkan hasil palsu ketika pemrosesan gagal.
            </p>
          </div>
        </div>
      ) : null}

      {success ? (
        <div className="pt-5">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <Badge tone={response.meta.engine === "api" ? "green" : "amber"}>
              {response.meta.engine === "api"
                ? "API backend"
                : "Demo lokal (bukan API)"}
            </Badge>
            <span className="text-[0.6875rem] text-muted">
              Dihasilkan{" "}
              {new Intl.DateTimeFormat("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(response.meta.generatedAt))}
            </span>
            <span className="inline-flex items-center gap-1 text-[0.6875rem] text-muted">
              <ShieldAlert className="size-3.5" aria-hidden="true" />
              Validasi pemetaan: UNVERIFIED
            </span>
          </div>

          {response.meta.warnings.length > 0 ? (
            <details className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
              <summary className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-amber-900">
                <TriangleAlert className="size-4" aria-hidden="true" />
                Peringatan ({response.meta.warnings.length})
              </summary>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-6 text-amber-900">
                {response.meta.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </details>
          ) : null}

          <MarkdownReport markdown={response.reportMarkdown} />
        </div>
      ) : null}
    </section>
  );
}
