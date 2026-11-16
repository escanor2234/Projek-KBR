import { Link } from "react-router-dom";
import { BookOpenCheck } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
      aria-label="Knowledge-Based Curriculum — Beranda"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy text-white shadow-[0_8px_18px_-10px_rgba(36,59,100,0.7)] transition-transform duration-200 group-hover:-translate-y-0.5">
        <BookOpenCheck className="size-5" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="font-display text-[0.95rem] font-extrabold tracking-tight text-navy sm:text-base">
          Knowledge-Based
        </span>
        <span className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted uppercase">
          {compact ? "Curriculum" : "Curriculum System"}
        </span>
      </span>
    </Link>
  );
}
