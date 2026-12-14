import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/curri/AppShell";
import { RequireAuth } from "@/components/curri/RequireAuth";
import { Combobox, type ComboboxItem } from "@/components/curri/Combobox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api/client";
import { DEMO_COURSE } from "@/lib/demo-course";
import type {
  EvaluationRequest,
  OccupationSummary,
  Software,
  Task,
} from "@/lib/api/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/evaluate")({
  validateSearch: (s: Record<string, unknown>): { occupation?: string } =>
    typeof s.occupation === "string" ? { occupation: s.occupation } : {},
  component: EvaluateRoute,
});

function EvaluateRoute() {
  return (
    <RequireAuth>
      <Wizard />
    </RequireAuth>
  );
}

const STEPS = ["Module & occupation", "Tasks & tools"];
const uid = () => Math.random().toString(36).slice(2, 10);

const LEVEL_HINT =
  "0 tidak diajarkan · 2 pengenalan · 4 penerapan terbimbing · 6 mandiri · 7 ahli";

interface ToolDraft {
  key: string;
  ontologyToolId: string | null;
  name: string;
}

interface TaskDraft {
  key: string;
  text: string;
  ontologyTaskId: string | null;
  level: number;
  tools: ToolDraft[];
}

function newTask(): TaskDraft {
  return { key: uid(), text: "", ontologyTaskId: null, level: 4, tools: [] };
}

function Wizard() {
  const search = Route.useSearch();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [occupations, setOccupations] = useState<OccupationSummary[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [software, setSoftware] = useState<Software[]>([]);
  const [occupationCode, setOccupationCode] = useState<string | null>(
    search.occupation ?? null,
  );
  const [moduleName, setModuleName] = useState("");
  const [drafts, setDrafts] = useState<TaskDraft[]>([newTask()]);
  const [loadingOcc, setLoadingOcc] = useState(false);
  const [detailOccupation, setDetailOccupation] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [demoPending, setDemoPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .occupations()
      .then((res) => {
        setOccupations(res.occupations);
        if (!occupationCode && res.occupations.length) {
          setOccupationCode(res.occupations[0].code);
        }
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : String(err)),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!occupationCode) return;
    setLoadingOcc(true);
    setError("");
    api
      .occupation(occupationCode)
      .then((res) => {
        setTasks(res.tasks);
        setSoftware(res.software);
        setDetailOccupation(occupationCode);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : String(err)),
      )
      .finally(() => setLoadingOcc(false));
  }, [occupationCode]);

  // Isi form dengan modul contoh setelah data pekerjaan (task & software) siap.
  useEffect(() => {
    if (!demoPending) return;
    if (occupationCode !== DEMO_COURSE.occupation) return;
    if (detailOccupation !== DEMO_COURSE.occupation) return;
    if (!tasks.length || !software.length) return;

    const taskById = new Map(tasks.map((task) => [task.id, task]));
    const softwareById = new Map(software.map((tool) => [tool.id, tool]));

    const loaded: TaskDraft[] = DEMO_COURSE.tasks.map((item) => {
      const task = taskById.get(item.taskId);
      return {
        key: uid(),
        text: task?.label ?? "",
        ontologyTaskId: task ? item.taskId : null,
        level: item.level,
        tools: item.toolIds.map((toolId) => ({
          key: uid(),
          ontologyToolId: softwareById.has(toolId) ? toolId : null,
          name: softwareById.get(toolId)?.label ?? toolId,
        })),
      };
    });

    setDrafts(loaded.length ? loaded : [newTask()]);
    setDemoPending(false);
    const unresolved = loaded.filter((draft) => !draft.ontologyTaskId).length;
    if (unresolved) {
      toast.warning(
        `Contoh dimuat, tetapi ${unresolved} task tidak dikenali di data O*NET.`,
      );
    } else {
      toast.success(`Contoh dimuat: ${loaded.length} task`);
    }
  }, [demoPending, occupationCode, detailOccupation, tasks, software]);

  function loadDemo() {
    setError("");
    setModuleName(DEMO_COURSE.name);
    setOccupationCode(DEMO_COURSE.occupation);
    setDemoPending(true);
  }

  const occupationItems: ComboboxItem[] = useMemo(
    () =>
      occupations.map((o) => ({
        value: o.code,
        label: o.label,
        sub: o.code,
        search: `${o.code} ${o.label}`,
      })),
    [occupations],
  );

  const taskItems: ComboboxItem[] = useMemo(
    () =>
      tasks.map((t) => ({
        value: t.id,
        label: t.label,
        sub: `IM ${t.importance == null ? "—" : t.importance} · RT ${t.relevance == null ? "—" : t.relevance}`,
      })),
    [tasks],
  );

  const softwareItems: ComboboxItem[] = useMemo(
    () =>
      software.map((s) => ({
        value: s.id,
        label: s.label,
        sub: s.hot ? "Hot technology" : s.inDemand ? "In demand" : undefined,
      })),
    [software],
  );

  const selectedOccupation = occupations.find((o) => o.code === occupationCode);

  function setTask(key: string, patch: Partial<TaskDraft>) {
    setDrafts((all) =>
      all.map((d) => (d.key === key ? { ...d, ...patch } : d)),
    );
  }

  function addTool(key: string, tool: ToolDraft) {
    setDrafts((all) =>
      all.map((d) => (d.key === key ? { ...d, tools: [...d.tools, tool] } : d)),
    );
  }

  function removeTool(key: string, toolKey: string) {
    setDrafts((all) =>
      all.map((d) =>
        d.key === key
          ? { ...d, tools: d.tools.filter((t) => t.key !== toolKey) }
          : d,
      ),
    );
  }

  const canNext = [
    Boolean(occupationCode) && moduleName.trim().length > 1,
    drafts.some((d) => d.text.trim() || d.ontologyTaskId),
  ][step];

  function pickOntologyTask(key: string, value: string | null) {
    const task = value ? tasks.find((t) => t.id === value) : undefined;
    setTask(key, {
      ontologyTaskId: value,
      text: task ? task.label : (drafts.find((d) => d.key === key)?.text ?? ""),
    });
  }

  async function submit() {
    setSubmitting(true);
    setError("");
    const payload: EvaluationRequest = {
      occupation: occupationCode!,
      module: {
        name: moduleName,
        tasks: drafts
          .filter((d) => d.text.trim() || d.ontologyTaskId)
          .map((d) => ({
            text: d.text,
            ontology_task_id: d.ontologyTaskId,
            level: d.level,
            tools: d.tools.map((t) => ({
              ontology_tool_id: t.ontologyToolId,
              name: t.name,
            })),
          })),
      },
    };

    try {
      const result = await api.evaluate(payload);
      toast.success("Evaluasi selesai");
      navigate({ to: "/report/$id", params: { id: result.evaluationId } });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
      toast.error("Gagal mengevaluasi");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <PageHeader
        title={
          <>
            New <span className="text-primary">Evaluation</span>
          </>
        }
        sub="Petakan modul ke task dan tools pekerjaan, lalu lihat cakupan kompetensi serta rekomendasinya."
      />

      <ol className="mb-6 grid grid-cols-2 gap-3">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              disabled={i > step}
              onClick={() => i < step && setStep(i)}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors",
                i === step
                  ? "border-primary bg-card shadow-soft"
                  : "border-border bg-card/60",
                i < step && "cursor-pointer hover:bg-card",
              )}
            >
              <Badge variant={i <= step ? "step" : "muted"}>
                {i < step ? <Check className="size-3" /> : `Step ${i + 1}`}
              </Badge>
              <span
                className={cn(
                  "text-sm font-semibold",
                  i > step && "text-muted-foreground",
                )}
              >
                {s}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="rounded-3xl border border-border bg-card p-5 shadow-soft md:p-8">
        {step === 0 && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 rounded-2xl border border-primary/25 bg-primary-soft/60 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold">Demo cepat</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Muat {DEMO_COURSE.name} — {DEMO_COURSE.tasks.length} task
                  untuk profesi {DEMO_COURSE.occupationLabel}.
                </p>
              </div>
              <Button
                type="button"
                variant="soft"
                size="sm"
                onClick={loadDemo}
                disabled={demoPending}
              >
                {demoPending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Sparkles />
                )}
                Muat contoh
              </Button>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <Label htmlFor="occupation">Pekerjaan target</Label>
                <Combobox
                  items={occupationItems}
                  value={occupationCode}
                  onChange={(value) => setOccupationCode(value)}
                  placeholder="Pilih pekerjaan O*NET…"
                  emptyText="Tidak ada pekerjaan."
                  className="mt-2"
                />
                {selectedOccupation?.description ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {selectedOccupation.description}
                  </p>
                ) : null}
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="module-name">Nama modul / course</Label>
                <Input
                  id="module-name"
                  value={moduleName}
                  onChange={(e) => setModuleName(e.target.value)}
                  placeholder="Mis. Data Visualization"
                  className="mt-2"
                />
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Tambahkan task yang diajarkan modul. Pilih task O*NET dari
              dropdown untuk pemetaan eksak, atau ketik bebas bila task-nya di
              luar ontologi. Isi level 0–7 dan tool yang dipakai.
            </p>
            <p className="rounded-xl bg-primary-soft px-3 py-2 text-xs text-muted-foreground">
              {LEVEL_HINT}
            </p>

            {drafts.map((d, index) => (
              <TaskEditor
                key={d.key}
                index={index}
                draft={d}
                taskItems={taskItems}
                softwareItems={softwareItems}
                onChange={(patch) => setTask(d.key, patch)}
                onPickTask={(value) => pickOntologyTask(d.key, value)}
                onAddTool={(tool) => addTool(d.key, tool)}
                onRemoveTool={(toolKey) => removeTool(d.key, toolKey)}
                onRemove={
                  drafts.length > 1
                    ? () =>
                        setDrafts((all) => all.filter((x) => x.key !== d.key))
                    : undefined
                }
              />
            ))}

            <Button
              variant="outlineBlue"
              onClick={() => setDrafts((all) => [...all, newTask()])}
            >
              <Plus /> Tambah task
            </Button>
          </div>
        )}

        {error ? (
          <p className="mt-4 text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
          <Button
            variant="ghost"
            disabled={step === 0 || submitting}
            onClick={() => setStep((s) => s - 1)}
          >
            <ArrowLeft /> Kembali
          </Button>
          {step === 0 ? (
            <Button
              variant="hero"
              disabled={!canNext}
              onClick={() => setStep(1)}
            >
              Lanjut <ArrowRight />
            </Button>
          ) : (
            <Button
              variant="hero"
              disabled={!canNext || submitting || loadingOcc}
              onClick={submit}
            >
              {submitting ? (
                "Mengevaluasi…"
              ) : (
                <>
                  <Sparkles /> Hitung evaluasi
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function TaskEditor({
  index,
  draft,
  taskItems,
  softwareItems,
  onChange,
  onPickTask,
  onAddTool,
  onRemoveTool,
  onRemove,
}: {
  index: number;
  draft: TaskDraft;
  taskItems: ComboboxItem[];
  softwareItems: ComboboxItem[];
  onChange: (patch: Partial<TaskDraft>) => void;
  onPickTask: (value: string | null) => void;
  onAddTool: (tool: ToolDraft) => void;
  onRemoveTool: (toolKey: string) => void;
  onRemove?: () => void;
}) {
  const [customTool, setCustomTool] = useState("");

  const pickTool = (value: string | null) => {
    if (!value) return;
    const existing = draft.tools.some((t) => t.ontologyToolId === value);
    if (existing) return;
    const label = softwareItems.find((s) => s.value === value)?.label ?? value;
    onAddTool({ key: uid(), ontologyToolId: value, name: label });
  };

  const addCustomTool = () => {
    const name = customTool.trim();
    if (!name) return;
    onAddTool({ key: uid(), ontologyToolId: null, name });
    setCustomTool("");
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <Label>Task {index + 1}</Label>
          <Combobox
            items={taskItems}
            value={draft.ontologyTaskId}
            onChange={onPickTask}
            placeholder="Pilih task pekerjaan…"
            emptyText="Tidak ada task yang cocok."
            allowClear
            className="mt-2"
          />
        </div>
        {onRemove ? (
          <Button
            variant="ghost"
            size="icon"
            className="mt-6 text-muted-foreground"
            onClick={onRemove}
            aria-label="Hapus task"
          >
            <Trash2 />
          </Button>
        ) : null}
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-[1fr_120px]">
        <div>
          <Label htmlFor={`task-text-${draft.key}`}>Deskripsi task</Label>
          <Input
            id={`task-text-${draft.key}`}
            value={draft.text}
            onChange={(e) => onChange({ text: e.target.value })}
            placeholder="Mis. Membuat visualisasi data / menganalisis tren"
            className="mt-2"
          />
        </div>
        <div>
          <Label htmlFor={`task-level-${draft.key}`}>Level (0–7)</Label>
          <Input
            id={`task-level-${draft.key}`}
            type="number"
            min={0}
            max={7}
            step={0.5}
            value={draft.level}
            onChange={(e) => onChange({ level: Number(e.target.value) || 0 })}
            className="mt-2"
          />
        </div>
      </div>

      <div className="mt-4">
        <Label>Tools yang dipakai</Label>
        {draft.tools.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {draft.tools.map((t) => (
              <span
                key={t.key}
                className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-sm"
              >
                {t.name}
                {!t.ontologyToolId ? (
                  <Badge variant="muted" className="px-1.5 py-0 text-[9px]">
                    custom
                  </Badge>
                ) : null}
                <button
                  type="button"
                  onClick={() => onRemoveTool(t.key)}
                  className="text-muted-foreground hover:text-destructive"
                  aria-label={`Hapus tool ${t.name}`}
                >
                  <X className="size-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-2 grid gap-2 md:grid-cols-[1fr_200px_auto]">
          <Combobox
            items={softwareItems}
            value={null}
            onChange={pickTool}
            placeholder="Pilih software…"
            emptyText="Tidak ada software yang cocok."
          />
          <Input
            value={customTool}
            onChange={(e) => setCustomTool(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustomTool();
              }
            }}
            placeholder="Atau tool custom…"
          />
          <Button
            variant="soft"
            onClick={addCustomTool}
            aria-label="Tambah tool custom"
          >
            <Plus />
          </Button>
        </div>
      </div>
    </div>
  );
}
