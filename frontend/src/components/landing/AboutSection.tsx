import {
  ArrowUpRight,
  CheckCircle2,
  Database,
  ShieldCheck,
  Target,
  UserRound,
} from "lucide-react";
import { site } from "../../content/site";
import { Badge } from "../ui/Feedback";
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
  const initials = site.developer.name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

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

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <Reveal>
            <div className="space-y-5 text-sm leading-7 text-slate-600 sm:text-base">
              <p>
                Kebutuhan kompetensi diambil dari klasifikasi{" "}
                <strong className="font-semibold text-navy">ESCO</strong> dan
                ukuran kepentingan{" "}
                <strong className="font-semibold text-navy">O*NET</strong>.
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

          <Reveal delay={100}>
            <div className="card-surface p-6 sm:p-7">
              <div className="flex items-start gap-4">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-navy font-display text-xl font-bold text-white ring-4 ring-accent/30">
                  {initials || <UserRound className="size-6" aria-hidden="true" />}
                </div>
                <div className="min-w-0">
                  <Badge tone="blue">Tentang Saya</Badge>
                  <h3 className="mt-2 font-display text-lg font-bold text-navy">
                    {site.developer.name}
                  </h3>
                  <p className="text-sm text-muted">{site.developer.role}</p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-7 text-slate-600">
                {site.developer.bio}
              </p>

              <div className="mt-5 rounded-2xl border border-slate-200 bg-canvas p-4">
                <p className="text-[0.6875rem] font-semibold tracking-[0.14em] text-navy uppercase">
                  Kontribusi pada proyek
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {site.developer.contribution}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {site.developer.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy transition hover:border-blue hover:bg-blue/5"
                  >
                    {link.label}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
