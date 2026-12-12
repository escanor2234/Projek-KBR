import { createFileRoute } from "@tanstack/react-router";
import { Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/curri/AppShell";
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
  component: Report,
});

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
    provenance,
  } = result;
  const covered = assessments.filter((a) => (a.coverage ?? 0) >= 0.5);
  const depthGaps = assessments.filter(
    (a) =>
      (a.coverage ?? 0) >= 0.5 &&
      a.curriculum_level != null &&
      a.required_level != null &&
      a.curriculum_level < a.required_level,
  );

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
          <CardContent className="flex items-center gap-4">
            <ScoreRing value={Math.round(metrics.wcr ?? 0)} label="WCR" />
            <div className="text-sm text-muted-foreground">
              <p>{pct(metrics.wcr)}</p>
              <p className="text-xs">Σ(w_i·C_i)/Σw_i</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Cakupan tanpa bobot</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{pct(metrics.coverageRate)}</p>
            <p className="text-xs text-muted-foreground">
              {metrics.coverageCount} dari {metrics.assessedCount} dinilai (C_i
              &gt; 0)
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

      <div className="mt-6 grid gap-6 md:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Kedalaman kurang</CardTitle>
          </CardHeader>
          <CardContent>
            <AssessmentTable
              rows={depthGaps}
              empty="Semua kompetensi tercakup memenuhi target kedalaman."
            />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-sm">Rekomendasi</CardTitle>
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
        </CardHeader>
        <CardContent>
          <AssessmentTable rows={assessments} empty="Tidak ada kompetensi." />
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-sm">Provenance</CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">
          <p>Status validasi pemetaan: {provenance.mappingValidation}</p>
          <p>Rilis O*NET: {provenance.onetRelease ?? "—"}</p>
          <p>Skor: {provenance.scoring}</p>
          <p>Penalaran: {provenance.reasoning}</p>
          <p>Graf hasil: {swrl.graph}</p>
        </CardContent>
      </Card>
    </AppShell>
  );
}
