import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CheckCircle2,
  FileSpreadsheet,
  GitCompareArrows,
  ListChecks,
  Network,
  Radar,
  Sparkles,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardMockup } from "@/components/curri/DashboardMockup";
import { MarketingLayout, SiteNav } from "@/components/curri/MarketingLayout";
import { Blue, Ink, SectionHeading } from "@/components/curri/SectionHeading";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CurriMap — Measure how job-ready your curriculum is" },
      {
        name: "description",
        content:
          "Map your course, bootcamp or e-learning curriculum to the O*NET ontology and get an alignment score, skill gaps and recommendations.",
      },
      {
        property: "og:title",
        content: "CurriMap — Measure how job-ready your curriculum is",
      },
      {
        property: "og:description",
        content:
          "Map curricula to O*NET skills, tasks and technologies and see exactly where they fall short.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const steps = [
  {
    t: ["Describe", "Your Program"],
    d: "Add modules, hours and depth, or paste a syllabus. Bootcamps, courses and e-learning all work.",
    i: Upload,
  },
  {
    t: ["Pick Target", "Occupations"],
    d: "Choose the O*NET occupation your graduates should be ready for.",
    i: ListChecks,
  },
  {
    t: ["Review the", "Mapping"],
    d: "CurriMap links every topic to O*NET skills, knowledge, tasks and tools. Confirm or edit each match.",
    i: Network,
  },
  {
    t: ["Get Your", "Score"],
    d: "See your alignment score, the gaps that matter most, and what to add next.",
    i: Radar,
  },
];

function Landing() {
  return (
    <MarketingLayout>
      <section className="bg-hero relative pb-20">
        <SiteNav />
        <div className="px-5 pt-10 text-center md:px-10 md:pt-16">
          <h1 className="animate-fade-up mx-auto max-w-4xl text-4xl font-extrabold leading-[1.05] md:text-6xl">
            <Blue>Measure</Blue> How Job-Ready Your Curriculum Really Is
          </h1>
          <p className="animate-fade-up mx-auto mt-6 max-w-2xl text-sm text-muted-foreground [animation-delay:120ms] md:text-base">
            Enter the skills, tasks and tools your program teaches. CurriMap
            maps them to the O*NET occupational ontology and scores how well
            your graduates match real jobs.
          </p>
          <div className="animate-fade-up mt-8 flex flex-col items-center justify-center gap-4 [animation-delay:220ms] sm:flex-row">
            <Button asChild variant="hero" size="xl">
              <Link to="/evaluate">Evaluate a Curriculum</Link>
            </Button>
            <p className="flex max-w-xs items-start gap-2 text-left text-xs text-muted-foreground">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              Free to try with sample programs. No account needed to explore the
              ontology.
            </p>
          </div>
        </div>
        <DashboardMockup />
      </section>

      <section className="border-y border-border px-5 py-6 md:px-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xs text-sm text-muted-foreground">
            Built for bootcamps, universities and e-learning teams designing
            job-relevant programs.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
            {[
              ["40", "O*NET occupations"],
              ["837", "task statements"],
              ["6,440", "competencies IM/LV"],
            ].map(([a, b], i) => (
              <div
                key={a}
                className={`flex items-center gap-2 ${i ? "md:border-l md:border-border md:pl-6" : ""}`}
              >
                <Badge variant="step">{a}</Badge>
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-20 md:px-10">
        <SectionHeading sub="From syllabus to evidence-based score, grounded in the same occupational data employers and governments use.">
          <Ink>The 4-Step Path</Ink> to a <Ink>Job-Aligned</Ink> Curriculum
        </SectionHeading>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <div
              key={i}
              className="animate-fade-up"
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <Badge variant="step" className="mb-3">
                Step {i + 1}
              </Badge>
              <div className="hover-lift flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-soft">
                <h3 className="text-base font-bold">
                  {s.t[0]}{" "}
                  <span className="text-muted-foreground">{s.t[1]}</span>
                </h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">
                  {s.d}
                </p>
                <span className="mx-auto mt-6 grid size-11 place-items-center rounded-xl border border-border bg-surface text-primary">
                  <s.i className="size-5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 pb-20 md:px-10">
        <SectionHeading sub="Most curricula look complete on paper. CurriMap shows which job requirements they quietly miss.">
          <Ink>Close the</Ink> Skill Gaps <Ink>That Hold Graduates Back</Ink>
        </SectionHeading>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <BentoCard
            title="Ontology-Based Mapping"
            text="Every topic is linked to O*NET skills, knowledge areas, detailed work activities and technologies."
          >
            <div className="space-y-2">
              {[
                ["Python", "Technology", "98%"],
                ["Unit testing", "Quality Control Analysis", "88%"],
                ["Capstone", "Complex Problem Solving", "84%"],
              ].map(([a, b, c]) => (
                <div
                  key={a}
                  className="flex items-center gap-2 rounded-lg border border-border bg-card px-2 py-1.5 text-[11px]"
                >
                  <span className="font-medium">{a}</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="flex-1 truncate text-muted-foreground">
                    {b}
                  </span>
                  <Badge variant="success" className="px-1.5 py-0 text-[9px]">
                    {c}
                  </Badge>
                </div>
              ))}
            </div>
          </BentoCard>
          <BentoCard
            highlight
            title="Instant Alignment Score"
            text="A transparent 0–100 score weighted by O*NET importance and level, for every target occupation."
          >
            <div className="rounded-xl bg-card p-3 text-foreground">
              {[
                ["Skills", 78],
                ["Core tasks", 86],
                ["Knowledge", 64],
                ["Technology", 90],
              ].map(([n, v]) => (
                <div key={n} className="mb-2 flex items-center gap-2 last:mb-0">
                  <span className="w-20 text-[11px] text-muted-foreground">
                    {n}
                  </span>
                  <div className="h-2 flex-1 rounded-full bg-primary-soft">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${v}%` }}
                    />
                  </div>
                  <span className="w-7 text-right text-[11px] font-semibold">
                    {v}
                  </span>
                </div>
              ))}
            </div>
          </BentoCard>
          <BentoCard
            title="Actionable Recommendations"
            text="Know exactly which modules to add, deepen or trim, ranked by impact on job readiness."
          >
            <div className="space-y-2">
              {[
                ["Add a module on Systems Analysis", "High"],
                ["Deepen Quality Control to level 4", "Medium"],
                ["Introduce Docker, Kubernetes", "Low"],
              ].map(([a, b]) => (
                <div
                  key={a}
                  className="flex items-center gap-2 rounded-lg border border-border bg-card px-2 py-1.5 text-[11px]"
                >
                  <Sparkles className="size-3 shrink-0 text-primary" />
                  <span className="flex-1 truncate">{a}</span>
                  <Badge
                    variant={
                      b === "High"
                        ? "danger"
                        : b === "Medium"
                          ? "warning"
                          : "muted"
                    }
                    className="px-1.5 py-0 text-[9px]"
                  >
                    {b}
                  </Badge>
                </div>
              ))}
            </div>
          </BentoCard>
          <BentoCard
            className="md:col-span-2"
            title="Curriculum × Skill Heatmap"
            text="See which module teaches what, and how deeply, against the occupation's required level."
          >
            <div className="grid grid-cols-6 gap-1">
              {Array.from({ length: 24 }).map((_, i) => {
                const v = [
                  0.9, 0.2, 0.6, 0, 0.4, 0.8, 0.3, 0.7, 0, 0.5, 0.9, 0.1, 0.6,
                  0.4, 0.8, 0.2, 0.5, 0.7, 0.1, 0.9, 0.3, 0, 0.6, 0.4,
                ][i]!;
                return (
                  <div
                    key={i}
                    className="h-6 rounded-md bg-primary"
                    style={{ opacity: 0.08 + v * 0.92 }}
                  />
                );
              })}
            </div>
          </BentoCard>
          <BentoCard
            title="Compare Programs"
            text="Benchmark several curricula against the same occupation side by side."
          >
            <div className="flex items-end justify-center gap-3 pt-2">
              {[64, 82, 56].map((v, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-10 rounded-t-lg ${i === 1 ? "bg-primary" : "bg-primary-soft"}`}
                    style={{ height: v }}
                  />
                  <GitCompareArrows className="size-3 text-muted-foreground" />
                </div>
              ))}
            </div>
          </BentoCard>
        </div>
      </section>

      <section className="px-5 pb-20 md:px-10">
        <div className="bg-gradient-banner relative overflow-hidden rounded-3xl px-6 py-12 text-center text-primary-foreground md:px-12">
          <FileSpreadsheet className="mx-auto size-8 opacity-80" />
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold md:text-4xl">
            Turn your syllabus into evidence of job readiness
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm opacity-85">
            Start with one of our sample programs or enter your own in about ten
            minutes.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="secondary">
              <Link to="/evaluate">Start an Evaluation</Link>
            </Button>
            <Button asChild size="lg" variant="glass">
              <Link to="/explorer">Explore the Ontology</Link>
            </Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}

function BentoCard({
  title,
  text,
  children,
  highlight = false,
  className = "",
}: {
  title: string;
  text: string;
  children: React.ReactNode;
  highlight?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`hover-lift flex flex-col overflow-hidden rounded-3xl border p-6 ${
        highlight
          ? "bg-gradient-primary border-transparent text-primary-foreground shadow-glow"
          : "border-border bg-surface"
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-lg font-bold leading-tight">{title}</h3>
        <span
          className={`grid size-7 shrink-0 place-items-center rounded-lg border ${highlight ? "border-primary-foreground/40" : "border-border bg-card"}`}
        >
          <ArrowUpRight className="size-3.5" />
        </span>
      </div>
      <p
        className={`mt-2 text-sm ${highlight ? "opacity-85" : "text-muted-foreground"}`}
      >
        {text}
      </p>
      <div
        className={`mt-6 rounded-2xl p-3 ${highlight ? "bg-primary-foreground/10" : "bg-grid-soft bg-card/60"}`}
      >
        {children}
      </div>
    </div>
  );
}
