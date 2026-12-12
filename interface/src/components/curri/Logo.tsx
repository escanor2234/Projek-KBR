import { Link } from "@tanstack/react-router";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="CurriMap home">
      <span className="relative grid size-8 place-items-center rounded-xl bg-gradient-primary shadow-glow">
        <svg viewBox="0 0 24 24" className="size-4 text-primary-foreground" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <circle cx="6" cy="7" r="2.2" />
          <circle cx="18" cy="7" r="2.2" />
          <circle cx="12" cy="17" r="2.2" />
          <path d="M8 8.5l2.8 6.5M16 8.5l-2.8 6.5M8.2 7h7.6" />
        </svg>
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${inverted ? "text-primary-foreground" : "text-foreground"}`}>
        Curri<span className="text-primary">Map</span>
      </span>
    </Link>
  );
}
