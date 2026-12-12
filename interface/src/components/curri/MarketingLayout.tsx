import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";
import { SiteNav } from "./SiteNav";

export function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-sky px-2 py-3 sm:px-4 md:px-8 md:py-8">
      <div className="shell-container mx-auto max-w-6xl overflow-hidden">
        {children}
        <SiteFooter />
      </div>
    </div>
  );
}

export { SiteNav };
