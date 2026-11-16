import type { ReactNode } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  LoaderCircle,
  XCircle,
} from "lucide-react";
import { cn } from "../../lib/cn";

type AlertTone = "info" | "success" | "warning" | "error";

const alertStyles: Record<AlertTone, string> = {
  info: "border-blue/25 bg-blue/5 text-navy",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  error: "border-red-200 bg-red-50 text-red-800",
};

const alertIcons: Record<AlertTone, ReactNode> = {
  info: <Info className="size-4.5 shrink-0" aria-hidden="true" />,
  success: <CheckCircle2 className="size-4.5 shrink-0" aria-hidden="true" />,
  warning: <AlertTriangle className="size-4.5 shrink-0" aria-hidden="true" />,
  error: <XCircle className="size-4.5 shrink-0" aria-hidden="true" />,
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm leading-relaxed",
        alertStyles[tone],
        className,
      )}
    >
      {alertIcons[tone]}
      <div className="min-w-0">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className={cn(title && "mt-0.5", "text-[0.8125rem] leading-relaxed")}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted">
      <LoaderCircle className="size-4 animate-spin text-blue" aria-hidden="true" />
      {label ? <span>{label}</span> : null}
    </span>
  );
}

export function Badge({
  children,
  tone = "slate",
  className,
}: {
  children: ReactNode;
  tone?: "slate" | "navy" | "blue" | "yellow" | "green" | "red" | "amber";
  className?: string;
}) {
  const tones = {
    slate: "bg-slate-100 text-slate-600 border-slate-200",
    navy: "bg-navy/5 text-navy border-navy/15",
    blue: "bg-blue/10 text-[#2f63bd] border-blue/20",
    yellow: "bg-accent/20 text-[#7a5a12] border-accent/40",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    red: "bg-red-50 text-red-700 border-red-200",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-semibold tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
