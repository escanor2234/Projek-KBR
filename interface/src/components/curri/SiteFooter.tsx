import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border px-5 py-10 md:px-10">
      <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm space-y-3">
          <Logo />
          <p className="text-sm text-muted-foreground">
            Curriculum evaluation powered by the O*NET occupational ontology.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-10 text-sm">
          <div className="space-y-2">
            <p className="font-semibold">Product</p>
            <Link to="/evaluate" className="block text-muted-foreground hover:text-foreground">New evaluation</Link>
            <Link to="/dashboard" className="block text-muted-foreground hover:text-foreground">Dashboard</Link>
          </div>
          <div className="space-y-2">
            <p className="font-semibold">Knowledge</p>
            <Link to="/explorer" className="block text-muted-foreground hover:text-foreground">Ontology explorer</Link>
            <Link to="/methodology" className="block text-muted-foreground hover:text-foreground">Methodology</Link>
          </div>
        </div>
      </div>
      <p className="mt-10 text-xs leading-relaxed text-muted-foreground">
        This site incorporates information from O*NET 29.x Database by the U.S. Department of Labor, Employment and
        Training Administration (USDOL/ETA), used under the CC BY 4.0 license. O*NET® is a trademark of USDOL/ETA.
      </p>
    </footer>
  );
}
