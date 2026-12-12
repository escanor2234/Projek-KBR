import { BarChart3, Compass, FilePlus2, LayoutDashboard, Sparkles, Target, TrendingUp } from "lucide-react";

/** Static product preview used on the landing page hero. */
export function DashboardMockup() {
  return (
    <div className="relative mx-auto mt-14 w-full max-w-4xl px-2">
      {/* floating cards */}
      <div className="animate-float absolute -left-2 top-24 z-20 hidden w-52 rounded-2xl border border-border bg-card p-3 shadow-float md:block">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary"><Target className="size-4" /></span>
          <div>
            <p className="text-xs font-semibold">Alignment Score</p>
            <p className="text-[10px] text-muted-foreground">vs Web Developers</p>
          </div>
        </div>
        <p className="mt-2 text-2xl font-extrabold text-primary">82%</p>
      </div>
      <div className="animate-float absolute -right-2 top-36 z-20 hidden w-56 rounded-2xl border border-border bg-card p-3 shadow-float [animation-delay:1.5s] md:block">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-success-soft text-success"><TrendingUp className="size-4" /></span>
          <div>
            <p className="text-xs font-semibold">+12 skills mapped</p>
            <p className="text-[10px] text-muted-foreground">to O*NET elements</p>
          </div>
        </div>
      </div>

      <div className="device-tilt rounded-[2rem] border-[6px] border-ink bg-ink p-1 shadow-float">
        <div className="flex overflow-hidden rounded-[1.5rem] bg-surface text-left">
          <div className="hidden w-40 shrink-0 space-y-1 border-r border-border bg-card p-3 sm:block">
            {[
              { i: LayoutDashboard, l: "Dashboard", a: true },
              { i: FilePlus2, l: "New Evaluation" },
              { i: Compass, l: "Ontology" },
              { i: BarChart3, l: "Reports" },
            ].map(({ i: I, l, a }) => (
              <div key={l} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[10px] font-medium ${a ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                <I className="size-3" /> {l}
              </div>
            ))}
          </div>
          <div className="flex-1 space-y-3 p-3 sm:p-4">
            <div className="bg-gradient-banner rounded-xl p-4 text-primary-foreground">
              <p className="text-sm font-bold sm:text-base">Welcome back, Putri</p>
              <p className="text-[10px] opacity-80">Here's how your programs align with the job market.</p>
              <div className="mt-3 flex gap-2">
                <span className="rounded-full border border-primary-foreground/30 px-2 py-0.5 text-[9px]">3 gaps to fix</span>
                <span className="rounded-full border border-primary-foreground/30 px-2 py-0.5 text-[9px]">4 programs</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ["Programs", "4", "+1 this week"],
                ["Avg. score", "71", "+6 pts"],
                ["Skills mapped", "128", "O*NET"],
                ["Core tasks", "84%", "covered"],
              ].map(([a, b, c]) => (
                <div key={a} className="rounded-xl border border-border bg-card p-2.5">
                  <p className="text-[9px] text-muted-foreground">{a}</p>
                  <p className="text-lg font-extrabold">{b}</p>
                  <span className="rounded bg-success-soft px-1 text-[8px] font-semibold text-success">{c}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 rounded-xl border border-border bg-card p-3">
                <p className="text-[10px] font-semibold">Skill gap — Full-Stack Bootcamp</p>
                <div className="mt-2 space-y-1.5">
                  {[["Programming", 92], ["Systems Analysis", 64], ["Quality Control", 48], ["Coordination", 76]].map(([n, v]) => (
                    <div key={n} className="flex items-center gap-2">
                      <span className="w-20 truncate text-[9px] text-muted-foreground">{n}</span>
                      <div className="h-1.5 flex-1 rounded-full bg-primary-soft">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${v}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-3">
                <p className="flex items-center gap-1 text-[10px] font-semibold"><Sparkles className="size-3 text-primary" /> AI Insights</p>
                <p className="mt-2 rounded-lg bg-warning-soft p-2 text-[9px] text-foreground">Add testing practice to lift Quality Control by ~1.8 levels.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
