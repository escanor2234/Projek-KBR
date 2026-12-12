import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Briefcase, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppShell, PageHeader } from "@/components/curri/AppShell";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api/client";
import type { OccupationMeta, OccupationSummary } from "@/lib/api/types";

export const Route = createFileRoute("/explorer/")({
  head: () => ({
    meta: [
      { title: "Ontology Explorer — KBR" },
      {
        name: "description",
        content:
          "Telusuri pekerjaan, kompetensi, task, dan software O*NET yang dipakai untuk evaluasi kurikulum.",
      },
    ],
  }),
  component: Explorer,
});

export function Explorer() {
  const [occupations, setOccupations] = useState<OccupationSummary[]>([]);
  const [meta, setMeta] = useState<OccupationMeta | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    api
      .occupations()
      .then((res) => {
        setOccupations(res.occupations);
        setMeta(res.meta);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : String(err)),
      );
  }, []);

  const ql = q.toLowerCase();
  const occs = useMemo(
    () =>
      occupations.filter(
        (o) =>
          !ql ||
          o.code.includes(ql) ||
          o.label.toLowerCase().includes(ql) ||
          o.description.toLowerCase().includes(ql),
      ),
    [occupations, ql],
  );

  const stats = meta
    ? [
        ["Occupations", meta.occupationCount],
        ["Task statements", meta.taskCount],
        ["Competencies IM/LV", meta.competencyCount],
        ["Software tools", meta.softwareCount],
      ]
    : [];

  return (
    <AppShell>
      <PageHeader
        title={
          <>
            Ontology <span className="text-primary">Explorer</span>
          </>
        }
        sub="Basis pengetahuan O*NET di balik setiap evaluasi: pekerjaan, kompetensi IM/LV, task, dan software."
      />

      {error ? <p className="mb-4 text-sm text-destructive">{error}</p> : null}

      {stats.length > 0 && (
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map(([label, value]) => (
            <div
              key={label as string}
              className="rounded-2xl border border-border bg-card p-4 shadow-soft"
            >
              <p className="text-2xl font-extrabold text-primary">
                {value as number}
              </p>
              <p className="text-xs text-muted-foreground">{label as string}</p>
            </div>
          ))}
        </div>
      )}

      {meta?.kinds?.length ? (
        <div className="mb-5 flex flex-wrap gap-2">
          {meta.kinds.map((k) => (
            <Badge key={k.key} variant="soft">
              {k.label}
            </Badge>
          ))}
        </div>
      ) : null}

      <div className="relative mb-5">
        <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari pekerjaan, kode SOC…"
          className="h-12 rounded-2xl bg-card pl-11 shadow-soft"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {occs.map((o) => (
          <Link
            key={o.code}
            to="/explorer/$code"
            params={{ code: o.code }}
            className="hover-lift group flex flex-col rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary">
                <Briefcase className="size-5" />
              </span>
              <ArrowUpRight className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
            </div>
            <p className="mt-4 font-mono text-xs text-muted-foreground">
              {o.code}
            </p>
            <h3 className="mt-1 font-bold leading-snug">{o.label}</h3>
            <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
              {o.description}
            </p>
          </Link>
        ))}
        {!occs.length && !error && (
          <p className="text-sm text-muted-foreground">
            Tidak ada pekerjaan yang cocok dengan “{q}”.
          </p>
        )}
      </div>
    </AppShell>
  );
}
