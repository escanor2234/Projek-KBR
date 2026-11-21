export const fmt = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const int = new Intl.NumberFormat("id-ID");

export function Tag({ children, tone = "" }) {
  return <span className={`tag ${tone}`.trim()}>{children}</span>;
}

export function KindTag({ kind, children }) {
  return (
    <span className={`kind-tag kind-${kind}`}>
      <i />
      {children}
    </span>
  );
}

export function MiniBar({ value }) {
  return (
    <span className="coverage-cell">
      <span>{fmt.format(value)}%</span>
      <span className="mini-track">
        <i style={{ width: `${Math.min(100, value)}%` }} />
      </span>
    </span>
  );
}
