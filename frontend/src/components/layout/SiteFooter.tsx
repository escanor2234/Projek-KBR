import { Link } from "react-router-dom";
import { ArrowUpRight, Globe, Link2, Mail } from "lucide-react";
import { Logo } from "./Logo";
import { site } from "../../content/site";

const linkIcons = [Globe, Link2, Mail];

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
            <div className="mt-5 flex items-center gap-2">
              {site.developer.links.map((link, index) => {
                const Icon = linkIcons[index] ?? ArrowUpRight;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={link.label}
                    className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue hover:bg-blue/5 hover:text-navy"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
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
          <p>Data: ESCO v1.2.1 · O*NET 31.0 · Pemetaan belum divalidasi pakar.</p>
        </div>
      </div>
    </footer>
  );
}
