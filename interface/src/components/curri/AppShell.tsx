import { Link } from "@tanstack/react-router";
import { BookOpenCheck, Compass, FilePlus2, LayoutDashboard, Sigma } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./Logo";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/evaluate", label: "New Evaluation", icon: FilePlus2 },
  { to: "/explorer", label: "Ontology Explorer", icon: Compass },
  { to: "/methodology", label: "Methodology", icon: Sigma },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-sky p-2 sm:p-4 md:p-6">
      <div className="shell-container mx-auto flex min-h-[calc(100vh-3rem)] max-w-7xl overflow-hidden">
        <aside className="no-print hidden w-60 shrink-0 flex-col border-r border-border bg-sidebar p-5 lg:flex">
          <Logo />
          <nav className="mt-8 flex flex-col gap-1">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                activeProps={{ className: "bg-primary text-primary-foreground shadow-glow hover:bg-primary hover:text-primary-foreground" }}
              >
                <n.icon className="size-4" />
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto rounded-2xl bg-primary-soft p-4">
            <BookOpenCheck className="size-5 text-primary" />
            <p className="mt-2 text-sm font-semibold">O*NET 29.x</p>
            <p className="mt-1 text-xs text-muted-foreground">1,016 occupations, 35 skills and 18k+ tasks in the knowledge base.</p>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="no-print flex items-center justify-between gap-3 border-b border-border px-4 py-3 lg:hidden">
            <Logo />
          </div>
          <nav className="no-print flex gap-1 overflow-x-auto border-b border-border px-3 py-2 lg:hidden">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground"
                activeProps={{ className: "bg-primary text-primary-foreground" }}
              >
                <n.icon className="size-3.5" />
                {n.label}
              </Link>
            ))}
          </nav>
          <main className="flex-1 bg-surface p-4 md:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({ title, sub, actions }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
