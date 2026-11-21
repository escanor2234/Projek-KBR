import { int } from "./ui";

const items = [
  {
    key: "evaluate",
    label: "Evaluasi Course",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M4 4h16v16H4z" />
        <path d="M8 9h8M8 13h8M8 17h5" />
      </svg>
    ),
  },
  {
    key: "data",
    label: "Elemen O*NET",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <ellipse cx="12" cy="5" rx="7" ry="3" />
        <path d="M5 5v14c0 1.7 3.1 3 7 3s7-1.3 7-3V5" />
        <path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
      </svg>
    ),
  },
];

export default function Sidebar({ view, onNavigate, meta }) {
  return (
    <aside className="sidebar">
      <div>
        <span className="side-label">Menu</span>
        {items.map((item) => (
          <button
            key={item.key}
            className={`nav-item ${view === item.key ? "active" : ""}`}
            type="button"
            onClick={() => onNavigate(item.key)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>
      <div className="side-note">
        <b>O*NET 31.0</b>
        <span>
          {meta
            ? `${int.format(meta.occupationCount)} pekerjaan · ${int.format(meta.competencyCount)} kompetensi · ${int.format(meta.taskCount)} task · ${int.format(meta.softwareCount)} software · SPARQL/Fuseki`
            : "Memuat data…"}
        </span>
      </div>
    </aside>
  );
}
