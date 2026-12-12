import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, FilePlus2, Flame } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/curri/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api/client";
import type { Competency, OccupationDetail } from "@/lib/api/types";

export const Route = createFileRoute("/explorer/$code")({
  head: () => ({ meta: [{ title: "Occupation — KBR" }] }),
  component: OccupationPage,
});

const tabCls =
  "rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground";
const fmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

function OccupationPage() {
  const { code } = Route.useParams();
  const [detail, setDetail] = useState<OccupationDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .occupation(code)
      .then(setDetail)
      .catch((err) =>
        setError(err instanceof Error ? err.message : String(err)),
      );
  }, [code]);

  if (error) {
    return (
      <AppShell>
        <p className="text-muted-foreground">{error}</p>
        <Link to="/explorer" className="mt-3 inline-block text-primary">
          Kembali ke explorer
        </Link>
      </AppShell>
    );
  }

  if (!detail) {
    return (
      <AppShell>
        <p className="text-muted-foreground">Memuat…</p>
      </AppShell>
    );
  }

  const occ = detail.occupation;
  const competencies = detail.competencies;
  const grouped = groupByKind(competencies);

  return (
    <AppShell>
      <Link
        to="/explorer"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Ontology Explorer
      </Link>

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft xl:col-span-3">
          <p className="font-mono text-xs text-muted-foreground">
            O*NET-SOC {occ.code}
          </p>
          <h1 className="mt-1 text-3xl font-bold">{occ.label}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {occ.description}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge variant="step">{competencies.length} kompetensi IM/LV</Badge>
            <Badge variant="soft">{detail.tasks.length} task</Badge>
            <Badge variant="soft">{detail.software.length} software</Badge>
          </div>
          <Button asChild variant="hero" className="mt-6">
            <Link to="/evaluate" search={{ occupation: occ.code }}>
              <FilePlus2 /> Evaluasi kurikulum untuk pekerjaan ini
            </Link>
          </Button>
        </div>
        <div className="rounded-3xl border border-border bg-card p-4 shadow-soft xl:col-span-2">
          <p className="px-2 text-sm font-semibold">Peta hubungan</p>
          <RelationGraph detail={detail} />
        </div>
      </div>

      <Tabs defaultValue="competencies" className="mt-6">
        <TabsList className="rounded-full bg-card p-1 shadow-soft">
          <TabsTrigger value="competencies" className={tabCls}>
            Kompetensi
          </TabsTrigger>
          <TabsTrigger value="tasks" className={tabCls}>
            Tasks
          </TabsTrigger>
          <TabsTrigger value="tech" className={tabCls}>
            Technology
          </TabsTrigger>
        </TabsList>

        <TabsContent value="competencies" className="mt-5">
          {grouped.map((group) => (
            <div key={group.kind} className="mb-5">
              <h2 className="mb-2 px-1 text-sm font-bold text-muted-foreground">
                {group.label}
              </h2>
              <RatedTable items={group.items} />
            </div>
          ))}
        </TabsContent>

        <TabsContent value="tasks" className="mt-5">
          <div className="space-y-3">
            {detail.tasks.map((t) => (
              <div
                key={t.id}
                className="flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft"
              >
                <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary-soft text-sm font-bold text-primary">
                  {t.importance == null ? "—" : t.importance.toFixed(1)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm">{t.label}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge variant="muted">
                      IM {t.importance == null ? "—" : fmt.format(t.importance)}
                    </Badge>
                    <Badge variant="soft">
                      RT {t.relevance == null ? "—" : fmt.format(t.relevance)}
                    </Badge>
                    {t.frequency?.slice(0, 2).map((f) => (
                      <Badge key={f.category} variant="muted">
                        {f.category} {fmt.format(f.value)}%
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="tech" className="mt-5">
          <div className="flex flex-wrap gap-2">
            {detail.software.map((x) => (
              <span
                key={x.id}
                className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm shadow-soft"
              >
                {x.hot && <Flame className="size-3.5 text-warning" />} {x.label}
              </span>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
            <Flame className="size-3 text-warning" /> Hot technology: sering
            disebut pada lowongan pekerjaan ini.
          </p>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}

function groupByKind(items: Competency[]) {
  const order = ["skill", "transferable", "knowledge", "ability", "activity"];
  const labels: Record<string, string> = {
    skill: "Essential Skill",
    transferable: "Transferable Skill",
    knowledge: "Knowledge",
    ability: "Ability",
    activity: "Work Activity",
  };
  const groups: { kind: string; label: string; items: Competency[] }[] = [];
  for (const kind of order) {
    const matched = items.filter((i) => i.kind === kind);
    if (matched.length)
      groups.push({ kind, label: labels[kind], items: matched });
  }
  return groups;
}

function RatedTable({ items }: { items: Competency[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
      <div className="hidden grid-cols-[1fr_200px_200px] gap-4 border-b border-border bg-surface px-5 py-2.5 text-xs font-semibold text-muted-foreground md:grid">
        <span>Elemen</span>
        <span>Importance (1–5)</span>
        <span>Level (0–7)</span>
      </div>
      {[...items]
        .sort((a, b) => (b.importance ?? 0) - (a.importance ?? 0))
        .map((s) => (
          <div
            key={s.id}
            className="grid gap-2 border-b border-border px-5 py-3 last:border-0 md:grid-cols-[1fr_200px_200px] md:items-center md:gap-4"
          >
            <span className="text-sm font-medium">{s.label}</span>
            <Bar value={s.importance ?? 0} max={5} />
            <Bar value={s.required_level ?? 0} max={7} soft />
          </div>
        ))}
    </div>
  );
}

function Bar({
  value,
  max,
  soft = false,
}: {
  value: number;
  max: number;
  soft?: boolean;
}) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 rounded-full bg-primary-soft">
        <div
          className={`h-full rounded-full ${soft ? "bg-primary-glow" : "bg-primary"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-8 text-right text-xs font-semibold">
        {value.toFixed(1)}
      </span>
    </div>
  );
}

function RelationGraph({ detail }: { detail: OccupationDetail }) {
  const skills = detail.competencies
    .filter((c) => c.kind === "skill" || c.kind === "ability")
    .sort((a, b) => (b.importance ?? 0) - (a.importance ?? 0))
    .slice(0, 6);
  const tech = detail.software.filter((s) => s.hot).slice(0, 3);

  const nodes = [
    ...skills.map((s) => ({ label: s.label, kind: "skill" as const })),
    ...tech.map((t) => ({ label: t.label, kind: "tech" as const })),
  ];
  const W = 420,
    H = 300,
    cx = W / 2,
    cy = H / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
      {nodes.map((n, i) => {
        const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * 150,
          y = cy + Math.sin(a) * 110;
        const cls = n.kind === "skill" ? "fill-primary" : "fill-warning";
        return (
          <g key={n.label}>
            <line
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              className="stroke-border"
              strokeWidth={1.5}
            />
            <circle cx={x} cy={y} r={6} className={cls} />
            <text
              x={x}
              y={y + 18}
              textAnchor="middle"
              className="fill-muted-foreground text-[10px]"
            >
              {n.label.length > 18 ? n.label.slice(0, 17) + "…" : n.label}
            </text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={34} className="fill-primary" />
      <text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        className="fill-primary-foreground text-[11px] font-bold"
      >
        {detail.occupation.code.slice(0, 7)}
      </text>
      <g className="text-[10px]">
        <circle cx={14} cy={H - 12} r={4} className="fill-primary" />
        <text x={22} y={H - 8} className="fill-muted-foreground">
          Skill/Ability
        </text>
        <circle cx={120} cy={H - 12} r={4} className="fill-warning" />
        <text x={128} y={H - 8} className="fill-muted-foreground">
          Technology
        </text>
      </g>
    </svg>
  );
}
