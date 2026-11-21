import { useState } from "react";
import { fmt, int, Tag } from "./ui";

const TABS = [
  { key: "task", label: "Task" },
  { key: "workstyle", label: "Work Style" },
  { key: "workcontext", label: "Work Context" },
  { key: "software", label: "Software" },
];

export default function DataPage({
  occupation,
  tasks,
  workstyles,
  workcontexts,
  software,
  onBack,
}) {
  const [tab, setTab] = useState("task");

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
            Halaman ini hanya untuk melihat detail. Pemilihan elemen dilakukan
            di halaman Evaluasi Course.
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
        </div>

        {tab === "task" && (
          <div className="data-panel">
            <div className="data-summary">
              {int.format(tasks.length)} task · Importance (IM) dan Relevance of
              Task (RT)
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Task</th>
                    <th className="num">IM</th>
                    <th className="num">RT</th>
                    <th>Frekuensi utama</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id}>
                      <td>{task.label}</td>
                      <td className="num">
                        {task.importance == null ? "—" : fmt.format(task.importance)}
                      </td>
                      <td className="num">
                        {task.relevance == null ? "—" : fmt.format(task.relevance)}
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
              {int.format(workstyles.length)} work style · Distinctiveness Rank
              (DR) dan Work Styles Impact (WI)
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Work Style</th>
                    <th className="num">DR</th>
                    <th className="num">WI</th>
                  </tr>
                </thead>
                <tbody>
                  {workstyles.map((row) => (
                    <tr key={row.id}>
                      <td>{row.label}</td>
                      <td className="num">{row.dr == null ? "—" : fmt.format(row.dr)}</td>
                      <td className="num">{row.wi == null ? "—" : fmt.format(row.wi)}</td>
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
              {int.format(workcontexts.length)} work context · Context (CX)
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Work Context</th>
                    <th className="num">CX</th>
                  </tr>
                </thead>
                <tbody>
                  {workcontexts.map((row) => (
                    <tr key={row.id}>
                      <td>{row.label}</td>
                      <td className="num">{row.cx == null ? "—" : fmt.format(row.cx)}</td>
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
              {int.format(software.filter((tool) => tool.hot).length)} hot
              technology
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Software</th>
                    <th>Hot</th>
                    <th>In demand</th>
                  </tr>
                </thead>
                <tbody>
                  {software.map((tool) => (
                    <tr key={tool.id}>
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
