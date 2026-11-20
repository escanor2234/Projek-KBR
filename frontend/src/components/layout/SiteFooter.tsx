import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./Logo";
import { site } from "../../content/site";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              {site.tagline}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-[0.16em] text-navy uppercase">
              Navigasi
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/" className="transition hover:text-navy">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/#about" className="transition hover:text-navy">
                  Tentang Proyek
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="transition hover:text-navy">
                  Cara Kerja
                </Link>
              </li>
              <li>
                <Link to="/app" className="transition hover:text-navy">
                  Aplikasi Evaluasi
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-[0.16em] text-navy uppercase">
              Referensi
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              {site.references.map((reference) => (
                <li key={reference.href}>
                  <a
                    href={reference.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 transition hover:text-navy"
                  >
                    {reference.label}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{site.footer.copyright}</p>
          <p>Data: O*NET 31.0 · Pemetaan belum divalidasi pakar.</p>
        </div>
      </div>
    </footer>
  );
}
