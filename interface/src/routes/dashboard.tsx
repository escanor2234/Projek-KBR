import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  FilePlus2,
  Lightbulb,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/curri/AppShell";
import { RequireAuth } from "@/components/curri/RequireAuth";
import { ScoreRing } from "@/components/curri/ScoreRing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/client";
import type { EvaluationResult } from "@/lib/api/types";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — KBR" }] }),
  component: DashboardRoute,
});

function DashboardRoute() {
  return (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  );
}

const fmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

function Dashboard() {
  const [evals, setEvals] = useState<EvaluationResult[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .evaluations()
      .then((res) => setEvals(res.evaluations))
      .catch((err) =>
        setError(err instanceof Error ? err.message : String(err)),
      )
      .finally(() => setLoading(false));
  }, []);

  const wcrs = evals.map((e) => e.metrics.wcr ?? 0);
  const avg = wcrs.length
    ? Math.round(wcrs.reduce((a, b) => a + b, 0) / wcrs.length)
    : 0;
  const covered = evals.reduce(
    (a, e) => a + e.assessments.filter((x) => (x.coverage ?? 0) >= 0.5).length,
    0,
  );
  const critical = evals.reduce((a, e) => a + e.swrl.counts.CriticalGap, 0);

  const weakest = [...evals].sort(
    (a, b) => (a.metrics.wcr ?? 0) - (b.metrics.wcr ?? 0),
  )[0];
  const insights = weakest?.recommendations.slice(0, 2) ?? [];

  const stats = [
    { label: "Program dievaluasi", value: evals.length, icon: Target },
    { label: "Rata-rata WCR", value: `${avg}%`, icon: TrendingUp },
    { label: "Kompetensi tercakup", value: covered, icon: Sparkles },
    { label: "Gap kritis", value: critical, icon: Lightbulb },
  ];

  return (
    <AppShell>
      <div className="bg-gradient-banner relative overflow-hidden rounded-3xl p-6 text-primary-foreground md:p-8">
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold md:text-3xl">
              Dashboard Evaluasi
            </h1>
            <p className="mt-1 text-sm opacity-85">
              Ringkasan evaluasi cakupan &amp; kedalaman kurikulum terhadap
              pekerjaan O*NET.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="flex items-center gap-1.5 rounded-full border border-primary-foreground/30 px-3 py-1">
                <Target className="size-3.5" /> {critical} gap kritis
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-primary-foreground/30 px-3 py-1">
                <TrendingUp className="size-3.5" /> {evals.length} evaluasi
              </span>
            </div>
          </div>
          <Button asChild variant="secondary" size="lg">
            <Link to="/evaluate">
              <FilePlus2 /> Evaluasi baru
            </Link>
          </Button>
        </div>
        <div className="absolute -right-16 -top-16 size-64 rounded-full border-[28px] border-primary-foreground/10" />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <p className="text-xs font-medium text-muted-foreground">
              {s.label}
            </p>
            <div className="mt-2 flex items-end justify-between gap-2">
              <p className="text-3xl font-extrabold">{s.value}</p>
              <s.icon className="size-5 text-primary" />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Evaluasi Anda</h2>
            <Button asChild variant="soft" size="sm">
              <Link to="/evaluate">
                <Plus /> Tambah
              </Link>
            </Button>
          </div>

          {loading ? (
            <p className="mt-4 text-sm text-muted-foreground">Memuat…</p>
          ) : error ? (
            <p className="mt-4 text-sm text-destructive">{error}</p>
          ) : evals.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Belum ada evaluasi. Mulai dengan mengevaluasi sebuah modul.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {evals.map((e) => (
                <Link
                  key={e.evaluationId}
                  to="/report/$id"
                  params={{ id: e.evaluationId }}
                  className="group flex items-center gap-4 rounded-xl px-2 py-3 transition-colors hover:bg-surface"
                >
                  <ScoreRing
                    value={Math.round(e.metrics.wcr ?? 0)}
                    size={52}
                    stroke={5}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">
                      {e.module.name || "Modul tanpa nama"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {e.occupation.label} ({e.occupation.code})
                    </p>
                  </div>
                  <Badge
                    variant={
                      e.swrl.counts.CriticalGap > 0 ? "warning" : "success"
                    }
                  >
                    {e.swrl.counts.CriticalGap} gap kritis
                  </Badge>
                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Sparkles className="size-4 text-primary" /> Rekomendasi
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {weakest
                ? `Untuk ${weakest.module.name || "modul tanpa nama"}`
                : "Berdasarkan evaluasi terlemah"}
            </p>
            <div className="mt-4 space-y-3">
              {insights.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Belum ada rekomendasi.
                </p>
              ) : (
                insights.map((r) => (
                  <div key={r.title} className="rounded-xl bg-warning-soft p-3">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      <Lightbulb className="size-4 text-warning" /> {r.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {r.detail}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
