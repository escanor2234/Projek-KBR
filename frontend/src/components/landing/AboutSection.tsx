import {
  CheckCircle2,
  Database,
  ShieldCheck,
  Target,
} from "lucide-react";
import { Reveal } from "../ui/Reveal";

const benefits = [
  {
    icon: Target,
    title: "Cakupan yang terukur",
    description:
      "Mengubah kebutuhan kompetensi menjadi skor cakupan berbobot, bukan sekadar daftar mata kuliah.",
  },
  {
    icon: Database,
    title: "Sumber yang terlacak",
    description:
      "Setiap kebutuhan kompetensi membawa ID sumber, versi dataset, dan status validasi pemetaan.",
  },
  {
    icon: ShieldCheck,
    title: "Keputusan yang dapat diaudit",
    description:
      "Alasan, bukti, dan aturan inferensi disimpan agar hasil dapat ditinjau kembali oleh pakar.",
  },
];

export function AboutSection() {
  return (
    <section id="about" className="scroll-mt-24 border-y border-slate-200/80 bg-white py-16 sm:py-24">
      <div className="container-page">
        <Reveal className="max-w-3xl">
          <p className="eyebrow">
            <span className="inline-block h-px w-6 bg-accent" />
            Tentang Proyek
          </p>
          <h2 className="section-title">Tentang Proyek Ini</h2>
          <p className="section-description">
            Knowledge-Based Curriculum adalah sistem pakar untuk mengevaluasi
            keselarasan kurikulum akademik dengan kebutuhan kompetensi pekerjaan
            di bidang Information Technology. Sistem ini menilai kurikulum, bukan
            kesiapan atau kemampuan individu mahasiswa.
          </p>
        </Reveal>

        <div className="mt-12 max-w-3xl">
          <Reveal>
            <div className="space-y-5 text-sm leading-7 text-slate-600 sm:text-base">
              <p>
                Kebutuhan kompetensi diambil dari{" "}
                <strong className="font-semibold text-navy">O*NET</strong>,
                termasuk ukuran Importance dan Level.
                Bukti pembelajaran dari kurikulum — CPL, CPMK, RPS, materi, dan
                asesmen — dipetakan ke kebutuhan tersebut menggunakan aturan yang
                dapat dijelaskan.
              </p>
              <p>
                Hasilnya berupa Weighted Coverage Rate (WCR), daftar kompetensi
                yang tercakup atau belum, kesenjangan kritis, dan rekomendasi
                yang terhubung langsung ke bukti. Sistem tidak memberi kepastian
                palsu: data yang tidak tersedia dibedakan dari kompetensi yang
                benar-benar tidak tercakup.
              </p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {benefits.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="rounded-2xl border border-slate-200 bg-canvas p-4"
                  >
                    <Icon className="size-5 text-blue" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold text-navy">
                      {benefit.title}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      {benefit.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
              {[
                "Bobot pekerjaan berbeda dari intensitas SKS.",
                "Kemiripan kata kunci hanya menghasilkan kandidat.",
                "Rubrik cakupan perlu divalidasi dosen/pakar.",
                "WCR bukan probabilitas diterima kerja.",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  <p className="text-xs leading-relaxed text-slate-600">{item}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
