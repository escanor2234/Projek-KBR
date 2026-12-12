import { cn } from "@/lib/utils";

export function ScoreRing({
  value,
  size = 120,
  stroke = 10,
  label,
  className,
  inverted = false,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  className?: string;
  inverted?: boolean;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (Math.min(Math.max(value, 0), 100) / 100) * c;
  return (
    <div className={cn("relative inline-grid place-items-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" className={inverted ? "stroke-primary-foreground/20" : "stroke-primary-soft"} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
          className={cn("transition-all duration-700", inverted ? "stroke-primary-foreground" : "stroke-primary")}
        />
      </svg>
      <div className="absolute text-center">
        <div className={cn("font-extrabold tracking-tight", inverted ? "text-primary-foreground" : "text-foreground")} style={{ fontSize: size * 0.28 }}>
          {value}
        </div>
        {label && <div className={cn("text-[10px] font-medium uppercase tracking-wider", inverted ? "text-primary-foreground/75" : "text-muted-foreground")}>{label}</div>}
      </div>
    </div>
  );
}

export function GradeBadge({ grade, className }: { grade: string; className?: string }) {
  const tone =
    grade === "A" || grade === "B"
      ? "bg-success-soft text-success"
      : grade === "C"
        ? "bg-primary-soft text-accent-foreground"
        : grade === "D"
          ? "bg-warning-soft text-warning"
          : "bg-destructive/10 text-destructive";
  return (
    <span className={cn("inline-grid size-8 place-items-center rounded-lg text-sm font-extrabold", tone, className)}>
      {grade}
    </span>
  );
}
