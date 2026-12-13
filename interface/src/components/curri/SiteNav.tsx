import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { Logo } from "./Logo";

const items = [
  { to: "/", label: "Product" },
  { to: "/explorer", label: "Ontology" },
  { to: "/methodology", label: "Methodology" },
  { to: "/dashboard", label: "Dashboard" },
] as const;

export function SiteNav() {
  const { ready, user, signOut } = useAuth();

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
            activeProps={{
              className:
                "bg-primary text-primary-foreground shadow-glow hover:text-primary-foreground",
            }}
          >
            {it.label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        {ready && user ? (
          <>
            <span className="hidden items-center gap-2 rounded-full border border-border bg-card/80 py-1 pl-1 pr-3 text-sm font-medium shadow-soft sm:inline-flex">
              <span className="grid size-6 place-items-center rounded-full bg-primary-soft text-[11px] font-bold text-accent-foreground">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="max-w-[10rem] truncate">{user.name}</span>
            </span>
            <Button
              type="button"
              variant="outlineBlue"
              size="sm"
              onClick={() => signOut()}
            >
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </Button>
          </>
        ) : (
          <Button asChild variant="outlineBlue" size="sm">
            <Link to="/login">Login</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
