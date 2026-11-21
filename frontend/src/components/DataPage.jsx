import { useMemo, useState } from "react";
import { fmt, int, Tag } from "./ui";

const TABS = [
  { key: "task", label: "Task" },
  { key: "workstyle", label: "Work Style" },
  { key: "workcontext", label: "Work Context" },
  { key: "software", label: "Software" },
];

function countCovered(rows, covered) {
  return rows.filter((row) => covered.has(row.id)).length;
}

export default function DataPage({
  occupation,
  tasks,
  workstyles,
  workcontexts,
  software,
  covered,
  setCovered,
  onBack,
}) {
  const [tab, setTab] = useState("task");
  const rows = useMemo(() => {
    if (tab === "task") return tasks;
    if (tab === "workstyle") return workstyles;
    if (tab === "workcontext") return workcontexts;
    return software;
  }, [tab, tasks, workstyles, workcontexts, software]);

  const toggle = (id) => {
    setCovered((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectTab = () => {
    setCovered((previous) => {
      const next = new Set(previous);
      for (const row of rows) next.add(row.id);
      return next;
    });
  };

  return (
    <section>
      <div className="page-head">
        <div>
          <div className="breadcrumb">Data / Elemen</div>
          <h1>Elemen O*NET</h1>
          <p id="data-desc">
            {occupation
              ? `${occupation.label} (${occupation.code}). ${occupation.description || ""}`.trim()
              : "Memuat…"}
          </p>
          <p className="data-hint">
            Centang elemen yang dicakup course. Cakupan ini dilaporkan terpisah
            dari skor kompetensi IM/LV.
          </p>
        </div>
        <div className="page-actions">
          <button className="btn" type="button" onClick={onBack}>
            Kembali ke evaluasi
          </button>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Elemen pekerjaan</h2>
          <div className="tabs" role="tablist" aria-label="Jenis elemen O*NET">
            {TABS.map((item) => (
              <button
                key={item.key}
                className={`tab ${tab === item.key ? "active" : ""}`}
                type="button"
                role="tab"
                aria-selected={tab === item.key}
                onClick={() => setTab(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="toolbar">
            <button className="btn" type="button" onClick={selectTab}>
              Centang tab ini
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => setCovered(new Set())}
            >
              Kosongkan semua
            </button>
          </div>
        </div>

        {tab === "task" && (
          <div className="data-panel">
            <div className="data-summary">
              {int.format(tasks.length)} task ·{" "}
              {int.format(countCovered(tasks, covered))} dipilih · Importance
              (IM) dan Relevance of Task (RT)
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 34 }} />
                    <th>Task</th>
                    <th className="num">IM</th>
                    <th className="num">RT</th>
                    <th>Frekuensi utama</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={covered.has(task.id)}
                          onChange={() => toggle(task.id)}
                          aria-label={`Pilih task ${task.label}`}
                        />
                      </td>
                      <td>{task.label}</td>
                      <td className="num">
                        {task.importance === null || task.importance === undefined
                          ? "—"
                          : fmt.format(task.importance)}
                      </td>
                      <td className="num">
                        {task.relevance === null
                          ? "—"
                          : fmt.format(task.relevance)}
                      </td>
                      <td className="sub">
                        {(task.frequency || [])
                          .filter((item) => item.value > 0)
                          .slice(0, 3)
                          .map(
                            (item) =>
                              `${item.category} ${fmt.format(item.value)}%`,
                          )
                          .join(" · ") || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "workstyle" && (
          <div className="data-panel">
            <div className="data-summary">
              {int.format(workstyles.length)} work style ·{" "}
              {int.format(countCovered(workstyles, covered))} dipilih ·
              Distinctiveness Rank (DR) dan Work Styles Impact (WI)
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 34 }} />
                    <th>Work Style</th>
                    <th className="num">DR</th>
                    <th className="num">WI</th>
                  </tr>
                </thead>
                <tbody>
                  {workstyles.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={covered.has(row.id)}
                          onChange={() => toggle(row.id)}
                          aria-label={`Pilih work style ${row.label}`}
                        />
                      </td>
                      <td>{row.label}</td>
                      <td className="num">{row.dr === null ? "—" : fmt.format(row.dr)}</td>
                      <td className="num">{row.wi === null ? "—" : fmt.format(row.wi)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "workcontext" && (
          <div className="data-panel">
            <div className="data-summary">
              {int.format(workcontexts.length)} work context ·{" "}
              {int.format(countCovered(workcontexts, covered))} dipilih · Context
              (CX)
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 34 }} />
                    <th>Work Context</th>
                    <th className="num">CX</th>
                  </tr>
                </thead>
                <tbody>
                  {workcontexts.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={covered.has(row.id)}
                          onChange={() => toggle(row.id)}
                          aria-label={`Pilih work context ${row.label}`}
                        />
                      </td>
                      <td>{row.label}</td>
                      <td className="num">{row.cx === null ? "—" : fmt.format(row.cx)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "software" && (
          <div className="data-panel">
            <div className="data-summary">
              {int.format(software.length)} software ·{" "}
              {int.format(countCovered(software, covered))} dipilih ·{" "}
              {int.format(software.filter((tool) => tool.hot).length)} hot
              technology
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 34 }} />
                    <th>Software</th>
                    <th>Hot</th>
                    <th>In demand</th>
                  </tr>
                </thead>
                <tbody>
                  {software.map((tool) => (
                    <tr key={tool.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={covered.has(tool.id)}
                          onChange={() => toggle(tool.id)}
                          aria-label={`Pilih software ${tool.label || tool.id}`}
                        />
                      </td>
                      <td>{tool.label || tool.id}</td>
                      <td>
                        <Tag tone={tool.hot ? "warn" : ""}>
                          {tool.hot ? "Hot" : "—"}
                        </Tag>
                      </td>
                      <td>
                        <Tag tone={tool.inDemand ? "info" : ""}>
                          {tool.inDemand ? "In demand" : "—"}
                        </Tag>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
