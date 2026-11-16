import { useEffect, useState, type MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "../../lib/cn";

const sections = [
  { label: "Beranda", hash: "home" },
  { label: "Tentang", hash: "about" },
  { label: "Cara Kerja", hash: "how-it-works" },
];

function SectionLink({
  hash,
  label,
  onNavigate,
  className,
}: {
  hash: string;
  label: string;
  onNavigate?: () => void;
  className?: string;
}) {
  const location = useLocation();
  const navigate = useNavigate();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    onNavigate?.();
    if (location.pathname === "/") {
      if (hash === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        document
          .getElementById(hash)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      window.history.replaceState(null, "", `/#${hash}`);
      return;
    }
    navigate(`/#${hash}`);
  }

  return (
    <a href={`/#${hash}`} onClick={handleClick} className={className}>
      {label}
    </a>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
        <Logo />

        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Navigasi utama"
        >
          {sections.map((section) => (
            <SectionLink
              key={section.hash}
              hash={section.hash}
              label={section.label}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-navy"
            />
          ))}
          <Link
            to="/unggah"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-navy"
          >
            Unggah PDF
          </Link>
          <Link
            to="/app"
            className="ml-2 inline-flex h-10 items-center gap-1.5 rounded-xl bg-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-600"
          >
            Coba Sekarang
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/app"
            className="inline-flex h-9 items-center gap-1 rounded-lg bg-navy px-3 text-xs font-semibold text-white"
          >
            Coba
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="inline-flex size-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-navy transition hover:bg-slate-50"
          >
            {open ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={cn(
          "overflow-hidden border-t border-slate-200 bg-white transition-[max-height,opacity] duration-300 lg:hidden",
          open ? "max-h-80 opacity-100" : "max-h-0 opacity-0",
        )}
      >
        <nav className="container-page flex flex-col py-3" aria-label="Navigasi mobile">
          {sections.map((section) => (
            <SectionLink
              key={section.hash}
              hash={section.hash}
              label={section.label}
              onNavigate={() => setOpen(false)}
              className="rounded-lg px-2 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-navy"
            />
          ))}
          <Link
            to="/unggah"
            onClick={() => setOpen(false)}
            className="rounded-lg px-2 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-navy"
          >
            Unggah PDF
          </Link>
          <Link
            to="/app"
            onClick={() => setOpen(false)}
            className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-white"
          >
            Buka Aplikasi
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
