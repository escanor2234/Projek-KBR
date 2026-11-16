import { ArrowRight, BookOpen, CheckCircle2, Sparkles } from "lucide-react";
import { LinkButton } from "../ui/Button";
import { Reveal } from "../ui/Reveal";
import { KnowledgeDiagram } from "./KnowledgeDiagram";
import { catalogStats } from "../../lib/catalogSummary";

const stats = catalogStats();

export function Hero() {
  return (
    <section id="home" className="scroll-mt-24 pt-12 pb-16 sm:pt-20 sm:pb-24">
      <div className="container-page grid items-center gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-16">
        <Reveal>
          <p className="eyebrow">
            <span className="inline-block size-2 rounded-full bg-accent" />
            Kurikulum Berbasis Pengetahuan
          </p>

          <h1 className="mt-5 font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-navy sm:text-5xl lg:text-[3.4rem]">
            Ubah pengetahuan menjadi{" "}
            <span className="relative inline-block sm:whitespace-nowrap">
              <span className="relative z-10">kurikulum terstruktur.</span>
              <span
                className="absolute inset-x-0 bottom-1 z-0 h-3 rounded-sm bg-accent/45 sm:bottom-1.5 sm:h-4"
                aria-hidden="true"
              />
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Pendekatan berbasis pengetahuan untuk menata informasi pendidikan dan
            menghasilkan wawasan kurikulum yang terstruktur — dengan bobot
            kompetensi, bukti pembelajaran, dan kesenjangan yang dapat
            dijelaskan.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <LinkButton
              to="/app"
              size="lg"
              icon={<Sparkles className="size-4.5" aria-hidden="true" />}
            >
              Coba Sekarang
              <ArrowRight className="ml-1 size-4" aria-hidden="true" />
            </LinkButton>
            <a
              href="#about"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 text-sm font-semibold text-navy transition-colors hover:border-blue hover:bg-slate-50"
            >
              Pelajari Lebih Lanjut
            </a>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white py-4">
            <div className="px-4 text-center sm:px-5">
              <dt className="text-[0.65rem] font-semibold tracking-wide text-muted uppercase">
                Profil IT
              </dt>
              <dd className="mt-1 font-display text-xl font-bold text-navy">
                {stats.total}
              </dd>
            </div>
            <div className="px-4 text-center sm:px-5">
              <dt className="text-[0.65rem] font-semibold tracking-wide text-muted uppercase">
                Sumber data
              </dt>
              <dd className="mt-1 font-display text-xl font-bold text-navy">
                ESCO + O*NET
              </dd>
            </div>
            <div className="px-4 text-center sm:px-5">
              <dt className="text-[0.65rem] font-semibold tracking-wide text-muted uppercase">
                Aturan inferensi
              </dt>
              <dd className="mt-1 font-display text-xl font-bold text-navy">R1–R6</dd>
            </div>
          </dl>
        </Reveal>

        <Reveal delay={120}>
          <div className="relative">
            <div className="card-surface relative overflow-hidden p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-navy/5 text-navy">
                    <BookOpen className="size-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-navy">
                      Alur pengetahuan
                    </p>
                    <p className="text-xs text-muted">
                      Dari pekerjaan ke bukti kurikulum
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide text-muted uppercase">
                  Ringkasan
                </span>
              </div>
              <KnowledgeDiagram />
            </div>

            <div className="absolute -bottom-4 -left-3 hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-soft sm:flex lg:-left-6">
              <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" />
              <span className="text-xs font-semibold text-navy">
                Setiap skor punya bukti
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
