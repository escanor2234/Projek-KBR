import { createFileRoute, Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MarketingLayout, SiteNav } from "@/components/curri/MarketingLayout";
import { Blue, Ink, SectionHeading } from "@/components/curri/SectionHeading";

export const Route = createFileRoute("/methodology")({
  head: () => ({
    meta: [
      { title: "Metodologi — KBR" },
      {
        name: "description",
        content:
          "Bagaimana KBR memetakan task ke kompetensi O*NET dan menghitung cakupan (WCR) serta gap kedalaman (SWRL).",
      },
    ],
  }),
  component: Methodology,
});

const elements = [
  [
    "Occupations",
    "40 pekerjaan teknologi O*NET (15-xxxx.00) dengan deskripsi dan kode SOC.",
  ],
  [
    "Competencies IM/LV",
    "Essential Skill, Transferable Skill, Knowledge, Ability, dan Work Activity dengan Importance (IM) dan Level (LV).",
  ],
  [
    "Tasks",
    "Task per pekerjaan dengan Importance (IM), Relevance of Task (RT), dan tautan mapsToDWA.",
  ],
  [
    "Work Activities",
    "Hierarki GWA → IWA → DWA yang menghubungkan task ke aktivitas kerja.",
  ],
  [
    "Software",
    "Software dan tools pekerjaan, dengan flag hot technology dan in-demand.",
  ],
  [
    "Measurement scales",
    "Skala IM/LV/RT/DR/CX yang membobot elemen dalam ontologi SROIQ(D).",
  ],
];

const rules = [
  [
    "R1 MeetsDepthRequirement",
    "Coverage confirmed dan level course ≥ Level O*NET pekerjaan target.",
  ],
  ["R2 DepthGap", "Coverage confirmed, tetapi level course < Level O*NET."],
  [
    "R3 CriticalGap",
    "Kompetensi dengan Importance ≥ 4.0 yang belum tercakup (status-notFound).",
  ],
  [
    "R4 AddressesCriticalCompetency",
    "Course memiliki coverage confirmed pada kompetensi Importance ≥ 4.0.",
  ],
  [
    "R5 CriticalTask",
    "Task dengan Importance ≥ 4.0 dan Relevance of Task ≥ 60 — wajib menjadi modul praktik/asesmen.",
  ],
  [
    "R6 RequiredHotTechnology",
    "Tool yang in-demand dan berstatus hot technology — wajib disiapkan di lab/silabus, ditautkan lewat requiresHotTool.",
  ],
];

const rubric = [
  [
    "0,75",
    "Tercakup (COVERED)",
    "Task ontologi mencapai kompetensi + tool + level ≥ 4.",
  ],
  [
    "0,50",
    "Sebagian (PARTIAL)",
    "Task ontologi mencapai kompetensi + tool ATAU level ≥ 4.",
  ],
  [
    "0,25",
    "Sebagian (PARTIAL)",
    "Task ontologi mencapai kompetensi, atau hanya kandidat leksikal.",
  ],
  ["0", "Belum tercakup (NOT_COVERED)", "Tidak ada task yang relevan."],
];

function Methodology() {
  return (
    <MarketingLayout>
      <section className="bg-hero pb-16">
        <SiteNav />
        <div className="px-5 pt-10 text-center md:px-10">
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-[1.05] md:text-5xl">
            Skor <Blue>Transparan</Blue> Berbasis O*NET
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm text-muted-foreground md:text-base">
            Setiap angka tertelusur ke ontologi O*NET dan aturan SWRL, sehingga
            dapat dipertahankan di depan asesor, mitra, dan mahasiswa.
          </p>
        </div>
      </section>

      <section className="px-5 py-16 md:px-10">
        <SectionHeading>
          <Ink>Elemen Ontologi</Ink> yang Dipakai
        </SectionHeading>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {elements.map(([t, d]) => (
            <div
              key={t}
              className="rounded-2xl border border-border bg-surface p-5"
            >
              <h3 className="font-bold">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 pb-16 md:px-10">
        <SectionHeading sub="Task input dipetakan ke Task O*NET, lalu kompetensinya diinferensi melalui jalur DWA → GWA → relatedToWorkActivity.">
          <Ink>Dari Task</Ink> ke <Ink>Kompetensi</Ink>
        </SectionHeading>
        <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-border bg-card p-5 font-mono text-xs text-muted-foreground shadow-soft">
          <p>?task :mapsToDWA ?dwa .</p>
          <p>?dwa :isPartOf ?iwa . ?iwa :isPartOf ?gwa .</p>
          <p>?kompetensi :relatedToWorkActivity ?gwa .</p>
        </div>
        <p className="mx-auto mt-4 max-w-3xl text-sm text-muted-foreground">
          Skill, ability, dan work style terhubung ke aktivitas kerja (GWA);
          task terhubung ke GWA yang sama lewat DWA. Knowledge tidak terhubung
          lewat GWA, sehingga dilaporkan terpisah (tidak diinferensi dari task).
        </p>
      </section>

      <section className="px-5 pb-16 md:px-10">
        <SectionHeading sub="w_i = IM_i / Σ IM; C_i mengikuti rubrik bukti task/tool/level.">
          <Ink>Rumus</Ink> Weighted Coverage Rate
        </SectionHeading>
        <div className="mx-auto mt-10 max-w-3xl space-y-3">
          <div className="rounded-2xl border border-border bg-card p-4 text-center font-mono text-sm shadow-soft">
            WCR = (Σ w_i × C_i) / (Σ w_i) × 100%
          </div>
          {rubric.map(([score, status, detail]) => (
            <div
              key={score}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft"
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-gradient-primary text-lg font-extrabold text-primary-foreground">
                {score}
              </span>
              <div>
                <p className="font-semibold">{status}</p>
                <p className="text-sm text-muted-foreground">{detail}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-4 max-w-3xl text-sm text-muted-foreground">
          Skor 1,00 tidak diberikan otomatis karena kedalaman terhadap target
          Level belum diverifikasi pakar. Pemetaan occupation–competency
          berstatus UNVERIFIED.
        </p>
      </section>

      <section className="px-5 pb-16 md:px-10">
        <SectionHeading sub="Kedalaman dan gap dihitung oleh aturan SWRL yang dievaluasi Pellet.">
          <Ink>Aturan</Ink> SWRL <Ink>R1–R6</Ink>
        </SectionHeading>
        <div className="mx-auto mt-10 max-w-3xl space-y-3">
          {rules.map(([t, d]) => (
            <div
              key={t}
              className="flex items-start gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft"
            >
              <Badge variant="step" className="mt-0.5 shrink-0">
                {t.split(" ")[0]}
              </Badge>
              <div>
                <p className="font-semibold">{t}</p>
                <p className="text-sm text-muted-foreground">{d}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Button asChild variant="hero" size="lg">
            <Link to="/evaluate">Coba pada kurikulum Anda</Link>
          </Button>
        </div>
      </section>
    </MarketingLayout>
  );
}
