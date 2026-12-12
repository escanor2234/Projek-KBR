import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";

const items = [
  { to: "/", label: "Product" },
  { to: "/explorer", label: "Ontology" },
  { to: "/methodology", label: "Methodology" },
  { to: "/dashboard", label: "Dashboard" },
] as const;

export function SiteNav() {
  return (
    <header className="flex items-center justify-between gap-4 px-5 py-5 md:px-10">
      <Logo />
      <nav className="hidden items-center gap-1 rounded-full border border-border bg-card/80 p-1 shadow-soft backdrop-blur md:flex">
        {items.map((it) => (
          <Link
            key={it.to}
            to={it.to}
            activeOptions={{ exact: true }}
            className="rounded-full px-5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            activeProps={{ className: "bg-primary text-primary-foreground shadow-glow hover:text-primary-foreground" }}
          >
            {it.label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <Button asChild variant="outlineBlue" size="sm" className="hidden sm:inline-flex">
          <Link to="/dashboard">Login</Link>
        </Button>
        <Button asChild variant="hero" size="sm">
          <Link to="/evaluate">Evaluate a Curriculum</Link>
        </Button>
      </div>
    </header>
  );
}
