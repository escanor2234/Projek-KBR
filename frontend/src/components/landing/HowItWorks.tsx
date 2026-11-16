import { Cpu, FileText, LayoutDashboard } from "lucide-react";
import { Reveal } from "../ui/Reveal";

const steps = [
  {
    number: "01",
    icon: FileText,
    title: "Berikan Input",
    description:
      "Pilih pekerjaan IT target, lalu masukkan nama program studi, mata kuliah, SKS, CPL, CPMK, RPS, materi, dan bentuk asesmen yang tersedia.",
    detail: "Semakin lengkap bukti, semakin tinggi kepercayaan hasil.",
  },
  {
    number: "02",
    icon: Cpu,
    title: "Proses Pengetahuan",
    description:
      "Sistem menormalkan bobot kebutuhan, mencocokkan bukti kurikulum, menerapkan aturan R1–R6, lalu menghitung cakupan berbobot dan kesenjangan.",
    detail: "Aturan dan bobot tetap terpisah dari bukti pembelajaran.",
  },
  {
    number: "03",
    icon: LayoutDashboard,
    title: "Lihat Hasil",
    description:
      "Terima laporan terstruktur berisi WCR, status per kompetensi, bukti, kesenjangan kritis, rekomendasi, dan catatan validasi.",
    detail: "Hasil dapat disalin atau diunduh sebagai Markdown.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 py-16 sm:py-24">
      <div className="container-page">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow justify-center">
            <span className="inline-block size-2 rounded-full bg-accent" />
            Cara Kerja
          </p>
          <h2 className="section-title">Tiga langkah yang dapat ditelusuri</h2>
          <p className="section-description mx-auto">
            Dari data pekerjaan sampai laporan evaluasi, setiap tahap menjaga
            pemisahan antara kebutuhan industri dan bukti pembelajaran.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.number} delay={index * 90}>
                <article className="card-surface relative h-full p-6 transition-transform duration-200 hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-navy/5 text-navy">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-2xl font-extrabold text-slate-200">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-navy">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-slate-600">
                    {step.description}
                  </p>
                  <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-relaxed text-muted">
                    {step.detail}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={120}>
          <div className="mt-8 flex flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold text-navy">
              Prinsip yang dipertahankan
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                "Explainability",
                "Traceability",
                "No false certainty",
                "Human-in-the-loop",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-slate-200 bg-canvas px-3 py-1 text-xs font-medium text-slate-600"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
