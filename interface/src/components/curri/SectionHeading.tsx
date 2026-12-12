import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Two-tone headline: `strong` parts render in ink, the rest muted, `accent` in blue. */
export function SectionHeading({ children, sub, className }: { children: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
      <h2 className="text-3xl font-bold leading-[1.1] text-muted-foreground md:text-[2.6rem]">{children}</h2>
      {sub && <p className="mx-auto mt-4 max-w-lg text-sm text-muted-foreground md:text-base">{sub}</p>}
    </div>
  );
}

export function Ink({ children }: { children: ReactNode }) {
  return <span className="text-foreground">{children}</span>;
}

export function Blue({ children }: { children: ReactNode }) {
  return <span className="text-primary">{children}</span>;
}
