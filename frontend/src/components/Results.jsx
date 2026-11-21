import { fmt, int, KindTag, MiniBar, Tag } from "./ui";

export default function Results({ results, occupation, courseName }) {
  if (!results) return null;
  const meets = results.depth_results.filter(
    (row) => row.status === "MeetsDepthRequirement",
  ).length;

  return (
    <section id="results">
      <div className="panel">
        <div className="panel-head">
          <h2>Ringkasan hasil</h2>
          <span className="sub">
            {occupation ? `${occupation.label} (${occupation.code})` : ""}
            {courseName ? ` · ${courseName}` : ""}
          </span>
        </div>
        <div className="metrics">
          <div className="metric">
            <span>Coverage berbobot</span>
            <b>{fmt.format(results.weighted_coverage_percent)}%</b>
            <small>
              IM {fmt.format(results.selected_importance)} /{" "}
              {fmt.format(results.total_importance)}
            </small>
            <div className="metric-bar">
              <i
                style={{
                  width: `${Math.min(100, results.weighted_coverage_percent)}%`,
                }}
              />
            </div>
          </div>
          <div className="metric">
            <span>Coverage tanpa bobot</span>
            <b>{fmt.format(results.unweighted_coverage_percent)}%</b>
            <small>
              {int.format(results.selected_count)} /{" "}
              {int.format(results.total_count)} kompetensi
            </small>
          </div>
          <div className="metric">
            <span>Kompetensi tercakup</span>
            <b>{int.format(results.selected_count)}</b>
            <small>dari {int.format(results.total_count)} kompetensi</small>
          </div>
          <div className="metric danger">
            <span>Gap kritis (IM ≥ 4)</span>
            <b>{int.format(results.critical_gaps.length)}</b>
            <small>belum tercakup</small>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kategori</th>
                <th className="num">Terpilih</th>
                <th className="num">Total</th>
                <th className="num">Coverage</th>
              </tr>
            </thead>
            <tbody>
              {results.by_kind.map((kind) => (
                <tr key={kind.key}>
                  <td>{kind.label}</td>
                  <td className="num">{int.format(kind.selected)}</td>
                  <td className="num">{int.format(kind.total)}</td>
                  <td className="num">
                    <MiniBar value={kind.weighted_coverage_percent} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Cakupan elemen pendukung</h2>
          <span className="sub">Terpisah dari skor IM/LV</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Jenis</th>
                <th className="num">Tercakup</th>
                <th className="num">Total</th>
                <th className="num">Coverage</th>
              </tr>
            </thead>
            <tbody>
              {(results.support || []).map((row) => (
                <tr key={row.key}>
                  <td>{row.label}</td>
                  <td className="num">{int.format(row.covered)}</td>
                  <td className="num">{int.format(row.total)}</td>
                  <td className="num">{fmt.format(row.percent)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="split">
        <div className="panel">
          <div className="panel-head">
            <h2>Gap kritis</h2>
            <span className="sub">
              {int.format(results.critical_gaps.length)} belum tercakup
            </span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Kompetensi</th>
                  <th>Kategori</th>
                  <th className="num">IM</th>
                </tr>
              </thead>
              <tbody>
                {results.critical_gaps.map((row) => (
                  <tr key={row.id}>
                    <td>{row.label}</td>
                    <td>
                      <KindTag kind={row.kind}>{row.kindLabel}</KindTag>
                    </td>
                    <td className="num">{fmt.format(row.importance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="panel">
          <div className="panel-head">
            <h2>Kedalaman</h2>
            <span className="sub">
              {int.format(meets)} / {int.format(results.depth_results.length)}{" "}
              memenuhi target
            </span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Kompetensi</th>
                  <th className="num">Level</th>
                  <th className="num">Target</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {results.depth_results.map((row) => (
                  <tr key={row.id}>
                    <td>{row.label}</td>
                    <td className="num">{fmt.format(row.curriculum_level)}</td>
                    <td className="num">
                      {row.required_level === null
                        ? "—"
                        : fmt.format(row.required_level)}
                    </td>
                    <td>
                      <Tag
                        tone={
                          row.status === "MeetsDepthRequirement"
                            ? "ok"
                            : row.status === "DepthGap"
                              ? "warn"
                              : ""
                        }
                      >
                        {row.status === "MeetsDepthRequirement"
                          ? "Memenuhi"
                          : row.status === "DepthGap"
                            ? `Kurang ${fmt.format(row.shortfall)}`
                            : "Tanpa target"}
                      </Tag>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Klasifikasi SWRL</h2>
          <span className="sub">R1–R3 pada input evaluasi</span>
        </div>
        <div className="panel-body">
          <Tag tone="ok">
            R1 MeetsDepthRequirement{" "}
            {int.format(results.swrl.MeetsDepthRequirement)}
          </Tag>{" "}
          <Tag tone="warn">
            R2 DepthGap {int.format(results.swrl.DepthGap)}
          </Tag>{" "}
          <Tag tone="bad">
            R3 CriticalGap {int.format(results.swrl.CriticalGap)}
          </Tag>{" "}
          <Tag tone="info">
            Aturan R1–R4 lengkap ada di halaman Query SPARQL
          </Tag>
        </div>
      </div>

      <details className="panel">
        <summary style={{ padding: "11px 15px", cursor: "pointer", fontWeight: 600 }}>
          Semua kompetensi belum tercakup ({int.format(results.gaps.length)})
        </summary>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kompetensi</th>
                <th>Kategori</th>
                <th className="num">IM</th>
              </tr>
            </thead>
            <tbody>
              {results.gaps.map((row) => (
                <tr key={row.id}>
                  <td>{row.label}</td>
                  <td>
                    <KindTag kind={row.kind}>{row.kindLabel}</KindTag>
                  </td>
                  <td className="num">{fmt.format(row.importance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
