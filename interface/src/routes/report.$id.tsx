import { createFileRoute } from "@tanstack/react-router";
import { Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/curri/AppShell";
import { RequireAuth } from "@/components/curri/RequireAuth";
import { ScoreRing } from "@/components/curri/ScoreRing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api/client";
import type { Assessment, EvaluationResult } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/report/$id")({
  head: () => ({ meta: [{ title: "Hasil Evaluasi — KBR" }] }),
  component: ReportRoute,
});

function ReportRoute() {
  return (
    <RequireAuth>
      <Report />
    </RequireAuth>
  );
}

const fmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const pct = (value: number | null | undefined) =>
  value == null ? "—" : `${fmt.format(value)}%`;

const STATUS_TONE: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  COVERED: "default",
  PARTIAL: "secondary",
  NOT_COVERED: "outline",
  INSUFFICIENT_EVIDENCE: "outline",
  NEEDS_REVIEW: "destructive",
};

const STATUS_LABEL: Record<string, string> = {
  COVERED: "Tercakup",
  PARTIAL: "Sebagian",
  NOT_COVERED: "Belum tercakup",
  INSUFFICIENT_EVIDENCE: "Bukti kurang",
  NEEDS_REVIEW: "Perlu tinjauan",
};

function AssessmentTable({
  rows,
  empty,
}: {
  rows: Assessment[];
  empty: string;
}) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">{empty}</p>;
  }
  return (
    <div className="max-h-96 overflow-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Kompetensi</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead className="text-right">IM</TableHead>
            <TableHead className="text-right">Level</TableHead>
            <TableHead className="text-right">Target</TableHead>
            <TableHead className="text-right">C_i</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((a) => (
            <TableRow key={a.id}>
              <TableCell className="font-medium">{a.label}</TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {a.kindLabel}
              </TableCell>
              <TableCell className="text-right">
                {a.importance == null ? "—" : fmt.format(a.importance)}
              </TableCell>
              <TableCell className="text-right">
                {a.curriculum_level == null
                  ? "—"
                  : fmt.format(a.curriculum_level)}
              </TableCell>
              <TableCell className="text-right">
                {a.required_level == null ? "—" : fmt.format(a.required_level)}
              </TableCell>
              <TableCell className="text-right">
                {a.coverage == null ? "—" : fmt.format(a.coverage)}
              </TableCell>
              <TableCell>
                <Badge variant={STATUS_TONE[a.status] ?? "outline"}>
                  {STATUS_LABEL[a.status] ?? a.status} ({a.rule})
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Report() {
  const { id } = Route.useParams();
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .evaluation(id)
      .then(setResult)
      .catch((err) =>
        setError(err instanceof Error ? err.message : String(err)),
      );
  }, [id]);

  if (error) {
    return (
      <AppShell>
        <PageHeader title="Hasil evaluasi" />
        <Card>
          <CardContent className="p-6 text-destructive">{error}</CardContent>
        </Card>
      </AppShell>
    );
  }

  if (!result) {
    return (
      <AppShell>
        <PageHeader title="Memuat hasil…" />
      </AppShell>
    );
  }

  const {
    metrics,
    swrl,
    byKind,
    support,
    assessments,
    recommendations,
  } = result;
  const covered = assessments.filter((a) => (a.coverage ?? 0) >= 0.5);
  const criticalTaskItems = swrl.details?.CriticalTask ?? [];
  const hotTechItems = swrl.details?.RequiredHotTechnology ?? [];

  return (
    <AppShell>
      <PageHeader
        title={
          <>
            Hasil <span className="text-primary">Evaluasi</span>
          </>
        }
        sub={`${result.occupation.label} (${result.occupation.code}) · ${result.module.name || "Modul tanpa nama"}`}
        actions={
          <Button
            variant="outline"
            className="no-print"
            onClick={() => window.print()}
          >
            <Printer /> Cetak
          </Button>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Coverage berbobot (WCR)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-4">
              <ScoreRing value={Math.round(metrics.wcr ?? 0)} label="WCR" />
              <div className="text-sm text-muted-foreground">
                <p className="font-semibold text-foreground">
                  {pct(metrics.wcr)}
                </p>
                <p className="text-xs">Σ(w_i·C_i)/Σw_i</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Persentase kesesuaian modul terhadap kebutuhan pekerjaan ini
              dengan mempertimbangkan tingkat kepentingan tiap kompetensi
              (kompetensi yang lebih penting berbobot lebih besar). Maksimal
              sementara 75% sebelum divalidasi pakar.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Cakupan tanpa bobot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-3xl font-bold">{pct(metrics.coverageRate)}</p>
              <p className="text-xs text-muted-foreground">
                {metrics.coverageCount} dari {metrics.assessedCount} dinilai (C_i
                &gt; 0)
              </p>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Persentase murni jumlah kompetensi pekerjaan yang sudah tercakup
              oleh modul Anda, dihitung sama rata tanpa membedakan tingkat
              kepentingannya.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Cakupan per kategori</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right">Tercakup</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Coverage</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {byKind.map((k) => (
                  <TableRow key={k.key}>
                    <TableCell>{k.label}</TableCell>
                    <TableCell className="text-right">{k.covered}</TableCell>
                    <TableCell className="text-right">{k.total}</TableCell>
                    <TableCell className="text-right">
                      {fmt.format(k.weighted_coverage_percent)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Cakupan task & software</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Jenis</TableHead>
                  <TableHead className="text-right">Tercakup</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">%</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.values(support).map((row) => (
                  <TableRow key={row.key}>
                    <TableCell>{row.label}</TableCell>
                    <TableCell className="text-right">{row.covered}</TableCell>
                    <TableCell className="text-right">{row.total}</TableCell>
                    <TableCell className="text-right">
                      {fmt.format(row.percent)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm">
                Tugas Utama Pekerjaan (R5)
              </CardTitle>
              <Badge variant="outline">
                {criticalTaskItems.filter((t) => t.covered).length}/
                {swrl.counts.CriticalTask} tercakup
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Daftar tugas pekerjaan yang paling penting dan paling sering
              dilakukan di dunia kerja. Status &ldquo;Tercakup&rdquo; berarti
              tugas tersebut sudah masuk dalam modul Anda.
            </p>
          </CardHeader>
          <CardContent>
            {criticalTaskItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Tidak ada tugas utama yang memenuhi kriteria untuk pekerjaan
                ini.
              </p>
            ) : (
              <div className="max-h-80 overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tugas Pekerjaan</TableHead>
                      <TableHead className="text-right">Penting</TableHead>
                      <TableHead className="text-right">Relevansi</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {criticalTaskItems.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="text-xs font-medium">
                          {t.label}
                        </TableCell>
                        <TableCell className="text-right text-xs">
                          {t.importance == null
                            ? "—"
                            : fmt.format(t.importance)}
                        </TableCell>
                        <TableCell className="text-right text-xs">
                          {t.relevance == null
                            ? "—"
                            : `${fmt.format(t.relevance)}%`}
                        </TableCell>
                        <TableCell>
                          <Badge variant={t.covered ? "default" : "outline"}>
                            {t.covered ? "Tercakup" : "Belum"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm">
                Teknologi &amp; Software yang Dibutuhkan (R6)
              </CardTitle>
              <Badge variant="outline">
                {hotTechItems.filter((s) => s.covered).length}/
                {swrl.counts.RequiredHotTechnology} dipakai
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Daftar aplikasi atau tools yang paling sering dicari di lowongan
              kerja untuk profesi ini. Status &ldquo;Dipakai&rdquo; berarti
              tools tersebut sudah diajarkan di modul Anda.
            </p>
          </CardHeader>
          <CardContent>
            {hotTechItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Tidak ada software khusus yang menjadi syarat utama pada
                pekerjaan ini.
              </p>
            ) : (
              <div className="max-h-80 overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Software / Tools</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {hotTechItems.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="text-xs font-medium">
                          {s.label}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {s.category || "—"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={s.covered ? "default" : "outline"}>
                            {s.covered ? "Dipakai" : "Belum"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-sm">Rekomendasi</CardTitle>
          <p className="text-xs text-muted-foreground">
            Saran perbaikan yang diurutkan dari prioritas paling tinggi (High →
            Medium → Low), berdasarkan kompetensi penting yang belum tercakup,
            materi yang perlu diperdalam, serta tugas dan tools utama yang belum
            ada di modul.
          </p>
        </CardHeader>
        <CardContent>
          {recommendations.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Tidak ada rekomendasi.
            </p>
          ) : (
            <ul className="space-y-3">
              {recommendations.map((r, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 rounded-xl border border-border p-3"
                >
                  <Badge
                    variant={
                      r.impact === "High"
                        ? "destructive"
                        : r.impact === "Medium"
                          ? "secondary"
                          : "outline"
                    }
                  >
                    {r.impact}
                  </Badge>
                  <div>
                    <p className="font-medium">{r.title}</p>
                    <p className="text-sm text-muted-foreground">{r.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-sm">
            Seluruh kompetensi ({covered.length} tercakup dari{" "}
            {assessments.length})
          </CardTitle>
          <div className="mt-2 grid gap-2 rounded-xl border border-border/70 bg-muted/30 p-3 text-xs text-muted-foreground md:grid-cols-3">
            <div>
              <span className="font-semibold text-foreground">
                R1 · Belum tercakup (C_i = 0)
              </span>
              <p className="mt-0.5 leading-relaxed">
                Tidak ada tugas atau materi di modul yang berkaitan dengan
                kompetensi ini.
              </p>
            </div>
            <div>
              <span className="font-semibold text-foreground">
                R2 · Sebagian (C_i = 0,25–0,5)
              </span>
              <p className="mt-0.5 leading-relaxed">
                Sudah disentuh di modul, tetapi belum lengkap (misalnya belum
                memakai tools atau level praktik masih di bawah 4).
              </p>
            </div>
            <div>
              <span className="font-semibold text-foreground">
                R3 · Tercakup (C_i = 0,75)
              </span>
              <p className="mt-0.5 leading-relaxed">
                Sudah diajarkan lewat tugas yang relevan, memakai tools, dan
                minimal pada level praktik terbimbing (≥ 4).
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <AssessmentTable rows={assessments} empty="Tidak ada kompetensi." />
        </CardContent>
      </Card>
    </AppShell>
  );
}
